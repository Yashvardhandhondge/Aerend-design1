# Bud før kjøkken i Ærend Bud – arbeidsnotater (kilde: _tmp/bud-bfk0.txt = Bud før endringen, 3988 linjer)
Sikkerhetskopi: `Ærend Bud (før bud før kjøkken).dc.html`. Klassen starter linje 2276, data-props står på linje 2275.

## Malen (linjenumre i kilden)
- 804 statusbrikken `{{ modusTx }}` (+ modusDot).
- 919–1007 erPaa. 942–949 kortet «FRA ÆREND AI» (946: «Ingen tok tilbudet innen 5 min. Samme vilkår som alle andre — først til mølla.»). 958–978 kortet «Venter på neste tilbud» (onClick ventTilbud, class mkr).
- 1010–1071 erTilbud. 1031 merkelappen LEVER (`kartKundeAdr`, `kartKundeStrok`). 1034 merkeraden (AUTOPILOT: `<span style="border-radius:999px;padding:4px 9px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:800;letter-spacing:.05em;">`). 1038 sum + ring (`ringFjordC`, `ringOff`, `ned`, container mk1w, «SEK» mk9). 1042 LEVERES `{{ tilbud.vindu }}`. 1045 rad A «Hent kl. {{ tilbud.henting }}». 1046 rad B `{{ tilbud.drop }}` / «Lever {{ tilbud.vindu }}». 1048–1049 betSegmenter. 1057–1060 kortet «Tilbudet gikk til et annet bud» (mk22, knapp mk24). 1061–1064 «Autopilot tok turen» (1062 infoboks, 1063 Slipp bruker knappBg/glassKant/knappSh/tekst/ctaH, Kjør = mk25). 1068 Avslå-knappen (rust).
- 1073–1204 erLive. 1086 rutebrikker (`visRute`, `rute[].bd/.tx`, mk29). 1095 «Start navigasjon» (naviger). 1101 «Kunden ser» på kartet. 1108–1111 flisene. 1113–1119 erHent: 1114–1117 raden MATEN, 1118 linjen armedTx (mk2n). 1122 gul rad (mk2q, tekst mk2r, ikon mkj). 1151–1154 erLever. 1192 CTA (visCtaTrykk). 1196–1201 raden Naviger/Ring/Butikk/Problem.
- 1237–1264 erSummary: 1252–1261 kortet (mk41), 1262 «Klar for neste tur» (nesteFn).
- 1666–2016 ark: 1670 hode med kryss (lukkArk), 1672 arkTekst, 1673–1683 arkErProblem, 2009 arkRader, 2011–2014 fot (visArkSek/arkSek/arkSekFn, visArkCta/arkCta/arkCtaFn).
- 2028–2037 arket fra serveren (kodebrikken vises bare når `avvikErFeil` = http 422).
- 2245–2271 utviklervisningen (2253 «Kansellert · refunderes», 2266 «Betalt»).

## Logikken
- 2293 state. 2301–2320 componentDidMount (2303 `this.S = S`; 2313 S.tilbud.enkelt lappes fra O.ORDRE; 2319 tikk: ned, slippSek).
- 2377 si, 2381 ark, 2382 lukk. 2628 tilbudObj, 2629 aktivBetaling, 2630 nyttTilbud (ned: 42), 2632 erFelles, 2640 avvikVis, 2641 avvikLukk, 2649 godta, 2656 avslaa (ned: 42), 2657 neste, 2666 levert, 2683 fraSummary, 2695 demoHandling.
- 3093 renderVals (renderVals0 → turVals → ankVals → modusVals → __sky når lys). 3110 modus, 3121 butikkSer, 3122 kundenSer, 3123–3125 kundeStatus*, 3139 demoRader, 3170 AI-tilbud, 3176–3182 tilbudsutregning, 3186 kartKunde*, 3187 `tilbud: t`, ringOff (/42), 3190 slipp/beholdAuto/nesteTilbud (ned: 42), 3193 rute, 3197 cta/armedTx, 3198 naviger, 3204 ventTx, 3206 avvik, 3207 kunde*, 3236–3238 summary.
- 3418/3428 navigasjonsklokka (S.NOW.klokke). 3818 ankVals, 3830 ankTweak. 3835 arkVals: `A(o)`; hvitt ark = arkErProblem/arkErMic/arkErDor; 3882 «Hva er galt?».

## Valg
- Tekstene i O.AVVIK og S.tilbud lappes ved oppstart i Bud (`bfkSeed`), ikke i aerend-ordre.js / bud-seed.js. Partner bruker de samme tekstene og får sin egen prompt. Da trengs ikke aerend-mods-*.js på nytt.
- `this.S` blir en kopi med sumBet/sumLinjer som tar med `redning`.
- «Gi tilbake turen»-lenken: samme oppbygning som Avslå-knappen, men nøytralt glass (ingenting nytt i glød).
