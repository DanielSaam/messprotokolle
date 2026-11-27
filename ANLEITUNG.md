# Messprotokolle – Offline-App (PWA) einrichten

## Was in diesem Ordner liegt

| Datei | Zweck |
|---|---|
| `index.html` | Die App selbst |
| `sw.js` | „Service Worker“ – speichert die App fürs Offline-Arbeiten |
| `manifest.webmanifest`, `icon-*.png` | Name und Symbol für den Startbildschirm |
| `pdf-lib.min.js` | Bibliothek zum Erzeugen der PDFs |
| `ANLEITUNG.md` | Diese Anleitung (wird von der App nicht gebraucht) |

Alle Dateien müssen **zusammen im selben Ordner** auf dem Webserver liegen.

## Voraussetzung

Die App muss über **https://** erreichbar sein. Einfach die Datei `index.html` auf dem Handy öffnen funktioniert nicht – der Offline-Modus braucht einen Webserver.

## Variante A: GitHub Pages (kostenlos)

1. Konto auf https://github.com anlegen.
2. Oben rechts **+ → New repository**. Name z. B. `messprotokolle`, **Public**, „Create repository“.
3. Auf der Seite des Repositorys **„uploading an existing file“** (bzw. *Add file → Upload files*) wählen und **alle Dateien aus diesem Ordner** hineinziehen (nicht den Ordner selbst). Unten **Commit changes**.
4. **Settings → Pages**: Bei *Source* „Deploy from a branch“, Branch **main**, Ordner **/(root)**, **Save**.
5. Nach 1–2 Minuten steht oben die Adresse, z. B. `https://DEINNAME.github.io/messprotokolle/`.

Hinweis: Ein öffentliches Repository ist für jeden einsehbar. Es enthält aber **nur die App – keine Vordrucke und keine Protokolle**. Beides bleibt auf den Handys.

## Variante B: Firmen-Intranet / eigener Webserver

Den kompletten Ordner auf einen beliebigen Webserver mit **HTTPS** legen (keine Datenbank, kein PHP nötig – nur statische Dateien). Die IT braucht nur diesen Ordner.

## Auf dem Handy installieren

1. Adresse in **Chrome** öffnen (einmal mit Internet).
2. Menü **⋮ → „App installieren“** bzw. **„Zum Startbildschirm hinzufügen“**.
3. Die App einmal öffnen und ein paar Sekunden warten – dann ist alles für offline gespeichert.
4. Test: Flugmodus an, App öffnen, Protokoll anlegen, PDF erstellen.

## Vordrucke laden (einmal pro Gerät)

Die leeren DB-Vordrucke sind **nicht** im Paket. Jeder lädt sie einmalig selbst in die App:

1. Die beiden leeren PDF-Vordrucke aufs Handy holen (z. B. aus Mail, OneDrive oder Teams):
   - Blitzschutz: Prüfungsnachweis 954.9105 (5 Seiten)
   - Niederspannung: 954.0102 V01–V03 (4 oder 5 Seiten, die Originaldatei mit Formularfeldern ist in Ordnung)
2. In der App auf der Startseite unter **„Vordrucke“** jeweils **„Laden“** tippen und die Datei wählen.
3. Die App prüft, ob es der richtige Vordruck ist, und speichert ihn nur auf diesem Gerät.

Fehlt ein Vordruck, kann man trotzdem Protokolle ausfüllen – erst beim PDF-Erstellen fragt die App danach.
Ein neuer Vordruck lässt sich jederzeit über **„Ersetzen“** einspielen (er muss aber das gleiche Layout haben).

## Bisherige Protokolle übernehmen

1. In der **Claude-Version**: Startseite → *Datensicherung* → **Exportieren**.
2. In der **Offline-App**: *Datensicherung* → **Importieren** → die Datei wählen.

## Wichtig zu den Daten

- Die Protokolle liegen **nur auf dem jeweiligen Handy** (im Browser-Speicher der App).
- **Browserdaten löschen oder App deinstallieren löscht die Protokolle.** Deshalb regelmäßig **Exportieren** und die Datei z. B. in OneDrive ablegen. Die App zeigt unten an, wie viele Protokolle seit dem letzten Export geändert wurden.
- Jeder Kollege hat seine eigenen Protokolle. Weitergeben geht über Export/Import.

## An Kollegen weitergeben

Einfach die Adresse schicken. Jeder installiert die App wie oben beschrieben.

## Updates einspielen

1. Neue Dateien von Claude erhalten.
2. Im Repository (bzw. auf dem Server) die alten Dateien durch die neuen ersetzen (*Add file → Upload files*, gleiche Namen überschreiben).
3. **Die alten Dateien `vorlage.pdf` und `vorlage_nsp.pdf` im Repository löschen** (Datei anklicken → Papierkorb-Symbol → Commit), damit die Vordrucke nicht mehr öffentlich liegen.
4. Beim nächsten Öffnen mit Internet erscheint in der App **„Neue Version verfügbar – Neu laden“**. Die Protokolle bleiben dabei erhalten; die Vordrucke müssen nach diesem Update einmalig geladen werden.

Die Versionsnummer steht ganz unten auf der Startseite.

Wichtig: Wenn Dateien auf GitHub **gelöscht** werden, bleiben sie in der Versionsgeschichte des Repositorys abrufbar. Wer das ausschließen will, löscht das alte Repository komplett und legt ein neues an (gleicher Name → gleiche Adresse).
