# Ærend Partner · lys modus (Skydans) – arbeidsnotater

Mål: mørk (dagens fjord-glass, uendret) + lys (Skydans) i samme fil `Ærend Partner.dc.html`, med bryter. Arbeidsfil: `partner-lys-work.dc.html` (ASCII). Kilde (mørk): `_tmp/pa.txt` (kopi av Partner før lys modus; mal linje 111–2941, logikk fra 2943).

## Rørledning
`_tmp/pl-bygg.js` (kjør: `await new AF('h', src)({readFile, saveFile, log})`, AF = AsyncFunction) gjør alt:
1. Felles lapper i B: bryter i topplinja (`data-modusbryter="topp"`, før AI-knappen), «Utseende»-kort øverst i Innstillinger (`data-modusbryter="innst"`, `modM`/`modL`), `#b-merke-flat` bruker `--ae-flat`, login får `data-behold-mork`.
2. Motor `_tmp/pl-engine.js` + bibliotek `_tmp/pl-lib.js` (S: mapTx/mapSvg/mapBg/mapBd/mapSh/bgKind/sterk/KORT/DIS) lager lys mal L fra B. Flater: page → fjord (omgjort) / hvit (lys i begge) / sterk (oransje, mint, gull, bilde: urørt) / keep. Fjord-kort på siden → hvitt kort; nestet fjord → dis; glass → fjord-tint; hvit tekst → blekk.
3. `_tmp/merge.js` fletter B+L → klasser `mk*` (`<style data-modus-vars>` før `</helmet>`), `html[data-ae-modus]`.
4. Logikk: `_farge0`, `state.farge/fargeMal` (NB: `state.modus` er drift/butikk), `modusSett(m, e)`, `modusVals(st)`, `__sky(v)` (kjøretid: oversetter fargeverdier fra renderVals etter `__lys`, tabeller `__SKT` nøkkel→kategori t/b/d/s/v, `__SKP` tekst↔bakgrunn-par, `__SKK` knapper som forblir fjord/sterke, `__SKH` toppnøkler som hoppes over). Lager: `localStorage['aerend.partner.modus.v1']`. Tweak `fargemodus` (Visning).
5. Konfig i `_tmp/pl-konfig.json`: behold (sc-if-blokker som forblir fjord), tving [{linje: 'tekst som finnes på linja', som: 'sterk'|'keep'|'kort', pluss}], hullFlate {nøkkel: 'sterk'|'hvit'}, knapp [], aldri [], ekstraNokler {nøkkel: 'tb…'}, hoppOverTopp [], fellesLapper/lysLapper/logikkLapper [{finn, erstatt}], css [].

Fjord i begge moduser (keep): splash, topplinja, login, demo-panel, omvisningslaget, toast, utviklervisning.

## Kontroll
`_tmp/pl-audit.js` i forhåndsvisningen: `__pfit(.56)`, `__psk(px)` (rull), `__paudit(label)` (kontrast → console), `__psamle()` (samler verdier inn i `window.__pS`).
App: `A = window.__aePartnerLive`; `A.modusSett('lys')`; `A.setState({modus:'drift'|'butikk', rolle:'Kasse'|'Kjøkken'|'Henting', fane:'ny'|'lages'|'klar'|'hentet', bSkjerm:null|'meny'|'bilder'|'tider'|'enheter'|'tilgang'|'innst'|'feed'|'komponer'|'kampanje'|'poser'|'tilbud'|'premier'|'oppgjor'|'innsikt'|'support'|'chat'|'autodrift'})`; `A.bmApne('tilbud'|'pose'|'innlegg')`; ark via `A.setState({ark:{type:…}})`.

## Status
- FERDIG og flyttet på plass (412 regler, 0 flagg). Sikkerhetskopi `Ærend Partner (før lys modus).dc.html`. Frittstående laget på nytt. CLAUDE.md oppdatert.
- Kontrollert i lys med `__paudit` (0 funn): Kasse (ny/aktiv/klar/hentet), Kjøkken, Henting, Autodrift, Butikk-hub og alle undersider, bm-arkene, ~45 arktyper, onboarding 0–8, leveringsvisning, Trenger deg, bannere, omvisning.
- Ikke åpnet (kaster uten riktig data): ark ansatt, innlos, justering, kampPubliser, port. Bruker samme radmarkup som de kontrollerte.
- Regler lagt til underveis: nøytral svart beholdes; fjord-knapper (onClick, 40–64 px, sentrert) og egne chatbobler beholdes; lyse fullskjermsflater = side; rene fjordfarger i skjemafelt → #EDF5F9; objekter med `bg` = fjord-gradient hoppes over i `__sky`; bannere = keep.
