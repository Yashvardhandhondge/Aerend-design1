// Ærend — felles mock-ordre. Én autoritativ kilde for Ærend Kunde Bergen, Ærend Bud og Ærend Partner.
// Verdiene speiler det kunden ser i «Ærend Kunde Bergen» (kasse → sporing → levert). All tid er Europe/Oslo.
// Ærend Bud leser herfra og «regner aldri selv»: status settes bare via server() under.

export const ORDRE = {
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
export const ORDRE_EGEN = { id: 'Æ-46P', delivery_actor: 'partner', butikk: ORDRE.butikk, kunde: { fornavn: 'Live', adresseVis: 'Hjem · Strømgaten 12, 2. etasje', dornotat: 'Porten er åpen til 21', telefon: null }, linjer: [{ id: 'l1', navn: 'Crispy chicken', antall: 2, pris: 129, tilvalg: [['Standard', 0]], sum: 258 }], priser: { varer: 258, levering: 29, leveringRegel: 'Under 300 kr', tips: 0, total: 287 }, betaling: { metode: 'Vipps', status: 'betalt', budVis: 'Betalt i appen' }, tid: { bestilt: '17:48', klarKl: '18:05', vindu: '18:15–18:35' }, leveringskode: { type: 'pin', pin: '2264', kundeTekst: 'Vis denne til sjåføren' } };
// Konfig for egen levering (plassholdere). Serveren eier modus og logg.
export const LEVERING = {
  gebyrKr: 29, estimatStandardMin: 20, radiusStandard: 'Samme som Ærend', paaminnelseMin: 8,
  modus: (s) => !s.can_self_deliver ? 'courier_only' : (s.suggest_self_delivery && s.suggest_courier ? 'per_order' : (s.suggest_self_delivery ? 'self_only' : 'courier_only')),
  modusTekst: { per_order: 'Dere velger per ordre', self_only: 'Dere leverer selv', courier_only: 'Ærend-bud leverer' },
  aktorTekst: { aerend_courier: 'Ærend-bud', partner: 'Vi leverer' },
  statuserPartner: ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_out_for_delivery', 'order_status_delivered'],
  avvik: { DELIVERY_MODE_REQUIRED: 'Minst én leveringsmåte må være på', COURIER_ALREADY_ACCEPTED: 'Et bud har allerede tatt ordren', DELIVERY_REASON_REQUIRED: 'Levert uten kode krever årsak' },
  arb: { delivery_actor_courier: 'Ærend-bud', delivery_actor_partner: 'Vi leverer', delivery_choose_self: 'Vi leverer selv', delivery_choose_courier: 'Send til Ærend-bud', delivery_on_the_way: 'På vei', delivery_delivered: 'Levert', delivery_delivered_no_code: 'Levert uten kode', delivery_switch_to_courier: 'Bytt til Ærend-bud', delivery_switch_to_self: 'Bytt til egen levering', delivery_reminder: 'Husk å markere på vei', settlement_delivery_income: 'Leveringsinntekt · Du beholder', customer_delivered_by: 'Leveres av' }
};
export const sumOpptjening = o => o.grunn + o.avstand + o.stabling + o.venting + o.vaer;

// Felles ordrelivssyklus. Nøkkel = ARB-nøkkel. Visningstekst er bokmål.
export const STATUSER = [
  { n: 1, key: 'order_status_received',          nb: 'Bestilling mottatt',     utloser: 'Kunden betaler',              bud: 'Ingenting ennå',                 kunde: 'Bekreftet',        kundeLinje: 'Bekreftelse med ordrenummer Æ-42K',                     partner: 'Ny ordre',     kl: '17:42' },
  { n: 2, key: 'order_status_preparing',         nb: 'Tilberedes',             utloser: 'Butikken aksepterer',         bud: 'Ordretilbud sendes til pool',    kunde: 'Tilberedes',       kundeLinje: 'Kokken hos Burger King leser den nå.',                 partner: 'Tilbereder',   kl: '17:44' },
  { n: 2.5, key: 'order_status_ready',              nb: 'Klar til henting',       utloser: 'Butikken markerer klar',       bud: 'Skjerm B viser «klar»',          kunde: 'Tilberedes',       kundeLinje: 'Klar · budet er på vei',                                 partner: 'Venter på bud', kl: '18:03' },
  { n: 3, key: 'order_status_courier_to_store',  nb: 'Bud på vei til butikk',  utloser: 'Budet aksepterer',            bud: 'Aktiv ordre, navigasjon',        kunde: 'Tilberedes',       kundeLinje: 'Budet er på vei til Burger King',                      partner: 'Bud tildelt',  kl: '17:52' },
  { n: 4, key: 'order_status_courier_at_store',  nb: 'Budet henter',           utloser: 'Budet ankommer',              bud: 'Hentesjekkliste',                kunde: 'Tilberedes',       kundeLinje: 'Budet henter bestillingen',                            partner: 'Bud er her',   kl: '18:01' },
  { n: 5, key: 'order_status_out_for_delivery',  nb: 'På vei til deg',         utloser: 'Budet bekrefter henting',     bud: 'Navigasjon til kunde',           kunde: 'På vei',           kundeLinje: 'På vei til deg · kommer 18:12–18:22',                   partner: 'Hentet',       kl: '18:05' },
  { n: 6, key: 'order_status_courier_arrived',   nb: 'Budet er fremme',        utloser: 'Budet ankommer adressen',     bud: 'Overlevering',                   kunde: 'På vei',           kundeLinje: 'Budet er fremme · vis koden 4831',                     partner: '–',            kl: '18:10' },
  { n: 7, key: 'order_status_delivered',         nb: 'Levert',                 utloser: 'Budet bekrefter levering',    bud: 'Opptjening',                     kunde: 'Levert',           kundeLinje: 'Levert · to minutter før tiden',                       partner: 'Fullført',     kl: '18:11' }
];
export const statusVed = key => STATUSER.find(s => s.key === key);

// Butikkens kolonne fullt ut (Ærend Partner), inkl. statuser butikken utløser.
export const PARTNER_KOLONNE = {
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
export const HENT_SELV = ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_picked_up'];
// Forundringspose-gren: aldri bud.
export const POSE_GREN = ['bag_created', 'bag_purchased', 'bag_pickup_window', 'bag_picked_up'];

// Felles mock-katalog (butikkens varer i Æ-42K). Tilvalg: [navn, pris].
export const KATALOG = [
  { id: 'bk1', kat: 'burger', navn: 'Dobbel cheeseburger', pris: 149, beskrivelse: 'To grillede karbonader, cheddar, sylteagurk og dressing.', allergener: ['gluten', 'melk', 'sennep'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk2', kat: 'burger', navn: 'Crispy chicken', pris: 129, beskrivelse: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling.', allergener: ['gluten', 'egg'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk3', kat: 'tilbehor', navn: 'Pommes frites, stor', pris: 59, beskrivelse: 'Nystekt og saltet. Kommer varm i egen pose.', allergener: [], tilvalg: {} }
];
// Kobling ordrelinje → katalog-id
export const LINJE_KATALOG = { l1: 'bk1', l2: 'bk2', l3: 'bk3' };

// Kommunikasjonsmatrise: hver hendelse finnes i minst to apper. Kanal: status (in-app status), varsel (in-app push), whatsapp (via agent, utenfor appene).
export const HENDELSER = [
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
export const AGENTER = [
  { id: 'product_onboarding', navn: 'Produktonboarding',        hvor: 'Ærend Partner · Produkter · «AI-assistert import»',               foreslaar: 'Utkast til produkter fra Kassal.app (EAN) eller fritekst: navn, beskrivelse, kategori, bilde, prisforslag', godkjenner: 'Butikken, produkt for produkt',            aldri: 'Publiserer ingenting selv; utkast er aldri live' },
  { id: 'courier_comms',      navn: 'Budkommunikasjon (WhatsApp)', hvor: 'Status «Finner bud» i Ærend Partner og Ærend Kunde Bergen',          foreslaar: 'Kontakter tilgjengelige bud når ingen aksepterer; minner om skift',                                          godkjenner: 'Budet, ved å akseptere i Ærend Bud',  aldri: 'Tildeler aldri ordre; endrer aldri status' },
  { id: 'payout_sorting',     navn: 'Betalingssortering',          hvor: 'Ærend Partner · Oppgjør, og Ærends panel',                          foreslaar: 'Foreslåtte oppgjør til butikk og bud, periodisert',                                                          godkjenner: 'Ærend-teamet i panelet; butikken ser status', aldri: 'Utbetaler aldri; flytter aldri penger' },
  { id: 'ask_aerend_ai',      navn: 'Spør Ærend AI',               hvor: 'Ærend Kunde Bergen',                                               foreslaar: 'Finner produkter, butikker og feedinnlegg for kunden',                                                        godkjenner: 'Kunden, ved å bestille selv',           aldri: 'Legger aldri inn ordre på egen hånd' }
];
// Eksempel på et forslag med historikk (samme form i alle apper)
export const FORSLAG_EKSEMPEL = { id: 'p-4471', agent: 'courier_comms', tekst: 'Send WhatsApp til 3 tilgjengelige bud i Bergenhus om Æ-42K', foreslaatt: '18:07', av: 'Ærend AI', status: 'foreslått', historikk: [{ kl: '18:07', hva: 'Foreslått av Ærend AI' }] };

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
export const AVVIK = {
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
export const server = {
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
export const MOTIVASJON = {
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
