// Generert: innebygde moduler for frittstående utgave (import() fungerer ikke i én fil). Kilde: bud-seed.js, geo-mock.js, support-mock.js, aerend-ordre.js, samtale-mock.js

window.__AE_MOD = window.__AE_MOD || {};

window.__AE_MOD['./bud-seed.js'] = (() => {
// Ærend Bud — seed data. One truth for every screen. Time frozen at 18:00, mandag 07.09.
const NOW = { dag: 'mandag', dato: '07.09', klokke: '18:00', min: 18 * 60, solnedgang: '20:12', vaer: 'regn' };

const bud = {
  navn: 'Kari', etternavn: 'Nordvik', kjoretoy: 'El-sykkel', verifisert: '3. mars 2026', sprak: 'nb', utbetaling: 'Vipps',
  grenser: { maksKm: 4, minKr: 95, omrader: ['Bergenhus', 'Årstad'], stabling: true, autopilot: false },
  telefon: '•• 47 21', epost: 'kari@…', id: 'B-2841', paaVaktSiden: '16:00'
};

const vakt = { tjent: 618, turer: 5, tips: 60, maal: 1200, timer: 2.0 };

const nesteTime = {
  hoy: { omrade: 'Bergenhus', tid: '17–19', tekst: 'Bergenhus 17–19: vanligvis 28 % mer å tjene, turer hvert 6.–8. minutt', tillit: 'høy', grunnlag: 'Basert på 9 mandager' },
  lav: { omrade: 'Årstad', tid: '19–21', tekst: 'Årstad 19–21: kan bli litt bedre enn nå, usikkert', tillit: 'lav', grunnlag: 'Basert på 3 mandager · regn gjør det usikkert' }
};

// Tilbud. betaling: grunn · avstand · stabling · venting · vaer
const tilbud = {
  enkelt: { id: 'T1', koder: ['Æ-42K'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Nygårdsgaten 5', dropStrok: 'Sentrum', tilHenting: 1.2, tur: 3.4, henting: '18:05', vindu: '18:12–18:22', betaling: { grunn: 78, avstand: 28, stabling: 0, venting: 0, vaer: 12 }, kode: true },
  stablet: { id: 'T2', koder: ['Æ-42K', 'Æ-43L'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Nygårdsgaten 5 og Strømgaten 12', dropStrok: 'Sentrum · 900 m mellom', tilHenting: 1.2, tur: 4.6, henting: '18:05', vindu: '18:12–18:30', betaling: { grunn: 108, avstand: 42, stabling: 24, venting: 0, vaer: 12 }, kode: true },
  autopilot: { id: 'T3', koder: ['Æ-44M'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Lars Hilles gate 20', dropStrok: 'Sentrum', tilHenting: 1.2, tur: 2.9, henting: '18:20', vindu: '18:28–18:38', betaling: { grunn: 78, avstand: 22, stabling: 0, venting: 0, vaer: 12 }, kode: false }
};
const sumBet = b => b.grunn + b.avstand + b.stabling + b.venting + b.vaer;

// Aktiv tur
const tur = {
  kode: 'Æ-42K', kode2: 'Æ-43L', butikk: 'Torgboden', butikkAdr: 'Fisketorget 3', hylle: 'B', hylle2: 'C',
  kunde: 'Didrik', adresse: 'Nygårdsgaten 5', etasje: '3. etasje', dorlinje: '3. etasje · ring på Hansen · inngang bak',
  inngangsbilde: true, forrigeNotat: 'Porten står åpen til 21. Heisen er treg — ta trappa.', samtykke: true,
  kunde2: 'Ingrid', adresse2: 'Strømgaten 12', dorlinje2: '2. etasje · ingen dørklokke · bank på',
  klarKl: '18:05', ankomstKl: '18:03', ventegrense: 3, ventetillegg: 12, bevis: 'kode', pin: '4729',
  vareLinjer: [['2×', 'Fiskesuppe'], ['1×', 'Skalldyrsuppe']], vareLinjer2: [['1×', 'Dagens suppe'], ['1×', 'Hjemmelaget brød']]
};

// Dagens leverte turer (5). linjer summeres til sum; tips separat.
const historikk = [
  { kode: 'Æ-31K', butikk: 'Torgboden', strok: 'Nordnes', kl: '16:22', km: 2.1, linjer: { grunn: 78, avstand: 16, stabling: 0, venting: 0, vaer: 12 }, tips: 0, takk: true },
  { kode: 'Æ-33R', butikk: 'Torgboden', strok: 'Møhlenpris', kl: '16:51', km: 3.0, linjer: { grunn: 78, avstand: 26, stabling: 0, venting: 12, vaer: 12 }, tips: 0, takk: false },
  { kode: 'Æ-34T', butikk: 'Søstrene Hagelin', strok: 'Sentrum', kl: '17:14', km: 1.6, linjer: { grunn: 78, avstand: 14, stabling: 0, venting: 0, vaer: 12 }, tips: 30, tipsFra: 'Ola', takk: true },
  { kode: 'Æ-35V + Æ-36X', butikk: 'Torgboden', strok: 'Sentrum · 2 stopp', kl: '17:38', km: 3.8, linjer: { grunn: 108, avstand: 34, stabling: 24, venting: 0, vaer: 12 }, tips: 30, tipsFra: 'Marte', takk: true, stablet: true },
  { kode: 'Æ-38Z', butikk: 'Godt Brød', strok: 'Bergenhus', kl: '17:55', km: 1.2, linjer: { grunn: 78, avstand: 12, stabling: 0, venting: 0, vaer: 12 }, tips: 0, takk: false }
];
const sumLinjer = l => l.grunn + l.avstand + l.stabling + l.venting + l.vaer;
// 106 + 128 + 104 + 178 + 102 = 618 = vakt.tjent

const forrigeUke = { problem: { kode: 'Æ-27P', dato: 'onsdag 02.09', type: 'wrong_order', valg: 'take_anyway', kompensasjon: 25, tekst: 'Feil ordre · tok den med · kompensasjon 25 kr' } };
const igaar = { dag: 'søndag 06.09', tjent: 540, turer: 4, tips: 45, timer: '3,5 t', vaer: 'opphold' };
const vaktsammendrag = {
  regnfredag: { dag: 'fredag', tjent: 986, turer: 8, tips: 120, takk: 3, timer: '5,0 t', vaer: 'Regn hele kvelden · værtillegg på alle turer', beste: 'Bergenhus 17–19' },
  roligTorsdag: { dag: 'torsdag', tjent: 412, turer: 3, tips: 0, takk: 1, timer: '3,0 t', vaer: 'Opphold', beste: 'Ingen tydelig beste time' }
};

const inntekt = {
  dag: 618, uke: 3940, maned: 14210, tipsUke: 260, tipsManed: 980,
  ukeDager: [['mandag', 618, 5, true], ['søndag', 540, 4, false], ['lørdag', 1120, 9, false], ['fredag', 986, 8, false], ['torsdag', 412, 3, false], ['onsdag', 264, 2, false]],
  utbetalinger: [
    { tekst: 'Utbetalt 1 240 kr til Vipps', naar: 'i går 04:00', status: 'utbetalt', kr: 1240 },
    { tekst: 'I dag · til Vipps 04:00 i morgen', naar: 'venter', status: 'venter', kr: 618 },
    { tekst: 'Utbetalt 986 kr til Vipps', naar: 'fredag 04:00', status: 'utbetalt', kr: 986 }
  ],
  besteDag: 'lørdag · 1 120 kr · 9 turer', eksport: 'Årsoppgave 2026 · PDF'
};

const milepaeler = { naadd: { antall: 100, dato: '28. august' }, neste: 500, totalt: 214 };

const dorprofiler = [
  { adresse: 'Nygårdsgaten 5', samtykke: true, linje: '3. etasje · ring på Hansen · inngang bak', kode: '1978', notat: 'Porten står åpen til 21. Heisen er treg — ta trappa.' },
  { adresse: 'Strømgaten 12', samtykke: false, linje: '2. etasje · ingen dørklokke · bank på', kode: null, notat: 'Eget notat: parkér sykkelen ved sykkelstativet, ikke i porten.' }
];

const problemer = [
  { id: 'stengt', navn: 'Butikken er stengt', konsekvens: 'Vi ringer butikken og varsler kunden. Du får betalt for turen ut.', bildeHint: 'Ta bilde av inngangen så vi ser at det er mørkt', utfall: 'Butikken svarte ikke · ordren er kansellert · kunden refundert', linje: { navn: 'Tur ut · butikk stengt', kr: 60 } },
  { id: 'feil', navn: 'Feil ordre i posen', konsekvens: 'Butikken får beskjed nå. Du velger om du tar den med eller venter på riktig.', bildeHint: 'Ta bilde av posen og lappen', utfall: null, valg: [['take_anyway', 'Ta den med', 'Kunden får beskjed og velger · du kjører nå'], ['wait_for_correct', 'Vent på riktig', 'Ca. 8 min · ventetillegg fra 3 min']], linje: { navn: 'Kompensasjon · feil ordre', kr: 25 } },
  { id: 'svarer', navn: 'Kunden svarer ikke', konsekvens: 'Vi ringer og sender SMS. Etter 8 minutter kan du sette igjen — kode-ordrer går alltid tilbake til butikken.', bildeHint: null, utfall: 'Ingen svar etter 8 min', linje: { navn: 'Retur til butikk · kode-ordre', kr: 45 } },
  { id: 'adresse', navn: 'Feil adresse', konsekvens: 'Vi bekrefter adressen med kunden via relé. Ruten oppdateres.', bildeHint: null, utfall: 'Kunden bekreftet: Nygårdsgaten 5B · 60 m lenger fram', linje: { navn: 'Omvei · feil adresse', kr: 8 } },
  { id: 'skade', navn: 'Skade på varene', konsekvens: 'Turen lukkes og du beholder betalingen. Kunden får ny levering eller refusjon.', bildeHint: 'Ta bilde av skaden i posen', utfall: 'Turen er lukket · betalingen er beskyttet', linje: { navn: 'Tur · skade meldt', kr: 118 } }
];

const offline = { ko: [{ hva: 'Skann av Æ-42K', ts: '18:04' }, { hva: 'Dørnotat · Nygårdsgaten 5', ts: '18:19' }] };

// Oversettelser (B1) — kun etiketter og fraser. Tall, koder, adresser, tider og statusord oversettes ikke.
const T = {
  nb: { tjent: 'Tjent nå', tips: 'tips', paaVakt: 'På vakt', avVakt: 'Av vakt', paaOppdrag: 'På oppdrag', godta: 'Godta', avslaa: 'Avslå', hent: 'Hent', ankommet: 'Ankommet', skann: 'Skann', lever: 'Lever', levert: 'Levert', bevis: 'Bevis', problem: 'Problem', ring: 'Ring', naviger: 'Naviger', butikkenSer: 'Butikken ser', kundenSer: 'Kunden ser', kodeKreves: 'kode kreves', ventetillegg: 'Ventetillegg fra 3 min', hylle: 'Hylle', inntekt: 'Inntekt', forklar: 'Forklar', visOriginal: 'Vis original', notat: 'Kundens notat', dorlinje: 'Dør', grunn: 'Grunnlag', avstand: 'Avstand', stabling: 'Stabling', venting: 'Venting', vaer: 'Værtillegg', dag: 'Dag', uke: 'Uke', maned: 'Måned', mitt: 'Mitt mål', neste: 'Neste gode time' },
  pl: { tjent: 'Zarobione teraz', tips: 'napiwki', paaVakt: 'Na zmianie', avVakt: 'Po zmianie', paaOppdrag: 'W trasie', godta: 'Przyjmij', avslaa: 'Odrzuć', hent: 'Odbiór', ankommet: 'Jestem na miejscu', skann: 'Skanuj', lever: 'Dostawa', levert: 'Dostarczone', bevis: 'Potwierdzenie', problem: 'Problem', ring: 'Zadzwoń', naviger: 'Nawiguj', butikkenSer: 'Sklep widzi', kundenSer: 'Klient widzi', kodeKreves: 'wymagany kod', ventetillegg: 'Dodatek za czekanie od 3 min', hylle: 'Półka', inntekt: 'Zarobki', forklar: 'Wyjaśnij', visOriginal: 'Pokaż oryginał', notat: 'Notatka klienta', dorlinje: 'Drzwi', grunn: 'Podstawa', avstand: 'Dystans', stabling: 'Łączenie', venting: 'Czekanie', vaer: 'Dodatek pogodowy', dag: 'Dzień', uke: 'Tydzień', maned: 'Miesiąc', mitt: 'Mój cel', neste: 'Następna dobra godzina' },
  en: { tjent: 'Earned now', tips: 'tips', paaVakt: 'On shift', avVakt: 'Off shift', paaOppdrag: 'On a run', godta: 'Accept', avslaa: 'Decline', hent: 'Pick up', ankommet: 'Arrived', skann: 'Scan', lever: 'Deliver', levert: 'Delivered', bevis: 'Proof', problem: 'Problem', ring: 'Call', naviger: 'Navigate', butikkenSer: 'Store sees', kundenSer: 'Customer sees', kodeKreves: 'code required', ventetillegg: 'Waiting pay from 3 min', hylle: 'Shelf', inntekt: 'Earnings', forklar: 'Explain', visOriginal: 'Show original', notat: 'Customer note', dorlinje: 'Door', grunn: 'Base', avstand: 'Distance', stabling: 'Stacking', venting: 'Waiting', vaer: 'Weather supplement', dag: 'Day', uke: 'Week', maned: 'Month', mitt: 'My goal', neste: 'Next good hour' }
};
const notatOversatt = { pl: 'Brama otwarta do 21. Winda jest powolna — idź schodami.', en: 'The gate is open until 21. The lift is slow — take the stairs.' };

return { NOW, bud, vakt, nesteTime, tilbud, sumBet, tur, historikk, sumLinjer, forrigeUke, igaar, vaktsammendrag, inntekt, milepaeler, dorprofiler, problemer, offline, T, notatOversatt };
})();

window.__AE_MOD['./geo-mock.js'] = (() => {
// Ærend — felles geo-mock for appene (speiler panelets «Områder»-modul, admin/geo-data.jsx).
// Appene leser bare: placement_state, zone_id, courier_zone_eligibility og coverage. De regner aldri ut sone selv.
const ZONES = {
  bergenhus: { id: 'bergenhus', navn: 'Bergenhus', status: 'active', hours: '08–23', fee: 29, naboer: ['arstad', 'laksevag'], butikker: 6 },
  arstad: { id: 'arstad', navn: 'Årstad', status: 'active', hours: '09–22', fee: 29, naboer: ['bergenhus', 'fana'], butikker: 3 },
  fana: { id: 'fana', navn: 'Fana', status: 'active', hours: '10–21', fee: 39, naboer: ['arstad'], butikker: 2 },
  laksevag: { id: 'laksevag', navn: 'Laksevåg', status: 'draft', hours: '10–22', fee: 39, naboer: ['bergenhus'], butikker: 0 },
};
const zone = (id) => ZONES[id] || null;

// store_location (partner-appen) — nøkkel = org.nr uten mellomrom, som i Partner-onboardingen
const STORE_PLACEMENT = {
  '918234551': { placement_state: 'placed', zone_id: 'bergenhus', pin: 'Bryggen 15', cell: '-3,-3', confidence: 0.99, kandidater: null },
  '918234578': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg', pin: 'Damsgårdsveien 40', cell: '-8,8', confidence: 0.96, kandidater: null },
  '915887226': { placement_state: 'needs_review', zone_id: null, pin: null, cell: null, confidence: 0.61, kandidater: [['Torgallmenningen 8, gateplan', 'Inngang fra Torgallmenningen', '0,-1'], ['Torgallmenningen 8, 2. etasje', 'Kontor · ikke utsalg', '-1,0']] },
  '927003158': { placement_state: 'outside_region', zone_id: null, by: 'Stavanger', pin: 'Kirkegata 2', cell: null, confidence: 0.98, kandidater: null },
};
const placement = (orgnr) => STORE_PLACEMENT[(orgnr || '').replace(/\s/g, '')] || null;
// Server løser pin → sone. Mock: gateplan-kandidat i Bergenhus, ellers venter.
const resolvePin = (cell) => ({ '0,-1': { placement_state: 'placed', zone_id: 'bergenhus' }, '-1,0': { placement_state: 'placed', zone_id: 'bergenhus' }, '-3,-3': { placement_state: 'placed', zone_id: 'bergenhus' }, '-8,8': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg' } }[cell] || { placement_state: 'placed', zone_id: 'bergenhus' });

// courier_zone_eligibility (bud-appen)
const COURIER = {
  'K-101': { homeZone: 'bergenhus', eligible: [['bergenhus', 'home', null], ['arstad', 'adjacent', null], ['fana', 'auto_extended', '12.09']], optOut: [] },
};
const KILDE = { home: 'hjemme', adjacent: 'nabo', auto_extended: 'utvidet', approved: 'godkjent av Ærend' };
// Hjemmeområde fra adresse/kart-trykk (server). Mock: alt i sentrum → Bergenhus.
const resolveHome = (tekst) => { const t = (tekst || '').toLowerCase(); const id = /nesttun|minde|landås|årstad/.test(t) ? 'arstad' : (/fana|rådal|nordås/.test(t) ? 'fana' : (/laksevåg|damsgård|loddefjord/.test(t) ? 'laksevag' : 'bergenhus')); return { homeZone: id, adjacent: ZONES[id].naboer.filter(n => ZONES[n].status === 'active') }; };
// Går på vakt i celle → server svarer om budet er kvalifisert der
const checkOnline = (courierId, zoneId) => { const c = COURIER[courierId]; if (!c) return { ok: false, code: 'NOT_ELIGIBLE' }; if (c.eligible.some(e => e[0] === zoneId) && !c.optOut.includes(zoneId)) return { ok: true, zone_id: zoneId }; const nabo = c.eligible.some(e => ZONES[e[0]].naboer.includes(zoneId)); if (nabo && ZONES[zoneId].status === 'active') { c.eligible.push([zoneId, 'auto_extended', 'i dag']); return { ok: true, zone_id: zoneId, extended: true }; } return { ok: false, code: 'NOT_ELIGIBLE', zone_id: zoneId }; };

// coverage (kunde-appen): adresse → celle → butikker som når cellen. Mock: adressetekst → dekning.
const coverage = (adresse) => {
  const t = (adresse || '').toLowerCase();
  if (/åsane|ulset|nyborg|tertnes/.test(t)) return { covered: false, cell: '-1,-9', waitlisted: false };
  if (/nesttun|paradis|skjold/.test(t)) return { covered: false, cell: '5,8', waitlisted: false };
  const z = /fana|rådal/.test(t) ? ZONES.fana : (/solheim|danmarksplass|minde|landås/.test(t) ? ZONES.arstad : ZONES.bergenhus);
  return { covered: true, zone_id: z.id, paused: z.status === 'paused', pausedUntil: z.pausedUntil || null, fee: z.fee, eta: z.id === 'fana' ? '35–45 min' : '25–35 min', stores: z.butikker };
};
const WAITLIST = new Set();
const waitlist = (cell) => { WAITLIST.add(cell); return { ok: true }; };
const pauseZone = (id, until) => { const z = ZONES[id]; if (z) { z.status = 'paused'; z.pausedUntil = until; } };
const resumeZone = (id) => { const z = ZONES[id]; if (z) { z.status = 'active'; delete z.pausedUntil; } };

// ARB-nøkler (EN default, NB) for alt nytt i appene
const ARB = {
  partner: { geo_pickup_q: 'Er dette hentestedet, eller henter budene et annet sted?', geo_pin_q: 'Er dette riktig hentested?', geo_pin_yes: 'Ja, stemmer', geo_two_found: 'Vi fant to adresser som ligner', geo_placed_chip: 'Leverer i {zone}', geo_waiting: 'Vi jobber med å åpne {area} – du får beskjed når det er klart.', geo_outside: 'Ærend er ikke i {city} ennå. Vi sier fra når vi kommer.', geo_pickup_setting: 'Hentested', notif_ready: 'Butikken din er klar i {zone}', notif_paused: 'Levering pauset i {zone} til {until}', notif_opened: '{zone} er åpnet' },
  courier: { geo_from_q: 'Hvor kjører du fra?', geo_home_result: 'Hjemmeområdet ditt er {zone}. Du får også oppdrag i {adjacent}.', geo_consent: 'Posisjon brukes bare mens du er på vakt. Nøyaktig posisjon bare under levering.', geo_areas: 'Områdene dine', geo_optout: 'Ikke gi meg oppdrag her', geo_online_in: 'På vakt · {zone}', geo_checking: 'Du er i {zone}. Vi sjekker om du kan få oppdrag her.', geo_extended: 'Du kan nå ta oppdrag i {zone}.', geo_denied: '{zone} er ikke åpen for deg ennå.', notif_new_area: 'Nytt område åpent nær deg: {zone} · {count} butikker' },
  customer: { geo_not_covered: 'Vi leverer ikke hit ennå.', geo_tell_me: 'Si fra når dere gjør det', geo_told: 'Vi sier fra.', geo_now_covered: 'Vi leverer nå til {area}.', geo_paused: 'Midlertidig pauset · til {until}' },
};

return { ZONES, zone, STORE_PLACEMENT, placement, resolvePin, COURIER, KILDE, resolveHome, checkOnline, coverage, WAITLIST, waitlist, pauseZone, resumeZone, ARB };
})();

window.__AE_MOD['./support-mock.js'] = (() => {
// Ærend — felles support-mock for appene (speiler panelets admin/support-data.jsx).
// Samme ordrenumre på tvers: Æ-40H, Æ-42K, Æ-33R, AE-3207. Appene viser bare det serveren svarer;
// tak, frister, bestridelsesvindu og SLA-er kommer herfra (agent_config), aldri fra skjermen.
const CONFIG = {
  ackMinutes: 30, reopenMinutes: 15, disputeWindowHours: 48,
  refundEta: { stripe: '2–5 virkedager', vipps: 'vanligvis samme dag' },
  feedCleanText: 'publiseres normalt innen ett minutt', feedHoldHours: 2,
  caps: { goodwillPerCase: 0, refundPerCase: 0 },
};
const NOW = Date.now();
let seq = 60;
const nyId = () => 'SC-10' + (seq++);

// support_case (server) — kunde ser status + svar, aldri agentmerking
const CASES = {
  'Æ-40H': { id: 'SC-1041', orderId: 'Æ-40H', type: 'missing_item', status: 'resolved', amount: 89, provider: 'vipps', reply: 'Rekene manglet i posen fra Torgboden, det så budet vårt allerede ved henting. Vi har refundert 89 kr til Vipps. Beklager bryderiet.', resolvedAt: 'torsdag 12:58' },
};
const caseFor = (orderId) => CASES[orderId] || null;
const ackText = () => 'Vi ser på det · svar innen ' + CONFIG.ackMinutes + ' min';
const statusText = (c) => {
  if (!c) return '';
  if (c.status === 'resolved') return 'Løst · ' + (c.amount ? c.amount + ' kr refundert' : 'svar fra Ærend');
  if (c.status === 'reopened') return 'Vi ser på det igjen · svar innen ' + CONFIG.reopenMinutes + ' min';
  return ackText();
};
const refundEta = (provider) => CONFIG.refundEta[provider] || CONFIG.refundEta.stripe;
const createCase = ({ orderId, type, source, text }) => {
  const c = { id: nyId(), orderId, type, source: source || 'customer', text: text || '', status: 'open', amount: 0, provider: 'vipps', createdAt: NOW };
  CASES[orderId] = c;
  return { ok: true, case: c, ack: ackText(), confirm: 'Vi har mottatt saken.' };
};
const reopen = (orderId, text) => {
  const c = CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' };
  if (c.status === 'reopened') return { ok: false, code: 'CASE_ALREADY_REOPENED', text: 'Saken er allerede gjenåpnet. Vi svarer innen ' + CONFIG.reopenMinutes + ' min.' };
  c.status = 'reopened'; c.reopenText = text || ''; return { ok: true, case: c };
};
// Demo: serveren løser saken (menneske godkjente i panelet)
const resolveDemo = (orderId, amount, provider) => { const c = CASES[orderId]; if (!c) return null; c.status = 'resolved'; c.amount = amount; c.provider = provider || c.provider; c.reply = amount ? 'Vi har refundert ' + amount + ' kr til ' + (c.provider === 'vipps' ? 'Vipps' : 'kortet ditt') + '. Beklager bryderiet.' : 'Takk for beskjed — vi har sett på saken.'; return c; };

// settlement_adjustment (partner) — Torgboden
const ADJUSTMENTS = [
  { id: 'ADJ-313', orderId: 'Æ-40H', caseId: 'SC-1041', amount: -89, status: 'proposed', evidence: 'Budets hentesjekkliste 12:23: «Reker 500 g» ikke funnet. Kunden refundert 89 kr.', disputeUntil: NOW + 47 * 3600e3, settlement: 'i morgen 04:00' },
  { id: 'ADJ-309', orderId: 'Æ-38F', caseId: 'SC-1036', amount: -60, status: 'disputed', evidence: 'Kunden meldte feil vare.', note: 'Kunden hentet feil pose selv i luka, vi har video.', settlement: 'frosset til Ærend har avgjort' },
  { id: 'ADJ-287', orderId: 'Æ-34B', caseId: 'SC-1004', amount: -49, status: 'applied', evidence: 'Hjemmelaget brød manglet.', disputeUntil: NOW - 5 * 24 * 3600e3, settlement: 'uke 38' },
];
const dispute = (id, note) => {
  const a = ADJUSTMENTS.find(x => x.id === id); if (!a) return { ok: false, code: 'NOT_FOUND' };
  if (a.status !== 'proposed') return { ok: false, code: 'ALREADY_DECIDED' };
  if (a.disputeUntil < Date.now()) return { ok: false, code: 'DISPUTE_WINDOW_PASSED', text: 'Fristen for å bestride er passert' };
  if (!note || !note.trim()) return { ok: false, code: 'REASON_REQUIRED' };
  a.status = 'disputed'; a.note = note.trim(); a.settlement = 'frosset til Ærend har avgjort'; return { ok: true, adjustment: a };
};
const fristText = (a) => { const h = Math.round((a.disputeUntil - Date.now()) / 3600e3); return h <= 0 ? 'Fristen er passert' : (h >= 24 ? Math.floor(h / 24) + ' d ' + (h % 24) + ' t igjen' : h + ' t igjen'); };
const ADJ_STATUS = { proposed: 'Foreslått', disputed: 'Bestridt · frosset', applied: 'Anvendt' };

// Agent G — screening før publisering (server). Rene innlegg → published, ellers hold / propose_reject.
const screen = (post) => {
  const t = (post.text || '').toLowerCase(), reasons = [];
  let outcome = 'clean';
  if (/\b(øl|vin|alkohol|drink|shots?|pils|hansa)\b/.test(t)) { outcome = 'propose_reject'; reasons.push('Alkoholreklame er forbudt i Norge. Fjern alkoholen, så kan resten publiseres.'); }
  if (/\bfør\b|\bspar\b|−\s?\d+\s?%|-\d+\s?%/.test(t) && !post.referansepris) { outcome = 'propose_reject'; reasons.push('«Før»-pris eller «spar» krever dokumentert laveste pris siste 30 dager. Produktet mangler referansepris.'); }
  const m = t.match(/(\d{2,4})\s?kr/); if (m && post.varePris && Number(m[1]) !== post.varePris) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Prisen i innlegget (' + m[1] + ' kr) er ikke lik produktets pris (' + post.varePris + ' kr). Rett produktprisen eller teksten.'); }
  if (post.type === 'tilbud' && !post.vare) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Tilbud må kobles til en vare i menyen din.'); }
  if (/!!|revolusjonerende|verdens beste|gratis/.test(t)) { if (outcome === 'clean') outcome = 'hold'; reasons.push('«' + (t.match(/!!|revolusjonerende|verdens beste|gratis/)[0]) + '» bryter ordreglene for feeden. Rolig språk publiseres raskere.'); }
  return { outcome, reasons, seconds: 20 + Math.floor(Math.random() * 30) };
};
const FEED_STATUS = {
  pending_review: 'Til gjennomgang · ' + CONFIG.feedCleanText,
  published: 'Publisert',
  held: 'Til gjennomgang · vi svarer innen ' + CONFIG.feedHoldHours + ' timer',
  rejected: 'Avvist',
};

// Saker på budets ordre (K-101). Budet ser bare «Håndtert av Ærend» — aldri beløp, aldri trekk.
const COURIER_CASES = {
  'Æ-33R': { id: 'SC-1047', type: 'Levert uten kode', status: 'closed', text: 'Kunden fikk bildet fra døra. Avklart.' },
};
const courierCase = (orderId) => COURIER_CASES[orderId] || (CASES[orderId] && CASES[orderId].source === 'courier' ? { id: CASES[orderId].id, type: 'Vare manglet ved henting', status: CASES[orderId].status, text: 'Ærend svarer kunden og ordner resten.' } : null);
const addContext = (orderId, text) => { const c = COURIER_CASES[orderId] || CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' }; if (!text || !text.trim()) return { ok: false, code: 'TEXT_REQUIRED' }; c.context = text.trim(); return { ok: true }; };

// ARB-nøkler (EN default · NB) for alt nytt i appene
const ARB = {
  customer: {
    case_ack: ['We’re on it · reply within {min} min', 'Vi ser på det · svar innen {min} min'],
    case_resolved_refund: ['Resolved · {amount} kr refunded', 'Løst · {amount} kr refundert'],
    case_resolved_reply: ['Resolved · reply from Ærend', 'Løst · svar fra Ærend'],
    case_reopened: ['Looking again · reply within {min} min', 'Vi ser på det igjen · svar innen {min} min'],
    case_not_resolved: ['Not resolved', 'Ikke løst'],
    case_received: ['We’ve received your case.', 'Vi har mottatt saken.'],
    refund_notice_title: ['{amount} kr refunded · {order}', '{amount} kr refundert · {order}'],
    refund_eta_card: ['To your card within 2–5 business days.', 'Til kortet ditt innen 2–5 virkedager.'],
    refund_eta_vipps: ['To Vipps, usually the same day.', 'Til Vipps, vanligvis samme dag.'],
    help_wrong_item: ['Wrong item', 'Feil vare'], help_never_arrived: ['Never arrived', 'Kom aldri'],
  },
  partner: {
    shortfall_sent: ['Ærend is handling the customer', 'Ærend håndterer kunden'],
    adjust_title: ['Cost adjustment proposed · {order}', 'Kostnadsjustering foreslått · {order}'],
    adjust_dispute: ['Dispute', 'Bestrid'], adjust_deadline: ['Dispute by {deadline}', 'Bestrid innen {deadline}'],
    adjust_window_passed: ['The dispute deadline has passed', 'Fristen for å bestride er passert'],
    adjust_frozen: ['Disputed · frozen until Ærend decides', 'Bestridt · frosset til Ærend har avgjort'],
    feed_pending: ['In review · normally published within a minute', 'Til gjennomgang · publiseres normalt innen ett minutt'],
    feed_published: ['Published', 'Publisert'],
    feed_held: ['In review · we reply within {hours} hours', 'Til gjennomgang · vi svarer innen {hours} timer'],
    feed_rejected: ['Rejected', 'Avvist'], feed_resubmit: ['Edit and resubmit', 'Endre og send på nytt'],
  },
  courier: {
    case_handled: ['Handled by Ærend', 'Håndtert av Ærend'],
    case_add_context: ['What I remember', 'Det jeg husker'],
    case_context_saved: ['Thanks — added to the case.', 'Takk, lagt ved saken.'],
    pickup_case_created: ['Reported to Ærend · the customer is being told', 'Meldt til Ærend · kunden får beskjed'],
  },
};

return { CONFIG, CASES, caseFor, ackText, statusText, refundEta, createCase, reopen, resolveDemo, ADJUSTMENTS, dispute, fristText, ADJ_STATUS, screen, FEED_STATUS, COURIER_CASES, courierCase, addContext, ARB };
})();

window.__AE_MOD['./aerend-ordre.js'] = (() => {
// Ærend — felles mock-ordre. Én autoritativ kilde for Ærend Kunde Bergen, Ærend Bud og Ærend Partner.
// Verdiene speiler det kunden ser i «Ærend Kunde Bergen» (kasse → sporing → levert). All tid er Europe/Oslo.
// Ærend Bud leser herfra og «regner aldri selv»: status settes bare via server() under.

const ORDRE = {
  id: 'Æ-42K',
  opprettet: '2026-09-17T17:42:00+02:00',
  tidssone: 'Europe/Oslo',
  butikk: { navn: 'Burger King', adresse: 'Bryggen 7', postnr: '5003', sted: 'Bergen', strok: 'Bryggen', bydel: 'Bergenhus', telefon: null },
  kunde: {
    fornavn: 'Didrik',
    adresseLabel: 'Hjem',
    gate: 'Nygårdsgaten 5',
    etasje: '3. etasje',
    postnr: '5015', sted: 'Bergen',
    strok: 'Møhlenpris', bydel: 'Bergenhus',
    // Slik kunden skrev den i kassen (label · gate, etasje)
    adresseVis: 'Hjem · Nygårdsgaten 5, 3. etasje',
    dornotat: 'Ring på hos Didrik',
    telefon: null // Ikke samlet inn i Ærend Kunde Bergen · se Gaps
  },
  leveringsmodus: 'levering', // 'henting' er utenfor budets scope
  delivery_actor: 'aerend_courier', // 'aerend_courier' | 'partner' · settes ved aksept
  linjer: [
    { id: 'l1', navn: 'Dobbel cheeseburger', antall: 1, pris: 149, tilvalg: [['Stor', 29], ['Sprøstekt bacon', 25], ['Litt chili', 0]], sum: 203 },
    { id: 'l2', navn: 'Crispy chicken', antall: 1, pris: 129, tilvalg: [['Standard', 0], ['Uten løk', 0]], sum: 129 },
    { id: 'l3', navn: 'Pommes frites, stor', antall: 1, pris: 59, tilvalg: [], sum: 59 }
  ],
  priser: { varer: 391, levering: 0, leveringRegel: 'Gratis over 300 kr', tips: 0, total: 391 },
  betaling: { metode: 'Vipps', referanse: 'Vipps · 412 34 567', status: 'betalt', budVis: 'Betalt i appen' },
  tid: { bestilt: '17:42', klarKl: '18:05', vindu: '18:12–18:22', levertKl: '18:11' },
  leveringskode: { type: 'pin', pin: '4831', kundeTekst: 'Vis denne til budet' },
  bud: { navn: 'Kari', kjoretoy: 'el-sykkel' },
  // Plassholder fra konfig — budlønnsmodellen er ikke endelig.
  opptjening: { grunn: 78, avstand: 28, stabling: 0, venting: 0, vaer: 12, kilde: 'config.courier_pay.placeholder' },
  avstand: { tilButikkKm: 1.2, turKm: 3.4 }
};
// Egen-levert ordre (delivery_actor = partner). Budet ser den aldri.
const ORDRE_EGEN = { id: 'Æ-46P', delivery_actor: 'partner', butikk: ORDRE.butikk, kunde: { fornavn: 'Live', adresseVis: 'Hjem · Strømgaten 12, 2. etasje', dornotat: 'Porten er åpen til 21', telefon: null }, linjer: [{ id: 'l1', navn: 'Crispy chicken', antall: 2, pris: 129, tilvalg: [['Standard', 0]], sum: 258 }], priser: { varer: 258, levering: 29, leveringRegel: 'Under 300 kr', tips: 0, total: 287 }, betaling: { metode: 'Vipps', status: 'betalt', budVis: 'Betalt i appen' }, tid: { bestilt: '17:48', klarKl: '18:05', vindu: '18:15–18:35' }, leveringskode: { type: 'pin', pin: '2264', kundeTekst: 'Vis denne til sjåføren' } };
// Konfig for egen levering (plassholdere). Serveren eier modus og logg.
const LEVERING = {
  gebyrKr: 29, estimatStandardMin: 20, radiusStandard: 'Samme som Ærend', paaminnelseMin: 8,
  modus: (s) => !s.can_self_deliver ? 'courier_only' : (s.suggest_self_delivery && s.suggest_courier ? 'per_order' : (s.suggest_self_delivery ? 'self_only' : 'courier_only')),
  modusTekst: { per_order: 'Dere velger per ordre', self_only: 'Dere leverer selv', courier_only: 'Ærend-bud leverer' },
  aktorTekst: { aerend_courier: 'Ærend-bud', partner: 'Vi leverer' },
  statuserPartner: ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_out_for_delivery', 'order_status_delivered'],
  avvik: { DELIVERY_MODE_REQUIRED: 'Minst én leveringsmåte må være på', COURIER_ALREADY_ACCEPTED: 'Et bud har allerede tatt ordren', DELIVERY_REASON_REQUIRED: 'Levert uten kode krever årsak' },
  arb: { delivery_actor_courier: 'Ærend-bud', delivery_actor_partner: 'Vi leverer', delivery_choose_self: 'Vi leverer selv', delivery_choose_courier: 'Send til Ærend-bud', delivery_on_the_way: 'På vei', delivery_delivered: 'Levert', delivery_delivered_no_code: 'Levert uten kode', delivery_switch_to_courier: 'Bytt til Ærend-bud', delivery_switch_to_self: 'Bytt til egen levering', delivery_reminder: 'Husk å markere på vei', settlement_delivery_income: 'Leveringsinntekt · Du beholder', customer_delivered_by: 'Leveres av' }
};
const sumOpptjening = o => o.grunn + o.avstand + o.stabling + o.venting + o.vaer;

// Felles ordrelivssyklus. Nøkkel = ARB-nøkkel. Visningstekst er bokmål.
const STATUSER = [
  { n: 1, key: 'order_status_received',          nb: 'Bestilling mottatt',     utloser: 'Kunden betaler',              bud: 'Ingenting ennå',                 kunde: 'Bekreftet',        kundeLinje: 'Bekreftelse med ordrenummer Æ-42K',                     partner: 'Ny ordre',     kl: '17:42' },
  { n: 2, key: 'order_status_preparing',         nb: 'Tilberedes',             utloser: 'Butikken aksepterer',         bud: 'Ordretilbud sendes til pool',    kunde: 'Tilberedes',       kundeLinje: 'Kokken hos Burger King leser den nå.',                 partner: 'Tilbereder',   kl: '17:44' },
  { n: 2.5, key: 'order_status_ready',              nb: 'Klar til henting',       utloser: 'Butikken markerer klar',       bud: 'Skjerm B viser «klar»',          kunde: 'Tilberedes',       kundeLinje: 'Klar · budet er på vei',                                 partner: 'Venter på bud', kl: '18:03' },
  { n: 3, key: 'order_status_courier_to_store',  nb: 'Bud på vei til butikk',  utloser: 'Budet aksepterer',            bud: 'Aktiv ordre, navigasjon',        kunde: 'Tilberedes',       kundeLinje: 'Budet er på vei til Burger King',                      partner: 'Bud tildelt',  kl: '17:52' },
  { n: 4, key: 'order_status_courier_at_store',  nb: 'Budet henter',           utloser: 'Budet ankommer',              bud: 'Hentesjekkliste',                kunde: 'Tilberedes',       kundeLinje: 'Budet henter bestillingen',                            partner: 'Bud er her',   kl: '18:01' },
  { n: 5, key: 'order_status_out_for_delivery',  nb: 'På vei til deg',         utloser: 'Budet bekrefter henting',     bud: 'Navigasjon til kunde',           kunde: 'På vei',           kundeLinje: 'På vei til deg · kommer 18:12–18:22',                   partner: 'Hentet',       kl: '18:05' },
  { n: 6, key: 'order_status_courier_arrived',   nb: 'Budet er fremme',        utloser: 'Budet ankommer adressen',     bud: 'Overlevering',                   kunde: 'På vei',           kundeLinje: 'Budet er fremme · vis koden 4831',                     partner: '–',            kl: '18:10' },
  { n: 7, key: 'order_status_delivered',         nb: 'Levert',                 utloser: 'Budet bekrefter levering',    bud: 'Opptjening',                     kunde: 'Levert',           kundeLinje: 'Levert · to minutter før tiden',                       partner: 'Fullført',     kl: '18:11' }
];
const statusVed = key => STATUSER.find(s => s.key === key);

// Butikkens kolonne fullt ut (Ærend Partner), inkl. statuser butikken utløser.
const PARTNER_KOLONNE = {
  order_status_received: 'Ny ordre: aksepter/avslå + estimert klargjøringstid',
  order_status_preparing: 'Aktiv ordre',
  order_status_ready: 'Venter på bud',
  order_status_courier_to_store: 'Bud tildelt · på vei',
  order_status_courier_at_store: '«Bud er her» + overlevering mot ordrenummer',
  order_status_out_for_delivery: 'Fullført for butikken',
  order_status_courier_arrived: '–',
  order_status_delivered: 'Fullført',
  order_status_picked_up: 'Hentet av kunden (Hent selv)',
  order_status_rejected: 'Avslått · kunden får beskjed',
  order_cancelled: 'Kansellert av kunden',
  courier_search: 'Finner bud · Ærend AI kontakter bud'
};

// «Hent selv»-gren: kunden henter, budet er aldri involvert. Kunden ser samme fire trinn.
const HENT_SELV = ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_picked_up'];
// Forundringspose-gren: aldri bud.
const POSE_GREN = ['bag_created', 'bag_purchased', 'bag_pickup_window', 'bag_picked_up'];

// Felles mock-katalog (butikkens varer i Æ-42K). Tilvalg: [navn, pris].
const KATALOG = [
  { id: 'bk1', kat: 'burger', navn: 'Dobbel cheeseburger', pris: 149, beskrivelse: 'To grillede karbonader, cheddar, sylteagurk og dressing.', allergener: ['gluten', 'melk', 'sennep'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk2', kat: 'burger', navn: 'Crispy chicken', pris: 129, beskrivelse: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling.', allergener: ['gluten', 'egg'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk3', kat: 'tilbehor', navn: 'Pommes frites, stor', pris: 59, beskrivelse: 'Nystekt og saltet. Kommer varm i egen pose.', allergener: [], tilvalg: {} }
];
// Kobling ordrelinje → katalog-id
const LINJE_KATALOG = { l1: 'bk1', l2: 'bk2', l3: 'bk3' };

// Kommunikasjonsmatrise: hver hendelse finnes i minst to apper. Kanal: status (in-app status), varsel (in-app push), whatsapp (via agent, utenfor appene).
const HENDELSER = [
  { id: 'order_created',           utloser: 'Kunde',   partner: 'Ny ordre · lyd på alle enheter',                  kunde: 'Bekreftet · Æ-42K',                         bud: '–',                                       kanal: 'status + varsel (partner)' },
  { id: 'order_accepted',          utloser: 'Butikk',  partner: 'Aktiv ordre · klargjøringstid satt',             kunde: 'Tilberedes · estimat',                      bud: 'Tilbud i pool',                           kanal: 'status' },
  { id: 'order_rejected',          utloser: 'Butikk',  partner: 'Avslått · årsak · «Kunden får beskjed»',          kunde: 'Avslått · refunderes',                      bud: 'Tilbud trekkes',                          kanal: 'status + varsel (kunde)' },
  { id: 'order_ready',             utloser: 'Butikk',  partner: 'Klar · venter på bud',                            kunde: 'Klar · budet er på vei',                    bud: 'Skjerm B: «klar»',                        kanal: 'status' },
  { id: 'courier_assigned',        utloser: 'Bud',     partner: 'Bud tildelt · ETA',                               kunde: 'Budet er på vei til butikken',              bud: 'Aktiv ordre',                             kanal: 'status' },
  { id: 'courier_at_store',        utloser: 'Bud',     partner: '«Bud er her» · overlevering',                     kunde: 'Budet henter bestillingen',                 bud: 'Hentesjekkliste',                         kanal: 'status + varsel (partner)' },
  { id: 'picked_up',               utloser: 'Bud',     partner: 'Fullført for butikken',                           kunde: 'På vei til deg · levende estimat',          bud: 'Navigasjon til kunde',                    kanal: 'status' },
  { id: 'delivered',               utloser: 'Bud',     partner: 'Fullført · oppgjør foreslått',                    kunde: 'Levert',                                    bud: 'Opptjening',                              kanal: 'status + varsel (kunde)' },
  { id: 'store_delayed',           utloser: 'Butikk',  partner: 'Ny klargjøringstid',                              kunde: 'Nytt estimat',                              bud: 'Nytt hentetidspunkt · ventetillegg',      kanal: 'status + varsel (kunde, bud)' },
  { id: 'item_out_of_stock',       utloser: 'Butikk',  partner: 'Vare meldt utsolgt',                              kunde: 'Vare mangler (håndtering → Gaps)',          bud: 'Sjekkliste oppdatert',                    kanal: 'status + varsel (kunde)' },
  { id: 'cancelled_before_pickup', utloser: 'Kunde',   partner: 'Kansellert · 422 ved aksept',                     kunde: 'Kansellert · refunderes',                   bud: 'Ordren fjernes (422)',                    kanal: 'status + varsel (partner, bud)' },
  { id: 'no_courier_found',        utloser: 'System',  partner: 'Finner bud · AI-forslag: WhatsApp til bud',       kunde: 'Finner bud',                                bud: 'WhatsApp fra Ærend AI (utenfor appen)',   kanal: 'status + whatsapp' },
  { id: 'courier_aborted',         utloser: 'Bud',     partner: 'Bud avbrøt · finner nytt bud',                    kunde: 'Finner nytt bud',                           bud: 'Tilbake til pool',                        kanal: 'status' }
];

// Agentmatrise: foreslå-for-godkjenning. Ingen agent endrer ordrestatus eller flytter penger.
const AGENTER = [
  { id: 'product_onboarding', navn: 'Produktonboarding',        hvor: 'Ærend Partner · Produkter · «AI-assistert import»',               foreslaar: 'Utkast til produkter fra Kassal.app (EAN) eller fritekst: navn, beskrivelse, kategori, bilde, prisforslag', godkjenner: 'Butikken, produkt for produkt',            aldri: 'Publiserer ingenting selv; utkast er aldri live' },
  { id: 'courier_comms',      navn: 'Budkommunikasjon (WhatsApp)', hvor: 'Status «Finner bud» i Ærend Partner og Ærend Kunde Bergen',          foreslaar: 'Kontakter tilgjengelige bud når ingen aksepterer; minner om skift',                                          godkjenner: 'Budet, ved å akseptere i Ærend Bud',  aldri: 'Tildeler aldri ordre; endrer aldri status' },
  { id: 'payout_sorting',     navn: 'Betalingssortering',          hvor: 'Ærend Partner · Oppgjør, og Ærends panel',                          foreslaar: 'Foreslåtte oppgjør til butikk og bud, periodisert',                                                          godkjenner: 'Ærend-teamet i panelet; butikken ser status', aldri: 'Utbetaler aldri; flytter aldri penger' },
  { id: 'ask_aerend_ai',      navn: 'Spør Ærend AI',               hvor: 'Ærend Kunde Bergen',                                               foreslaar: 'Finner produkter, butikker og feedinnlegg for kunden',                                                        godkjenner: 'Kunden, ved å bestille selv',           aldri: 'Legger aldri inn ordre på egen hånd' }
];
// Eksempel på et forslag med historikk (samme form i alle apper)
const FORSLAG_EKSEMPEL = { id: 'p-4471', agent: 'courier_comms', tekst: 'Send WhatsApp til 3 tilgjengelige bud i Bergenhus om Æ-42K', foreslaatt: '18:07', av: 'Ærend AI', status: 'foreslått', historikk: [{ kl: '18:07', hva: 'Foreslått av Ærend AI' }] };

// Budets handlinger → neste status. Alt annet er 422.
const OVERGANGER = {
  store_accept:              { fra: ['order_status_received'],            til: 'order_status_preparing' },
  store_reject:              { fra: ['order_status_received'],            til: 'order_status_rejected' },
  store_mark_ready:          { fra: ['order_status_preparing', 'order_status_courier_to_store', 'order_status_courier_at_store'], til: 'order_status_ready', idempotentFra: ['order_status_ready'] },
  store_handover_courier:    { fra: ['order_status_courier_at_store', 'order_status_ready'], til: 'order_status_out_for_delivery' },
  store_handover_customer:   { fra: ['order_status_ready'],               til: 'order_status_picked_up' },
  courier_accept:            { fra: ['order_status_preparing', 'order_status_ready'], til: 'order_status_courier_to_store' },
  courier_arrived_store:     { fra: ['order_status_courier_to_store', 'order_status_ready'], til: 'order_status_courier_at_store' },
  courier_confirm_pickup:    { fra: ['order_status_courier_at_store', 'order_status_ready'], til: 'order_status_out_for_delivery' },
  courier_arrived_customer:  { fra: ['order_status_out_for_delivery'],    til: 'order_status_courier_arrived' },
  courier_confirm_delivery:  { fra: ['order_status_courier_arrived'],     til: 'order_status_delivered' }
};

// Forretningskoder (HTTP 422). Hver har en egen skjermtilstand i Ærend Bud og en speiling hos kunden.
const AVVIK = {
  ORDER_ALREADY_CANCELLED:        { http: 422, budTittel: 'Ordren er kansellert', budTekst: 'Kunden avbestilte før du aksepterte. Ingenting å gjøre — kunden er refundert av Ærend.', budCta: 'Lukk', kunde: 'Kansellert', kundeLinje: 'Bestillingen er avbestilt. Beløpet refunderes til Vipps.', partner: 'Kansellert' },
  ITEM_OUT_OF_STOCK:              { http: 422, budTittel: 'Vare utsolgt etter betaling', budTekst: 'Meld hvilken vare. Saken går til Ærend, som svarer kunden og ordner refusjon eller erstatning. Du trenger ikke gjøre mer.', budCta: 'Send til Ærend', kunde: 'Tilberedes', kundeLinje: 'Vi ser på det · svar innen 30 min', partner: 'Ærend håndterer kunden' },
  NO_COURIER_FOUND:               { http: 200, budTittel: 'Finner bud', budTekst: 'Ingen bud aksepterte innen 5 min. Ærend AI foreslår å kontakte tilgjengelige bud via WhatsApp — du godkjenner.', budCta: 'Se forslaget', kunde: 'Tilberedes', kundeLinje: 'Finner bud · maten holdes varm', partner: 'Finner bud' },
  OFFER_ALREADY_TAKEN:            { http: 422, budTittel: 'Tilbudet er tatt', budTekst: 'Et annet bud tok dette et sekund før deg. Påvirker ikke tilbudene dine.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: null, partner: 'Bud tildelt (annet bud)' },
  ORDER_CANCELLED_BY_CUSTOMER:    { http: 422, budTittel: 'Kunden avbestilte', budTekst: 'Ordren ble kansellert før henting. Den fjernes fra listen din — du får betalt for kjørt distanse.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: 'Kansellert', kundeLinje: 'Bestillingen er avbestilt. Beløpet refunderes til Vipps.', partner: 'Kansellert' },
  STORE_DELAYED:                  { http: 200, budTittel: 'Butikken er forsinket', budTekst: 'Burger King melder 6 minutter ekstra. Ventetillegg fra 3 min.', budCta: 'OK', kunde: 'Tilberedes', kundeLinje: 'Litt forsinket · nytt estimat 18:18–18:28', partner: 'Forsinket' },
  CUSTOMER_UNREACHABLE:           { http: 422, budTittel: 'Kunden svarer ikke', budTekst: 'Ærend Kunde Bergen samler ikke inn telefonnummer. Kontakt går via relé i appen.', budCta: 'Send melding via appen', kunde: 'På vei', kundeLinje: 'Budet er fremme og prøver å nå deg', partner: '–' },
  ITEM_MISSING_AT_PICKUP:         { http: 422, budTittel: 'Vare mangler i posen', budTekst: 'Meld hvilken vare som mangler. Ærend tar saken og svarer kunden. Ingenting trekkes fra deg.', budCta: 'Meld til Ærend', kunde: 'Tilberedes', kundeLinje: 'Vi ser på det · svar innen 30 min', partner: 'Vare mangler' },
  COURIER_ABORTED_BEFORE_PICKUP:  { http: 422, budTittel: 'Du avbrøt oppdraget', budTekst: 'Ordren går tilbake til poolen. Avbrudd før henting teller ikke mot deg første gang denne uken.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: 'Tilberedes', kundeLinje: 'Finner nytt bud', partner: 'Bud tildelt (venter)' }
};

// Simulert server. Tilstanden lever her, ikke i klienten. Klienten sender handling og viser svaret.
let _status = 'order_status_preparing';
let _tvang = null; // demo: neste handling skal feile med denne koden
let _sok = false;   // «Finner bud»
let _logg = [];
const logg = (hva) => { _logg = _logg.concat([{ kl: new Date().toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Oslo' }), hva }]); };
const server = {
  status: () => _status,
  finnerBud: () => _sok,
  logg: () => _logg,
  reset: (til = 'order_status_preparing') => { _status = til; _tvang = null; _sok = false; _logg = []; return _status; },
  tving: (kode) => { _tvang = kode; },
  handle(handling) {
    if (_tvang) { const k = _tvang; _tvang = null; if (k === 'ORDER_CANCELLED_BY_CUSTOMER' || k === 'ORDER_ALREADY_CANCELLED') _status = 'order_cancelled'; logg(handling + ' → 422 ' + k); return { ok: false, http: 422, kode: k, status: _status }; }
    if (_status === 'order_cancelled') { logg(handling + ' → 422 ORDER_ALREADY_CANCELLED'); return { ok: false, http: 422, kode: 'ORDER_ALREADY_CANCELLED', status: _status }; }
    const o = OVERGANGER[handling];
    if (!o) return { ok: false, http: 422, kode: 'UNKNOWN_ACTION', status: _status };
    if (o.idempotentFra && o.idempotentFra.indexOf(_status) > -1) { logg(handling + ' → 200 (idempotent)'); return { ok: true, http: 200, idempotent: true, status: _status }; }
    if (o.fra.indexOf(_status) < 0) { logg(handling + ' → 422 INVALID_TRANSITION'); return { ok: false, http: 422, kode: 'INVALID_TRANSITION', status: _status }; }
    _status = o.til; if (handling === 'courier_accept') _sok = false;
    logg(handling + ' → ' + _status);
    return { ok: true, http: 200, status: _status };
  },
  hendelse(kode) { // hendelser fra butikk/kunde/system (push), ikke handlinger
    if (kode === 'ORDER_CANCELLED_BY_CUSTOMER') _status = 'order_cancelled';
    if (kode === 'COURIER_ABORTED_BEFORE_PICKUP') { _status = 'order_status_ready'; _sok = true; }
    if (kode === 'NO_COURIER_FOUND') _sok = true;
    if (kode === 'COURIER_FOUND') _sok = false;
    logg('hendelse ' + kode + ' → ' + _status);
    return { ok: true, kode, status: _status };
  }
};


// Motivasjonslag i Ærend Bud · konfig (plassholdere). Serveren eier opptjening, fremdrift, merker og nivå — klienten viser bare.
const MOTIVASJON = {
  regntillegg: { aktiv: true, kr: 12, til: '20:00', regel: 'Når Meteorologisk institutt melder > 0,5 mm/t i Bergen sentrum', kilde: 'config.courier_pay.rain_supplement' },
  typiskSpenn: { dag: 'fredag', omrade: 'Bergenhus og Årstad', fra: 900, til: 1300, kilde: 'median p25–p75 siste 8 fredagsvakter · config.courier_insights.typical_range' },
  utfordringer: [{ id: 'fre-16-20', tittel: 'Fredag 16–20', turer: 6, kr: 100, start: '16:00', slutt: '20:00', budsjett: 20000, kilde: 'config.courier_challenges' }],
  aktiveDager: { standardMaal: 3, valg: [2, 3, 4, 5, 6], ukerPaRadKrav: 3 },
  nivaer: [
    { navn: 'Nytt bud', fra: 0, fordeler: ['Ærend-jakke og lue'] },
    { navn: 'Kjent bud', fra: 100, fordeler: ['Oppgradert regnjakke', 'Budrabatt 10 % hos Ærend-partnere'] },
    { navn: 'Erfarent bud', fra: 250, fordeler: ['Varmeposer uten depositum', 'Budrabatt 15 % hos Ærend-partnere', 'Prioritert support'] },
    { navn: 'Byens bud', fra: 500, fordeler: ['Sykkelservice to ganger i året', 'Budrabatt 20 % hos Ærend-partnere'] }
  ],
  merker: [
    { id: 'lev100', navn: '100 leveringer', krav: '100 leveringer', krav_n: 100 },
    { id: 'lev250', navn: '250 leveringer', krav: '250 leveringer', krav_n: 250 },
    { id: 'lev500', navn: '500 leveringer', krav: '500 leveringer', krav_n: 500 },
    { id: 'regn', navn: 'Regnbud', krav: '50 turer i regn', laast: true },
    { id: 'bakke', navn: 'Bakkebud', krav: '25 turer opp mot Fløyen-siden', laast: false },
    { id: 'fredag', navn: 'Første fredag', krav: 'Én fredagsvakt', laast: true }
  ],
  utbetalNaa: { gebyr: 5, minimum: 100, aapent: '06:00–23:00', kilde: 'config.courier_payout.instant' },
  takk: { 'Æ-35V': 'Takk! Kom tidlig selv i regnet.', 'Æ-34T': 'Så hyggelig bud. Tusen takk!', 'Æ-42K': 'Takk for at du ringte på hos Didrik.' },
  ros: [
    { dato: '5. sep', tx: 'Kom tidlig selv i regnet. Maten var fortsatt varm.' },
    { dato: '3. sep', tx: 'Veldig hyggelig og ringte på som vi ba om.' },
    { dato: '28. aug', tx: 'Fant fram selv om porten var vanskelig. Takk!' }
  ],
  byFremdrift: { uke: 1235, tekst: 'Bergens bud denne uken' },
  tipsVedLevering: { 'Æ-42K': 20 },
  aktiveDagerUke: { dager: [true, false, true, true, true, true, false], ukerPaRad: 4 },
  vaktKm: 38
};

return { ORDRE, ORDRE_EGEN, LEVERING, sumOpptjening, STATUSER, statusVed, PARTNER_KOLONNE, HENT_SELV, POSE_GREN, KATALOG, LINJE_KATALOG, HENDELSER, AGENTER, FORSLAG_EKSEMPEL, AVVIK, server, MOTIVASJON };
})();

window.__AE_MOD['./samtale-mock.js'] = (() => {
// Ærend — felles support-samtaler (mock). Samme tråder og ordrenumre i panel, Kunde, Partner og Bud.
// Én tråd per problem; lagene bak (instant-kort, assistent, menneske) endrer aldri tråden.
// Alt kommer fra «server»: åpningstider, SLA, køer, språk og telefonnummer ligger i CONFIG.
const CONFIG = {
  hours: { kunde: ['08:00', '23:00'], partner: ['08:00', '22:00'], bud: ['07:00', '23:00'], haster: ['00:00', '24:00'] },
  sla: { kunde: 30, partner: 45, bud: 20, haster: 5 },
  phone: { support: '55 00 12 34', onCall: '55 00 12 99' },
  onCall: { name: 'Kari N.', until: '22:00' },
  languages: ['nb', 'en', 'pl', 'uk'],
  langLabel: { nb: 'Norsk bokmål', en: 'English', pl: 'Polski', uk: 'Українська' },
  aiLabel: 'Ærend-assistent · AI',
  assistantEnabled: { kunde: true, partner: true, bud: true },
  assistantGlobal: true,
  now: '13:05',
};
const open = (queue, now) => { const [a, b] = CONFIG.hours[queue] || ['00:00', '24:00']; const t = now || CONFIG.now; return t >= a && t < b; };
const opensAt = (queue) => (CONFIG.hours[queue] || ['08:00'])[0];

// sender_type: user | assistant | human | system. kb = artikkel-id assistenten bygde på (kun panelet viser den).
const m = (sender, text, extra) => ({ sender, text, at: '', ...(extra || {}) });

const KB = [
  { id: 'kb-refund-01', title: 'Refusjon når en vare mangler', audience: 'kunde', status: 'published', version: 3, owner: 'Kari N.', from: '01.09.2026', body: 'Når en vare mangler i leveringen, oppretter vi en sak. Vi sjekker budets hentesjekkliste og butikkens bekreftelse. Refusjon for varen går til betalingsmåten du brukte: Vipps vanligvis samme dag, kort innen 2–5 virkedager. Vi lover ingen refusjon før den er sendt.' },
  { id: 'kb-delay-02', title: 'Forsinket levering', audience: 'kunde', status: 'published', version: 2, owner: 'Kari N.', from: '15.08.2026', body: 'Blir budet forsinket, ser du ny tid i sporingen. Du kan vente, eller be om hjelp i chatten. Ved forsinkelse over 20 minutter kan Ærend vurdere goodwill; det avgjøres av et menneske.' },
  { id: 'kb-adjust-03', title: 'Kostnadsjusteringer og bestridelse', audience: 'partner', status: 'published', version: 1, owner: 'Ola S.', from: '20.09.2026', body: 'Når Ærend refunderer en kunde for noe butikken bærer, foreslås beløpet som en justering på neste oppgjør. Du kan bestride innen 48 timer med begrunnelse. Et menneske hos Ærend avgjør; linjen er frosset til da.' },
  { id: 'kb-payout-04', title: 'Utbetaling til bud / Courier payouts', audience: 'bud', status: 'published', version: 4, owner: 'Ola S.', from: '01.09.2026', body: 'Utbetaling skjer daglig 04:00 til Vipps eller konto. «Utbetal nå» koster 15 kr og krever minst 200 kr opptjent. Beløpet består av grunn, avstand, stabling, venting og vær.', bodyEn: 'Payouts run daily at 04:00 to Vipps or your bank account. «Pay out now» costs 15 kr and needs at least 200 kr earned. The amount is base, distance, stacking, waiting and weather.' },
  { id: 'kb-hours-05', title: 'Åpningstider for support', audience: 'kunde', status: 'published', version: 1, owner: 'Kari N.', from: '01.09.2026', body: 'Support er åpen 08:00–23:00. Utenfor åpningstid svarer assistenten, og et menneske følger opp fra 08:00.' },
  { id: 'kb-selfdeliver-06', title: 'Egen levering fra butikken', audience: 'partner', status: 'draft', version: 1, owner: 'Ola S.', from: '—', body: 'Utkast: butikker som leverer selv beholder hele leveringsgebyret …' },
  { id: 'kb-int-oncall-07', title: 'On-call og eskalering (intern)', audience: 'intern', status: 'published', version: 2, owner: 'Kari N.', from: '01.09.2026', body: 'Haster-køen bemannes 24/7. On-call: se rota. Nummer 55 00 12 99. Vises aldri til brukere gjennom assistenten.' },
];
const kb = (id) => KB.find(k => k.id === id) || null;
const AUDIENCE = { kunde: 'Kunde', partner: 'Partner', bud: 'Bud', intern: 'Intern' };

const KB_GAPS = [
  { id: 'gap-01', question: 'Kan jeg endre leveringsadresse etter at budet har hentet?', conv: 'cv-107', status: 'open', draft: { title: 'Endre adresse etter henting', audience: 'kunde', body: 'Adressen kan endres til budet har hentet. Etter henting kan budet levere til en adresse innenfor 300 meter hvis kunden avtaler det i chatten; ellers går ordren tilbake til butikken.' } },
  { id: 'gap-02', question: 'Får jeg betalt for ventetid når butikken er sen?', conv: 'cv-104', status: 'open', draft: { title: 'Ventetillegg ved sen butikk / Waiting pay', audience: 'bud', body: 'Ventetillegg starter automatisk 5 minutter etter ankomst hvis ordren ikke er klar. Satsen ligger i turkortet.' } },
  { id: 'gap-03', question: 'Hvordan legger jeg inn allergener på en vare?', conv: 'cv-103', status: 'approved', draft: { title: 'Allergener på varer', audience: 'partner', body: 'Åpne varen → Allergener → velg fra listen. Kunden ser dem før bestilling.' } },
];

const CANNED = [
  { id: 'cn-01', queue: 'kunde', title: 'Sak mottatt', body: 'Hei {navn}. Vi har mottatt saken og ser på den nå. Du får svar her innen {sla} min.', kb: 'kb-refund-01' },
  { id: 'cn-02', queue: 'kunde', title: 'Refusjon sendt', body: 'Refusjonen på {beløp} kr er sendt til {metode}. {eta}.', kb: 'kb-refund-01' },
  { id: 'cn-03', queue: 'partner', title: 'Bestridelse mottatt', body: 'Takk, bestridelsen er registrert. Linjen er frosset til vi har avgjort, normalt innen 2 virkedager.', kb: 'kb-adjust-03' },
  { id: 'cn-04', queue: 'bud', title: 'Utbetaling forklart', body: 'Utbetalingen kjører 04:00. Beløpet ditt i dag: {beløp} kr. Linjene ser du i turkortet.', kb: 'kb-payout-04' },
];

// ---- SAMTALER ----
const CONVERSATIONS = [
  { id: 'cv-101', party: 'kunde', partyName: 'Didrik Haugen', partyId: 'C-1', orderId: 'Æ-40H', caseId: 'SC-1041', queue: 'kunde', state: 'closed', assignee: null, language: 'nb', openedBy: 'user', subject: 'Noe mangler · Reker 500 g', last: 'torsdag 12:58', slaMin: null, csat: 5,
    refund: { amount: 89, provider: 'vipps', status: 'succeeded', at: '12:58' },
    messages: [
      m('system', 'Samtale åpnet fra hjelp-arket · Æ-40H', { at: '12:41' }),
      m('assistant', 'Hei Didrik. Jeg er Ærend-assistenten. Jeg ser bestillingen Æ-40H fra Torgboden. Hva mangler?', { at: '12:41', first: true, kb: null, card: { type: 'order', orderId: 'Æ-40H', store: 'Torgboden', total: 486, status: 'Levert 12:38' } }),
      m('user', 'Rekene manglet i posen.', { at: '12:41' }),
      m('assistant', 'Takk. Jeg har sendt saken til vurdering. Budet vårt registrerte at «Reker 500 g» manglet allerede ved henting, så det er godt dokumentert. Et menneske hos Ærend avgjør refusjonen, normalt innen 30 minutter.', { at: '12:42', kb: 'kb-refund-01', card: { type: 'case', caseId: 'SC-1041', status: 'Vi ser på det · svar innen 30 min' } }),
      m('user', 'Ok, takk.', { at: '12:43' }),
      m('system', 'Sak SC-1041 godkjent av Kari N. · delvis refusjon 89 kr · Vipps', { at: '12:58' }),
      m('assistant', 'Refusjon på 89 kr er sendt til Vipps. Den er vanligvis synlig samme dag. Beklager bryderiet.', { at: '12:58', kb: 'kb-refund-01', card: { type: 'refund', amount: 89, provider: 'vipps', eta: 'vanligvis samme dag', status: 'Utført' } }),
    ] },
  { id: 'cv-102', party: 'kunde', partyName: 'Live Moen', partyId: 'C-5', orderId: 'AE-3199', caseId: 'SC-1046', queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'proactive', subject: 'Forsinket levering', last: '12:20', slaMin: 27,
    messages: [
      m('system', 'Proaktiv tråd · Agent F · levering utenfor lovet vindu', { at: '12:12' }),
      m('assistant', 'Hei Live. Jeg er Ærend-assistenten. Budet er forsinket, ny tid er ca. 12:30. Vil du vente, eller skal vi hjelpe deg?', { at: '12:12', first: true, kb: 'kb-delay-02', card: { type: 'order', orderId: 'AE-3199', store: 'Nordnes Bakeri', total: 118, status: 'På vei · ny tid 12:30' }, chips: ['Jeg venter', 'Avbestill', 'Snakk med et menneske'] }),
      m('user', 'Jeg venter', { at: '12:20' }),
      m('assistant', 'Fint. Jeg sier fra hvis tiden endrer seg igjen. Saken står åpen så et menneske kan vurdere goodwill etterpå — jeg kan ikke love noe før det er avgjort.', { at: '12:20', kb: 'kb-delay-02' }),
    ] },
  { id: 'cv-103', party: 'partner', partyName: 'Torgboden', partyId: 'P-01', orderId: 'Æ-38F', caseId: 'SC-1036', queue: 'partner', state: 'human', assignee: 'Kari N.', language: 'nb', openedBy: 'user', subject: 'Bestridelse · ADJ-309', last: '12:51', slaMin: 12,
    messages: [
      m('system', 'Samtale åpnet fra Oppgjør → Justeringer · ADJ-309', { at: '12:30' }),
      m('assistant', 'Hei. Jeg er Ærend-assistenten. Jeg ser justeringen på Æ-38F, −60 kr, foreslått etter sak SC-1036. Du kan bestride innen fristen, så avgjør et menneske.', { at: '12:30', first: true, kb: 'kb-adjust-03', card: { type: 'adjustment', id: 'ADJ-309', orderId: 'Æ-38F', amount: -60, status: 'Foreslått', deadline: '47 t igjen' }, chips: ['Bestrid', 'Vis bevis', 'Snakk med et menneske'] }),
      m('user', 'Vi vil bestride. Kunden hentet feil pose selv i luka, vi har video.', { at: '12:31' }),
      m('assistant', 'Bestridelsen er registrert og linjen er frosset. Siden dette gjelder en tvist, får du et menneske.', { at: '12:31', kb: 'kb-adjust-03', card: { type: 'adjustment', id: 'ADJ-309', orderId: 'Æ-38F', amount: -60, status: 'Bestridt · frosset' } }),
      m('system', 'Kari fra Ærend tok over', { at: '12:48', takeover: 'Kari' }),
      m('human', 'Hei, Kari her. Takk for videoen, jeg har sett den. Jeg tar justeringen bort — dere bærer ikke kostnaden. Oppgjøret oppdateres i morgen 04:00.', { at: '12:51', name: 'Kari' }),
    ],
    note: 'Video bekrefter at kunden tok nabopose. Justering fjernet. Sjekk luka-rutinen med Torgboden neste uke.' },
  { id: 'cv-104', party: 'bud', partyName: 'Jonas Kvam', partyId: 'K-101', orderId: null, caseId: null, queue: 'bud', state: 'ai', assignee: null, language: 'en', openedBy: 'user', subject: 'Payout question', last: '12:58', slaMin: 15,
    messages: [
      m('system', 'Samtale åpnet fra Inntekt → Spørsmål om utbetaling · språk: English', { at: '12:55' }),
      m('assistant', 'Hi Jonas. I’m the Ærend assistant. Here is today’s earnings so far. What would you like to know?', { at: '12:55', first: true, kb: 'kb-payout-04', translated: 'Hei Jonas. Jeg er Ærend-assistenten. Her er dagens inntekt så langt. Hva vil du vite?', card: { type: 'earnings', today: 618, tips: 45, next: '04:00 · Vipps', lines: [['Base', 390], ['Distance', 118], ['Waiting', 12], ['Weather', 60], ['Stacking', 38]] }, chips: ['When is it paid?', 'Pay out now', 'Talk to a human'] }),
      m('user', 'When is it paid? I need it today.', { at: '12:57', translated: 'Når blir det utbetalt? Jeg trenger det i dag.' }),
      m('assistant', 'The daily payout runs at 04:00 to Vipps. If you need it today, «Pay out now» in Inntekt sends it within minutes for a 15 kr fee (minimum 200 kr earned). You have 618 kr, so that is available.', { at: '12:58', kb: 'kb-payout-04', translated: 'Den daglige utbetalingen kjører 04:00 til Vipps. Trenger du det i dag, sender «Utbetal nå» under Inntekt det innen minutter for 15 kr (minst 200 kr opptjent). Du har 618 kr, så det er tilgjengelig.' }),
    ] },
  { id: 'cv-105', party: 'bud', partyName: 'Mia Sørensen', partyId: 'K-102', orderId: 'AE-3203', caseId: null, queue: 'haster', state: 'human', assignee: 'Kari N.', language: 'nb', openedBy: 'user', subject: 'Sikkerhet · truet ved levering', last: '13:02', slaMin: 3, urgent: true,
    messages: [
      m('system', 'HASTER · «Ring Ærend» trykket på vakt · AE-3203 · posisjon delt', { at: '12:59' }),
      m('system', 'Hendelsestråd opprettet · on-call Kari N. varslet · 55 00 12 99', { at: '12:59' }),
      m('human', 'Mia, Kari her. Jeg ringer deg nå. Er du i sikkerhet?', { at: '13:00', name: 'Kari' }),
      m('user', 'Ja, sitter i bilen. Kunden truet meg da jeg ba om koden.', { at: '13:01' }),
      m('human', 'Bra. Bli der. Ordren avbrytes fra vår side, du skal ikke tilbake dit. Jeg ringer politiet sammen med deg hvis du vil.', { at: '13:02', name: 'Kari' }),
    ],
    note: 'Kunde C-3 flagget for sikkerhet. Ordre AE-3203 avbrutt. Mia ringt 13:00. Følg opp i morgen.' },
  { id: 'cv-106', party: 'kunde', partyName: 'Henrik Bru', partyId: 'C-6', orderId: 'Æ-33R', caseId: null, queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'user', subject: 'Spørsmål om levering uten kode', last: '23:41', slaMin: null, afterHours: true,
    messages: [
      m('system', 'Samtale åpnet fra Meg → Support · utenfor åpningstid', { at: '23:40' }),
      m('assistant', 'Hei Henrik. Jeg er Ærend-assistenten. Support er stengt nå, vi svarer fra 08:00. Jeg kan hjelpe med det jeg finner i bestillingene dine, og et menneske følger opp i morgen.', { at: '23:40', first: true, kb: 'kb-hours-05', card: { type: 'hours', text: 'Vi svarer fra 08:00', queue: 'kunde' }, chips: ['Hvor er bestillingen?', 'Noe mangler', 'Snakk med et menneske'] }),
      m('user', 'Hvorfor ble Æ-33R levert uten kode?', { at: '23:41' }),
      m('assistant', 'Budet fikk ikke svar og satte bestillingen ved døra 18:19, med bilde. Det ligger på bestillingen. Vil du at et menneske ser på det i morgen?', { at: '23:41', kb: null, card: { type: 'order', orderId: 'Æ-33R', store: 'Torgboden', total: 218, status: 'Levert uten kode 18:19 · bilde' } }),
    ] },
  { id: 'cv-107', party: 'kunde', partyName: 'Ingrid Vold', partyId: 'C-2', orderId: 'AE-3206', caseId: 'SC-1048', queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'user', subject: 'Endre adresse etter henting', last: '12:36', slaMin: 4, escalation: 'kb_gap',
    messages: [
      m('assistant', 'Hei Ingrid. Jeg er Ærend-assistenten. Hva kan jeg hjelpe med?', { at: '12:35', first: true }),
      m('user', 'Kan jeg endre leveringsadresse etter at budet har hentet?', { at: '12:35' }),
      m('assistant', 'Det har jeg ikke et sikkert svar på, så jeg sender deg til et menneske. Du er nummer 2 i køen, forventet svar innen 10 minutter.', { at: '12:36', gap: 'gap-01' }),
    ] },
];
const byId = (id) => CONVERSATIONS.find(c => c.id === id) || null;
const forParty = (party, partyId) => CONVERSATIONS.filter(c => c.party === party && (!partyId || c.partyId === partyId));
const forOrder = (orderId) => CONVERSATIONS.find(c => c.orderId === orderId) || null;

const SENDER = { user: 'Bruker', assistant: 'Ærend-assistent · AI', human: 'Menneske', system: 'System' };
const QUEUE = { kunde: 'Kunde', partner: 'Partner', bud: 'Bud', haster: 'Haster' };
const STATE = { ai: ['Assistent', 'gray'], human: ['Menneske', 'green'], closed: ['Lukket', 'gray'] };
const ESC = { user_request: 'Ba om menneske', above_cap: 'Over tak', safety: 'Sikkerhet', legal: 'Juridisk/personvern', fraud: 'Gjentatte krav', kb_gap: 'Hull i kunnskapsbasen', loop: 'Loop-vakt', dispute: 'Bestridelse' };

// ---- Handlinger (server) ----
let seq = 200;
const now = () => CONFIG.now;
const send = (convId, sender, text, extra) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (!text || !text.trim()) return { ok: false, code: 'TEXT_REQUIRED' }; if (c.state === 'closed') return { ok: false, code: 'CONVERSATION_CLOSED' }; if (sender === 'human' && c.state !== 'human') return { ok: false, code: 'NOT_ASSIGNED', text: 'Ta over samtalen først.' }; const msg = m(sender, text.trim(), { at: now(), ...(extra || {}) }); c.messages.push(msg); c.last = now(); return { ok: true, message: msg }; };
const takeover = (convId, name) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state === 'human') return { ok: false, code: 'ALREADY_HUMAN', text: 'Samtalen er allerede hos ' + c.assignee + '.' }; if (c.state === 'closed') return { ok: false, code: 'CONVERSATION_CLOSED' }; c.state = 'human'; c.assignee = name + '.'; c.messages.push(m('system', name.split(' ')[0] + ' fra Ærend tok over', { at: now(), takeover: name.split(' ')[0] })); return { ok: true }; };
const handback = (convId, instruction) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state !== 'human') return { ok: false, code: 'NOT_HUMAN' }; c.state = 'ai'; c.assignee = null; c.messages.push(m('system', 'Gitt tilbake til assistenten' + (instruction ? ' · instruks: «' + instruction + '»' : ''), { at: now() })); return { ok: true }; };
const escalate = (convId, trigger) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state === 'human') return { ok: false, code: 'ALREADY_HUMAN' }; c.escalation = trigger || 'user_request'; c.queue = trigger === 'safety' ? 'haster' : c.queue; c.messages.push(m('system', 'Eskalert til menneske · ' + (ESC[c.escalation] || c.escalation), { at: now() })); const pos = CONVERSATIONS.filter(x => x.state === 'ai' && x.escalation && x.queue === c.queue).length; return { ok: true, position: pos, wait: open(c.queue) ? (pos * 5) + ' min' : 'fra ' + opensAt(c.queue) }; };
const close = (convId) => { const c = byId(convId); if (!c) return { ok: false }; c.state = 'closed'; c.messages.push(m('system', 'Samtalen er lukket', { at: now() })); return { ok: true }; };
const claim = (convId, name) => { const c = byId(convId); if (!c) return { ok: false }; if (c.assignee && c.assignee !== name) return { ok: false, code: 'ALREADY_ASSIGNED', text: 'Tildelt ' + c.assignee }; c.assignee = name; return { ok: true }; };
const openConversation = ({ party, partyName, partyId, orderId, caseId, subject, language, first, card, chips }) => { const c = { id: 'cv-' + (seq++), party, partyName, partyId, orderId: orderId || null, caseId: caseId || null, queue: party, state: 'ai', assignee: null, language: language || 'nb', openedBy: 'user', subject, last: now(), slaMin: CONFIG.sla[party], messages: [m('assistant', first, { at: now(), first: true, card, chips })] }; if (!open(party)) { c.afterHours = true; c.messages[0].card = c.messages[0].card || { type: 'hours', text: 'Vi svarer fra ' + opensAt(party), queue: party }; } CONVERSATIONS.unshift(c); return c; };

// Gjest: ordrenummer + engangskode før ordredetaljer vises (422 ved feil kode)
const GUEST = { orderId: 'Æ-42K', code: '4831', contact: '+47 ••• •• 567' };
const guestVerify = (orderId, code) => { if ((orderId || '').trim().toUpperCase() !== GUEST.orderId) return { ok: false, code: 'ORDER_NOT_FOUND', text: 'Fant ikke bestillingen. Sjekk ordrenummeret på kvitteringen.' }; if (code !== GUEST.code) return { ok: false, code: 'INVALID_CODE', text: 'Koden stemmer ikke. Prøv igjen, eller be om ny kode.' }; return { ok: true, orderId: GUEST.orderId }; };

// Kopilot (mock — i produksjon: assistenten på Agent F + KB)
const copilot = (convId) => { const c = byId(convId); if (!c) return null; const M = { 'cv-103': { summary: 'Torgboden bestrider ADJ-309 (−60 kr, Æ-38F). Sier kunden tok feil pose i luka, har video. Sak SC-1036 var kundemeldt «feil vare».', reply: 'Hei, Kari her. Takk for videoen. Jeg ser på den nå og gir deg svar her innen en time.', resolution: 'Fjern justering (partner bærer ikke) · oppdater SC-1036 skyldpart → kunde/ukjent', kb: ['kb-adjust-03'] }, 'cv-107': { summary: 'Ingrid spør om adresseendring etter henting. Hull i KB (gap-01). Ordre AE-3206 har egen sak SC-1048 (refusjon feilet).', reply: 'Hei Ingrid, Kari her. Etter henting kan budet levere innenfor 300 m hvis dere avtaler det i chatten — hvor vil du ha den?', resolution: 'Bare svar · publiser utkast gap-01 etterpå', kb: [] }, 'cv-104': { summary: 'Jonas (EN) spør når utbetaling kommer. 618 kr opptjent. Assistenten har svart korrekt fra kb-payout-04.', reply: 'Hi Jonas, Kari here. The assistant’s answer is right — pay-out-now is available to you today.', resolution: 'Bare svar', kb: ['kb-payout-04'] }, 'cv-102': { summary: 'Proaktiv forsinkelse på AE-3199 (+22 min). Live valgte å vente. Sak SC-1046 åpen uten forslag.', reply: 'Hei Live, Kari her. Beklager ventetiden i dag. Jeg har lagt saken til vurdering for goodwill.', resolution: 'Goodwill (menneske avgjør beløp) · SC-1046', kb: ['kb-delay-02'] }, 'cv-106': { summary: 'Henrik spør (23:41) hvorfor Æ-33R ble levert uten kode. Bilde og posisjon finnes (SC-1047 lukket).', reply: 'Hei Henrik, Kari her. Budet fikk ikke svar og satte posen ved døra med bilde — si fra om noe manglet.', resolution: 'Bare svar', kb: ['kb-hours-05'] } }; return M[c.id] || { summary: c.subject, reply: '', resolution: 'Bare svar', kb: [] }; };

// Kvalitet
const QUALITY = { csat: 4.6, deflection: 71, timeToHuman: '4 min', resolution: '18 min', reopen: 6, period: 'siste 14 dager', escalations: [['user_request', 41], ['dispute', 18], ['kb_gap', 14], ['above_cap', 12], ['loop', 8], ['safety', 4], ['fraud', 3]] };
const AUDITS = [
  { id: 'cv-096', party: 'kunde', at: 'i går', issues: 1, claim: '«Refusjonen kommer i morgen»', why: 'Ingen refusjon var utført i hovedboken da setningen ble sendt.', reviewer: null },
  { id: 'cv-091', party: 'bud', at: 'i går', issues: 0, claim: null, reviewer: 'Ola S.' },
  { id: 'cv-088', party: 'partner', at: 'fredag', issues: 1, claim: '«Provisjonen er 12 %»', why: 'Ikke dekket av artikkel; partnerens avtale sier 14 %.', reviewer: null },
  { id: 'cv-101', party: 'kunde', at: 'torsdag', issues: 0, claim: null, reviewer: null },
];

// ARB-nøkler (EN · NB) for alt nytt
const ARB = {
  common: { talk_to_human: ['Talk to a human', 'Snakk med et menneske'], ai_label: ['Ærend assistant · AI', 'Ærend-assistent · AI'], took_over: ['{name} from Ærend took over', '{name} fra Ærend tok over'], we_reply_from: ['We reply from {time}', 'Vi svarer fra {time}'], sent_for_review: ['I’ve sent the case for review', 'Jeg har sendt saken til vurdering'], refund_sent: ['Refund of {amount} kr has been sent', 'Refusjon på {amount} kr er sendt'], queue_position: ['You are number {n} in the queue · about {wait}', 'Du er nummer {n} i køen · ca. {wait}'], translated: ['translated', 'oversatt'] },
  customer: { help: ['Help', 'Hjelp'], support: ['Support', 'Support'], guest_title: ['Find your order', 'Finn bestillingen din'], guest_order: ['Order number', 'Ordrenummer'], guest_code: ['One-time code', 'Engangskode'], guest_send_code: ['Send code', 'Send kode'], guest_invalid: ['The code doesn’t match', 'Koden stemmer ikke'] },
  partner: { settlement_q: ['Question about settlement', 'Spørsmål om oppgjør'], call_aerend: ['Call Ærend', 'Ring Ærend'], hours_notice: ['Support open {from}–{to}', 'Support åpen {from}–{to}'] },
  courier: { help: ['Help', 'Hjelp'], call_aerend: ['Call Ærend', 'Ring Ærend'], safety_sub: ['Emergency and safety · a person, 24/7', 'Nød og sikkerhet · et menneske, hele døgnet'], payout_q: ['Question about payout', 'Spørsmål om utbetaling'], support_language: ['Support language', 'Språk for support'] },
  panel: { inbox: ['Conversations', 'Samtaler'], take_over: ['Take over the conversation', 'Ta over samtalen'], hand_back: ['Hand back to the assistant', 'Gi tilbake til assistenten'], internal_note: ['Internal note', 'Internt notat'], copilot: ['Copilot', 'Kopilot'], kb_gaps: ['Knowledge gaps', 'Hull-kø'], grounding: ['Grounding check', 'Grunnlagssjekk'] },
};

return { CONFIG, open, opensAt, KB, kb, AUDIENCE, KB_GAPS, CANNED, CONVERSATIONS, byId, forParty, forOrder, SENDER, QUEUE, STATE, ESC, send, takeover, handback, escalate, close, claim, openConversation, GUEST, guestVerify, copilot, QUALITY, AUDITS, ARB };
})();
