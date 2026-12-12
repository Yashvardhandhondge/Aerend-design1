// Ærend — felles geo-mock for appene (speiler panelets «Områder»-modul, admin/geo-data.jsx).
// Appene leser bare: placement_state, zone_id, courier_zone_eligibility og coverage. De regner aldri ut sone selv.
export const ZONES = {
  bergenhus: { id: 'bergenhus', navn: 'Bergenhus', status: 'active', hours: '08–23', fee: 29, naboer: ['arstad', 'laksevag'], butikker: 6 },
  arstad: { id: 'arstad', navn: 'Årstad', status: 'active', hours: '09–22', fee: 29, naboer: ['bergenhus', 'fana'], butikker: 3 },
  fana: { id: 'fana', navn: 'Fana', status: 'active', hours: '10–21', fee: 39, naboer: ['arstad'], butikker: 2 },
  laksevag: { id: 'laksevag', navn: 'Laksevåg', status: 'draft', hours: '10–22', fee: 39, naboer: ['bergenhus'], butikker: 0 },
};
export const zone = (id) => ZONES[id] || null;

// store_location (partner-appen) — nøkkel = org.nr uten mellomrom, som i Partner-onboardingen
export const STORE_PLACEMENT = {
  '918234551': { placement_state: 'placed', zone_id: 'bergenhus', pin: 'Bryggen 15', cell: '-3,-3', confidence: 0.99, kandidater: null },
  '918234578': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg', pin: 'Damsgårdsveien 40', cell: '-8,8', confidence: 0.96, kandidater: null },
  '915887226': { placement_state: 'needs_review', zone_id: null, pin: null, cell: null, confidence: 0.61, kandidater: [['Torgallmenningen 8, gateplan', 'Inngang fra Torgallmenningen', '0,-1'], ['Torgallmenningen 8, 2. etasje', 'Kontor · ikke utsalg', '-1,0']] },
  '927003158': { placement_state: 'outside_region', zone_id: null, by: 'Stavanger', pin: 'Kirkegata 2', cell: null, confidence: 0.98, kandidater: null },
};
export const placement = (orgnr) => STORE_PLACEMENT[(orgnr || '').replace(/\s/g, '')] || null;
// Server løser pin → sone. Mock: gateplan-kandidat i Bergenhus, ellers venter.
export const resolvePin = (cell) => ({ '0,-1': { placement_state: 'placed', zone_id: 'bergenhus' }, '-1,0': { placement_state: 'placed', zone_id: 'bergenhus' }, '-3,-3': { placement_state: 'placed', zone_id: 'bergenhus' }, '-8,8': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg' } }[cell] || { placement_state: 'placed', zone_id: 'bergenhus' });

// courier_zone_eligibility (bud-appen)
export const COURIER = {
  'K-101': { homeZone: 'bergenhus', eligible: [['bergenhus', 'home', null], ['arstad', 'adjacent', null], ['fana', 'auto_extended', '12.09']], optOut: [] },
};
export const KILDE = { home: 'hjemme', adjacent: 'nabo', auto_extended: 'utvidet', approved: 'godkjent av Ærend' };
// Hjemmeområde fra adresse/kart-trykk (server). Mock: alt i sentrum → Bergenhus.
export const resolveHome = (tekst) => { const t = (tekst || '').toLowerCase(); const id = /nesttun|minde|landås|årstad/.test(t) ? 'arstad' : (/fana|rådal|nordås/.test(t) ? 'fana' : (/laksevåg|damsgård|loddefjord/.test(t) ? 'laksevag' : 'bergenhus')); return { homeZone: id, adjacent: ZONES[id].naboer.filter(n => ZONES[n].status === 'active') }; };
// Går på vakt i celle → server svarer om budet er kvalifisert der
export const checkOnline = (courierId, zoneId) => { const c = COURIER[courierId]; if (!c) return { ok: false, code: 'NOT_ELIGIBLE' }; if (c.eligible.some(e => e[0] === zoneId) && !c.optOut.includes(zoneId)) return { ok: true, zone_id: zoneId }; const nabo = c.eligible.some(e => ZONES[e[0]].naboer.includes(zoneId)); if (nabo && ZONES[zoneId].status === 'active') { c.eligible.push([zoneId, 'auto_extended', 'i dag']); return { ok: true, zone_id: zoneId, extended: true }; } return { ok: false, code: 'NOT_ELIGIBLE', zone_id: zoneId }; };

// coverage (kunde-appen): adresse → celle → butikker som når cellen. Mock: adressetekst → dekning.
export const coverage = (adresse) => {
  const t = (adresse || '').toLowerCase();
  if (/åsane|ulset|nyborg|tertnes/.test(t)) return { covered: false, cell: '-1,-9', waitlisted: false };
  if (/nesttun|paradis|skjold/.test(t)) return { covered: false, cell: '5,8', waitlisted: false };
  const z = /fana|rådal/.test(t) ? ZONES.fana : (/solheim|danmarksplass|minde|landås/.test(t) ? ZONES.arstad : ZONES.bergenhus);
  return { covered: true, zone_id: z.id, paused: z.status === 'paused', pausedUntil: z.pausedUntil || null, fee: z.fee, eta: z.id === 'fana' ? '35–45 min' : '25–35 min', stores: z.butikker };
};
export const WAITLIST = new Set();
export const waitlist = (cell) => { WAITLIST.add(cell); return { ok: true }; };
export const pauseZone = (id, until) => { const z = ZONES[id]; if (z) { z.status = 'paused'; z.pausedUntil = until; } };
export const resumeZone = (id) => { const z = ZONES[id]; if (z) { z.status = 'active'; delete z.pausedUntil; } };

// ARB-nøkler (EN default, NB) for alt nytt i appene
export const ARB = {
  partner: { geo_pickup_q: 'Er dette hentestedet, eller henter budene et annet sted?', geo_pin_q: 'Er dette riktig hentested?', geo_pin_yes: 'Ja, stemmer', geo_two_found: 'Vi fant to adresser som ligner', geo_placed_chip: 'Leverer i {zone}', geo_waiting: 'Vi jobber med å åpne {area} – du får beskjed når det er klart.', geo_outside: 'Ærend er ikke i {city} ennå. Vi sier fra når vi kommer.', geo_pickup_setting: 'Hentested', notif_ready: 'Butikken din er klar i {zone}', notif_paused: 'Levering pauset i {zone} til {until}', notif_opened: '{zone} er åpnet' },
  courier: { geo_from_q: 'Hvor kjører du fra?', geo_home_result: 'Hjemmeområdet ditt er {zone}. Du får også oppdrag i {adjacent}.', geo_consent: 'Posisjon brukes bare mens du er på vakt. Nøyaktig posisjon bare under levering.', geo_areas: 'Områdene dine', geo_optout: 'Ikke gi meg oppdrag her', geo_online_in: 'På vakt · {zone}', geo_checking: 'Du er i {zone}. Vi sjekker om du kan få oppdrag her.', geo_extended: 'Du kan nå ta oppdrag i {zone}.', geo_denied: '{zone} er ikke åpen for deg ennå.', notif_new_area: 'Nytt område åpent nær deg: {zone} · {count} butikker' },
  customer: { geo_not_covered: 'Vi leverer ikke hit ennå.', geo_tell_me: 'Si fra når dere gjør det', geo_told: 'Vi sier fra.', geo_now_covered: 'Vi leverer nå til {area}.', geo_paused: 'Midlertidig pauset · til {until}' },
};
