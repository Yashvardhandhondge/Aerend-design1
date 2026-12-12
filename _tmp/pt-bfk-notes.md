# Bud før kjøkken i Ærend Partner – arbeidsnotater (kilde: _tmp/pt-bfk0.txt, 7263 linjer, klassen fra linje 3975)
Sikkerhetskopi: `Ærend Partner (før bud før kjøkken).dc.html`.

## Logikken (linjenumre i kilden)
si 4351 · O(kode) 4352 · patch(kode, p) 4353 · faneFor 4358 · etterFlytt(o) 4360 · veileder(ny, prep, klar) 4371 (ut(etikett, tone, tittel, tx, kode, cta); toner mint/rust/gul/ro; bv = klar.find(budVenterMin && bud)) · tid(min) 4394 · lovet(o) 4395 · flytt(kode, stadium, tx, angre) 4396 (felles: FELLES_HANDLING + fellesServer, så simFelles(stadium)) · kundeblikk(o) 4406 (gir «Navn · linje») · FELLES_HANDLING 4463 · fellesServer 4464 · simFelles(til) 4472 (bruker S.bud.noor som Kari; T(2500)/T(8000) ved 'klar', T(5000)/T(9000) ved 'hentet') · nullstillFlyt 4485 (this._lag()) · avvikVis 4491 · avvikLukk 4492 · demoHandling 4574 · trengerListe 4683 · kort(o) 4701 (budtx 4705, 4761) · turOvSett 4888 · turKapitlerDef 4895 · demoRader 5183/5260 · renderVals 5209/5225 · budNeste 5249–5306 · fellesVals 5326 · kjøkken 5351 · hentingVals 5371 · arkVals 6924.
Ordre: kode, felles, stadium (ny/prep/klar/hentet/paavei/levert/utlevert/avvist), type ('HENT' = henter selv), delivery_actor ('partner' = egen levering), bud (nøkkel i S.bud: navn, eta, tekst), budVenterMin, hylle, lovet, ekstra, sett, usettSek, kunde. this.M = aerend-ordre.js (server.handle/hendelse/status/reset, AVVIK, statusVed). state.finnerBud, state.ordreStatus.

## Design
- `o.cp` = courier_progress ('assigned' | 'en_route_pickup' | 'at_pickup' | 'none'), bare i Partner. Serveren får aldri courier_accept / courier_arrived_store fra Partner: ordrestatusen går received → preparing → ready → out_for_delivery (store_handover_courier fra ready er lov).
- `o.sokSteg` (0/5/10/12), `o.sokEgen` (butikken sendte selv til Ærend-bud), `o.nyTid` (kunden fikk 18:24–18:34), `o.selvSpurt`.
- Bud: S.bud.kari / leah / siri legges til ved oppstart.
