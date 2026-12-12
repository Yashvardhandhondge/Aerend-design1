// Ærend — felles support-mock for appene (speiler panelets admin/support-data.jsx).
// Samme ordrenumre på tvers: Æ-40H, Æ-42K, Æ-33R, AE-3207. Appene viser bare det serveren svarer;
// tak, frister, bestridelsesvindu og SLA-er kommer herfra (agent_config), aldri fra skjermen.
export const CONFIG = {
  ackMinutes: 30, reopenMinutes: 15, disputeWindowHours: 48,
  refundEta: { stripe: '2–5 virkedager', vipps: 'vanligvis samme dag' },
  feedCleanText: 'publiseres normalt innen ett minutt', feedHoldHours: 2,
  caps: { goodwillPerCase: 0, refundPerCase: 0 },
};
const NOW = Date.now();
let seq = 60;
const nyId = () => 'SC-10' + (seq++);

// support_case (server) — kunde ser status + svar, aldri agentmerking
export const CASES = {
  'Æ-40H': { id: 'SC-1041', orderId: 'Æ-40H', type: 'missing_item', status: 'resolved', amount: 89, provider: 'vipps', reply: 'Rekene manglet i posen fra Torgboden, det så budet vårt allerede ved henting. Vi har refundert 89 kr til Vipps. Beklager bryderiet.', resolvedAt: 'torsdag 12:58' },
};
export const caseFor = (orderId) => CASES[orderId] || null;
export const ackText = () => 'Vi ser på det · svar innen ' + CONFIG.ackMinutes + ' min';
export const statusText = (c) => {
  if (!c) return '';
  if (c.status === 'resolved') return 'Løst · ' + (c.amount ? c.amount + ' kr refundert' : 'svar fra Ærend');
  if (c.status === 'reopened') return 'Vi ser på det igjen · svar innen ' + CONFIG.reopenMinutes + ' min';
  return ackText();
};
export const refundEta = (provider) => CONFIG.refundEta[provider] || CONFIG.refundEta.stripe;
export const createCase = ({ orderId, type, source, text }) => {
  const c = { id: nyId(), orderId, type, source: source || 'customer', text: text || '', status: 'open', amount: 0, provider: 'vipps', createdAt: NOW };
  CASES[orderId] = c;
  return { ok: true, case: c, ack: ackText(), confirm: 'Vi har mottatt saken.' };
};
export const reopen = (orderId, text) => {
  const c = CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' };
  if (c.status === 'reopened') return { ok: false, code: 'CASE_ALREADY_REOPENED', text: 'Saken er allerede gjenåpnet. Vi svarer innen ' + CONFIG.reopenMinutes + ' min.' };
  c.status = 'reopened'; c.reopenText = text || ''; return { ok: true, case: c };
};
// Demo: serveren løser saken (menneske godkjente i panelet)
export const resolveDemo = (orderId, amount, provider) => { const c = CASES[orderId]; if (!c) return null; c.status = 'resolved'; c.amount = amount; c.provider = provider || c.provider; c.reply = amount ? 'Vi har refundert ' + amount + ' kr til ' + (c.provider === 'vipps' ? 'Vipps' : 'kortet ditt') + '. Beklager bryderiet.' : 'Takk for beskjed — vi har sett på saken.'; return c; };

// settlement_adjustment (partner) — Torgboden
export const ADJUSTMENTS = [
  { id: 'ADJ-313', orderId: 'Æ-40H', caseId: 'SC-1041', amount: -89, status: 'proposed', evidence: 'Budets hentesjekkliste 12:23: «Reker 500 g» ikke funnet. Kunden refundert 89 kr.', disputeUntil: NOW + 47 * 3600e3, settlement: 'i morgen 04:00' },
  { id: 'ADJ-309', orderId: 'Æ-38F', caseId: 'SC-1036', amount: -60, status: 'disputed', evidence: 'Kunden meldte feil vare.', note: 'Kunden hentet feil pose selv i luka, vi har video.', settlement: 'frosset til Ærend har avgjort' },
  { id: 'ADJ-287', orderId: 'Æ-34B', caseId: 'SC-1004', amount: -49, status: 'applied', evidence: 'Hjemmelaget brød manglet.', disputeUntil: NOW - 5 * 24 * 3600e3, settlement: 'uke 38' },
];
export const dispute = (id, note) => {
  const a = ADJUSTMENTS.find(x => x.id === id); if (!a) return { ok: false, code: 'NOT_FOUND' };
  if (a.status !== 'proposed') return { ok: false, code: 'ALREADY_DECIDED' };
  if (a.disputeUntil < Date.now()) return { ok: false, code: 'DISPUTE_WINDOW_PASSED', text: 'Fristen for å bestride er passert' };
  if (!note || !note.trim()) return { ok: false, code: 'REASON_REQUIRED' };
  a.status = 'disputed'; a.note = note.trim(); a.settlement = 'frosset til Ærend har avgjort'; return { ok: true, adjustment: a };
};
export const fristText = (a) => { const h = Math.round((a.disputeUntil - Date.now()) / 3600e3); return h <= 0 ? 'Fristen er passert' : (h >= 24 ? Math.floor(h / 24) + ' d ' + (h % 24) + ' t igjen' : h + ' t igjen'); };
export const ADJ_STATUS = { proposed: 'Foreslått', disputed: 'Bestridt · frosset', applied: 'Anvendt' };

// Agent G — screening før publisering (server). Rene innlegg → published, ellers hold / propose_reject.
export const screen = (post) => {
  const t = (post.text || '').toLowerCase(), reasons = [];
  let outcome = 'clean';
  if (/\b(øl|vin|alkohol|drink|shots?|pils|hansa)\b/.test(t)) { outcome = 'propose_reject'; reasons.push('Alkoholreklame er forbudt i Norge. Fjern alkoholen, så kan resten publiseres.'); }
  if (/\bfør\b|\bspar\b|−\s?\d+\s?%|-\d+\s?%/.test(t) && !post.referansepris) { outcome = 'propose_reject'; reasons.push('«Før»-pris eller «spar» krever dokumentert laveste pris siste 30 dager. Produktet mangler referansepris.'); }
  const m = t.match(/(\d{2,4})\s?kr/); if (m && post.varePris && Number(m[1]) !== post.varePris) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Prisen i innlegget (' + m[1] + ' kr) er ikke lik produktets pris (' + post.varePris + ' kr). Rett produktprisen eller teksten.'); }
  if (post.type === 'tilbud' && !post.vare) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Tilbud må kobles til en vare i menyen din.'); }
  if (/!!|revolusjonerende|verdens beste|gratis/.test(t)) { if (outcome === 'clean') outcome = 'hold'; reasons.push('«' + (t.match(/!!|revolusjonerende|verdens beste|gratis/)[0]) + '» bryter ordreglene for feeden. Rolig språk publiseres raskere.'); }
  return { outcome, reasons, seconds: 20 + Math.floor(Math.random() * 30) };
};
export const FEED_STATUS = {
  pending_review: 'Til gjennomgang · ' + CONFIG.feedCleanText,
  published: 'Publisert',
  held: 'Til gjennomgang · vi svarer innen ' + CONFIG.feedHoldHours + ' timer',
  rejected: 'Avvist',
};

// Saker på budets ordre (K-101). Budet ser bare «Håndtert av Ærend» — aldri beløp, aldri trekk.
export const COURIER_CASES = {
  'Æ-33R': { id: 'SC-1047', type: 'Levert uten kode', status: 'closed', text: 'Kunden fikk bildet fra døra. Avklart.' },
};
export const courierCase = (orderId) => COURIER_CASES[orderId] || (CASES[orderId] && CASES[orderId].source === 'courier' ? { id: CASES[orderId].id, type: 'Vare manglet ved henting', status: CASES[orderId].status, text: 'Ærend svarer kunden og ordner resten.' } : null);
export const addContext = (orderId, text) => { const c = COURIER_CASES[orderId] || CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' }; if (!text || !text.trim()) return { ok: false, code: 'TEXT_REQUIRED' }; c.context = text.trim(); return { ok: true }; };

// ARB-nøkler (EN default · NB) for alt nytt i appene
export const ARB = {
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
