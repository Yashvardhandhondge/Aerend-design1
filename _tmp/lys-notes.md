# Ærend Kunde Lys – arbeidsnotater

Fil: `Ærend Kunde Lys.dc.html`. For skripting: kopier til `kunde-lys-work.dc.html` (ASCII), arbeid der, flytt tilbake (copy_files move).
Original (urørt): `Ærend Kunde Bergen.dc.html`; lesekopi `_tmp/kb-orig.txt`. Linje i original = Lys-linje − 2 (mal og logikk før `lys(n)`-hjelperen ~23376), − 4 (etter).

## Verktøy
- `_tmp/lys-engine.js`: `E = new Function(src)()`; `E.lys(L, [{from,to,surf:'ull',keep:[[a,b]]}], {holeSurf:{navn:'keep'|'hvit'|...}})` → {log,stats}; `E.outline(L,a,b,maxLen)`.
  Kjente svakheter: stablede seksjoner får ring+skygge (fjern etterpå), elementer over foto må ofte i keep, hull (`{{ }}`) må følges til logikken, tomler i velgere er egne statiske span-er.
- `_tmp/lys-audit.js` (lastes i forhåndsvisningen): `__setup()`, `__fit()`, `__sk(px)`, `__audit(label)` → console (get_webview_logs). Hvit tekst over glidende tommel gir falske funn.
- Skjermbilde: show_html → steg: `const s=document.createElement('script'); s.src='_tmp/lys-audit.js?'+Date.now(); s.onload=()=>{__setup(); …}`; `A=window.__aeKBLive`; `A.gaaNaa('skjerm')`, `A.aapneKat(i)`, `A.setState({sheet:'adresse'})`, `A.aiKurvApne('Claude','normal')`, `A.aapneProduktIButikk(A.PRODUKTER[0])`, `A.setState({gaveSide:{id}})`, `A.setState({bpNavn})`. Hold kodesteg korte (7 s grense).
- **Skydans (nov. 2026):** paletten er byttet fra Ull til Skydans (2a i `Ærend Lys Fargevarianter.dc.html`, OKLCH med fjord 218°/mint 170°/glød 40°). Ull = #F7FBFD, dis = #E7F5FA, mint-dis = #D4FBEB, glød-dis = #FFEAE1, tittel #03313C, brød #142226, sekundær #4B5E64, dempet #627276, mint-tekst #046850, glød-tekst #A63B0E, kanter/skygger i fjord-rgba. Faste `rgba(245,243,239,…)` på lyse flater, `#EAF2F2` og `#E3F7EF` i logikken er byttet med Skydans-verdiene; `--am-*` lys-tone også. Sikkerhetskopi: `Ærend Kunde Lys (før Skydans).dc.html`. Generator for variantene: `_tmp/fv-gen.js`.
- Paletten: `--lys-*` på `[data-tlf]`. Logikk: `'var(--lys-…)'`, eller `this.lys('navn')` når verdien går til SVG-attributt (stroke/fill).

## Seksjoner (linjenumre i Lys-filen)
moteButikk 3545–3875 · butikk 3876–4407 · hurtig 4409–4745 · agent 4746–5400 · sok 5402–5575 · utforsk 5736–5982 · kategori 6180–6495 · kurv 6497–6787 · meg 7706–7943 · aiKurv 8328–8454 · ordrer 8455–8513 · feed 8733–8787 · fav 8789–8879 · konto 8881–8941 · visSheet 9048–9501 · arkAapent 9503–9569 · visProdukt 9571–9661 · kVisArk 9912–10632 (arkLys 9914–10140, arkMork 10141–10631) · bp 11030–11134

## Runde 1 (ferdig)
Palett + tittel · Kassen · aiKurv · Produktarket · Butikk (BK) · Mote/Gave-butikk · Butikkprofil · Kategori (restaurant, gaver, mote) · ark: adresse, nyAdresse, levering, hjelp (alle undervisninger), info, betaling.

## Runde 2 – status
- FERDIG: 6 arkmork. Rammen er tonestyrt: `data-arktone="{{ kArkTone }}"` + `--am-*`-variabler (helmet); `kArkTone` settes i `kVals` (`lysArk`); `radMork(rader, type, lys)`. Liga/slikPoeng/billett/premieVilkaar = fjord. `aiTilbudVals`/`aiBanner` er alltid lyse nå.
- Motor: `E.logikk(L, [{from,to}], {})` oversetter fargeliteraler i logikk etter nøkkelnavn (rapport; « ? » = ukjent nøkkel → hånd). `E.metoder(L, re)` lister metoder.
- NB: linjenumre under er utdaterte (mal +2, logikk +~20). Finn på nytt med søk (`<sc-if value="{{ erSok }}"` osv.).
- Forhåndsvisningen lastes på nytt når filen lagres → injiser audit-skriptet på nytt.
- FERDIG også: 7 Søk · 8 Meg (Poeng-kortene + nivå/liga/billett-radene står mørke med fjord-bunn) · 9 Ordrer/Favoritter/Konto.
- FERDIG også: 10 Utforsk/feed · 11 Ægil-chat/Hurtig · Hjem-tekst (mal).
- FERDIG: alt i runde 2, også varselsenteret (vsAapent) og Hjem-teksten. Kunde Bergen verifisert byte-lik før/etter.
- Lesekopien `_tmp/kb-orig.txt` er slettet; lag ny med copy_files ved behov.
- GJENSTÅR: ingenting planlagt · flytt til «Ærend Kunde Lys.dc.html» · CLAUDE.md.

## Runde 2 (opprinnelig plan)
6 arkmork (ordre, sprak, varslinger, aegilInnst, bio, budchat, utfPose, ai*; gave/gaveProd etter prinsippet) · 7 Søk · 8 Meg · 9 Ordrer/Favoritter/Konto · 10 Utforsk/feed (bruker `#g-*`-ikoner linje 5753–5758 → `-l`-varianter finnes) · 11 Ægil-chat/Hurtig · Hjem: sekundærtekst rgba(255,255,255,.5–.66) → .82.
Husk: `lys = !erD` i `aiTilbudVals` → `true`, og `aiBanner(…, lys)` for D-kallene.

## Usikkert / latt stå
- Varm glød bak produktbildet i produktarket (data-prodlys).
- Tilbudskortene i Butikk (kremfarget, allerede lyse).
- visGammelSpesial- og display:none-blokkene i Butikk (vises ikke).
- «Ukens utstilling» (dreieskiven) står som fjord-scene i mote/gave-butikk; i Kategori · Mote står scenen rett på ull.
- Merker over foto («Bergensk», «Populær i Bergen») fikk mint-dis/glød-dis.
- Liker-knapp i butikkprofil-innlegg: likt = glød-dis med glød-hjerte.

- Runde 2: Tweaks-arket inne i Ægil-chatten (twArkAapent) er latt mørkt (demoverktøy). Ægil-chattens skrivefelt og kurvstripe står som fjord. Face ID-/app-bytte-overleggene står mørke.
