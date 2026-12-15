/* Abgleich mit einem eigenen Gitea-Server (optional).
   Jede Person trägt ihren eigenen Server, ihr eigenes (privates) Repository und ihr Token ein – nichts ist fest verdrahtet.
   Ablage im Repository, unterhalb des gewählten Ordners (Standard „messprotokolle“):
     <ordner>/protokolle/<id>.json   ein Protokoll – oder ein Löschvermerk {id, geloescht}
     <ordner>/zaehler/<id>.json      ein Zählerstand – oder ein Löschvermerk {id, geloescht}
     <ordner>/anlagen/<id>.json      ein Eintrag im Anlagenkatalog – oder ein Löschvermerk {id, geloescht}
     <ordner>/fotos/<id>.jpg         ein Foto (einmal hochgeladen, danach unverändert)
     <ordner>/geraete.json           die Messgeräte-Liste
     <ordner>/fotos-unbenutzt.json   Fotos, die kein Datensatz mehr verwendet, mit Zeitpunkt – gelöscht erst nach 30 Tagen
   Zusammenführen pro Datensatz: die jüngste Änderung gewinnt; endgültig gelöschte Protokolle
   bleiben über den Löschvermerk gelöscht und kommen nicht von anderen Geräten zurück. */
(function(g){
'use strict';
class SyncFehler extends Error{}
class KonfliktFehler extends Error{constructor(){super('Die Daten wurden zwischenzeitlich von einem anderen Gerät geändert.')}}

const b64=t=>{const u=new TextEncoder().encode(t);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const vonB64=b=>new TextDecoder().decode(Uint8Array.from(atob(String(b||'').replace(/\s/g,'')),c=>c.charCodeAt(0)));
const ORDNER_STD='messprotokolle';
const ordnerVon=e=>String(e.ordner||'').trim().replace(/^\/+|\/+$/g,'')||ORDNER_STD;

/** Prüft die Eingaben und liefert eine verständliche Meldung, sonst '' */
function pruefe(e){
  if(!/^https?:\/\/[^/\s]+/i.test(String(e.url||'').trim()))return 'Server-Adresse fehlt (z. B. https://gitea.example.org).';
  if(!/^[\w.-]+\/[\w.-]+$/.test(String(e.repo||'').trim()))return 'Repository bitte als „besitzer/name“ angeben.';
  if(!/^[\w.-]+(\/[\w.-]+)*$/.test(ordnerVon(e))||/(^|\/)\.\.?(\/|$)/.test(ordnerVon(e)))return 'Ordnername bitte nur mit Buchstaben, Ziffern, - _ . und / (z. B. messprotokolle).';
  if(!String(e.token||'').trim())return 'Zugriffstoken fehlt.';
  return '';
}

/** Gitea-API: Dateibaum lesen (git/trees), Inhalte per Blob-SHA holen, Änderungen gesammelt in einem Commit schreiben (POST contents) */
function gitea(e,f){
  f=f||g.fetch.bind(g);
  const basis=String(e.url).trim().replace(/\/+$/,'')+'/api/v1/repos/'+String(e.repo).trim();
  const kopf={Authorization:'token '+String(e.token).trim(),'Content-Type':'application/json',Accept:'application/json'};
  async function anfrage(pfad,methode,body){
    try{return await f(basis+pfad,{method:methode||'GET',headers:kopf,body:body?JSON.stringify(body):undefined,cache:'no-store'})}
    catch(_){throw new SyncFehler('Server nicht erreichbar (offline, falsche Adresse oder CORS am Server nicht freigegeben).')}
  }
  async function fehler(r){
    if(r.status===401||r.status===403)throw new SyncFehler('Zugriff verweigert: Token prüfen (braucht Lese- und Schreibrecht für Repositories).');
    if(r.status===404)throw new SyncFehler('Repository nicht gefunden: Adresse und „besitzer/name“ prüfen.');
    if(r.status===409||r.status===412||r.status===422)throw new KonfliktFehler();
    if(r.status===413)throw new SyncFehler('Der Server lehnt die Datenmenge ab (413). Am Webserver die erlaubte Größe von Anfragen erhöhen.');
    let t='';try{t=(await r.json()).message||''}catch(_){}
    throw new SyncFehler('Server meldet Fehler '+r.status+(t?': '+t:''));
  }
  return {
    /** Alle Dateien des Repos: Pfad → Blob-SHA */
    async baum(){
      const r=await anfrage('');if(!r.ok)return fehler(r);
      const info=await r.json();if(info.empty)return {};
      const out={};
      for(let seite=1;seite<100;seite++){
        const t=await anfrage('/git/trees/HEAD?recursive=true&per_page=1000&page='+seite);if(!t.ok)return fehler(t);
        const j=await t.json();(j.tree||[]).forEach(x=>{if(x.type==='blob')out[x.path]=x.sha});
        if(!j.truncated&&(!j.total_count||seite*1000>=j.total_count||!(j.tree||[]).length))break;
      }
      return out;
    },
    /** Inhalt einer Datei als Base64 */
    async blob(sha){const r=await anfrage('/git/blobs/'+encodeURIComponent(sha));if(!r.ok)return fehler(r);return (await r.json()).content||''},
    /** Frühere Fassungen einer Datei aus dem Git-Verlauf: [{sha, zeit}] – neueste zuerst */
    async verlauf(pfad,seite){
      const r=await anfrage('/commits?path='+encodeURIComponent(pfad)+'&limit=50&page='+(seite||1)+'&stat=false&verification=false&files=false');
      if(r.status===404)return [];if(!r.ok)return fehler(r);
      return ((await r.json())||[]).map(c=>({sha:c.sha,zeit:Date.parse(c.created||(c.commit&&c.commit.committer&&c.commit.committer.date)||'')||0}))},
    /** Inhalt einer Datei in einer bestimmten Fassung als Base64, null wenn es sie dort nicht gibt */
    async dateiAm(pfad,ref){
      const r=await anfrage('/contents/'+pfad.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(ref));
      if(r.status===404)return null;if(!r.ok)return fehler(r);const j=await r.json();return j&&j.type==='file'?j.content||'':null},
    /** [{path, content (Base64), sha?, loeschen?}] → Pfad → neue SHA. Ohne sha wird angelegt, sonst nur überschrieben bzw. gelöscht, wenn die Fassung noch stimmt. */
    async schreibe(dateien,nachricht){
      const r=await anfrage('/contents','POST',{message:nachricht,files:dateien.map(d=>d.loeschen?{operation:'delete',path:d.path,sha:d.sha}:{operation:d.sha?'update':'create',path:d.path,content:d.content,...(d.sha?{sha:d.sha}:{})})});
      if(!r.ok)return fehler(r);
      const j=await r.json(),out={};(j.files||[]).forEach((x,i)=>{if(x)out[x.path||dateien[i].path]=x.sha});return out;
    }
  };
}

const PROT=/^(protokolle|zaehler|anlagen)\/([A-Za-z0-9_.~:@+-]{1,100})\.json$/,FOTO=/^fotos\/([A-Za-z0-9_-]{1,60})\.jpg$/;
const FOTO_FRIST=30*864e5; // unbenutzte Fotos so lange auf dem Server behalten
const PAKET=2e6; // höchstens so viele Zeichen Base64 pro Commit

/** Teilt Dateien in Pakete, damit keine einzelne Anfrage zu groß wird */
function pakete(dateien){const out=[];let p=[],n=0;for(const d of dateien){if(p.length&&n+d.content.length>PAKET){out.push(p);p=[];n=0}p.push(d);n+=d.content.length}if(p.length)out.push(p);return out}

/**
 * Ein Abgleich. `app` verbindet mit den Daten der App:
 *   stand() / setzeStand(s)      Merker je Datei {sha, t} vom letzten Abgleich (nur auf dem Gerät)
 *   datensaetze()                {relPfad: {t, daten}} aller lokalen Datensätze (Protokolle, Löschvermerke, Geräte)
 *   lies(rel, daten)             prüft einen Datensatz vom Server → {t, daten} oder null (unbrauchbar)
 *   uebernimm(rel, daten)        Server ist neuer → lokal übernehmen; false = gerade in Bearbeitung, später
 *   zusammen(rel, lokal, fern, {t}, {t}, beide)  optional: beide Fassungen vereinen → {daten, t, lokal: lokal ändern?, fern: Server ändern?} oder null
 *                                (beide = auch lokal seit dem letzten Abgleich geändert)
 *   fotoIds()                    alle Foto-Kennungen, die Protokolle und Zählerstände verwenden
 *   foto(id) / hatFoto(id) / speichereFoto(id, dataUrl)
 * Hat ein anderes Gerät dazwischen geschrieben, wird bis zu dreimal neu angesetzt.
 */
async function abgleichen(e,sp,app,melde){
  melde=melde||(()=>{});
  const vor=ordnerVon(e)+'/';
  for(let versuch=0;;versuch++){
    const baum=await sp.baum(),fern={},fotosFern={};
    for(const p in baum){if(!p.startsWith(vor))continue;const rel=p.slice(vor.length),m=FOTO.exec(rel);
      if(m)fotosFern[m[1]]=baum[p];else if(rel==='geraete.json'||PROT.test(rel))fern[rel]=baum[p]}
    const stand=app.stand(),lokal=app.datensaetze(),hoch=[];let geholt=0,fehlerhaft=0,offen=0;
    try{
      for(const rel of new Set([...Object.keys(fern),...Object.keys(lokal)])){
        const l=lokal[rel],s=stand[rel],sha=fern[rel];
        // Auf dem Server geändert (oder neu) – oder die Fassung hier ist älter als die zuletzt abgeglichene
        // (z. B. ein zweiter, länger offener Tab oder ein nicht fertig gespeicherter Stand): dann neu holen,
        // statt den veralteten Stand für aktuell zu halten
        if(sha&&(!s||s.sha!==sha||(l&&l.t<s.t&&PROT.test(rel)))){
          // Auf dem Server geändert (oder neu): holen und vergleichen
          let d=null;try{d=app.lies(rel,JSON.parse(vonB64(await sp.blob(sha))))}catch(_){d=null}
          if(!d){fehlerhaft++;if(l&&(!s||l.t>s.t))hoch.push({rel,sha,l});continue}
          // Datensätze, die sich zusammenführen lassen (Messgeräte): beide Seiten vereinen statt „jüngste gewinnt“
          // Protokolle: nur wenn auch hier seit dem letzten Abgleich geändert wurde (beide Seiten geändert)
          const zu=l&&app.zusammen&&app.zusammen(rel,l.daten,d.daten,{t:l.t},{t:d.t},!s||l.t>s.t);
          if(zu){
            if(zu.lokal){if(!app.uebernimm(rel,zu.daten)){offen++;continue}geholt++}
            if(zu.fern)hoch.push({rel,sha,l:{t:zu.t,daten:zu.daten}});else stand[rel]={sha,t:zu.t};
            continue}
          if(!l||d.t>l.t){if(app.uebernimm(rel,d.daten)){stand[rel]={sha,t:d.t};geholt++}else offen++}
          else if(l.t>d.t)hoch.push({rel,sha,l});
          else stand[rel]={sha,t:d.t};
        }else if(l&&(!sha||!s||l.t>s.t))hoch.push({rel,sha,l});
      }
      // Fotos zuerst hochladen, damit andere Geräte sie finden, sobald die Protokolle bzw. Zählerstände da sind
      const ids=[...new Set(app.fotoIds())].filter(id=>/^[A-Za-z0-9_-]{1,60}$/.test(id));
      const fotoHoch=[];for(const id of ids)if(!fotosFern[id]){const d=await app.foto(id);if(d&&/^data:image\/jpeg;base64,/.test(d))fotoHoch.push({path:vor+'fotos/'+id+'.jpg',content:d.slice(d.indexOf(',')+1)})}
      let n=0;for(const p of pakete(fotoHoch)){melde('Fotos hochladen '+n+'/'+fotoHoch.length);n+=p.length;
        try{await sp.schreibe(p,'Messprotokolle: Fotos')}catch(x){if(!(x instanceof KonfliktFehler))throw x}}
      const dateien=hoch.map(h=>({path:vor+h.rel,content:b64(JSON.stringify(h.l.daten)),sha:h.sha,h}));
      for(const p of pakete(dateien)){const neu=await sp.schreibe(p.map(({path,content,sha})=>({path,content,sha})),'Messprotokolle: Abgleich');
        p.forEach(d=>{stand[d.h.rel]={sha:neu[d.path]||'',t:d.h.l.t}})}
      // Fehlende Fotos holen (auch für Protokolle, die eben vom Server kamen)
      const fehlend=[];for(const id of app.fotoIds())if(fotosFern[id]&&!(await app.hatFoto(id)))fehlend.push(id);
      for(let i=0;i<fehlend.length;i++){melde('Fotos laden '+i+'/'+fehlend.length);
        const b=String(await sp.blob(fotosFern[fehlend[i]])).replace(/\s/g,'');if(b)await app.speichereFoto(fehlend[i],'data:image/jpeg;base64,'+b)}
      // Fotos, die kein Protokoll mehr verwendet (endgültig gelöscht oder aus dem Protokoll entfernt), vom Server löschen.
      // Nur wenn dieses Gerät jetzt alle Protokolle des Servers kennt. Löscht ein anderes Gerät so ein Foto zu früh
      // (es lädt seine Protokolle gerade erst hoch), lädt es das Foto beim nächsten Abgleich einfach wieder hoch.
      // Zusätzlich nur, wenn jede Datei des Servers genau in der Fassung bekannt ist, die gerade dort liegt
      // (gerade hochgeladene zählen mit) – sonst könnten Fotos einer unbekannten Fassung gelöscht werden.
      let fotosWeg=0;const hochRel=new Set(hoch.map(h=>h.rel));
      const allesBekannt=Object.keys(fern).every(rel=>hochRel.has(rel)||(stand[rel]&&stand[rel].sha===fern[rel]&&(!lokal[rel]||!PROT.test(rel)||lokal[rel].t>=stand[rel].t)));
      // Unbenutzte Fotos werden erst nach einer Frist gelöscht (Standard 30 Tage): bis dahin stehen sie mit dem Zeitpunkt,
      // seit dem sie unbenutzt sind, in <ordner>/fotos-unbenutzt.json. Wird ein Foto wieder verwendet, fällt es dort heraus.
      if(!offen&&!fehlerhaft&&allesBekannt){const gebraucht=new Set(app.fotoIds()),mPfad=vor+'fotos-unbenutzt.json',mSha=baum[mPfad];
        let merk={};if(mSha){try{const j=JSON.parse(vonB64(await sp.blob(mSha)));if(j&&j.seit&&typeof j.seit==='object')merk=j.seit}catch(_){}}
        const frist=e.fotoFrist>=0?+e.fotoFrist:FOTO_FRIST,jetzt=Date.now(),neuM={},weg=[];
        for(const id of Object.keys(fotosFern))if(!gebraucht.has(id)){const t=+merk[id]>0?+merk[id]:jetzt;if(jetzt-t>=frist)weg.push(id);else neuM[id]=t}
        for(let i=0;i<weg.length;i+=100){const teil=weg.slice(i,i+100);
          try{await sp.schreibe(teil.map(id=>({path:vor+'fotos/'+id+'.jpg',sha:fotosFern[id],loeschen:true})),'Messprotokolle: unbenutzte Fotos nach Frist entfernt');fotosWeg+=teil.length}
          catch(x){if(!(x instanceof KonfliktFehler))throw x;teil.forEach(id=>neuM[id]=+merk[id]||jetzt)}}
        if(JSON.stringify(neuM)!==JSON.stringify(merk)&&(mSha||Object.keys(neuM).length)){
          try{await sp.schreibe([{path:mPfad,content:b64(JSON.stringify({seit:neuM})),sha:mSha}],'Messprotokolle: unbenutzte Fotos vorgemerkt')}
          catch(x){if(!(x instanceof KonfliktFehler))throw x}}}
      return {geholt,hochgeladen:hoch.length,fotosHoch:fotoHoch.length,fotosGeholt:fehlend.length,fotosWeg,fehlerhaft};
    }catch(x){
      if(x instanceof KonfliktFehler&&versuch<2)continue;
      throw x;
    }finally{app.setzeStand(stand)}
  }
}

g.Abgleich={SyncFehler,KonfliktFehler,pruefe,gitea,abgleichen,ordnerVon,ORDNER_STD,vonB64};
})(typeof self!=='undefined'?self:globalThis);
