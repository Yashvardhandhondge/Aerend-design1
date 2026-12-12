/* Generert fra samtale-mock.js (felles mock for panel og apper). Endre kilden, ikke denne. */
window.SAM = (() => {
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