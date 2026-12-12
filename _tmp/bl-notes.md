# Ærend Bud · lys modus (Skydans) – arbeidsnotater

Kilde (mørk): `_tmp/ba.txt` (Bud før lys modus). Bygg: `_tmp/bl-bygg.js` (kjør som Partner: `await new AF('h', src)({readFile, saveFile, log})`), konfig `_tmp/bl-konfig.json`, ut `bud-lys-work.dc.html` → kopieres til `Ærend Bud.dc.html`.

Forskjeller fra Partner:
- Siden er lys i begge (`bg` = Skydans-gradient): `hullFlate {'=bg':'page','=bgBunn':'page'}`; `kortHvit/glassArk/knappBg/flate/kortGlass/turKortBg/geoKortBg` = 'hvit' (lyse allerede i dagmodus).
- `arkBg` (mørke listeark) og `feiringBg` → hvitt kort via `ekstraNokler` + `__SKF`.
- Kart er `tving … som: 'keep'` (8 beholdere + tilbudskartet); `r.keepR` gjør at hull i keep-soner (kart, kvLab, omrOvLab) hoppes over i `__sky`.
- Nattmodus: effektiv modus beregnes i `renderVals` (lys && !natt).
- Tett mørkt glass (alfa ≥ .8) rett på siden regnes som fjordflate (motor: `tett-glass`).
- Mint tekst på mint flate fra logikken oversettes (kontrast).

Kontroll (`_tmp/bl-audit.js`, `A = window.__aeBudLive`): av, på vakt, tilbud (enkelt/stablet), etappe 0–6, summary, inntekt, profil, support, AI, avslutt, utbetal nå, vaktmål, 17 arktyper, onboarding 0–6, storvær, omvisning, AI-tilbud. Gjenstående funn er falske (ikon med 14 % fyll, sveipe-piler på grønn knapp).
