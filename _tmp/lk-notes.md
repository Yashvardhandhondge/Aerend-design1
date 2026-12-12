# Levende kart på Sporing · arbeidsnotater (linjenumre i _tmp/kb.txt, kopi tatt før endringene)

Masterprompt: _tmp/aerend-sporing-levende-kart-masterprompter.txt · spec: _tmp/aerend-live-tracking-map-spec.txt
Sikkerhetskopi: Ærend Kunde Bergen (før levende kart).dc.html

## Mal
- 7941–7952 toppstripe: tilbake, pille (7947 «LIVE»-etikett, 7948 `{{ spStadieNavn }}`), hjelp.
- 7954–7962 tidsblokk `data-speta`: 7958 etikett med glød-prikk, 7959 `{{ spEta }}` (font-size `spEtaStor`), 7961 `spVisMin`-brikke (hvit pille).
- 8291–8322… `spPaaVei`: beholder top 126, høyde 450, `transform:{{ spTilt }}`; `sjoGlPaa` → kartkort (left 14, top 10, 362×420, radius 28, overflow hidden) med `canvas[data-spgl="2"]`.
  Overlegg i kartkoordinater: ringer ved hjem (54,330, 28 px), butikkmerke (292,22, 22 px), butikketikett (236,6), Fisketorget (176,84), Torgallmenningen (112,150), Lille Lungegårdsvann (116,288), hjem-etikett (88,368) «Nygårdsgaten 5 · hjem», målestokk (14,400) «200 m» = 40 px, boksen (238,290, bredde 110: «Ankommer om», `spNedtelling`, stolpe `spNedPst`, `spKmIgjen` km igjen).
  Ægil: 8311–8316 sykkel (`data-spkur`, 76×76, offset-anchor 50% 88%, offset-path, animation kjor 14s, img bike.png med `hopp`), 8317–8322 bil (86×56, anchor 50% 92%, van.png).
  Rute (kart-px): M300 70 C300 110 280 136 250 150 C215 166 195 186 180 204 C165 230 150 244 118 256 C88 268 74 300 68 340. Butikk (300,70), hjem (68,340). 5 m per px.
- Reserve uten WebGL (`sjoGlAv`) rundt 8378 har egen «Ankommer om»-boks.

## Logikk
- `spKartInit` 16809–17339: uniforms 16820 (`uProg` = andel av ruten som er kjørt, buelengde), main 17191 (`vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; AA = 0.7 / uDpr;`), rutefarger 17011–17021 (17018 = ruten bak), vignett/dis 17297–17299 bruker p/uRes, uniformliste 17311, teksturer 1024² (17312–17336, RP på 17322), `c._sp = { gl, pr, U, kart: true, tA, tB, kur: null }`.
- `spKartTegn` 17340–17354: leser `[data-spkur]`-animasjonen for `uProg`.
- `startSporing` 24054 (auto: 9 s per stadie via `_sp`), `settStadie` 24068, `startSpTick` 24070 (forceUpdate hvert sekund på sporing).
- Sporingsverdiene: `sporingVals` ca. 24481–24560 (`spNedtelling`, `spKmIgjen`, `spPaaVei: !hent && s === 2`, `spTilt`, `spBil/spSykkel`).
- `liveData` 24238 (levende knapp utenfor Sporing, egen mm:ss, START = [1080, 780, 540, 0]) er en annen flate.
