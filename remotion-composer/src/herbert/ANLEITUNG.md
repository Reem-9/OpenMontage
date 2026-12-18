# Herbert-Vorlage (Hochformat 9:16)

Fertige Vorlage fuer TikTok/Shorts im Herbert-Stil: Titelkarte mit Hook,
Ich-Sicht-Szenen aus Standbildern (Wackeln, Zoom, Schwenk, Kopfdreh),
Puls-Meter mit Herzschlag (gruen bis rot, roter Rand ab ca. 130),
farbige Untertitel je Sprecher, Herbert (goldene Banane) in jeder Szene und
die feste Schlusskarte "Was wuerdest du tun?" mit Signature Sound.
Alles gratis, keine bezahlten Dienste noetig.

## Neue Geschichte
1. `src/herbert/geschichte.ts` oeffnen und Texte, Szenen, Puls und Untertitel aendern.
2. Eigene Bilder (1080x1920) nach `public/herbert/bilder/` legen und den Dateinamen in der Szene eintragen.
3. Optional: fertige Sprachaufnahme nach `public/herbert/sounds/` legen und bei `sprachspur` eintragen.

## Ansehen und Rendern (im Ordner remotion-composer)
- Vorschau: `npm start`, dann links "HerbertVideo" anklicken
- Video: `npx remotion render src/index.tsx HerbertVideo out/herbert.mp4`
- Andere Geschichte ohne Code-Aenderung: `--props=meine-geschichte.json` mit `{"geschichte": {...}}`

## Platzhalter neu erzeugen
`python3 herbert-werkzeuge/platzhalter.py` (Bilder) und `python3 herbert-werkzeuge/sounds.py` (eigene Sounds).
