/* Ærend Kommersiell — Geo & Coverage mock data (spec v1.0 «Geo & Coverage System»).
   Single source for «Områder»: regions, zones as H3-like cell sets, store placement,
   courier eligibility, unmet demand, Agent E proposals, country packs, templates, logs.
   Stores and couriers reference window.COM.PARTNERS / COM.COURIERS by id — never duplicated.
   Cells are axial hex coords "q,r" standing in for H3 res-9 ids. Exposed as window.GEO. */
(function () {
  const key = (q, r) => q + "," + r;
  const disk = (cq, cr, rad, skip) => { const out = []; for (let q = -rad; q <= rad; q++) for (let r = Math.max(-rad, -q - rad); r <= Math.min(rad, -q + rad); r++) { const k = key(cq + q, cr + r); if (!skip || !skip(cq + q, cr + r)) out.push(k); } return out; };
  const uniq = (a) => Array.from(new Set(a));
  // Byfjorden / Store Lungegårdsvann: cells that are water (never in zones)
  const WATER = new Set([].concat(
    disk(-9, 2, 3), disk(-8, -2, 2), disk(-6, -5, 2), disk(-5, -8, 2), disk(-3, -10, 2), disk(-1, -12, 2),
    disk(-10, 6, 2), disk(-11, 9, 2), disk(-9, 11, 1), disk(1, 3, 1), disk(2, 4, 1), disk(0, 4, 0)
  ));
  const isWater = (q, r) => WATER.has(key(q, r));
  const land = (cells) => cells.filter((k) => !WATER.has(k));

  const REGIONS = [
    { id: "bergen", name: "Bergen", country: "NO", status: "active", centre: "Torgallmenningen", res: 9, launched: "2025-03" },
    { id: "stavanger", name: "Stavanger", country: "NO", status: "planned", centre: "Vågen", res: 9, launched: null },
    { id: "kobenhavn", name: "København", country: "DK", status: "brief", centre: "Indre By", res: 9, launched: null },
  ];

  let ZONES = [
    { id: "bergenhus", regionId: "bergen", name: "Bergenhus", status: "active", hours: "08–23", fee: 29, minOrder: 149, maxTravelMin: 12, courierTarget: 14, color: "#1E4F5C",
      cells: land(disk(-2, -2, 4).concat(disk(-4, 1, 2), disk(1, -5, 2))), etaP50: 24, etaP90: 38, ordersPerHour: 31, onlineNow: 12, overrides: 1 },
    { id: "arstad", regionId: "bergen", name: "Årstad", status: "active", hours: "09–22", fee: 29, minOrder: 149, maxTravelMin: 14, courierTarget: 8, color: "#2A6272",
      cells: land(disk(4, 3, 3).concat(disk(6, 6, 2))), etaP50: 27, etaP90: 44, ordersPerHour: 14, onlineNow: 5, overrides: 0 },
    { id: "fana", regionId: "bergen", name: "Fana", status: "active", hours: "10–21", fee: 39, minOrder: 199, maxTravelMin: 16, courierTarget: 6, color: "#3A7888",
      cells: land(disk(5, 12, 3).concat(disk(2, 15, 2))), etaP50: 31, etaP90: 52, ordersPerHour: 6, onlineNow: 2, overrides: 0 },
    { id: "laksevag", regionId: "bergen", name: "Laksevåg", status: "draft", hours: "10–22", fee: 39, minOrder: 199, maxTravelMin: 14, courierTarget: 5, color: "#8B857B",
      cells: land(disk(-9, 6, 2).concat(disk(-7, 9, 2), disk(-12, 8, 1))), etaP50: null, etaP90: null, ordersPerHour: 0, onlineNow: 1, overrides: 0 },
  ];
  const zoneById = (id) => ZONES.find((z) => z.id === id);
  const cellZone = (k) => ZONES.find((z) => z.cells.includes(k));
  const regionZones = (rid) => ZONES.filter((z) => z.regionId === rid);

  // ---- STORE PLACEMENT (store_location) — one row per partner in COM.PARTNERS ----
  // placement: placed | waiting_zone | outside_region | needs_review (low geocode confidence)
  let STORE_LOCATIONS = [
    { storeId: "P-01", cell: "-2,-1", zoneId: "bergenhus", placement: "placed", confidence: 0.97, source: "Kartverket", override: false, pinConfirmed: true, selfDelivery: false },
    { storeId: "P-02", cell: "-3,-3", zoneId: "bergenhus", placement: "placed", confidence: 0.99, source: "Kartverket", override: false, pinConfirmed: true, selfDelivery: false },
    { storeId: "P-03", cell: "-5,-1", zoneId: "bergenhus", placement: "placed", confidence: 0.95, source: "Kartverket", override: true, overrideBy: "Kari Operasjon", overrideWhy: "Registrert adresse er kontoret · pin flyttet til bakeriet", pinConfirmed: true, selfDelivery: false },
    { storeId: "P-04", cell: "-8,8", zoneId: null, placement: "waiting_zone", confidence: 0.96, source: "Kartverket", override: false, pinConfirmed: true, selfDelivery: true, selfRadiusKm: 3 },
    { storeId: "P-05", cell: "-1,-9", zoneId: null, placement: "waiting_zone", confidence: 0.93, source: "Kartverket", override: false, pinConfirmed: true, selfDelivery: false },
    { storeId: "P-06", cell: "0,-1", zoneId: "bergenhus", placement: "needs_review", confidence: 0.61, source: "Kartverket · 2 kandidater", override: false, pinConfirmed: false, selfDelivery: false,
      agentPin: { cell: "-1,0", why: "Brreg-adresse Torgallmenningen 8 gir to treff (gateplan og 2. etasje). Partnerens tekst «inngang fra Torgallmenningen» + kartkontekst peker på gateplan.", ask: "Er dette riktig hentested? (inngang Torgallmenningen)" } },
  ];
  const storeLoc = (id) => STORE_LOCATIONS.find((s) => s.storeId === id);

  // ---- COURIER ELIGIBILITY (courier_home + courier_zone_eligibility) ----
  // source: home | adjacent | auto_extended | approved ; optedOut per zone
  let COURIER_ZONES = [
    { courierId: "K-101", homeZone: "bergenhus", homeCell: "-3,0", eligible: [["bergenhus", "home"], ["arstad", "adjacent"]], optOut: [], standing: "good" },
    { courierId: "K-102", homeZone: "bergenhus", homeCell: "-1,-3", eligible: [["bergenhus", "home"], ["arstad", "adjacent"]], optOut: ["arstad"], standing: "good" },
    { courierId: "K-103", homeZone: "arstad", homeCell: "5,4", eligible: [["arstad", "home"], ["bergenhus", "adjacent"], ["fana", "auto_extended"]], optOut: [], standing: "good" },
    { courierId: "K-104", homeZone: "bergenhus", homeCell: "-2,1", eligible: [["bergenhus", "home"]], optOut: [], standing: "pending" },
    { courierId: "K-105", homeZone: "laksevag", homeCell: "-8,7", eligible: [["laksevag", "home"], ["bergenhus", "adjacent"]], optOut: [], standing: "good" },
    { courierId: "K-106", homeZone: "fana", homeCell: "5,13", eligible: [["fana", "home"], ["arstad", "adjacent"]], optOut: [], standing: "good" },
  ];
  const courierZones = (id) => COURIER_ZONES.find((c) => c.courierId === id);
  const zoneCouriers = (zid) => COURIER_ZONES.filter((c) => c.eligible.some((e) => e[0] === zid) && !c.optOut.includes(zid));

  // ---- LIVE PRESENCE (aggregated per cell — never individual) ----
  const PRESENCE = { "-2,-2": 3, "-1,-1": 2, "-3,0": 2, "-4,-2": 1, "0,-3": 1, "1,-4": 1, "-2,1": 2, "4,3": 2, "5,5": 1, "3,2": 1, "6,7": 1, "5,12": 1, "4,13": 1, "-8,7": 1 };

  // ---- UNMET DEMAND (h3, count, last_seen) — Åsane and Nesttun ----
  const DEMAND = [].concat(
    disk(-1, -9, 2).map((k, i) => ({ cell: k, count: 38 - i * 2, waitlist: 9 - Math.floor(i / 2), lastSeen: i < 4 ? "i dag" : "i går", area: "Åsane" })),
    disk(5, 8, 1).map((k, i) => ({ cell: k, count: 22 - i * 2, waitlist: 6 - Math.floor(i / 2), lastSeen: "i dag", area: "Nesttun" })),
    [["7,9", 14, 4], ["8,9", 11, 3], ["6,9", 9, 2], ["-10,8", 7, 2], ["-11,7", 5, 1]].map(([k, c, w]) => ({ cell: k, count: c, waitlist: w, lastSeen: "i går", area: k.startsWith("-") ? "Laksevåg" : "Nesttun" }))
  ).filter((d) => !WATER.has(d.cell));
  const demandAt = (k) => DEMAND.find((d) => d.cell === k);

  // ---- AGENT E PROPOSALS (agent_proposal + geo payloads) ----
  const TODAY = "2026-09-24";
  let PROPOSALS = [
    { id: "GEO-041", type: "extension", title: "Utvid Årstad med 14 celler mot Nesttun", zoneId: "arstad", status: "pending", created: "2026-09-22 06:10", expires: "2026-09-29",
      add: uniq(land(disk(6, 9, 2).concat(disk(5, 8, 1), ["8,10", "9,9"]))).filter((k) => !ZONES.find((z) => z.id === "arstad").cells.includes(k)).slice(0, 14), remove: [],
      evidence: { demand: 118, waitlist: 27, storesWaiting: 0, storesNear: ["P-04"], couriersEligible: 3, couriersOnlineAvg: 2, etaP50: 29, etaP90: 46, tool: "coverage_stats · demand_heat · eta_stats" },
      consequences: { storesLive: 0, couriersNotified: 6, waitlistNotified: 27, customersCovered: 41 },
      rationale: "Udekket etterspørsel i Nesttun-cellene har vokst 38 % siste 14 dager. Tre kvalifiserte bud i Årstad rekker cellene innen 14 min reisetid, og to til er innenfor guardrails for utvidelse. Ingen ny sone trengs." },
    { id: "GEO-042", type: "new_zone", title: "Ny sone: Åsane", zoneId: null, regionId: "bergen", status: "pending", created: "2026-09-23 06:05", expires: "2026-09-30", brief: true,
      add: land(disk(-1, -9, 2)), remove: [],
      evidence: { demand: 214, waitlist: 41, storesWaiting: 1, storesNear: ["P-05"], couriersEligible: 3, couriersOnlineAvg: 1, etaP50: 33, etaP90: 55, tool: "coverage_stats · demand_heat · eta_stats · geocode" },
      consequences: { storesLive: 1, couriersNotified: 3, waitlistNotified: 41, customersCovered: 214 },
      brief: { candidateZones: ["Åsane sentrum (19 celler)", "Ulset (8 celler, fase 2)"], firstStores: ["P-05"], courierNeed: "5 bud på kveld · 2 rekruttert · 3 via utvidelse fra Bergenhus", pack: "Norge · ferdig" },
      rationale: "Grønn & Go venter på område. 41 kunder på venteliste. Tre bud i Bergenhus er innenfor guardrails for automatisk utvidelse når sonen aktiveres." },
    { id: "GEO-043", type: "hours", title: "Fana: åpne 09 i stedet for 10", zoneId: "fana", status: "pending", created: "2026-09-23 06:12", expires: "2026-09-30", add: [], remove: [],
      config: { hours: ["10–21", "09–21"] }, evidence: { demand: 31, waitlist: 0, storesWaiting: 0, storesNear: [], couriersEligible: 5, couriersOnlineAvg: 2, etaP50: 31, etaP90: 52, tool: "demand_heat · eta_stats" },
      consequences: { storesLive: 0, couriersNotified: 5, waitlistNotified: 0, customersCovered: 0 },
      rationale: "31 søk mellom 09 og 10 siste uke i Fana. Bud er allerede pålogget fra 09 i Årstad." },
    { id: "GEO-044", type: "gap", title: "Dekningshull Laksevåg 17–19 · utvid 2 bud", zoneId: "laksevag", status: "pending", created: "2026-09-24 05:58", expires: "2026-09-26", add: [], remove: [],
      couriers: ["K-101", "K-102"], evidence: { demand: 0, waitlist: 0, storesWaiting: 1, storesNear: ["P-04"], couriersEligible: 2, couriersOnlineAvg: 0.4, etaP50: null, etaP90: null, tool: "coverage_stats" },
      consequences: { storesLive: 0, couriersNotified: 2, waitlistNotified: 0, customersCovered: 0 },
      rationale: "Laksevåg er utkast med én butikk som venter. Jonas K. og Sara N. er i god stand og nabo-sonen er Bergenhus — innenfor guardrails, men Laksevåg er ikke aktiv, så forslaget krever godkjenning." },
    { id: "GEO-038", type: "split", title: "Splitt Bergenhus: Sandviken som egen sone", zoneId: "bergenhus", status: "expired", created: "2026-09-08 06:02", expires: "2026-09-15",
      add: [], remove: land(disk(1, -5, 2)), evidence: { demand: 0, waitlist: 0, storesWaiting: 0, storesNear: ["P-03"], couriersEligible: 9, couriersOnlineAvg: 3, etaP50: 26, etaP90: 41, tool: "eta_stats" },
      consequences: { storesLive: 0, couriersNotified: 9, waitlistNotified: 0, customersCovered: 0 }, rationale: "p90 i Sandviken-cellene lå 9 min over resten av Bergenhus i to uker." },
    { id: "GEO-039", type: "extension", title: "Utvid Fana med 5 celler mot Rådal", zoneId: "fana", status: "approved", created: "2026-09-10 06:00", expires: "2026-09-17", decided: "2026-09-11 09:14", decidedBy: "Kari Operasjon",
      add: land(disk(2, 15, 2)).slice(0, 5), remove: [], evidence: { demand: 44, waitlist: 8, storesWaiting: 0, storesNear: [], couriersEligible: 5, couriersOnlineAvg: 2, etaP50: 30, etaP90: 50, tool: "demand_heat" },
      consequences: { storesLive: 0, couriersNotified: 5, waitlistNotified: 8, customersCovered: 44 }, rationale: "Venteliste i Rådal." },
  ];
  const proposalById = (id) => PROPOSALS.find((p) => p.id === id);
  const TYPE_LABEL = { extension: "Utvidelse", new_zone: "Ny sone", split: "Splitt / sammenslåing", merge: "Splitt / sammenslåing", hours: "Åpningstider", gap: "Dekningshull", brief: "Ekspansjonsbrief" };

  // ---- COUNTRY PACKS ----
  const PACKS = [
    { id: "NO", name: "Norge", status: "ready", geocoder: "Kartverket (åpen) · fallback: ikke valgt", register: "Brønnøysundregistrene", identity: "BankID via Idura", payment: "Stripe + Vipps ePayment", tz: "Europe/Oslo", currency: "NOK", vat: "15 % mat · 25 % øvrig", locale: "nb", regions: 2 },
    { id: "DK", name: "Danmark", status: "partial", geocoder: "DAWA", register: "CVR", identity: "MitID", payment: "Vipps MobilePay", tz: "Europe/Copenhagen", currency: "DKK", vat: "25 %", locale: "da", regions: 1, missing: ["Identitetsleverandør ikke kontraktfestet", "ARB-lokale da: 62 % oversatt"] },
    { id: "SE", name: "Sverige", status: "blocked", geocoder: "Lantmäteriet · fallback Google", register: "Bolagsverket", identity: "BankID SE", payment: null, tz: "Europe/Stockholm", currency: "SEK", vat: "12 % mat · 25 % øvrig", locale: "sv", regions: 0, missing: ["Betaling: Swish eller kun kort må velges"] },
    { id: "FI", name: "Finland", status: "empty", geocoder: "MML · fallback Google", register: "PRH", identity: "FTN", payment: "Vipps MobilePay", tz: "Europe/Helsinki", currency: "EUR", vat: "14 % mat · 25,5 % øvrig", locale: "fi", regions: 0, missing: ["Ikke startet"] },
  ];

  // ---- COMMUNICATION TEMPLATES (§8) — ARB-keyed, NB, slots in {…} ----
  let TEMPLATES = [
    { id: "geo.store_placed", event: "Butikk plassert i aktiv sone", partner: "Butikken din er klar i {zone}. Kunder i {cells} celler ser dere nå.", courier: null, customer: null, panel: "Helseteller" },
    { id: "geo.store_waiting", event: "Butikk venter på område", partner: "Vi jobber med å åpne {area} — du får beskjed så snart sonen er aktiv.", courier: null, customer: null, panel: "Agent E-forslag" },
    { id: "geo.zone_extended", event: "Sone utvidet (godkjent)", partner: "{zone} er utvidet. {stores_live} butikker som ventet er nå live.", courier: "Nytt område nær deg: {zone} · {store_count} butikker.", customer: "Vi leverer nå til deg! {store_count} butikker i {zone} kan levere til adressen din.", panel: "Anvendt + logg" },
    { id: "geo.gap", event: "Dekningshull", partner: null, courier: "Vi trenger flere bud i {zone} kl. {window}. Du kan nå ta oppdrag der.", customer: null, panel: "Varsel + forslag" },
    { id: "geo.courier_new_zone", event: "Bud pålogget i ny sone", partner: null, courier: "Du kan nå ta oppdrag i {zone}.", customer: null, panel: "Kvalifiseringslogg" },
    { id: "geo.zone_paused", event: "Sone pauset (vær, kapasitet)", partner: "Levering pauset i {zone} til {until} · {reason}. Bestillinger dere alt har tatt imot blir levert.", courier: "Tilbud i {zone} er pauset til {until} · {reason}.", customer: "Midlertidig pauset i {zone} til {until}. Vi sier fra når vi er tilbake.", panel: "Årsak + tid" },
  ];
  const MOCK_SLOTS = { zone: "Årstad", area: "Åsane", cells: "14", stores_live: "1", store_count: "6", window: "17–19", until: "18:00", reason: "kraftig regn" };
  const fill = (tx) => tx ? tx.replace(/\{(\w+)\}/g, (_, k) => MOCK_SLOTS[k] || "{" + k + "}") : "";

  // ---- AGENT E CONTROLS ----
  let AGENT_E = { enabled: true, ttlDays: 7, mode: "propose", autoExtendAdjacentOnly: true, autoExtendGoodStanding: true, autoExtendDuringGapOnly: true };

  // ---- LOGS: overrides + agent activity in one timeline ----
  let LOG = [
    { at: "2026-09-24 06:10", kind: "agent", who: "Agent E", what: "Forslag GEO-044 opprettet · dekningshull Laksevåg 17–19" },
    { at: "2026-09-23 17:02", kind: "auto", who: "Motor", what: "Kari K. (K-106) · utvidet til Årstad · dekningshull 17:00 · nabo-sone, god stand" },
    { at: "2026-09-23 06:12", kind: "agent", who: "Agent E", what: "Forslag GEO-043 opprettet · Fana åpningstider" },
    { at: "2026-09-23 06:05", kind: "agent", who: "Agent E", what: "Forslag GEO-042 opprettet · Ny sone: Åsane (ekspansjonsbrief)" },
    { at: "2026-09-22 14:40", kind: "override", who: "Kari Operasjon", what: "Nordnes Bakeri (P-03) · pin flyttet manuelt · «Registrert adresse er kontoret»" },
    { at: "2026-09-22 06:10", kind: "agent", who: "Agent E", what: "Forslag GEO-041 opprettet · Utvid Årstad mot Nesttun" },
    { at: "2026-09-15 06:00", kind: "system", who: "Motor", what: "Forslag GEO-038 utløpt uten avgjørelse" },
    { at: "2026-09-11 09:14", kind: "decision", who: "Kari Operasjon", what: "GEO-039 godkjent · Fana +5 celler · 5 bud varslet · 8 på venteliste fikk beskjed" },
  ];
  const addLog = (kind, who, what) => { LOG = [{ at: TODAY + " " + new Date().toTimeString().slice(0, 5), kind, who, what }].concat(LOG); };

  // ---- SHADOW MODE: old polygon (from legacy geo-fence) vs cells, Bergenhus ----
  const SHADOW = { zoneId: "bergenhus", oldPolygon: [[-6, -6], [1, -8], [4, -4], [3, 1], [0, 3], [-5, 3], [-7, -1]], mismatch: { onlyOld: 6, onlyNew: 9 } };

  // ---- ACTIONS (server-authoritative in prod; here we mutate mock and log) ----
  const approve = (id, who) => {
    const p = proposalById(id); if (!p) return { ok: false, code: "PROPOSAL_NOT_FOUND" };
    if (p.status === "expired" || p.expires < TODAY) { p.status = "expired"; return { ok: false, http: 422, code: "PROPOSAL_EXPIRED" }; }
    if (p.status !== "pending") return { ok: false, http: 422, code: "PROPOSAL_ALREADY_DECIDED" };
    if (p.type === "new_zone") { ZONES.push({ id: "asane", regionId: p.regionId, name: "Åsane", status: "active", hours: "10–22", fee: 39, minOrder: 199, maxTravelMin: 14, courierTarget: 5, color: "#2E7E4F", cells: p.add.slice(), etaP50: 33, etaP90: 55, ordersPerHour: 0, onlineNow: 0, overrides: 0 }); }
    else if (p.zoneId) { const z = zoneById(p.zoneId); if (p.add.length || p.remove.length) z.cells = uniq(z.cells.filter((k) => !p.remove.includes(k)).concat(p.add)); if (p.config && p.config.hours) z.hours = p.config.hours[1]; if (p.type === "gap") { (p.couriers || []).forEach((cid) => { const cz = courierZones(cid); if (cz && !cz.eligible.some((e) => e[0] === p.zoneId)) cz.eligible.push([p.zoneId, "approved"]); }); } }
    STORE_LOCATIONS.forEach((s) => { if (s.placement === "waiting_zone") { const z = cellZone(s.cell); if (z && z.status === "active") { s.placement = "placed"; s.zoneId = z.id; } } });
    p.status = "approved"; p.decided = TODAY; p.decidedBy = who;
    addLog("decision", who, p.id + " godkjent · " + p.title + " · " + p.consequences.couriersNotified + " bud varslet · " + p.consequences.waitlistNotified + " på venteliste fikk beskjed");
    return { ok: true };
  };
  const reject = (id, who, why) => { const p = proposalById(id); if (!p || p.status !== "pending") return { ok: false, http: 422, code: "PROPOSAL_ALREADY_DECIDED" }; p.status = "rejected"; p.decided = TODAY; p.decidedBy = who; p.why = why; addLog("decision", who, p.id + " avvist · " + why); return { ok: true }; };
  const editProposal = (id, add, remove) => { const p = proposalById(id); if (!p) return; p.add = add; p.remove = remove; p.edited = true; };
  const paintZone = (zoneId, cells, who, why) => { const z = zoneById(zoneId); if (!z) return { ok: false }; if (!why) return { ok: false, http: 422, code: "OVERRIDE_REASON_REQUIRED" }; const before = z.cells.length; z.cells = uniq(cells.filter((k) => !WATER.has(k))); z.overrides += 1; addLog("override", who, z.name + " · celler malt manuelt (" + before + " → " + z.cells.length + ") · «" + why + "»"); return { ok: true }; };
  const pauseZone = (zoneId, until, reason, who) => { const z = zoneById(zoneId); if (!z) return { ok: false }; if (!reason) return { ok: false, http: 422, code: "PAUSE_REASON_REQUIRED" }; z.status = "paused"; z.pausedUntil = until; z.pauseReason = reason; addLog("decision", who, z.name + " pauset til " + until + " · " + reason); return { ok: true }; };
  const resumeZone = (zoneId, who) => { const z = zoneById(zoneId); if (!z) return; z.status = "active"; delete z.pausedUntil; delete z.pauseReason; addLog("decision", who, z.name + " åpnet igjen"); };
  const placeManually = (storeId, cell, who, why) => { const s = storeLoc(storeId); if (!s) return { ok: false }; if (!why) return { ok: false, http: 422, code: "OVERRIDE_REASON_REQUIRED" }; s.cell = cell; s.override = true; s.overrideBy = who; s.overrideWhy = why; const z = cellZone(cell); s.zoneId = z && z.status === "active" ? z.id : null; s.placement = s.zoneId ? "placed" : "waiting_zone"; s.pinConfirmed = true; addLog("override", who, "Butikk " + storeId + " plassert manuelt i celle " + cell + " · «" + why + "»"); return { ok: true }; };
  const acceptAgentPin = (storeId) => { const s = storeLoc(storeId); if (!s || !s.agentPin) return; s.cell = s.agentPin.cell; s.confidence = 0.98; s.placement = cellZone(s.cell) ? "placed" : "waiting_zone"; s.zoneId = (cellZone(s.cell) || {}).id || null; s.pinConfirmed = true; addLog("agent", "Agent E", "Butikk " + storeId + " · foreslått pin bekreftet av partner"); };
  const setAgent = (patch) => { AGENT_E = Object.assign({}, AGENT_E, patch); };
  const saveTemplate = (id, recipient, tx) => { const t = TEMPLATES.find((x) => x.id === id); if (t) t[recipient] = tx; };

  // ---- HEALTH aggregates ----
  const regionHealth = (rid) => {
    const zs = regionZones(rid), st = window.COM ? window.COM.PARTNERS : [];
    const locs = STORE_LOCATIONS.filter((s) => st.some((p) => p.id === s.storeId));
    const cnt = (k) => locs.filter((s) => s.placement === k).length;
    return { zonesActive: zs.filter((z) => z.status === "active").length, zonesDraft: zs.filter((z) => z.status === "draft").length, zonesPaused: zs.filter((z) => z.status === "paused").length,
      placed: cnt("placed"), waiting: cnt("waiting_zone"), outside: cnt("outside_region"), review: cnt("needs_review"),
      online: Object.values(PRESENCE).reduce((a, b) => a + b, 0), demand7d: DEMAND.reduce((a, d) => a + d.count, 0), pending: PROPOSALS.filter((p) => p.status === "pending").length };
  };
  const zoneHealth = (zid) => { const z = zoneById(zid); const stores = STORE_LOCATIONS.filter((s) => s.zoneId === zid); const waiting = STORE_LOCATIONS.filter((s) => s.placement === "waiting_zone" && z.cells.includes(s.cell)); const el = zoneCouriers(zid); const gaps = z.cells.filter((k) => !Object.keys(PRESENCE).some((pk) => { const [a, b] = pk.split(",").map(Number), [c, d] = k.split(",").map(Number); return Math.abs(a - c) + Math.abs(b - d) + Math.abs(a + b - c - d) <= 4; })).length; return { online: z.onlineNow, target: z.courierTarget, eligible: el.length, gapCells: gaps, etaP50: z.etaP50, etaP90: z.etaP90, overrides: z.overrides, stores: stores.length, waiting: waiting.length }; };

  window.GEO = { key, disk, WATER, isWater, REGIONS, get ZONES() { return ZONES; }, zoneById, cellZone, regionZones, get STORE_LOCATIONS() { return STORE_LOCATIONS; }, storeLoc,
    get COURIER_ZONES() { return COURIER_ZONES; }, courierZones, zoneCouriers, PRESENCE, DEMAND, demandAt, get PROPOSALS() { return PROPOSALS; }, proposalById, TYPE_LABEL, PACKS,
    get TEMPLATES() { return TEMPLATES; }, MOCK_SLOTS, fill, get AGENT_E() { return AGENT_E; }, setAgent, get LOG() { return LOG; }, addLog, SHADOW, TODAY,
    approve, reject, editProposal, paintZone, pauseZone, resumeZone, placeManually, acceptAgentPin, saveTemplate, regionHealth, zoneHealth,
    PLACEMENT: { placed: ["Plassert", "green"], waiting_zone: ["Venter på område", "amber"], outside_region: ["Utenfor region", "gray"], needs_review: ["Trenger avklaring", "red"] },
    SOURCE: { home: "Hjemmesone", adjacent: "Nabo-sone", auto_extended: "Auto-utvidet", approved: "Godkjent av Ærend" } };
})();
