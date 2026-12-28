# 旅 Giappone · 9–22 Maggio 2027

PWA personale, offline-first, per il viaggio in Giappone (andata e ritorno Milano Malpensa).
Dark/minimal, pensata per una mano sola su iPhone (Safari → Condividi → **Aggiungi a schermata Home**).

## Installazione
- **iPhone**: apri il sito GitHub Pages in Safari → Condividi → *Aggiungi a schermata Home*.
- **Android**: ogni push su `main` compila l'APK con GitHub Actions e lo pubblica nelle
  [*Releases*](../../releases/latest) (`Giappone.apk`). Scaricalo dal telefono e aprilo; la prima volta Android
  chiede di consentire l'installazione da browser/File. Gli aggiornamenti si installano sopra la versione
  precedente senza perdere i dati (chiave fissa `android/app/giappone.keystore`).

## Programma
Il programma completo 9–22 maggio (Tokyo 5 notti · Hakone in ryokan · Kyoto 4 notti con Nara · Osaka 3 notti con Himeji e Kobe)
è incluso nell'app e anche qui, per leggerlo o importarlo:
- [`itinerario/giappone-2027-programma.md`](itinerario/giappone-2027-programma.md) — da leggere
- [`itinerario/giappone-2027-programma.json`](itinerario/giappone-2027-programma.json) — da importare (Dati → Importa Backup JSON)
- [`media/giappone-2027-pitch.mp4`](media/giappone-2027-pitch.mp4) — il pitch del viaggio in video (verticale, 75 s)

Ogni tappa ha fascia (mattina/pomeriggio/sera), orario, priorità (imperdibile/opzionale), costo stimato a persona,
come arrivarci, uscita della stazione, percorso a piedi, focus cibo e note. Il programma si genera da `js/data.js`.

## Novità v3
- **Home pulita** con conto alla rovescia e menu **≡** in alto a destra; **▶ Inizia viaggio** apre la modalità viaggio (programma giorno per giorno, barra in basso).
- **Spese condivise** (stile Settle Up) per due persone: chi paga, a metà / solo per uno / su misura, ¥ ed €, saldo e «Salda il debito», statistiche e confronto con la stima del programma. **Dettatura a voce** («cena sushi 8400 yen pagato da me a metà»). I due telefoni si allineano mandandosi un codice (anche offline).
- **Attività prenotate**: tutte le cose da prenotare in un'unica pagina, con stato, orario, codice e link. **Promemoria alle 7:00 ora del Giappone** il giorno dell'attività: notifica sull'app Android, eventi nel Calendario (.ics) su iPhone.

## Funzioni
- **Itinerario giornaliero** 9–23 Maggio: barra dei giorni in basso, card per tappa con orario, categoria (Visita · Passeggiata · Ristorante · Spostamento), nome IT/EN + 日本語, uscita stazione, percorso a piedi, focus cibo (proteine nobili), checkbox "Fatto".
- **Mappa** Leaflet + OpenStreetMap (resa scura) con i marker numerati del giorno e l'hotel della notte.
- **Editing completo**: aggiungi / modifica / elimina / riordina tappe; coordinate da "lat, lng", link Google Maps, GPS o tocco sulla mappa.
- **Azioni rapide**: "Google Maps" (indicazioni a piedi o con i mezzi) e "Giapponese" (schermo intero ad alto contrasto per tassisti e personale).
- **Logistica & Prenotazioni**: voli andata/ritorno e alloggi per città (check-in/out, uscita stazione, link).
- **Pitch**: scheda *Pitch*, una presentazione animata a schermo intero costruita dai dati del viaggio (con voce facoltativa).
- **Storia e curiosità**: scheda breve per ogni luogo e piatto, offline, con lettura ad alta voce.
- **Backup**: esporta/importa JSON (scheda *Dati*). Tutti i dati vivono in `localStorage` del dispositivo.

## Struttura
```
index.html          shell dell'app
manifest.json       manifest PWA
sw.js               service worker (app shell offline + cache tessere mappa)
css/style.css       stile dark/minimal
js/app.js           logica (store, render, form, mappa, backup)
js/data.js          programma del viaggio 9–22 maggio
js/guide.js         schede «Storia e curiosità»
js/pitch.js         pitch animato del viaggio
js/expenses.js      spese condivise e dettatura
js/bookings.js      attività prenotate e promemoria
itinerario/         programma in Markdown e JSON
media/              video del pitch
vendor/leaflet/     Leaflet 1.9.4 locale (funziona offline)
icons/              icona SVG + PNG 180/192/512 (apple-touch-icon)
android/            app Android (WebView) che include i file web sopra
.github/workflows/  build automatica dell'APK
```

## Note
- Le tessere della mappa vengono salvate mentre le visualizzi: apri ogni giornata con il Wi-Fi prima di uscire.
- Modificare `js/data.js` cambia solo i dati del **primo avvio** (o dopo "Ripristina dati di esempio").
- Dopo un aggiornamento del codice, chiudi e riapri l'app per caricare la nuova versione (aggiorna `VERSION` in `sw.js` a ogni rilascio).
