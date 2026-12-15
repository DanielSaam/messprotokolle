# Messprotokolle – Offline-App (PWA) einrichten

## Was in diesem Ordner liegt

| Datei | Zweck |
|---|---|
| `index.html` | Die App selbst |
| `sw.js` | „Service Worker“ – speichert die App fürs Offline-Arbeiten |
| `manifest.webmanifest`, `icon-*.png` | Name und Symbol für den Startbildschirm |
| `pdf-lib.min.js` | Bibliothek zum Erzeugen der PDFs |
| Ordner `pdfjs/` | Bibliothek für die PDF-Vorschau (Ordner mit hochladen!) |
| `abgleich.js` | Optionaler Abgleich mit einem eigenen Gitea-Server (siehe unten) |
| `archiv.html`, `archiv.webmanifest` | Archiv zum Ansehen der Protokolle am PC (siehe unten) |
| `ANLEITUNG.md` | Diese Anleitung (wird von der App nicht gebraucht) |

Alle Dateien müssen **zusammen im selben Ordner** auf dem Webserver liegen – der Unterordner `pdfjs` mit seinen zwei Dateien ebenfalls.

## Voraussetzung

Die App muss über **https://** erreichbar sein. Einfach die Datei `index.html` auf dem Handy öffnen funktioniert nicht – der Offline-Modus braucht einen Webserver.

## Variante A: GitHub Pages (kostenlos)

1. Konto auf https://github.com anlegen.
2. Oben rechts **+ → New repository**. Name z. B. `messprotokolle`, **Public**, „Create repository“.
3. Auf der Seite des Repositorys **„uploading an existing file“** (bzw. *Add file → Upload files*) wählen und **den Inhalt dieses Ordners** hineinziehen – alle Dateien **und den Ordner `pdfjs`** (am PC lässt sich der Ordner einfach mit ins Browserfenster ziehen). Unten **Commit changes**.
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
   - Niederspannung: 954.0102 V01–V04 (alle 5 Seiten, die Originaldatei mit Formularfeldern ist in Ordnung – Seite 5 wird für „über 1 kV“ gebraucht)
2. In der App auf der Startseite unter **„Vordrucke“** jeweils **„Laden“** tippen und die Datei wählen.
3. Die App prüft, ob es der richtige Vordruck ist, und speichert eine eigene Kopie nur auf diesem Gerät. Die Originaldatei kann danach gelöscht werden.

Fehlt ein Vordruck, kann man trotzdem Protokolle ausfüllen – erst beim PDF-Erstellen fragt die App danach.

## Bisherige Protokolle übernehmen

1. In der **Claude-Version**: Startseite → *Datensicherung* → **Exportieren**.
2. In der **Offline-App**: *Datensicherung* → **Importieren** → die Datei wählen.

## Zählerstände

Auf der Startseite führt **Zählerstände** zu einer eigenen Liste. Jeder Stand wird einzeln erfasst: Datum, Ort, Anlage, Zählerstand (mit Einheit), optional Zählernummer, Foto und Bemerkung. Über **Mit Protokoll verknüpfen** lässt sich ein Stand einem Protokoll zuordnen (z. B. der Messung, bei der abgelesen wurde) – dann steht er auch in der Ansicht des Protokolls. Gibt es zum selben Zähler (gleiche Zählernummer, sonst gleicher Ort und gleiche Anlage) einen früheren Stand, zeigt die App die Differenz. Alle Stände lassen sich als Excel-Tabelle exportieren. Zählerstände sind in Export/Import, im Gitea-Abgleich (`<ordner>/zaehler/`) und im Archiv enthalten.

## Anlagenkatalog

Auf der Startseite führt **Anlagenkatalog** zu einer Liste fester Angaben je Anlage: Anlage, Ort, Kennzeichen/Techn. Platz, GPS-Standort und **Besonderheiten** (z. B. Zugang, Schlüssel, Ansprechpartner, Gefahren). Zusätzlich merkt sich ein Eintrag Vordruck-Angaben, die zur Anlage gehören (Blitzschutz: Prüfungsnachweis der …, Nutzung, Bauart, Dach, Werkstoff, Ableitungen, Erdung, Dokumentation, Normen, Schutzklasse; Niederspannung: Auftraggeber, VNB, Netzspannung, Netz), sobald er aus einem Protokoll aufgenommen wurde.

- **Neues Protokoll:** Nach der Wahl der Protokollart lässt sich eine Anlage aus dem Katalog wählen – die Angaben stehen dann gleich im Protokoll. Oder „Ohne Katalog – leeres Protokoll“.
- **Im Protokoll** (an der Ortsfrage und in der Ansicht): **Aus Katalog übernehmen** oder **In Katalog aufnehmen**. Steht im Protokoll schon etwas anderes, fragt die App, ob alles oder nur leere Felder gefüllt werden sollen. Ist ein Protokoll verknüpft, zeigt es die Besonderheiten der Anlage an; „Katalog aus Protokoll aktualisieren“ übernimmt geänderte Angaben zurück in den Katalog.
- Aus einem Katalogeintrag startet **Neues Protokoll für diese Anlage** direkt ein Protokoll; dort stehen auch alle Protokolle zu dieser Anlage.

Der Katalog ist in Export/Import, im Gitea-Abgleich (`<ordner>/anlagen/`) und im PC-Archiv (Reiter „Anlagenkatalog“, verknüpfte Protokolle zeigen die Anlage mit Besonderheiten) enthalten, erscheint aber nicht im PDF.

## GPS-Standort

Beim Zählerstand und im Protokoll (Blitzschutz: Frage „1.2 Straße, PLZ, Ort“, Niederspannung: „Ort“ unter Örtlichkeit) gibt es den Knopf **Aktuellen Standort (GPS) speichern**. Die App wartet ein paar Sekunden auf eine möglichst genaue Position und speichert Breite, Länge, Genauigkeit und Uhrzeit. **Auf Karte zeigen** öffnet die Stelle in Google Maps (auf dem Handy in der Karten-App) – praktisch, um den Verteiler beim nächsten Mal wiederzufinden. Beim ersten Mal fragt der Browser, ob die App den Standort verwenden darf. Der Standort erscheint nicht im PDF, ist aber in Export/Import, im Gitea-Abgleich, in der Excel-Tabelle der Zählerstände und im Archiv enthalten. Ein mit einem Protokoll verknüpfter Zählerstand übernimmt dessen Standort, wenn er noch keinen eigenen hat.

## Wichtig zu den Daten

- Die Protokolle liegen **nur auf dem jeweiligen Handy** (im Browser-Speicher der App).
- **Browserdaten löschen oder App deinstallieren löscht die Protokolle.** Deshalb regelmäßig **Exportieren** und die Datei z. B. in OneDrive ablegen. Die App zeigt unten an, wie viele Protokolle seit dem letzten Export geändert wurden.
- Jeder Kollege hat seine eigenen Protokolle. Weitergeben geht über Export/Import (enthält Protokolle, Zählerstände, Anlagenkatalog, Fotos und Messgeräte – keine Vordrucke).
- Gelöschte Protokolle liegen 30 Tage im **Papierkorb** (Link unten auf der Startseite) und lassen sich wiederherstellen.

## Frühere Stände auf diesem Gerät

Bevor ein Protokoll ersetzt wird (Übernahme vom Abgleich, Import einer Sicherung, Wiederherstellung) und beim Öffnen zum Bearbeiten merkt sich die App den bisherigen Stand – die letzten 15 je Protokoll, gleiche Stände nur einmal. In der Ansicht eines Protokolls zeigt **„Frühere Stände auf diesem Gerät“** sie an; jeder lässt sich wiederherstellen. Das funktioniert auch ohne Netz und ohne Abgleich.

## Protokolle am PC ansehen (Archiv)

Zur App gehört eine zweite Seite für den Windows-PC: **`archiv.html`**. Sie zeigt alle exportierten Protokolle als Tabelle (sortierbar, mit Suche und Filtern) und jedes Protokoll in einer großen Detailansicht mit Mängeln, Fotos, Stromkreis-Tabelle mit Grenzwertbewertung und Unterschriften. Das Archiv **liest nur** – geändert wird weiterhin am Handy.

Einrichten (einmal):

1. Am Handy: *Datensicherung* → **Exportieren** und die Datei in einem OneDrive-Ordner speichern, z. B. `OneDrive › Messprotokolle`.
2. Am PC in **Edge oder Chrome** die Adresse der App mit `archiv.html` am Ende öffnen, z. B. `https://DEINNAME.github.io/messprotokolle/archiv.html`.
3. Menü **⋯ → Apps → „Diese Seite als App installieren“** – dann liegt „MP Archiv“ im Startmenü.
4. Im Archiv **Ordner wählen** und denselben OneDrive-Ordner auswählen.

Danach: Am Handy exportieren, am PC das Archiv öffnen – neue Sicherungen werden automatisch eingelesen (oder **Aktualisieren** / F5). Nach einem Neustart fragt der Browser ggf. einmal nach („Zugriff erlauben“).

**Ohne Export, direkt aus Gitea:** Wer den Abgleich über einen eigenen Gitea-Server nutzt (siehe unten), tippt im Archiv auf **„Gitea verbinden“** und trägt dieselben Angaben wie in der App ein (Server, Repository, Ordner, Token). Ist die App im selben Browser schon eingerichtet, sind die Felder vorausgefüllt. Das Archiv liest dann beim Öffnen und mit **Aktualisieren** (F5) den neuesten Stand samt Fotos direkt vom Server und ändert dort nichts. Ordner und einzelne Sicherungsdateien gehen weiterhin zusätzlich; von jedem Protokoll gilt die zuletzt bearbeitete Fassung. Auf dem Handy gelöschte Protokolle (Papierkorb oder endgültig) blendet das Archiv aus und zeigt sie mit „Gelöschte zeigen“.

Gut zu wissen:

- Alte Sicherungsdateien können im Ordner liegen bleiben. Von jedem Protokoll wird immer die zuletzt bearbeitete Fassung gezeigt.
- Protokolle, die am Handy gelöscht wurden, fehlen in der neuesten Sicherung. Das Archiv blendet sie aus; mit **„Gelöschte zeigen“** sind sie weiter einsehbar.
- Einzelne Dateien lassen sich auch einfach ins Fenster ziehen (geht auch in Firefox, dort aber ohne automatisches Ordner-Einlesen).
- Die Daten liegen nur im Browser dieses PCs. **„Archiv leeren“** entfernt sie dort; die Dateien im OneDrive-Ordner bleiben unberührt.
- Tastatur: ↑/↓ in der Tabelle und im Protokoll blättern, Enter öffnet, Esc zurück, `/` springt in die Suche, ←/→ blättert Fotos.

## Abgleich über eigenen Gitea-Server (optional)

Wer einen eigenen Gitea-Server hat, kann Protokolle, Zählerstände, Anlagenkatalog, Fotos und Messgeräte automatisch zwischen seinen Geräten abgleichen (z. B. Handy und Tablet). Jede Person trägt ihren **eigenen** Server und ihr **eigenes** Repository ein – in der App ist nichts fest eingestellt. Ohne Einrichtung bleibt alles wie bisher nur auf dem Gerät.

1. In Gitea ein **privates** Repository anlegen (oder ein vorhandenes nehmen, z. B. das von „Arbeitstag“ – die Protokolle landen in einem eigenen Ordner).
2. Gitea → Profilbild → **Einstellungen → Anwendungen → Token generieren**, Berechtigung **repository: Lesen und Schreiben**.
3. Am Server CORS für die Adresse der App freigeben (`app.ini`, Abschnitt `[cors]`, Methoden `GET,HEAD,POST,PUT,OPTIONS`), Gitea neu starten.
4. In der App auf der Startseite unter **„Abgleich über eigenen Gitea-Server“ → Einrichten**: Server-Adresse, Repository (`besitzer/name`), Ordner (Standard `messprotokolle`) und Token eintragen, **Verbinden**.

Ablage im Repository: `<ordner>/protokolle/<id>.json` je Protokoll, `<ordner>/fotos/<id>.jpg` je Foto, `<ordner>/geraete.json`.

Gut zu wissen:

- Abgeglichen wird beim Öffnen, kurz nach jeder Änderung, alle 5 Minuten und sobald wieder Netz da ist. Das Wolken-Symbol oben zeigt den Stand; Antippen gleicht sofort ab.
- Wurde dasselbe Protokoll auf zwei Geräten geändert, gilt die zuletzt gemachte Änderung. Endgültig gelöschte Protokolle kommen nicht von anderen Geräten zurück.
- Ein Protokoll, das gerade offen ist, wird erst nach dem Schließen vom Server aktualisiert.
- Fotos, die kein Protokoll mehr verwendet (z. B. nach endgültigem Löschen), merkt der Abgleich in `<ordner>/fotos-unbenutzt.json` vor und entfernt sie erst nach 30 Tagen vom Server. Wird ein Foto in der Zeit wieder verwendet, bleibt es. In der Versionsgeschichte des Repositorys bleiben ältere Stände ohnehin erhalten.
- **Ältere Fassungen vom Server:** In der Ansicht eines Protokolls listet dieser Knopf alle unterschiedlichen Stände aus der Versionsgeschichte (mit Anzahl der Punkte und Fotos), zeigt, welche Punkte abweichen, und stellt einen Stand samt Fotos wieder her.
- Vordrucke werden nicht abgeglichen. Das Token bleibt nur im Browser und ist nicht in der Sicherung enthalten. Exportieren als zusätzliche Sicherung bleibt sinnvoll.

## An Kollegen weitergeben

Einfach die Adresse schicken. Jeder installiert die App wie oben beschrieben.

## Updates einspielen

1. Neue Dateien von Claude erhalten.
2. Im Repository (bzw. auf dem Server) die alten Dateien durch die neuen ersetzen (*Add file → Upload files*, gleiche Namen überschreiben).
3. Beim nächsten Öffnen mit Internet erscheint in der App **„Neue Version verfügbar – Neu laden“**. Protokolle, Fotos, Messgeräte und Vordrucke bleiben dabei erhalten.

Die Versionsnummer steht ganz unten auf der Startseite.
