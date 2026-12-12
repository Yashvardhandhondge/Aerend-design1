/* Ærend — Support, refusjoner og feed-screening (mock, kommersiell del).
   Speiler support-mock.js i appene: samme ordrenumre (Æ-40H, Æ-42K, Æ-33R, AE-xxxx).
   Alt her er «server»: panelet regner ikke ut beløp, frister eller utfall selv. */
(function () {
  const kr = (n) => (n < 0 ? "−" : "") + Math.abs(Math.round(n)).toLocaleString("nb-NO") + " kr";
  const NOW = new Date("2026-09-28T13:05:00+02:00");
  const min = (m) => new Date(NOW.getTime() + m * 60000);
  const hm = (d) => d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });

  // ---- KONFIG (agent_config) — ingenting hardkodet i skjermene ----
  const CONFIG = {
    ackMinutes: 1, proposalMinutes: 5, decisionMinutes: 30, reopenMinutes: 15,
    disputeWindowHours: 48, feedCleanSeconds: 60, feedHoldHours: 2,
    refundEta: { stripe: "2–5 virkedager", vipps: "vanligvis samme dag" },
    caps: { goodwillPerCase: 0, refundPerCase: 0, dailyTotal: 0, dailyPerCustomer: 0 },
    noAutoMoney: true, samplingShare: 5, feedMaxPostsPerDay: 6, feedDuplicateHours: 24,
    proportionalDeliveryFee: false,
  };

  const TYPE = { missing_item: "Mangler vare", wrong_item: "Feil vare", not_delivered: "Ikke levert", partner_shortfall: "Utsolgt etter betaling", partner_reject: "Avslag etter aksept", delay: "Forsinkelse", no_pin: "Uten kode", no_courier: "Ingen bud", stuck: "Fastlåst" };
  const SOURCE = { customer: "Kunde", courier: "Bud", partner: "Partner", system: "System" };
  const FAULT = { partner: "Partner", courier: "Bud", aerend: "Ærend", customer: "Kunde", unknown: "Ukjent" };
  const STATUS = { open: ["Åpen", "gray"], proposed: ["Foreslått", "amber"], approved: ["Godkjent", "green"], executed: ["Utført", "green"], closed: ["Lukket", "gray"], escalated: ["Eskalert", "red"], reopened: ["Gjenåpnet", "amber"] };
  const KIND = { reply: "Bare svar", goodwill: "Goodwill", partial_refund: "Delvis refusjon", full_refund: "Full refusjon", redelivery: "Ny levering", escalate: "Eskaler" };
  const REFUND_STATUS = { requested: ["Bedt om", "gray"], submitted: ["Sendt", "amber"], succeeded: ["Gjennomført", "green"], failed: ["Feilet", "red"], pending_provider: ["Venter på leverandør", "amber"] };
  const PROVIDER = { stripe: "Stripe", vipps: "Vipps" };
  const OP = { refund: "Refusjon", cancel: "Kansellering" };

  const ev = (t, who, what, kind) => ({ at: t, who, what, kind: kind || "system" });

  // ---- SAKER (support_case + case_event + resolution + refund) ----
  const CASES = [
    { id: "SC-1041", type: "missing_item", source: "customer", orderId: "Æ-40H", customer: "Didrik Haugen", customerId: "C-1", partner: "Torgboden", courier: "Jonas Kvam", courierId: "K-101", status: "proposed", severity: "lav", fault: "partner", amount: 89, provider: "vipps", captured: true, slaDue: min(12), created: "12:41",
      text: "Rekene manglet i posen. Resten var som bestilt.",
      timeline: [ev("12:02", "Kunde", "Bestilt · 486 kr · Vipps (fanget)"), ev("12:04", "Torgboden", "Akseptert · lovet klar 12:20"), ev("12:19", "Torgboden", "Merket klar"), ev("12:23", "Jonas K.", "Hentesjekkliste: 3 av 4 linjer haket · «Reker 500 g» ikke funnet", "evidence"), ev("12:38", "Jonas K.", "Levert med kode 4831"), ev("12:41", "Kunde", "Hjelp-arket: «Noe mangler» → Reker 500 g", "intake"), ev("12:41", "Ærend", "Kvittering sendt: «Vi ser på det · svar innen 30 min»", "auto"), ev("12:44", "Ærend AI", "Forslag klart", "agent")],
      evidence: { checklist: "3/4 haket · «Reker 500 g» mangler (budet)", pin: "Kode 4831 bekreftet 12:38", presence: "Budet ved døra 12:37–12:39", prep: "Klar 12:19 · lovet 12:20", payment: "Fanget · Vipps · 486 kr", history: "1 sak siste 90 dager (løst)", partnerRate: "Torgboden: 2,1 saker per 100 ordre (snitt 1,4)", courierRate: "Jonas K.: 0,4 per 100" },
      proposal: { kind: "partial_refund", amount: 89, costParty: "partner", confidence: "sterk", why: "Hentesjekklisten bekrefter mangelen før levering. Kostnaden bæres av partner.",
        reply: "Hei Didrik. Rekene manglet i posen fra Torgboden, det så budet vårt allerede ved henting. Vi refunderer 89 kr til Vipps nå, vanligvis synlig samme dag. Beklager bryderiet.",
        partnerMsg: "Ordre Æ-40H: «Reker 500 g» manglet ved henting (budets sjekkliste 12:23). Kunden refunderes 89 kr. Beløpet foreslås som justering på neste oppgjør. Du kan bestride innen 48 timer.", courierMsg: null },
      refund: null },
    { id: "SC-1042", type: "wrong_item", source: "customer", orderId: "AE-3201", customer: "Ingrid Vold", customerId: "C-2", partner: "Bryggen Sushi", courier: "Mia Sørensen", courierId: "K-102", status: "approved", severity: "lav", fault: "partner", amount: 129, provider: "stripe", captured: true, slaDue: min(-8), created: "11:58", decidedBy: "Super Admin", decided: "12:20", edited: true,
      text: "Fikk laks-nigiri i stedet for vegetar-bowl.",
      timeline: [ev("11:20", "Kunde", "Bestilt · 264 kr · kort (fanget)"), ev("11:22", "Bryggen Sushi", "Akseptert"), ev("11:46", "Mia S.", "Hentesjekkliste: pose forseglet, linjer ikke sjekket enkeltvis", "evidence"), ev("11:57", "Mia S.", "Levert med kode"), ev("11:58", "Kunde", "Hjelp-arket: «Feil vare» med bilde", "intake"), ev("12:03", "Ærend AI", "Forslag: delvis refusjon 149 kr", "agent"), ev("12:20", "Super Admin", "Endret beløp 149 → 129 kr (differanse, ikke full linje) · godkjent", "decision"), ev("12:20", "Refusjon", "Sendt til Stripe · re_3Qx9…", "auto")],
      evidence: { checklist: "Forseglet pose · ikke linjesjekket", pin: "Kode bekreftet 11:57", presence: "Budet ved døra", prep: "Klar 11:44 · lovet 11:45", payment: "Fanget · Stripe (Apple Pay) · 264 kr", history: "0 saker siste 90 dager", partnerRate: "Bryggen Sushi: 1,8 per 100", courierRate: "Mia S.: 0,2 per 100" },
      proposal: { kind: "partial_refund", amount: 129, costParty: "partner", confidence: "middels", why: "Bildet viser feil rett. Forseglet pose peker mot partner.", reply: "Hei Ingrid. Du fikk feil rett fra Bryggen Sushi. Vi refunderer 129 kr til kortet ditt, det tar vanligvis 2–5 virkedager. Beklager.", partnerMsg: "Ordre AE-3201: kunden fikk laks-nigiri i stedet for vegetar-bowl (bilde vedlagt). 129 kr foreslås som justering. Bestrid innen 48 timer om du mener det er feil.", courierMsg: null },
      refund: { id: "RF-501", provider: "stripe", operation: "refund", amount: 129, status: "submitted", ref: "re_3Qx9KJ2eZvKYlo2C", idem: "SC-1042:129:1", at: "12:20" } },
    { id: "SC-1043", type: "not_delivered", source: "customer", orderId: "AE-3188", customer: "Magnus Lie", customerId: "C-3", partner: "Fyllingsdalen Pizza", courier: "Ali Hassan", courierId: "K-104", status: "executed", severity: "høy", fault: "courier", amount: 264, provider: "vipps", captured: true, slaDue: min(-190), created: "i går 19:31", decidedBy: "Kari N.", decided: "i går 19:52",
      text: "Står som levert, men ingenting kom.",
      timeline: [ev("18:40", "Kunde", "Bestilt · 264 kr · Vipps (fanget)"), ev("19:12", "Ali H.", "Hentet"), ev("19:29", "Ali H.", "Markert levert uten kode · «kunden svarte ikke»", "evidence"), ev("19:29", "System", "Budets posisjon 410 m fra adressen ved «levert»", "evidence"), ev("19:31", "Kunde", "Hjelp-arket: «Kom aldri»", "intake"), ev("19:36", "Ærend AI", "Forslag: full refusjon · Ærend bærer (budsak, v1)", "agent"), ev("19:52", "Kari N.", "Godkjent", "decision"), ev("19:52", "Refusjon", "Vipps · gjennomført", "auto"), ev("19:53", "Ærend", "Kunden varslet: «Løst · 264 kr refundert»", "auto")],
      evidence: { checklist: "4/4 haket", pin: "Ingen kode · levert uten kode", presence: "410 m fra adressen ved «levert»", prep: "Klar 19:05 · lovet 19:05", payment: "Fanget · Vipps · 264 kr", history: "0 saker", partnerRate: "Fyllingsdalen Pizza: 1,1 per 100", courierRate: "Ali H.: 2 saker siste 30 dager · flagg" },
      proposal: { kind: "full_refund", amount: 264, costParty: "aerend", confidence: "sterk", why: "Levert uten kode 410 m unna. Budforårsaket tap bæres av Ærend i v1, logges på budets kort.", reply: "Hei Magnus. Bestillingen din nådde deg ikke. Vi refunderer hele beløpet, 264 kr, til Vipps nå. Beklager, dette skulle ikke skjedd.", partnerMsg: null, courierMsg: "Ordre AE-3188 ble markert levert 410 m fra adressen. Saken er håndtert av Ærend. Du kan legge til hva du husker fra ordren i historikken." },
      refund: { id: "RF-497", provider: "vipps", operation: "refund", amount: 264, status: "succeeded", ref: "vp-8f31c2", idem: "SC-1043:264:1", at: "19:52" } },
    { id: "SC-1044", type: "partner_shortfall", source: "partner", orderId: "Æ-42K", customer: "Didrik Haugen", customerId: "C-1", partner: "Torgboden", courier: "—", courierId: null, status: "proposed", severity: "middels", fault: "partner", amount: 149, provider: "vipps", captured: true, slaDue: min(24), created: "12:52",
      text: "Partner meldte «Fiskesuppe» utsolgt etter betaling.",
      timeline: [ev("12:31", "Kunde", "Bestilt · 347 kr · Vipps (fanget)"), ev("12:33", "Torgboden", "Akseptert"), ev("12:52", "Torgboden", "Kassen: «Utsolgt etter betaling» → Fiskesuppe 1 av 2", "intake"), ev("12:52", "Ærend", "Partner ser «Ærend håndterer kunden»", "auto"), ev("12:52", "Ærend", "Kunden: «Vi ser på det · svar innen 30 min»", "auto"), ev("12:55", "Ærend AI", "Forslag klart", "agent")],
      evidence: { checklist: "Ikke hentet ennå", pin: "—", presence: "—", prep: "Under tilberedning", payment: "Fanget · Vipps · 347 kr", history: "1 sak (SC-1041, samme dag)", partnerRate: "Torgboden: 2,1 per 100", courierRate: "—" },
      proposal: { kind: "partial_refund", amount: 149, costParty: "partner", confidence: "sterk", why: "Partner bekreftet selv mangelen. Én porsjon fiskesuppe = 149 kr.", reply: "Hei Didrik. Torgboden hadde bare én porsjon fiskesuppe igjen. Vi refunderer 149 kr til Vipps nå, og resten av bestillingen er på vei som planlagt.", partnerMsg: "Ordre Æ-42K: kunden refunderes 149 kr for én fiskesuppe. Beløpet foreslås som justering på neste oppgjør.", courierMsg: null },
      refund: null },
    { id: "SC-1045", type: "partner_reject", source: "partner", orderId: "AE-3190", customer: "Sofie Rygg", customerId: "C-4", partner: "Grønn & Go", courier: "—", courierId: null, status: "closed", severity: "middels", fault: "partner", amount: 218, provider: "stripe", captured: false, slaDue: min(-1400), created: "i går 12:10", decidedBy: "Kari N.", decided: "i går 12:31",
      text: "Partner avslo etter aksept · «stenger tidlig».",
      timeline: [ev("11:58", "Kunde", "Bestilt · 218 kr · kort (autorisert, ikke fanget)"), ev("12:01", "Grønn & Go", "Akseptert"), ev("12:10", "Grønn & Go", "Avslo etter aksept: «stenger tidlig»", "intake"), ev("12:14", "Ærend AI", "Forslag: kansellering av autorisasjon (ingen refusjon nødvendig)", "agent"), ev("12:31", "Kari N.", "Godkjent", "decision"), ev("12:31", "Refusjon", "Stripe · autorisasjon kansellert", "auto"), ev("12:32", "Ærend", "Kunden varslet · saken lukket", "auto")],
      evidence: { checklist: "—", pin: "—", presence: "—", prep: "Avslått 9 min etter aksept", payment: "Autorisert, ikke fanget · Stripe · 218 kr", history: "0 saker", partnerRate: "Grønn & Go: 3 avslag etter aksept siste 30 dager · flagg", courierRate: "—" },
      proposal: { kind: "full_refund", amount: 218, costParty: "partner", confidence: "sterk", why: "Betalingen var ikke fanget → kanseller autorisasjonen. Ingen pengeflytting.", reply: "Hei Sofie. Grønn & Go kunne ikke ta bestillingen din i dag. Reservasjonen på kortet ditt er opphevet, ingenting er trukket.", partnerMsg: "Ordre AE-3190: avslag etter aksept registrert. Tre slike siste 30 dager, et menneske hos Ærend tar kontakt.", courierMsg: null },
      refund: { id: "RF-489", provider: "stripe", operation: "cancel", amount: 218, status: "succeeded", ref: "pi_3QwT…cancel", idem: "SC-1045:218:1", at: "i går 12:31" } },
    { id: "SC-1046", type: "delay", source: "system", orderId: "AE-3199", customer: "Live Moen", customerId: "C-5", partner: "Nordnes Bakeri", courier: "Jonas Kvam", courierId: "K-101", status: "open", severity: "lav", fault: "unknown", amount: 0, provider: "stripe", captured: true, slaDue: min(27), created: "12:58",
      text: "Levert 22 min etter lovet vindu.",
      timeline: [ev("11:50", "Kunde", "Bestilt · 118 kr · kort (fanget)"), ev("12:31", "System", "Levert 12:31 · lovet senest 12:09", "intake"), ev("12:58", "Ærend", "Sak opprettet automatisk · samler bevis", "auto")],
      evidence: { checklist: "2/2 haket", pin: "Kode bekreftet", presence: "Ved døra 12:30", prep: "Klar 12:14 · lovet 11:58 (+16 min)", payment: "Fanget · Stripe · 118 kr", history: "0 saker", partnerRate: "Nordnes Bakeri: 4 forsinkelser i dag · regnvær", courierRate: "Jonas K.: 0,4 per 100" },
      proposal: null, refund: null },
    { id: "SC-1047", type: "no_pin", source: "partner", orderId: "Æ-33R", customer: "Henrik Bru", customerId: "C-6", partner: "Torgboden", courier: "Ola Berg", courierId: "K-103", status: "closed", severity: "lav", fault: "customer", amount: 0, provider: "vipps", captured: true, slaDue: min(-3000), created: "fredag 18:22", decidedBy: "Super Admin", decided: "fredag 18:40",
      text: "Levert uten kode · «kunden svarte ikke, satt ved døren».",
      timeline: [ev("18:19", "Ola B.", "Levert uten kode · grunn: kunden svarte ikke · bilde ved døren", "evidence"), ev("18:22", "Torgboden", "«Levert uten kode» registrert", "intake"), ev("18:26", "Ærend AI", "Forslag: bare svar (bilde og posisjon bekrefter levering)", "agent"), ev("18:40", "Super Admin", "Godkjent", "decision"), ev("18:41", "Ærend", "Kunden fikk svar med bildet", "auto")],
      evidence: { checklist: "3/3 haket", pin: "Ingen kode · bilde ved døra 18:19", presence: "Ved adressen 18:17–18:21", prep: "I rute", payment: "Fanget · Vipps · 218 kr", history: "0 saker", partnerRate: "—", courierRate: "Ola B.: 0,6 per 100" },
      proposal: { kind: "reply", amount: 0, costParty: null, confidence: "sterk", why: "Bilde og posisjon bekrefter at leveringen er satt ved døra.", reply: "Hei Henrik. Budet fikk ikke svar og satte bestillingen ved døra 18:19, her er bildet. Si fra om noe ikke stemmer.", partnerMsg: null, courierMsg: null },
      refund: null },
    { id: "SC-1048", type: "no_courier", source: "system", orderId: "AE-3206", customer: "Ingrid Vold", customerId: "C-2", partner: "Bryggen Sushi", courier: "—", courierId: null, status: "approved", severity: "høy", fault: "aerend", amount: 264, provider: "stripe", captured: true, slaDue: min(-40), created: "12:38", decidedBy: "Super Admin", decided: "12:49",
      text: "Ingen bud funnet etter 25 min. Kunden avbestilte.",
      timeline: [ev("12:08", "Kunde", "Bestilt · 264 kr · kort (fanget)"), ev("12:33", "System", "Ingen bud etter 25 min · Ærend AI kontaktet 3 bud via WhatsApp (ingen svar)", "evidence"), ev("12:38", "System", "Sak opprettet · kunden ble tilbudt nytt vindu eller full refusjon", "intake"), ev("12:41", "Kunde", "Valgte full refusjon"), ev("12:43", "Ærend AI", "Forslag: full refusjon · Ærend bærer", "agent"), ev("12:49", "Super Admin", "Godkjent", "decision"), ev("12:49", "Refusjon", "Stripe · FEILET · charge_already_refunded? Nei: «insufficient_funds_in_balance»", "auto"), ev("12:50", "Refusjon", "Nytt forsøk 1/1 · feilet igjen · eskalert til menneske", "auto")],
      evidence: { checklist: "—", pin: "—", presence: "—", prep: "Klar 12:30 · maten holdt varm", payment: "Fanget · Stripe · 264 kr", history: "1 sak (SC-1042)", partnerRate: "—", courierRate: "—" },
      proposal: { kind: "full_refund", amount: 264, costParty: "aerend", confidence: "sterk", why: "Ingen bud tilgjengelig = Ærends ansvar.", reply: "Hei Ingrid. Vi fant dessverre ikke et bud til deg i dag. Hele beløpet, 264 kr, refunderes til kortet ditt innen 2–5 virkedager.", partnerMsg: "Ordre AE-3206: ingen bud funnet. Ærend dekker refusjonen. Maten avregnes på oppgjøret som vanlig.", courierMsg: null },
      refund: { id: "RF-503", provider: "stripe", operation: "refund", amount: 264, status: "failed", ref: "re_3QxA…", idem: "SC-1048:264:2", at: "12:50", error: "insufficient_funds_in_balance — Stripe-saldoen dekker ikke refusjonen. Fyll på eller vent på neste utbetaling." } },
    { id: "SC-1049", type: "stuck", source: "system", orderId: "AE-3203", customer: "Magnus Lie", customerId: "C-3", partner: "Sentrum Apotek", courier: "Mia Sørensen", courierId: "K-102", status: "reopened", severity: "middels", fault: "partner", amount: 0, provider: "vipps", captured: true, slaDue: min(9), created: "11:40", decidedBy: "Kari N.", decided: "12:05",
      text: "Ordren sto i «Klar» i 38 min. Kunden trykket «Ikke løst» etter svaret.",
      timeline: [ev("11:02", "Sentrum Apotek", "Merket klar"), ev("11:40", "System", "Fastlåst i «Klar» > 30 min", "intake"), ev("11:44", "Ærend AI", "Forslag: bare svar + ny dispatch", "agent"), ev("12:05", "Kari N.", "Godkjent · svar sendt", "decision"), ev("12:19", "Mia S.", "Levert"), ev("12:57", "Kunde", "«Ikke løst»: «Tabletten var feil styrke»", "intake"), ev("12:57", "Ærend", "Gjenåpnet · svar innen 15 min", "auto")],
      evidence: { checklist: "1/1 haket", pin: "Kode bekreftet 12:19", presence: "Ved døra", prep: "Klar 11:02 · hentet 12:11 (+69 min)", payment: "Fanget · Vipps · 189 kr", history: "1 sak", partnerRate: "Sentrum Apotek: 0,9 per 100", courierRate: "Mia S.: 0,2 per 100" },
      proposal: { kind: "escalate", amount: 0, costParty: null, confidence: "lav", why: "Reseptfritt legemiddel med feil styrke → menneske, ikke katalog.", reply: null, partnerMsg: null, courierMsg: null },
      refund: null },
    { id: "SC-1050", type: "missing_item", source: "customer", orderId: "AE-3195", customer: "Kim Aas", customerId: "C-9", partner: "Forstandsby Store", courier: "Ola Berg", courierId: "K-103", status: "escalated", severity: "høy", fault: "unknown", amount: 312, provider: "stripe", captured: true, slaDue: min(-15), created: "12:20", fraud: true,
      text: "«Hele posen manglet varer, vil ha alt tilbake.»",
      timeline: [ev("11:44", "Kunde", "Bestilt · 312 kr · kort (fanget) · nytt kort, ny enhet"), ev("12:12", "Ola B.", "Hentesjekkliste 6/6 haket · pose forseglet", "evidence"), ev("12:18", "Ola B.", "Levert med kode"), ev("12:20", "Kunde", "Hjelp-arket: «Noe mangler» → alle 6 linjer", "intake"), ev("12:21", "Ærend AI", "Svindelsignal: 4. sak på 30 dager · 3 ulike kort · samme enhets-ID som konto C-7. Ruter til menneske.", "agent"), ev("12:21", "Ærend", "Eskalert · ingen automatisk handling", "auto")],
      evidence: { checklist: "6/6 haket · forseglet", pin: "Kode bekreftet 12:18", presence: "Ved døra 12:17–12:19", prep: "I rute", payment: "Fanget · Stripe · 312 kr · nytt kort", history: "4 saker siste 30 dager (3 refundert) · flagg", partnerRate: "Forstandsby Store: 0,7 per 100", courierRate: "Ola B.: 0,6 per 100" },
      proposal: { kind: "escalate", amount: 0, costParty: null, confidence: "—", why: "Gjentatte krav, kort- og enhetsmønster. Kundens utsagn alene utfører aldri.", reply: null, partnerMsg: null, courierMsg: null },
      refund: null },
    { id: "SC-1051", type: "missing_item", source: "courier", orderId: "AE-3207", customer: "Didrik Haugen", customerId: "C-1", partner: "Forstandsby Store", courier: "Jonas Kvam", courierId: "K-101", status: "proposed", severity: "lav", fault: "partner", amount: 59, provider: "vipps", captured: true, slaDue: min(18), created: "12:46",
      text: "Budet: «Vare mangler ved henting» → Kaffe 500 g.",
      timeline: [ev("12:30", "Kunde", "Bestilt · 189 kr · Vipps (fanget)"), ev("12:46", "Jonas K.", "Hentesjekkliste: «Kaffe 500 g» mangler · butikken bekreftet tomt", "intake"), ev("12:46", "Ærend", "Budet ser «Meldt til Ærend» · kunden får «Vi ser på det»", "auto"), ev("12:49", "Ærend AI", "Forslag klart", "agent")],
      evidence: { checklist: "2/3 haket · butikk bekreftet", pin: "—", presence: "—", prep: "Klar 12:44", payment: "Fanget · Vipps · 189 kr", history: "2 saker i dag (SC-1041, SC-1044) · alle partnerbekreftet", partnerRate: "Forstandsby Store: 0,7 per 100", courierRate: "Jonas K.: 0,4 per 100" },
      proposal: { kind: "partial_refund", amount: 59, costParty: "partner", confidence: "sterk", why: "Butikken bekreftet mangelen ved henting.", reply: "Hei Didrik. Kaffen var utsolgt hos Forstandsby Store da budet hentet. Vi refunderer 59 kr til Vipps nå, resten er på vei.", partnerMsg: "Ordre AE-3207: «Kaffe 500 g» utsolgt ved henting. 59 kr foreslås som justering.", courierMsg: "Takk for meldingen om AE-3207. Ærend håndterer kunden." },
      refund: null },
  ];

  // ---- HOVEDBOK (ledger_entry) per ordre ----
  const LEDGER = {
    "Æ-40H": [{ at: "12:02", party: "customer", dir: "in", amount: 486, ref: "vp-2a91f0", what: "Betaling fanget (Vipps)" }],
    "AE-3201": [{ at: "11:20", party: "customer", dir: "in", amount: 264, ref: "pi_3QwR…", what: "Betaling fanget (Stripe)" }, { at: "12:20", party: "customer", dir: "out", amount: 129, ref: "re_3Qx9…", what: "Refusjon sendt · SC-1042" }, { at: "12:20", party: "partner", dir: "adjust", amount: -129, ref: "ADJ-311", what: "Partnerjustering foreslått" }],
    "AE-3188": [{ at: "18:40", party: "customer", dir: "in", amount: 264, ref: "vp-7c1e…", what: "Betaling fanget (Vipps)" }, { at: "19:52", party: "customer", dir: "out", amount: 264, ref: "vp-8f31c2", what: "Refusjon gjennomført · SC-1043" }, { at: "19:52", party: "aerend", dir: "cost", amount: -264, ref: "SC-1043", what: "Ærend bærer (budsak, v1)" }],
    "AE-3190": [{ at: "11:58", party: "customer", dir: "auth", amount: 218, ref: "pi_3QwT…", what: "Autorisert (ikke fanget)" }, { at: "12:31", party: "customer", dir: "void", amount: 218, ref: "pi_3QwT…cancel", what: "Autorisasjon kansellert · SC-1045" }],
    "AE-3206": [{ at: "12:08", party: "customer", dir: "in", amount: 264, ref: "pi_3QxA…", what: "Betaling fanget (Stripe)" }, { at: "12:49", party: "customer", dir: "out", amount: 264, ref: "re_3QxA…", what: "Refusjon FEILET · SC-1048" }],
    "Æ-42K": [{ at: "12:31", party: "customer", dir: "in", amount: 347, ref: "vp-9d20…", what: "Betaling fanget (Vipps)" }],
    "AE-3207": [{ at: "12:30", party: "customer", dir: "in", amount: 189, ref: "vp-1b77…", what: "Betaling fanget (Vipps)" }],
    "AE-3203": [{ at: "10:58", party: "customer", dir: "in", amount: 189, ref: "vp-4e0a…", what: "Betaling fanget (Vipps)" }],
    "AE-3199": [{ at: "11:50", party: "customer", dir: "in", amount: 118, ref: "pi_3QwZ…", what: "Betaling fanget (Stripe)" }],
    "AE-3195": [{ at: "11:44", party: "customer", dir: "in", amount: 312, ref: "pi_3Qx0…", what: "Betaling fanget (Stripe)" }],
    "Æ-33R": [{ at: "17:40", party: "customer", dir: "in", amount: 218, ref: "vp-c3…", what: "Betaling fanget (Vipps)" }],
  };
  const PARTY = { customer: "Kunde", partner: "Partner", courier: "Bud", aerend: "Ærend" };
  const DIR = { in: ["Inn", "green"], out: ["Ut", "red"], adjust: ["Justering", "amber"], cost: ["Kostnad", "amber"], auth: ["Autorisert", "gray"], void: ["Opphevet", "gray"] };

  // ---- PARTNERJUSTERINGER (settlement_adjustment) ----
  const ADJUSTMENTS = [
    { id: "ADJ-311", partner: "Bryggen Sushi", partnerId: "P-02", orderId: "AE-3201", caseId: "SC-1042", amount: -129, status: "proposed", disputeUntil: min(60 * 47), settlement: "Uke 40" },
    { id: "ADJ-309", partner: "Torgboden", partnerId: "P-01", orderId: "Æ-38F", caseId: "SC-1036", amount: -60, status: "disputed", disputeNote: "Kunden hentet feil pose selv i luka, vi har video.", disputedAt: "i går 16:02", settlement: "Uke 40" },
    { id: "ADJ-304", partner: "Grønn & Go", partnerId: "P-05", orderId: "AE-3190", caseId: "SC-1045", amount: 0, status: "applied", settlement: "Uke 39", note: "Kansellering · ingen justering, kun logg" },
    { id: "ADJ-298", partner: "Fyllingsdalen Pizza", partnerId: "P-04", orderId: "AE-3102", caseId: "SC-1019", amount: -199, status: "applied", settlement: "Uke 39" },
    { id: "ADJ-287", partner: "Torgboden", partnerId: "P-01", orderId: "Æ-34B", caseId: "SC-1004", amount: -49, status: "applied", settlement: "Uke 38", disputeExpired: true },
  ];
  const ADJ_STATUS = { proposed: ["Foreslått", "amber"], disputed: ["Bestridt · frosset", "red"], applied: ["Anvendt", "green"] };

  // ---- MODERERINGSKØ (feed_post + screening_result) ----
  const CHECK = { price: "Prisavvik mot produkt", refprice: "«Før»-pris uten dokumentasjon", prohibited: "Alkohol / forbudt kategori", product: "Manglende produktkobling", image: "Bildeproblem", duplicate: "Duplikat", language: "Annet språk", wording: "Ordvalg (brand-regel)" };
  const POSTS = [
    { id: "FP-2201", partner: "Nordnes Bakeri", partnerId: "P-03", author: "partner", title: "Kanelboller rett fra ovnen", text: "Kanelboller rett fra ovnen kl. 14. Ferske hele dagen.", product: "Kanelbolle · 30 kr", price: 30, productPrice: 30, status: "published", outcome: "clean", screenedIn: "41 s", at: "12:31", checks: [], reasons: [] },
    { id: "FP-2202", partner: "Torgboden", partnerId: "P-01", author: "partner", title: "Fiskesuppe til 129 kr i dag", text: "Fiskesuppe til 129 kr i dag! Kom før den er borte.", product: "Fiskesuppe · 149 kr", price: 129, productPrice: 149, status: "held", outcome: "hold", screenedIn: "38 s", at: "12:44", slaDue: min(84), checks: ["price", "wording"], reasons: ["Prisen i innlegget (129 kr) er ikke lik produktets pris (149 kr). Endre produktprisen først, eller rett teksten.", "«!» og «før den er borte» bryter brand-regelen om rolig språk. Forslag: «Fiskesuppe, 149 kr. Varm hele dagen.»"] },
    { id: "FP-2203", partner: "Bryggen Sushi", partnerId: "P-02", author: "partner", title: "Fredagsøl til sushien", text: "Fredagsøl til sushien! 2 for 1 på Hansa fra kl. 16.", product: "Hansa 0,33 · 89 kr", price: 89, productPrice: 89, status: "propose_reject", outcome: "propose_reject", screenedIn: "22 s", at: "12:12", slaDue: min(-25), checks: ["prohibited"], reasons: ["Alkoholreklame er forbudt i Norge (alkoholloven § 9-2). Innlegget kan ikke publiseres. Fjern ølet, så kan sushien gjerne publiseres."] },
    { id: "FP-2204", partner: "Fyllingsdalen Pizza", partnerId: "P-04", author: "partner", title: "Margherita før 189, nå 149", text: "Margherita før 189, nå 149. Spar 40 kr denne uken.", product: "Margherita · 149 kr", price: 149, productPrice: 149, status: "propose_reject", outcome: "propose_reject", screenedIn: "35 s", at: "12:58", slaDue: min(112), checks: ["refprice"], reasons: ["«Før»-pris krever dokumentert laveste pris siste 30 dager (Forbrukertilsynets prisregler). Produktet mangler referansepris. Fjern «før 189» og «spar 40 kr», eller legg inn referansepris på produktet."] },
    { id: "FP-2205", partner: "Ærend", partnerId: null, author: "aerend", title: "Regn i Bergen · budene bruker litt lenger tid", text: "Regn i Bergen i kveld. Budene bruker litt lenger tid, vinduene kan bli 5–10 minutter videre.", product: null, price: null, productPrice: null, status: "held", outcome: "hold", screenedIn: "19 s", at: "13:01", slaDue: min(118), checks: ["product"], reasons: ["Innlegget mangler produktkobling. Ærend-forfattere kan publisere over tilbakeholdelsen med logget årsak."] },
  ];
  const POST_STATUS = { published: ["Publisert", "green"], held: ["Holdt tilbake", "amber"], propose_reject: ["Foreslått avvist", "red"], rejected: ["Avvist", "red"], pending_review: ["Til gjennomgang", "gray"] };

  // ---- AGENTER F og G (agent_config) ----
  const AGENT_F = { id: "agent_support", name: "Agent F · Support og unntak", enabled: true, autoAck: true, evidenceRequired: true, fraudToHuman: true, routeRepeatToHuman: true, slaDecision: 30, slaReopen: 15 };
  const AGENT_G = { id: "agent_feed_screen", name: "Agent G · Feed-screening", enabled: true, autoPublishClean: true, holdOther: true, slaHold: 2, maxPostsPerDay: 6, duplicateHours: 24, languageHold: true };

  // ---- STYRING (godkjenningsrate m.m.) ----
  const GOV = {
    F: { approvalRate: 96, medianSeconds: 4, editRate: 9, overturnRate: 3, decided: 212, period: "siste 14 dager" },
    G: { approvalRate: 71, medianSeconds: 48, editRate: 22, overturnRate: 1, decided: 63, period: "siste 14 dager", autoPublished: 418, held: 63 },
  };
  const SAMPLES = [
    { id: "SC-1031", agent: "F", kind: "Godkjent · delvis refusjon 79 kr", by: "Kari N.", result: null },
    { id: "SC-1027", agent: "F", kind: "Godkjent · bare svar", by: "Super Admin", result: "right" },
    { id: "SC-1022", agent: "F", kind: "Godkjent · full refusjon 264 kr", by: "Kari N.", result: null },
    { id: "FP-2188", agent: "G", kind: "Auto-publisert · rent innlegg", by: "Agent G", result: null },
    { id: "FP-2179", agent: "G", kind: "Godkjent etter hold · prisavvik rettet", by: "Super Admin", result: "wrong", note: "Prisen var fortsatt feil i bildeteksten." },
    { id: "SC-1016", agent: "F", kind: "Godkjent · goodwill 30 kr", by: "Kari N.", result: null },
  ];

  const LOG = [];
  const log = (kind, what, who) => LOG.unshift({ at: hm(NOW), kind, what, who: who || "Super Admin" });
  log("agent", "SC-1051 · forslag klart · delvis refusjon 59 kr", "Agent F");
  log("auto", "FP-2201 · rent innlegg publisert etter 41 s", "Agent G");
  log("decision", "SC-1048 · godkjent · refusjon feilet hos Stripe · eskalert", "Super Admin");
  log("agent", "SC-1050 · svindelsignal · rutet til menneske", "Agent F");

  // ---- HANDLINGER (server-autoritative, 422-koder) ----
  const caseById = (id) => CASES.find((c) => c.id === id);
  const slaText = (d) => { const m = Math.round((d - NOW) / 60000); if (m >= 60) return Math.floor(m / 60) + " t " + (m % 60) + " min igjen"; if (m >= 0) return m + " min igjen"; const o = -m; return (o >= 60 ? Math.floor(o / 60) + " t " + (o % 60) + " min" : o + " min") + " over"; };
  const slaTone = (d) => { const m = (d - NOW) / 60000; return m < 0 ? "warn" : m < 10 ? "accent" : "ok"; };

  const runRefund = (c, amount) => {
    if (!c.captured) { c.refund = { id: "RF-" + (510 + LEDGER.__n++), provider: c.provider, operation: "cancel", amount, status: "succeeded", ref: "cancel_" + c.orderId, idem: c.id + ":" + amount + ":1", at: hm(NOW) }; (LEDGER[c.orderId] = LEDGER[c.orderId] || []).push({ at: hm(NOW), party: "customer", dir: "void", amount, ref: c.refund.ref, what: "Autorisasjon kansellert · " + c.id }); return c.refund; }
    c.refund = { id: "RF-" + (510 + LEDGER.__n++), provider: c.provider, operation: "refund", amount, status: "submitted", ref: (c.provider === "stripe" ? "re_" : "vp-") + Math.random().toString(36).slice(2, 8), idem: c.id + ":" + amount + ":1", at: hm(NOW) };
    (LEDGER[c.orderId] = LEDGER[c.orderId] || []).push({ at: hm(NOW), party: "customer", dir: "out", amount, ref: c.refund.ref, what: "Refusjon sendt · " + c.id });
    if (c.proposal && c.proposal.costParty === "partner") { const a = { id: "ADJ-" + (312 + ADJUSTMENTS.length), partner: c.partner, orderId: c.orderId, caseId: c.id, amount: -amount, status: "proposed", disputeUntil: min(CONFIG.disputeWindowHours * 60), settlement: "Uke 40" }; ADJUSTMENTS.unshift(a); LEDGER[c.orderId].push({ at: hm(NOW), party: "partner", dir: "adjust", amount: -amount, ref: a.id, what: "Partnerjustering foreslått" }); }
    return c.refund;
  };
  LEDGER.__n = 0;

  const approve = (id, who, edit) => {
    const c = caseById(id); if (!c) return { ok: false, code: "CASE_NOT_FOUND" };
    if (!["proposed", "reopened", "escalated", "open"].includes(c.status)) return { ok: false, code: "CASE_ALREADY_DECIDED" };
    if (!c.proposal) return { ok: false, code: "NO_PROPOSAL_YET" };
    if (edit) { c.proposal = { ...c.proposal, ...edit }; c.edited = true; }
    const amt = c.proposal.amount || 0;
    if (amt > 0 && !c.captured && c.proposal.kind !== "full_refund") return { ok: false, code: "PAYMENT_NOT_CAPTURED", text: "Betalingen er bare autorisert. Delvis refusjon er ikke mulig før fangst — kanseller autorisasjonen (full) eller vent." };
    if (amt > 0 && c.provider === "stripe" && c.captured && c.orderId === "AE-3195") return { ok: false, code: "PROVIDER_LIMIT", text: "Stripe: refusjonsvinduet (180 dager) er passert for denne betalingen." };
    c.status = "approved"; c.decidedBy = who; c.decided = hm(NOW); c.amount = amt;
    c.timeline.push(ev(hm(NOW), who, (c.edited ? "Endret og godkjent" : "Godkjent") + (amt ? " · " + kr(amt) : ""), "decision"));
    if (amt > 0) { const r = runRefund(c, amt); c.timeline.push(ev(hm(NOW), "Refusjon", PROVIDER[r.provider] + " · " + OP[r.operation] + " · " + REFUND_STATUS[r.status][0], "auto")); if (r.status === "succeeded") c.status = "executed"; }
    else { c.status = "executed"; }
    if (c.proposal.reply) c.timeline.push(ev(hm(NOW), "Ærend", "Kunden varslet: «" + (amt ? "Løst · " + kr(amt) + " refundert" : "Svar fra Ærend") + "»", "auto"));
    log("decision", c.id + " · " + (c.edited ? "endret og godkjent" : "godkjent") + (amt ? " · " + kr(amt) : ""), who);
    return { ok: true };
  };
  const reject = (id, who, why) => { const c = caseById(id); if (!c) return { ok: false, code: "CASE_NOT_FOUND" }; if (!why) return { ok: false, code: "REASON_REQUIRED" }; if (!["proposed", "reopened", "escalated", "open"].includes(c.status)) return { ok: false, code: "CASE_ALREADY_DECIDED" }; c.status = "closed"; c.decidedBy = who; c.decided = hm(NOW); c.why = why; c.timeline.push(ev(hm(NOW), who, "Avvist forslaget · " + why, "decision")); log("decision", c.id + " · avvist · " + why, who); return { ok: true }; };
  const escalate = (id, who) => { const c = caseById(id); if (!c) return { ok: false }; c.status = "escalated"; c.timeline.push(ev(hm(NOW), who, "Eskalert til menneske", "decision")); return { ok: true }; };
  const retryRefund = (id, who) => { const c = caseById(id); if (!c || !c.refund) return { ok: false, code: "NO_REFUND" }; if (c.refund.status !== "failed") return { ok: false, code: "REFUND_NOT_FAILED" }; c.refund = { ...c.refund, status: "submitted", idem: c.id + ":" + c.refund.amount + ":" + (Number(c.refund.idem.split(":")[2]) + 1), at: hm(NOW), error: null }; c.timeline.push(ev(hm(NOW), who, "Refusjon sendt på nytt · idempotensnøkkel " + c.refund.idem, "decision")); log("decision", c.id + " · refusjon prøvd igjen", who); return { ok: true }; };
  const manualRefund = (orderId, amount, who, reason) => {
    const led = LEDGER[orderId]; if (!led) return { ok: false, code: "ORDER_NOT_FOUND" };
    const cap = led.find((l) => l.dir === "in"); const auth = led.find((l) => l.dir === "auth");
    if (!cap && auth) return { ok: false, code: "PAYMENT_NOT_CAPTURED", text: "Betalingen er bare autorisert. Bruk kansellering, ikke refusjon." };
    if (!cap) return { ok: false, code: "PAYMENT_NOT_FOUND" };
    const refunded = led.filter((l) => l.dir === "out").reduce((s, l) => s + l.amount, 0);
    if (amount <= 0) return { ok: false, code: "AMOUNT_INVALID" };
    if (refunded + amount > cap.amount) return { ok: false, code: "AMOUNT_EXCEEDS_CAPTURE", text: "Maks " + kr(cap.amount - refunded) + " kan refunderes på denne ordren." };
    if (!reason) return { ok: false, code: "REASON_REQUIRED" };
    const id = "SC-" + (1052 + CASES.filter((c) => c.manual).length);
    const c = { id, type: "wrong_item", source: "system", orderId, customer: "—", partner: "—", courier: "—", status: "executed", severity: "lav", fault: "aerend", amount, provider: /^vp/.test(cap.ref) ? "vipps" : "stripe", captured: true, slaDue: NOW, created: hm(NOW), decidedBy: who, decided: hm(NOW), manual: true, text: "Manuell refusjon fra ordren: " + reason, timeline: [ev(hm(NOW), who, "Manuell refusjon " + kr(amount) + " · " + reason, "decision")], evidence: {}, proposal: { kind: "partial_refund", amount, costParty: "aerend", reply: null, why: reason }, refund: null };
    CASES.unshift(c); runRefund(c, amount); c.timeline.push(ev(hm(NOW), "Refusjon", PROVIDER[c.provider] + " · sendt", "auto")); log("decision", id + " · manuell refusjon " + kr(amount) + " på " + orderId, who);
    return { ok: true, caseId: id };
  };
  const decideDispute = (adjId, who, uphold) => { const a = ADJUSTMENTS.find((x) => x.id === adjId); if (!a) return { ok: false }; if (a.status !== "disputed") return { ok: false, code: "NOT_DISPUTED" }; a.status = uphold ? "applied" : "applied"; a.amount = uphold ? a.amount : 0; a.decidedBy = who; a.note = uphold ? "Bestridelse avvist · justering står" : "Bestridelse tatt til følge · justering fjernet"; log("decision", a.id + " · " + a.note, who); return { ok: true }; };

  const postById = (id) => POSTS.find((p) => p.id === id);
  const approvePost = (id, who, editText, overrideReason) => { const p = postById(id); if (!p) return { ok: false }; if (p.status === "published" || p.status === "rejected") return { ok: false, code: "POST_ALREADY_DECIDED" }; if (p.checks.includes("product") && !p.product && p.author !== "aerend") return { ok: false, code: "PRODUCT_LINK_REQUIRED", text: "Innlegget må kobles til et aktivt produkt hos samme partner før publisering." }; if (p.checks.includes("product") && p.author === "aerend" && !overrideReason) return { ok: false, code: "OVERRIDE_REASON_REQUIRED" }; if (editText) { p.text = editText; p.edited = true; } p.status = "published"; p.decidedBy = who; p.decidedAt = hm(NOW); p.overrideReason = overrideReason || null; log("decision", p.id + " · " + (editText ? "redigert og publisert" : "publisert") + (overrideReason ? " · over hold: " + overrideReason : ""), who); return { ok: true }; };
  const rejectPost = (id, who, reason) => { const p = postById(id); if (!p) return { ok: false }; if (!reason) return { ok: false, code: "REASON_REQUIRED" }; if (p.status === "published" || p.status === "rejected") return { ok: false, code: "POST_ALREADY_DECIDED" }; p.status = "rejected"; p.decidedBy = who; p.decidedAt = hm(NOW); p.rejectReason = reason; log("decision", p.id + " · avvist · " + reason, who); return { ok: true }; };

  const setAgent = (which, patch) => Object.assign(which === "F" ? AGENT_F : AGENT_G, patch);
  const setConfig = (patch) => Object.assign(CONFIG, patch);
  const setCap = (k, v) => { CONFIG.caps[k] = v; };
  const sample = (id, result, note) => { const s = SAMPLES.find((x) => x.id === id); if (s) { s.result = result; s.note = note || s.note; } };

  // Mønstre (flagg, aldri handling)
  const PATTERNS = {
    couriers: [{ id: "K-104", name: "Ali Hassan", cases30: 2, per100: 3.1, trend: [0, 0, 1, 0, 0, 1], flag: true }, { id: "K-103", name: "Ola Berg", cases30: 2, per100: 0.6, trend: [0, 1, 0, 0, 1, 0], flag: false }, { id: "K-101", name: "Jonas Kvam", cases30: 1, per100: 0.4, trend: [0, 0, 0, 0, 0, 1], flag: false }, { id: "K-102", name: "Mia Sørensen", cases30: 1, per100: 0.2, trend: [0, 0, 0, 1, 0, 0], flag: false }],
    partners: [{ id: "P-05", name: "Grønn & Go", cases30: 3, per100: 9.4, trend: [0, 0, 1, 1, 0, 1], flag: true, note: "3 avslag etter aksept" }, { id: "P-01", name: "Torgboden", cases30: 5, per100: 2.1, trend: [1, 0, 1, 1, 0, 2], flag: true, note: "Manglende varer" }, { id: "P-02", name: "Bryggen Sushi", cases30: 3, per100: 1.8, trend: [1, 0, 0, 1, 0, 1], flag: false }, { id: "P-04", name: "Fyllingsdalen Pizza", cases30: 2, per100: 1.1, trend: [0, 1, 0, 0, 0, 1], flag: false }, { id: "P-03", name: "Nordnes Bakeri", cases30: 4, per100: 1.9, trend: [0, 0, 0, 0, 1, 3], flag: false, note: "Forsinkelser i regnvær" }],
  };

  // ARB-nøkler (EN default / NB) for alt nytt i panelet
  const ARB = {
    "support.status.open": ["Open", "Åpen"], "support.status.proposed": ["Proposed", "Foreslått"], "support.status.approved": ["Approved", "Godkjent"], "support.status.executed": ["Executed", "Utført"], "support.status.closed": ["Closed", "Lukket"], "support.status.escalated": ["Escalated", "Eskalert"], "support.status.reopened": ["Reopened", "Gjenåpnet"],
    "support.action.approve": ["Approve", "Godkjenn"], "support.action.edit": ["Edit", "Endre"], "support.action.reject": ["Reject", "Avvis"], "support.action.retry": ["Retry", "Prøv igjen"], "support.action.escalate": ["Escalate", "Eskaler"],
    "support.caps.zero": ["No automatic money movement until caps are set.", "Ingen automatisk pengeflytting før takene settes."],
    "support.gov.warning": ["Approval rate above 95 % with decisions under a few seconds — review the guardrails.", "Godkjenningsrate over 95 % og beslutninger på få sekunder — se over rekkverkene."],
    "refund.status.requested": ["Requested", "Bedt om"], "refund.status.submitted": ["Submitted", "Sendt"], "refund.status.succeeded": ["Succeeded", "Gjennomført"], "refund.status.failed": ["Failed", "Feilet"], "refund.status.pending_provider": ["Waiting for provider", "Venter på leverandør"],
    "adjust.status.proposed": ["Proposed", "Foreslått"], "adjust.status.disputed": ["Disputed", "Bestridt"], "adjust.status.applied": ["Applied", "Anvendt"],
    "feed.status.pending_review": ["In review", "Til gjennomgang"], "feed.status.held": ["Held", "Holdt tilbake"], "feed.status.propose_reject": ["Rejection proposed", "Foreslått avvist"], "feed.status.published": ["Published", "Publisert"], "feed.status.rejected": ["Rejected", "Avvist"],
    "feed.action.approve": ["Approve", "Godkjenn"], "feed.action.edit_publish": ["Edit and publish", "Rediger og publiser"], "feed.action.reject": ["Reject", "Avvis"], "feed.sla.passed": ["Past SLA · never auto-published", "Over SLA · publiseres aldri automatisk"],
  };

  window.SUP = { kr, NOW, hm, min, CONFIG, TYPE, SOURCE, FAULT, STATUS, KIND, REFUND_STATUS, PROVIDER, OP, CASES, caseById, LEDGER, PARTY, DIR, ADJUSTMENTS, ADJ_STATUS, POSTS, POST_STATUS, CHECK, postById, AGENT_F, AGENT_G, GOV, SAMPLES, LOG, PATTERNS, ARB, slaText, slaTone, approve, reject, escalate, retryRefund, manualRefund, decideDispute, approvePost, rejectPost, setAgent, setConfig, setCap, sample };
})();
