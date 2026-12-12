/* Ærend — Forundringsposer (overskuddsmat). Delt datalag for kundeapp, partnerapp og admin.
   Ren kommersiell funksjon: ingen kobling til STØ, poeng, nivåer, medlemskap eller dugnad.

   GEBYRET ER IKKE BESTEMT. Alt som viser «hva butikken sitter igjen med» leser
   satsen herfra (admin skriver, partner leser) — aldri et hardkodet tall i UI. */
(function () {
  var CFG_KEY = "ae_surprise_cfg";
  var ORD_KEY = "ae_surprise_orders";

  var DEFAULTS = {
    feePct: 25,          // Ærends andel i prosent — settes i admin
    feeFixed: 0,         // evt. fast kronebeløp per pose
    payoutFreq: "monthly", // monthly | biweekly | weekly — modellen er ikke endelig
    payoutDay: 15,
  };

  var CATEGORIES = [
    { id: "brod", label: "Brød & bakevarer", icon: "box" },
    { id: "varmmat", label: "Varmmat", icon: "fork" },
    { id: "diverse", label: "Diverse", icon: "bag" },
  ];

  /* Malen butikken kan redigere (Jens Eide-casen). */
  var TEMPLATE =
    "Redd en forundringspose med overskuddsmat hos [butikk] og bli med i kampen mot matsvinn. " +
    "Posen kan for eksempel inneholde […]. Bestill og betal via appen. " +
    "Hent til angitt hentetidspunkt og nyt med god samvittighet.";

  var STORES = [
    { id: "jenseide", nm: "Jens Eide", area: "Bergen sentrum", dist: 0.4, img: "img-burger", logo: { t: "JE", bg: "#7c2d2d" }, eligible: true },
    { id: "nabobakeri", nm: "Nabolagsbakeriet", area: "Møhlenpris", dist: 0.8, img: "img-cake", logo: { t: "NB", bg: "linear-gradient(135deg,#e0b184,#b3773f)" }, eligible: true },
    { id: "sjoboden", nm: "Kafé Sjøboden", area: "Bryggen", dist: 1.2, img: "img-cafe", logo: { t: "SB", bg: "linear-gradient(135deg,#6f9bb5,#3d6d8a)" }, eligible: true },
    { id: "fjosanger", nm: "Fjøsanger Kiosk", area: "Fjøsanger", dist: 2.6, img: "img-bowl", logo: { t: "FK", bg: "linear-gradient(135deg,#c98a1a,#96660f)" }, eligible: true },
    { id: "midori", nm: "Sushi no Midori", area: "Vestre Strømkaien", dist: 1.6, img: "img-sushi", logo: { t: "SM", bg: "#161616" }, eligible: false },
  ];

  /* Poser lagt ut i dag. `left` = antall igjen, `qty` = antall lagt ut. */
  var BAGS = [
    { id: "b1", store: "jenseide", title: "Forundringspose", cat: "diverse", price: 99, value: 250, from: "19:00", to: "19:15", qty: 6, left: 3,
      desc: "Overskudd fra ferskvaredisken. Innholdet varierer fra dag til dag — det er nettopp det som gjør det til en forundring." },
    { id: "b2", store: "nabobakeri", title: "Bakepose", cat: "brod", price: 49, value: 150, from: "16:30", to: "16:45", qty: 8, left: 1,
      desc: "Dagens brød og bakverk som ikke ble solgt. Alltid ferskt, alltid en overraskelse." },
    { id: "b3", store: "sjoboden", title: "Varm forundringspose", cat: "varmmat", price: 89, value: 220, from: "20:00", to: "20:15", qty: 5, left: 5,
      desc: "Dagens rett i porsjonsform, pakket rett før stengetid." },
    { id: "b4", store: "fjosanger", title: "Kioskpose", cat: "diverse", price: 69, value: 180, from: "21:30", to: "21:45", qty: 4, left: 2,
      desc: "Blandet utvalg fra kjøl og hylle. Innholdet varierer etter hva som er igjen." },
    { id: "b5", store: "midori", title: "Sushipose", cat: "varmmat", price: 119, value: 300, from: "20:30", to: "20:45", qty: 3, left: 0,
      desc: "Dagens ruller og biter, pakket ved stengetid." },
  ];

  /* Seed-ordrer på tvers av utsalgssteder — brukes av partner-henting og admin-oversikt. */
  var SEED_ORDERS = [
    { id: "FP-4821", bag: "b1", store: "jenseide", customer: "Ida Nordvik", price: 99, status: "reservert", date: "I dag", window: "19:00–19:15", code: "4821" },
    { id: "FP-4818", bag: "b2", store: "nabobakeri", customer: "Ola Mæland", price: 49, status: "hentet", date: "I dag", window: "16:30–16:45", code: "4818" },
    { id: "FP-4805", bag: "b3", store: "sjoboden", customer: "Sara Lie", price: 89, status: "hentet", date: "I går", window: "20:00–20:15", code: "4805" },
    { id: "FP-4799", bag: "b1", store: "jenseide", customer: "Jonas Berge", price: 99, status: "noshow", date: "I går", window: "19:00–19:15", code: "4799" },
    { id: "FP-4790", bag: "b4", store: "fjosanger", customer: "Mia Solheim", price: 69, status: "hentet", date: "I går", window: "21:30–21:45", code: "4790" },
  ];

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("ae-surprise")); } catch (e) {}
  }

  var API = {
    CFG_KEY: CFG_KEY,
    DEFAULTS: DEFAULTS,
    CATEGORIES: CATEGORIES,
    TEMPLATE: TEMPLATE,
    STORES: STORES,
    BAGS: BAGS,

    getCfg: function () {
      var saved = read(CFG_KEY, {});
      return Object.assign({}, DEFAULTS, saved);
    },
    setCfg: function (patch) {
      var next = Object.assign({}, API.getCfg(), patch);
      write(CFG_KEY, next);
      return next;
    },

    /* Kjernen i marginhjelperen: hva butikken sitter igjen med etter Ærends gebyr.
       Satsen kommer alltid fra konfigurasjonen — den er ikke bestemt ennå. */
    payout: function (price, cfg) {
      var c = cfg || API.getCfg();
      var p = Math.max(0, Number(price) || 0);
      var fee = Math.round(p * (Number(c.feePct) || 0) / 100) + (Number(c.feeFixed) || 0);
      fee = Math.min(fee, p);
      return { price: p, fee: fee, net: p - fee, feePct: c.feePct, feeFixed: c.feeFixed };
    },
    feeLabel: function (cfg) {
      var c = cfg || API.getCfg();
      var s = c.feePct + " %";
      if (c.feeFixed) s += " + " + c.feeFixed + " kr";
      return s;
    },

    store: function (id) { for (var i = 0; i < STORES.length; i++) if (STORES[i].id === id) return STORES[i]; return null; },
    bag: function (id) { for (var i = 0; i < BAGS.length; i++) if (BAGS[i].id === id) return BAGS[i]; return null; },
    category: function (id) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i]; return CATEGORIES[2]; },

    getOrders: function () { return read(ORD_KEY, null) || SEED_ORDERS.slice(); },
    setOrders: function (list) { write(ORD_KEY, list); },
    addOrder: function (o) { var l = API.getOrders(); l.unshift(o); API.setOrders(l); return o; },
    updateOrder: function (id, patch) {
      var l = API.getOrders().map(function (o) { return o.id === id ? Object.assign({}, o, patch) : o; });
      API.setOrders(l); return l;
    },

    onChange: function (fn) {
      window.addEventListener("ae-surprise", fn);
      window.addEventListener("storage", fn);
      return function () { window.removeEventListener("ae-surprise", fn); window.removeEventListener("storage", fn); };
    },
  };

  window.AE_SURPRISE = API;
})();
