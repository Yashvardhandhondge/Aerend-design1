/* Reen Dugnad — delelenker med poeng for kjøp via lenken.
   Én kilde for app (Custom Dugnad) og admin-panel: konfig, personlige lenker,
   attribusjon, hold og «vist én gang»-registeret. Lagres i localStorage så
   admin-endringer (sats, vindu, tekster, hold) slår rett igjennom i appen.

   Poeng gis for KJØP via lenken — aldri for selve delingen. Deleren får bare
   antall og poeng; hvem som kjøpte ligger kun i admin-attribusjonen. */
(function () {
  const KEY = "dg_share_v1";
  const ME = { id: "u-didrik", name: "Didrik Eide" };

  const DEFAULT_CFG = {
    enabled: true,
    followOwn: true,          // sats = samme som eget kampanjekjøp
    ownPurchasePoints: 50,    // speiler dgBoxPoints(1) i appen
    customPoints: 50,         // brukes når followOwn = false
    attributionDays: 30,
    domain: "reendugnad.no",
    tpl: {
      badge: "Del og tjen poeng",
      hint: "Du får {poeng} poeng for hvert kjøp via lenken din — også fra {domene}.",
      shareText: "Støtt {klubb} {lag}! Kjøp {kampanje} via lenken min, så går en andel til laget: {lenke}",
      popTitle: "Ny kampanje er nå live!",
      popBody: "Kjøp og del linken med andre kjøpere for å få ekstra poeng.",
      popSub: "Du får {poeng} poeng hver gang noen kjøper via lenken din — også på {domene}.",
      notifCampTitle: "Ny kampanje fra laget ditt — del lenken din og tjen poeng",
      notifCampBody: "{lag} har lagt ut {kampanje}",
      notifBuyTitle: "Noen kjøpte fra kampanjen du delte — +{poeng} poeng",
      notifBuyBody: "{kampanje} · kjøpt via {kilde}",
      sharesExplain: "Du tjener poeng når noen kjøper via lenken din — også på {domene}.",
    },
  };

  /* Katalog for admin (som ikke laster appens MK_CAMPAIGNS). Appen slår opp
     de levende kampanjeobjektene på id. */
  const CATALOG = [
    { id: "fana-g1617", club: "Fana Fotball", team: "Gutter 16–17", title: "17. mai-spekemat" },
    { id: "fana-j1617", club: "Fana Fotball", team: "Jenter 16–17", title: "Sommerens grillkasse" },
    { id: "fana-g1213", club: "Fana Fotball", team: "Gutter 12–13", title: "Fersk fiskekasse" },
    { id: "fana-j14", club: "Fana Fotball", team: "Jenter 14", title: "Frukt- & bærkasse" },
    { id: "saedalen-g16", club: "Sædalen IL", team: "Gutter 16", title: "Sommerens grillkasse" },
    { id: "saedalen-ds", club: "Sædalen IL", team: "Damer senior", title: "17. mai-spekemat" },
    { id: "saedalen-g14", club: "Sædalen IL", team: "Gutter 14", title: "Høstens kjøttkasse" },
    { id: "brann-dame", club: "SK Brann", team: "Damelag", title: "Sommerens grillkasse" },
  ];
  const USERS = [
    ME,
    { id: "u-ingrid", name: "Ingrid Solheim" }, { id: "u-mathias", name: "Mathias Rong" },
    { id: "u-sondre", name: "Sondre Vik" }, { id: "u-kari", name: "Kari Nordhus" },
    { id: "u-jonas", name: "Jonas Fjell" }, { id: "u-ella", name: "Ella Brekke" },
  ];

  const DAY = 864e5;
  const rnd = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const tokenFor = (uid, cid) => {
    let h = 2166136261; const s = uid + "|" + cid;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36).slice(0, 7);
  };

  function seed() {
    const r = rnd(42), now = Date.now();
    const links = {}, attributions = [];
    let n = 0;
    const plan = [
      // [bruker, kampanje, delinger, klikk, kjøp, avvik]
      [ME.id, "fana-g1617", 4, 23, 5], [ME.id, "fana-j1617", 2, 11, 2], [ME.id, "saedalen-g16", 1, 6, 1],
      ["u-ingrid", "fana-g1617", 6, 41, 9], ["u-mathias", "fana-j1617", 3, 18, 4], ["u-sondre", "fana-g1213", 2, 9, 1],
      ["u-kari", "saedalen-ds", 5, 30, 6], ["u-jonas", "fana-g1617", 1, 14, 11, "burst"], ["u-ella", "saedalen-g16", 2, 12, 7, "device"],
    ];
    plan.forEach(([uid, cid, shares, clicks, buys, flag]) => {
      links[uid + ":" + cid] = { token: tokenFor(uid, cid), createdAt: now - (8 + r() * 12) * DAY, shares, clicks };
      const u = USERS.find((x) => x.id === uid);
      for (let i = 0; i < buys; i++) {
        const burst = flag === "burst";
        const at = burst ? now - DAY * 0.4 - i * 6e4 : now - r() * 10 * DAY;
        const cancelled = flag === "burst" && i % 3 === 0;
        attributions.push({
          id: "a" + (++n), campId: cid, sharerId: uid, sharerName: u.name,
          orderId: "RD-" + (48200 + n * 7), source: r() > 0.45 ? "web" : "app", at,
          points: 50, status: cancelled ? "kansellert" : "tildelt",
          device: (flag === "device" || burst) ? "dev-7f3a" : "dev-" + Math.floor(r() * 1e4).toString(16),
          ip: (flag === "device" || burst) ? "84.212.19.4" : "84.21" + Math.floor(r() * 9) + "." + Math.floor(r() * 255) + "." + Math.floor(r() * 255),
          pay: flag === "device" ? "vipps ••21" : "vipps ••" + (10 + Math.floor(r() * 89)),
        });
      }
    });
    return { v: 1, cfg: JSON.parse(JSON.stringify(DEFAULT_CFG)), links, attributions: attributions.sort((a, b) => b.at - a.at), holds: {}, liveSeen: {} };
  }

  let db;
  function load() {
    if (db) return db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || db.v !== 1) db = seed();
    db.cfg = { ...DEFAULT_CFG, ...db.cfg, tpl: { ...DEFAULT_CFG.tpl, ...(db.cfg && db.cfg.tpl) } };
    return db;
  }
  const listeners = new Set();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    listeners.forEach((f) => { try { f(); } catch (e) {} });
    window.dispatchEvent(new CustomEvent("dg:share"));
  }
  window.addEventListener("storage", (e) => { if (e.key === KEY) { db = null; load(); listeners.forEach((f) => f()); window.dispatchEvent(new CustomEvent("dg:share")); } });

  const cfg = () => load().cfg;
  function points() {
    const c = cfg();
    if (!c.followOwn) return Math.max(0, Math.round(c.customPoints || 0));
    return typeof window.dgBoxPoints === "function" ? window.dgBoxPoints(1) : c.ownPurchasePoints;
  }
  function fill(tpl, vars) {
    const v = { poeng: points(), domene: cfg().domain, ...(vars || {}) };
    return String(tpl || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  }
  const t = (k, vars) => fill(cfg().tpl[k], vars);

  function campMeta(id) {
    const live = (window.MK_CAMPAIGNS || []).find((c) => c.id === id);
    return live || CATALOG.find((c) => c.id === id) || { id, title: id, club: "", team: "" };
  }
  function linkFor(camp, uid) {
    uid = uid || ME.id;
    const d = load(), k = uid + ":" + camp.id;
    if (!d.links[k]) { d.links[k] = { token: tokenFor(uid, camp.id), createdAt: Date.now(), shares: 0, clicks: 0 }; save(); }
    return { ...d.links[k], url: cfg().domain + "/s/" + d.links[k].token };
  }
  function shareText(camp) {
    return t("shareText", { klubb: camp.club, lag: camp.team, kampanje: camp.title, lenke: "https://" + linkFor(camp).url });
  }
  function recordShare(camp) { const d = load(); const l = d.links[ME.id + ":" + camp.id]; if (l) { l.shares += 1; save(); } }

  /* Deleren ser kun antall og poeng — ingen navn, ordre eller kilde per kjøp. */
  function myShares(uid) {
    uid = uid || ME.id;
    const d = load();
    const rows = Object.keys(d.links).filter((k) => k.indexOf(uid + ":") === 0).map((k) => {
      const cid = k.slice(uid.length + 1);
      const mine = d.attributions.filter((a) => a.sharerId === uid && a.campId === cid && a.status === "tildelt");
      return { campId: cid, camp: campMeta(cid), shares: d.links[k].shares, purchases: mine.length, points: mine.reduce((s, a) => s + a.points, 0), last: mine.length ? Math.max.apply(null, mine.map((a) => a.at)) : d.links[k].createdAt };
    }).filter((r) => r.shares > 0 || r.purchases > 0).sort((a, b) => b.last - a.last);
    return { rows, totalPoints: rows.reduce((s, r) => s + r.points, 0), totalPurchases: rows.reduce((s, r) => s + r.purchases, 0) };
  }

  /* Server-bekreftet kjøp via lenke. Returnerer attribusjonen (også når den
     holdes eller faller utenfor vinduet), så verten kan vise riktig feedback. */
  function recordPurchase(campId, o) {
    o = o || {};
    const d = load(), c = cfg(), uid = o.sharerId || ME.id;
    const u = USERS.find((x) => x.id === uid) || { name: uid };
    const link = d.links[uid + ":" + campId];
    const clickAge = o.clickAgeDays == null ? 1 : o.clickAgeDays;
    let status = "tildelt";
    if (!c.enabled) status = "av";
    else if (clickAge > c.attributionDays) status = "utenfor vindu";
    else if (d.holds[uid]) status = "holdt";
    const a = { id: "a" + Date.now(), campId, sharerId: uid, sharerName: u.name, orderId: "RD-" + Math.floor(49000 + Math.random() * 900),
      source: o.source || "web", at: Date.now(), points: status === "tildelt" ? points() : 0, status,
      device: "dev-" + Math.floor(Math.random() * 1e4).toString(16), ip: "84.21" + Math.floor(Math.random() * 9) + ".0.1", pay: "vipps ••" + (10 + Math.floor(Math.random() * 89)) };
    if (link) link.clicks += 1;
    d.attributions.unshift(a); save();
    return a;
  }

  /* T16: én gang per kampanje per bruker. */
  function markLiveSeen(campId, uid) { const d = load(); const k = (uid || ME.id) + ":" + campId; if (d.liveSeen[k]) return false; d.liveSeen[k] = Date.now(); save(); return true; }

  /* Misbruksflagg: samme enhet/IP/betaling på tvers av ordre, høy kansellering, bursts. */
  function anomalies() {
    const d = load(), by = {};
    d.attributions.forEach((a) => { (by[a.sharerId] = by[a.sharerId] || []).push(a); });
    return Object.keys(by).map((uid) => {
      const list = by[uid], n = list.length;
      const maxShare = (key) => { const m = {}; list.forEach((a) => { m[a[key]] = (m[a[key]] || 0) + 1; }); return Math.max.apply(null, Object.values(m)); };
      const dev = maxShare("device"), ip = maxShare("ip"), pay = maxShare("pay");
      const cancel = list.filter((a) => a.status === "kansellert").length / n;
      const times = list.map((a) => a.at).sort((x, y) => x - y);
      let burst = 0; for (let i = 0; i < times.length; i++) { let j = i; while (j < times.length && times[j] - times[i] < 36e5) j++; burst = Math.max(burst, j - i); }
      const flags = [];
      if (n >= 3 && dev / n >= 0.6) flags.push({ k: "device", label: dev + " ordre fra samme enhet" });
      if (n >= 3 && ip / n >= 0.6) flags.push({ k: "ip", label: ip + " ordre fra samme IP" });
      if (n >= 3 && pay / n >= 0.5) flags.push({ k: "pay", label: pay + " ordre med samme betaling" });
      if (n >= 3 && cancel >= 0.25) flags.push({ k: "cancel", label: Math.round(cancel * 100) + " % kansellert" });
      if (burst >= 5) flags.push({ k: "burst", label: burst + " ordre innen én time" });
      return { uid, name: list[0].sharerName, orders: n, points: list.reduce((s, a) => s + a.points, 0), flags, held: !!d.holds[uid] };
    }).sort((a, b) => b.flags.length - a.flags.length || b.orders - a.orders);
  }
  function setHold(uid, on) { const d = load(); if (on) d.holds[uid] = Date.now(); else delete d.holds[uid]; save(); }
  function setCfg(patch) { const d = load(); d.cfg = { ...d.cfg, ...patch, tpl: { ...d.cfg.tpl, ...(patch.tpl || {}) } }; save(); }
  function stats() {
    const d = load(), out = {};
    Object.keys(d.links).forEach((k) => { const cid = k.split(":")[1]; const o = out[cid] = out[cid] || { campId: cid, sharers: 0, shares: 0, clicks: 0, conversions: 0, points: 0 }; o.sharers += 1; o.shares += d.links[k].shares; o.clicks += d.links[k].clicks; });
    d.attributions.forEach((a) => { const o = out[a.campId] = out[a.campId] || { campId: a.campId, sharers: 0, shares: 0, clicks: 0, conversions: 0, points: 0 }; if (a.status !== "kansellert") o.conversions += 1; o.points += a.points; });
    return Object.values(out).map((o) => ({ ...o, camp: campMeta(o.campId) })).sort((a, b) => b.conversions - a.conversions);
  }
  function reset() { db = seed(); save(); }

  window.DG_SHARE = { ME, USERS, CATALOG, DEFAULT_CFG, cfg, setCfg, points, fill, t, campMeta, linkFor, shareText, recordShare, myShares, recordPurchase, markLiveSeen, anomalies, setHold, stats, reset,
    all: () => load(), subscribe: (f) => { listeners.add(f); return () => listeners.delete(f); } };
})();
