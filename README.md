# PPS Lens – KI-Foto-Coach (Repo lens-app) · v22

> **Neu in v24 (Eric 04.12.):** Tab-Titel der Startseite „PPS Lens – dein KI-Guide für bessere Bilder“, folgt der Sprache (8 Sprachen, `src/lib/titel.ts`). Auch og:title, Beschreibung und Manifest-Name. Unterseiten (Verlauf, Anmelden …) behalten ihren Titel.

> **Neu in v23 (Eric 04.12.: Handy-Leiste wie Scout v21, PPS UI-Standard v4):** Auf dem Handy (unter 640 px) steht unten eine feste Leiste: KI-Bewertung · Look-Studio · **Foto** (gelber Knopf in der Mitte, öffnet die Foto-Auswahl; abgemeldet → Anmelden) · Verlauf · Konto. Der Umschalter oben ist auf dem Handy ausgeblendet. Neue Dateien: `src/components/unten-leiste.tsx`, `src/components/lens-leiste.tsx`, `src/lib/modus.ts`. Am Desktop unverändert.

> **Neu in v22 (Eric 04.12., PPS UI-Standard v3 wie Scout v20):** Kopfleiste mit App-Marke (Lens-Icon 44/34 px, „Lens“ dunkel, ProPhotoSkills-Logo daneben bzw. auf dem Handy mit „by“ darunter), großer gelber Titel unten entfällt, alle Abstände zwischen Kästen 20 px. Kopfleiste 61 px (Handy 51 px). Service-Worker-Cache pps-lens-v22.

> **Neu in v21 (Eric 01.12., „Scout ist Chef“):** Kopfleiste so niedrig wie Scout (Logo 28/22 px), Abstand nach oben wie Scout,
> Kopfblock kompakter (Titel 48/40 px, Text 13 px, engerer Zeilenabstand), Version unten dezent statt gelbem Schild.
>
> **Neu in v20 (Eric 01.12.: „alle Apps so wie Scout“):** Aussehen nach PPS UI-Standard v1 (Brain 15_PPS_CI/UI).
> Kopf im Raster: links Lens-Icon + gelbes „Lens“ + Satz-Feld (erklärt, was Lens kann, 8 Sprachen, Schlüssel `start.about`),
> rechts der Umschalter KI-Bewertung / Look-Studio (gelbe Fläche, aktiv schwarz). Eine Rundung 12 px, Knöpfe 8 px,
> dunkle Fußzeile mit gelber Versions-Marke „Lens v20“. Funktionen unverändert. Service-Worker-Cache `pps-lens-v20`.
>
> **Neu in v18:** „Mit Google anmelden“ ist eingeschaltet (Anmelden und Registrieren). Gleiche E-Mail = gleiches Konto,
> Kauf über Digistore hängt an der E-Mail. Vor dem Hochladen in Supabase „Web Login“ Google aktivieren und
> `https://lens.prophotoskills.workers.dev/**` als Redirect-URL eintragen (Brain 1_web/28_scout/ANLEITUNG_google-login_v1.md).
> In der Android-App bleibt der Knopf aus (android-schalter googleLogin).

Die App PPS Lens von ProPhotoSkills: Foto wählen, von der KI bewerten lassen, Verlauf ansehen.
Namen wie PPS Books: Repo **lens-app** (wie books-app), Cloudflare-Worker **lens** → https://lens.prophotoskills.workers.dev (wie books → books.prophotoskills.workers.dev). Tor = Repo/Worker **lens-gate** (wie books-gate).
Gleicher Aufbau wie PPS Books (Repo `books-app`): TanStack Start + React + Tailwind + lucide, läuft auf Cloudflare Workers.
Aussehen hell wie Books (gelber PPS-Kopf, Heli-Hintergrund, weiße Karten).

## Was die App kann (MVP)
- **Anmelden / Registrieren / Passwort vergessen** mit dem Konto aus „Web Login“ (gleiches Konto wie web und Books)
- **Einwilligung** vor dem ersten Foto (Text + Version, wird im Tor gespeichert, widerrufbar)
- **KI-Coach**: Foto wählen oder hineinziehen → EXIF wird im Browser gelesen, das Foto auf max. 1600 px **neu gezeichnet**
  (dabei fallen GPS, Seriennummer und alle anderen Metadaten weg) → erst bei „Bewerten lassen“ geht es an das Tor
- **Bildrechte** bestätigen (Pflicht), Vorschaubild im Verlauf nur auf Wunsch
- Ergebnis: Punktzahl, 4 Kategorien mit Begründung, Fazit, 3 Tipps, passender Look, Raster (Drittel-Regel, Goldener Schnitt), EXIF-Zeile
- **v2 – Grafiken**: Markierungen im Foto (Feld `markers` vom Tor ab v3, nummeriert, grün Stärke / rot Problem / gelb Hinweis),
  Histogramm und pixelgenaue Anzeige ausgefressener Lichter / abgesoffener Tiefen (im Browser berechnet),
  Note in Worten, Stärke und größter Hebel, Merksatz, Tipps mit Link zur PPS-Lektion, Skill-Radar + Notenverlauf im Verlauf
- **v5 – Recht + App**: Seiten `/datenschutz` (Datenschutz-Hinweise PPS Lens) und `/nutzungsbedingungen` – ENTWURF, Anwalt prüft;
  verlinkt aus Einwilligung, Bildrechte-Haken, Registrieren und Fußzeile. Installierbar (PWA): Lens-Icon, `site.webmanifest`,
  Service Worker `public/sw.js` (nur eigene statische Dateien, nie Tor/Supabase), Offline-Seite, Knopf „App installieren“ bzw. iPhone-Anleitung
- **Kontingent**: Free 3 / Pro 300 im Monat (aus dem Tor), Upgrade-Link MemberAbo nur im Browser
- **Verlauf**: Liste, Detail, einzeln löschen, alle löschen, **Meine Daten herunterladen** (JSON), Einwilligung widerrufen
- 8 Flaggen: KI antwortet in allen 8 Sprachen; App-Texte vorerst Deutsch + Englisch (andere zeigen Englisch)

Noch nicht: Presets, Community/Challenges, Lernpfade, Android-Hülle.

## Hängt ab von
- Tor **lens-gate** (Brain `1_web/25_lens-gate`): Build-Variable `VITE_LENS_GATE_URL`, sonst https://lens-gate.prophotoskills.workers.dev
  Im Worker muss `ALLOWED_ORIGINS` die Adresse dieser App enthalten (z. B. `https://lens.prophotoskills.workers.dev,http://localhost:5173`).
- Supabase „Web Login“: Adresse der App als Redirect-URL eintragen (Authentication → URL Configuration).

## Google-Play-Regel (wie Books)
In einer späteren Android-Hülle kein Kaufknopf und keine Links zu Digistore – der MemberAbo-Link erscheint nur im Browser.

## Befehle
- `npm install` – einmal
- `npm run dev` – lokal ansehen (http://localhost:5173)
- `npm run build` – so baut auch Cloudflare

## v6 – Google-Play-Fassung (Android-Schalter)
- `src/lib/android-schalter.ts`: was in der Android-App (Hülle lens-android) ausgeblendet ist – MemberAbo, Wort „KI-Coach“, „App installieren“, Lektion-Links. Im Browser ändert sich nichts. Wieder einschalten: Wert auf `false`.
- App erkannt an `window.Capacitor` oder „PPSLensAndroid“ im User-Agent (`src/lib/app-umgebung.ts`). Kauf-Hinweise erscheinen erst, wenn sicher „Browser“ feststeht – in der App blitzt nichts auf.
- „Bewertung melden“ unter jeder KI-Bewertung (Mail an Support, Google-Regel für KI-Inhalte).
- Neue Seite `/konto-loeschen` (Google Play: Konto-Löschung in der App + als Web-Adresse), verlinkt im Verlauf („Deine Daten“) und in der Fußzeile.

## v7 – Korrektur
- `public/sw.js`: Cache-Name `pps-lens-v7` (in v6 stand versehentlich noch `pps-lens-v5`, Eric 26.11.). Regel: bei jeder neuen Fassung `WEB_VERSION` **und** `CACHE` hochzählen. Sonst wie v6.

## v8
- Startseite: Fehlt die Einwilligung oder ist das Kontingent leer, steht die Karte jetzt direkt beim Foto (vorher nur ganz oben, Knopf blieb ohne Grund grau – Eric 26.11.). Cache `pps-lens-v8`, Web v8.
- v9: Fußzeile „Lens v9“ statt „Web v9“ · Plan/Kontingent als Kasten oben rechts · Fotoauswahl gesperrt mit Hinweis, solange die Zustimmung fehlt oder das Kontingent leer ist (Eric 26.11.).
- v10: Foto-Bereich zeigt immer, was los ist: Zustimmungs-Karte, Kontingent leer (+ Datum, ab wann wieder), Fehler mit „Erneut versuchen“ oder die Fotoauswahl (Eric 26.11.).
- v11: App-Texte in allen 8 Sprachen · Cookie-Hinweis immer (Analytics nur mit GA_ID + „Akzeptieren“), „Cookie-Einstellungen“ in der Fußzeile · „Mit Google anmelden“ vorbereitet, Schalter `src/lib/login-optionen.ts` (aus) (Eric 26.11.).
- v12: Vorschaubild-Wahl einmal vorneweg (in der Zustimmung): „Mit Vorschau“ oder „Ohne Bild“, statt Haken bei jedem Foto; änderbar im Verlauf unter „Deine Daten“ (`src/lib/vorschau.ts`) (Eric 26.11.).
- v13: meldet nach dem Anmelden 1× am Tag an Supabase, dass das Konto Lens genutzt hat (Browser/Android) – `src/lib/besuch.ts`, Umbau Konto & Zugang Schritt 5. Datenschutz-Seite ergänzt (Stand 28.11.2026).
