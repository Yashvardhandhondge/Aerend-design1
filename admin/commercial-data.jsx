/* Ærend Kommersiell Admin — data layer. Fully separate from window.ADM (dugnad)
   so the two worlds never leak into each other in the view. Exposed as window.COM. */
(function () {
  const kr = (n) => n.toLocaleString("nb-NO") + " kr";
  const VEHICLE = { sykkel: "Sykkel", bil: "Bil", scooter: "Scooter" };

  // ---- GEO-FENCING: master zone + subzones (shared infrastructure) ----
  const ZONES = [
    { id: "master", name: "Storbergen", master: true, active: true, fee: 0, minOrder: 0, couriers: 42, partners: 37, hours: "—", color: "#553E7C",
      note: "Overordnet tjenestegrense. Ingen ordre, kurér eller partner kan operere utenfor denne." },
    { id: "sentrum", name: "Bergen sentrum", active: true, fee: 39, minOrder: 149, couriers: 18, partners: 15, hours: "09–23", color: "#7F5FC4" },
    { id: "nord", name: "Bergen nord & Åsane", active: true, fee: 49, minOrder: 199, couriers: 11, partners: 9, hours: "10–22", color: "#3E8E7E" },
    { id: "vest", name: "Fyllingsdalen & vest", active: true, fee: 49, minOrder: 199, couriers: 8, partners: 7, hours: "10–22", color: "#C98A1A" },
    { id: "sor", name: "Bergen sør & Nesttun", active: false, fee: 59, minOrder: 249, couriers: 5, partners: 6, hours: "—", color: "#B25A8A" },
  ];
  const zoneById = (id) => ZONES.find((z) => z.id === id);
  const zoneName = (id) => (zoneById(id) || {}).name || id;

  // ---- KURÉRER (Driver-appen) ----
  const COURIERS = [
    { id: "K-101", name: "Jonas Kvam", status: "online", vehicle: "scooter", verified: true, rating: 4.9, deliveries: 842, accept: 96, reject: 2, zones: ["sentrum", "nord"], earn: 18420, stripe: "active", phone: "+47 401 22 013", email: "jonas.kvam@gmail.com", since: "jan 2025", plate: "EK 41288", vehicleModel: "Vespa Primavera 50", city: "Bergen", avgTime: 22, onTime: 97, cancel: 1 },
    { id: "K-102", name: "Sara Nilsen", status: "online", vehicle: "sykkel", verified: true, rating: 4.8, deliveries: 517, accept: 93, reject: 4, zones: ["sentrum"], earn: 11230, stripe: "active", phone: "+47 452 90 771", email: "saranilsen@outlook.com", since: "feb 2025", plate: "—", vehicleModel: "Trek FX 2 (el-sykkel)", city: "Bergen", avgTime: 26, onTime: 94, cancel: 2 },
    { id: "K-103", name: "Ahmed Hassan", status: "offline", vehicle: "bil", verified: true, rating: 4.7, deliveries: 1204, accept: 90, reject: 6, zones: ["nord", "vest"], earn: 26890, stripe: "active", phone: "+47 486 11 209", email: "ahmed.hassan@gmail.com", since: "nov 2024", plate: "BR 77410", vehicleModel: "Toyota Corolla", city: "Bergen", avgTime: 24, onTime: 92, cancel: 3 },
    { id: "K-104", name: "Emma Berg", status: "offline", vehicle: "sykkel", verified: false, rating: 0, deliveries: 0, accept: 0, reject: 0, zones: ["sentrum"], earn: 0, stripe: "pending", pendingVerify: true, phone: "+47 913 55 028", email: "emma.berg@gmail.com", since: "jun 2025", plate: "—", vehicleModel: "Ikke registrert", city: "Bergen", avgTime: 0, onTime: 0, cancel: 0 },
    { id: "K-105", name: "Ola Vik", status: "offline", vehicle: "scooter", verified: true, rating: 4.6, deliveries: 388, accept: 88, reject: 7, zones: ["vest"], earn: 8110, stripe: "active", phone: "+47 977 41 663", email: "ola.vik@gmail.com", since: "mar 2025", plate: "EK 55902", vehicleModel: "Yamaha NMax 125", city: "Bergen", avgTime: 25, onTime: 90, cancel: 4 },
    { id: "K-106", name: "Mina Lund", status: "online", vehicle: "bil", verified: true, rating: 4.9, deliveries: 655, accept: 95, reject: 3, zones: ["sentrum", "sor"], earn: 14760, stripe: "active", phone: "+47 468 20 554", email: "minalund@icloud.com", since: "des 2024", plate: "BR 30188", vehicleModel: "VW Golf", city: "Bergen", avgTime: 23, onTime: 96, cancel: 2 },
  ];

  // ---- PARTNERE (Store/Partner-appen) ----
  const PARTNERS = [
    { id: "P-01", name: "Forstandsby Store", orgnr: "918 273 645", status: "open", verified: true, cat: "Dagligvare", prep: 15, commission: 18, payout: "Ukentlig", revenue: 128400, orders: 642, reject: 3, zones: ["sentrum"], onboarding: "done", stripe: "active", contact: "Mikael Berg", phone: "+47 55 12 34 56", email: "post@forstandsby.no", address: "Vestre Strømkaien 7, 5008 Bergen", account: "9876 54 32109", hours: "Man–fre 08–22 · Lør 09–20 · Søn 10–20", desc: "Nærbutikk i Bergen sentrum med bredt dagligvaresortiment." },
    { id: "P-02", name: "Bryggen Sushi", orgnr: "924 118 302", status: "open", verified: true, cat: "Restaurant", prep: 20, commission: 22, payout: "Ukentlig", revenue: 98200, orders: 511, reject: 5, zones: ["sentrum"], onboarding: "done", stripe: "active", contact: "Yuki Tanaka", phone: "+47 55 90 11 22", email: "hei@bryggensushi.no", address: "Bryggen 12, 5003 Bergen", account: "1503 22 44556", hours: "Man–søn 11–22", desc: "Fersk sushi og poke i hjertet av Bryggen." },
    { id: "P-03", name: "Nordnes Bakeri", orgnr: "912 664 087", status: "closed", verified: true, cat: "Bakeri", prep: 10, commission: 16, payout: "Annenhver uke", revenue: 44100, orders: 288, reject: 2, zones: ["sentrum", "nord"], onboarding: "done", stripe: "active", contact: "Astrid Haugland", phone: "+47 55 31 55 08", email: "kontakt@nordnesbakeri.no", address: "Nordnesgaten 3, 5005 Bergen", account: "3625 41 99017", hours: "Man–fre 06–17 · Lør 07–15", desc: "Håndverksbakeri med surdeig og ferske kanelboller." },
    { id: "P-04", name: "Fyllingsdalen Pizza", orgnr: "930 552 419", status: "open", verified: true, cat: "Restaurant", prep: 25, commission: 20, payout: "Månedlig", revenue: 67800, orders: 402, reject: 8, zones: ["vest"], onboarding: "done", stripe: "active", contact: "Marco Rossi", phone: "+47 55 16 40 90", email: "post@fyllingspizza.no", address: "Folke Bernadottes vei 40, 5147 Fyllingsdalen", account: "9713 08 23144", hours: "Man–søn 14–23", desc: "Steinovnspizza og smashburgere med levering vest i byen." },
    { id: "P-05", name: "Grønn & Go", orgnr: "927 003 158", status: "pending", verified: false, cat: "Helsekost", prep: 15, commission: 18, payout: "Ukentlig", revenue: 0, orders: 0, reject: 0, zones: ["nord"], onboarding: "pending", stripe: "pending", contact: "Nora Sæther", phone: "+47 55 44 20 10", email: "hei@gronnogo.no", address: "Åsane senter 18, 5116 Ulset", account: "", hours: "Man–fre 09–20 · Lør 10–18", desc: "Helsekost, kosttilskudd og ferskpresset juice." },
    { id: "P-06", name: "Sentrum Apotek", orgnr: "915 887 226", status: "open", verified: true, cat: "Apotek", prep: 12, commission: 14, payout: "Ukentlig", revenue: 53200, orders: 331, reject: 1, zones: ["sentrum"], onboarding: "done", stripe: "active", contact: "Elin Vik", phone: "+47 55 21 60 00", email: "sentrum@apotek.no", address: "Torgallmenningen 8, 5014 Bergen", account: "6011 05 71230", hours: "Man–fre 08–20 · Lør 09–18", desc: "Apotek med reseptfrie legemidler og helseprodukter." },
  ];

  // ---- KUNDER (Customer-appen) ----
  const CUSTOMERS = [
    { id: "C-1", name: "Didrik Haugen", orders: 34, spend: 6120, zone: "sentrum", pay: "Vipps", since: "mar 2025", email: "didrik.haugen@gmail.com", phone: "+47 481 22 190", address: "Nygårdsgaten 14, 5015 Bergen", status: "active", avgOrder: 180, lastOrder: "I dag · 12:41", rating: 4.9 },
    { id: "C-2", name: "Ingrid Vold", orders: 21, spend: 3890, zone: "sentrum", pay: "Kort", since: "apr 2025", email: "ingrid.vold@icloud.com", phone: "+47 902 55 731", address: "Kong Oscars gate 5, 5017 Bergen", status: "active", avgOrder: 185, lastOrder: "I dag · 12:38", rating: 4.7 },
    { id: "C-3", name: "Magnus Lie", orders: 48, spend: 8410, zone: "nord", pay: "Apple Pay", since: "feb 2025", email: "magnus.lie@gmail.com", phone: "+47 934 10 882", address: "Sandviksveien 92, 5035 Bergen", status: "vip", avgOrder: 175, lastOrder: "I dag · 12:30", rating: 5.0 },
    { id: "C-4", name: "Sofie Rygg", orders: 12, spend: 1730, zone: "vest", pay: "Vipps", since: "jun 2025", email: "sofie.rygg@hotmail.com", phone: "+47 458 77 013", address: "Fyllingsdalen 40, 5147 Fyllingsdalen", status: "active", avgOrder: 144, lastOrder: "I dag · 12:12", rating: 4.6 },
    { id: "C-5", name: "Live Moen", orders: 27, spend: 4560, zone: "sentrum", pay: "Kort", since: "mai 2025", email: "live.moen@gmail.com", phone: "+47 971 40 226", address: "Strandgaten 201, 5004 Bergen", status: "active", avgOrder: 169, lastOrder: "I går · 17:52", rating: 4.8 },
    { id: "C-6", name: "Henrik Bru", orders: 9, spend: 1290, zone: "nord", pay: "Google Pay", since: "jun 2025", email: "henrik.bru@gmail.com", phone: "+47 488 09 554", address: "Sandviksveien 12, 5035 Bergen", status: "new", avgOrder: 143, lastOrder: "I dag · 11:44", rating: 4.5 },
  ];
  const customerById = (id) => CUSTOMERS.find((x) => x.id === id);

  // ---- KUNDE: kjøpshistorikk, betalingsmåter, aktivitet ----
  const CUSTOMER_ORDERS = {
    "C-1": [
      { id: "AE-3207", partner: "Forstandsby Store", items: 3, total: 189, when: "I dag · 12:41", status: "Under levering" },
      { id: "AE-3188", partner: "Bryggen Sushi", items: 2, total: 246, when: "I går · 19:10", status: "Levert" },
      { id: "AE-3142", partner: "Nordnes Bakeri", items: 4, total: 132, when: "3 dager siden", status: "Levert" },
      { id: "AE-3090", partner: "Sentrum Apotek", items: 1, total: 89, when: "5 dager siden", status: "Levert" },
      { id: "AE-3041", partner: "Forstandsby Store", items: 5, total: 214, when: "1 uke siden", status: "Refundert" },
    ],
    "C-2": [
      { id: "AE-3206", partner: "Bryggen Sushi", items: 2, total: 264, when: "I dag · 12:38", status: "Klargjøring" },
      { id: "AE-3120", partner: "Forstandsby Store", items: 3, total: 156, when: "2 dager siden", status: "Levert" },
      { id: "AE-3055", partner: "Nordnes Bakeri", items: 2, total: 74, when: "6 dager siden", status: "Levert" },
    ],
    "C-3": [
      { id: "AE-3205", partner: "Fyllingsdalen Pizza", items: 3, total: 342, when: "I dag · 12:30", status: "Hentet" },
      { id: "AE-3201", partner: "Bryggen Sushi", items: 3, total: 288, when: "I dag · 11:20", status: "Levert" },
      { id: "AE-3150", partner: "Forstandsby Store", items: 4, total: 198, when: "2 dager siden", status: "Levert" },
      { id: "AE-3099", partner: "Fyllingsdalen Pizza", items: 2, total: 219, when: "4 dager siden", status: "Levert" },
    ],
    "C-4": [
      { id: "AE-3204", partner: "Sentrum Apotek", items: 3, total: 118, when: "I dag · 12:12", status: "Levert" },
      { id: "AE-3077", partner: "Forstandsby Store", items: 1, total: 49, when: "1 uke siden", status: "Levert" },
    ],
    "C-5": [
      { id: "AE-3203", partner: "Forstandsby Store", items: 5, total: 205, when: "I går · 17:52", status: "Levert" },
      { id: "AE-3130", partner: "Nordnes Bakeri", items: 2, total: 84, when: "3 dager siden", status: "Levert" },
      { id: "AE-3060", partner: "Bryggen Sushi", items: 2, total: 172, when: "1 uke siden", status: "Levert" },
    ],
    "C-6": [
      { id: "AE-3202", partner: "Nordnes Bakeri", items: 4, total: 96, when: "I dag · 11:44", status: "Venter godkjenning" },
      { id: "AE-3040", partner: "Sentrum Apotek", items: 1, total: 62, when: "1 uke siden", status: "Levert" },
    ],
  };
  const customerOrders = (id) => CUSTOMER_ORDERS[id] || [];

  const CUSTOMER_METHODS = {
    "C-1": [{ type: "Vipps", detail: "481 22 190", primary: true }, { type: "Visa", detail: "•••• 4021", primary: false }],
    "C-2": [{ type: "Mastercard", detail: "•••• 8830", primary: true }],
    "C-3": [{ type: "Apple Pay", detail: "iPhone 15", primary: true }, { type: "Visa", detail: "•••• 1190", primary: false }],
    "C-4": [{ type: "Vipps", detail: "458 77 013", primary: true }],
    "C-5": [{ type: "Mastercard", detail: "•••• 5521", primary: true }],
    "C-6": [{ type: "Google Pay", detail: "Pixel 8", primary: true }],
  };
  const customerMethods = (id) => CUSTOMER_METHODS[id] || [];

  const CUSTOMER_ACTIVITY = {
    "C-1": [
      { icon: "receipt", text: "La inn ordre AE-3207", when: "I dag · 12:41" },
      { icon: "star", text: "Ga 5 stjerner til Forstandsby Store", when: "I går · 19:40" },
      { icon: "wallet", text: "La til betalingskort (Visa ••4021)", when: "3 dager siden" },
      { icon: "user", text: "Ble kunde på Ærend", when: "mar 2025" },
    ],
    "C-2": [
      { icon: "receipt", text: "La inn ordre AE-3206", when: "I dag · 12:38" },
      { icon: "user", text: "Ble kunde på Ærend", when: "apr 2025" },
    ],
    "C-3": [
      { icon: "trophy", text: "Nådde VIP-status (48 ordrer)", when: "I dag" },
      { icon: "receipt", text: "La inn ordre AE-3205", when: "I dag · 12:30" },
      { icon: "user", text: "Ble kunde på Ærend", when: "feb 2025" },
    ],
    "C-4": [
      { icon: "receipt", text: "La inn ordre AE-3204", when: "I dag · 12:12" },
      { icon: "user", text: "Ble kunde på Ærend", when: "jun 2025" },
    ],
    "C-5": [
      { icon: "receipt", text: "La inn ordre AE-3203", when: "I går · 17:52" },
      { icon: "user", text: "Ble kunde på Ærend", when: "mai 2025" },
    ],
    "C-6": [
      { icon: "receipt", text: "La inn ordre AE-3202", when: "I dag · 11:44" },
      { icon: "user", text: "Ble kunde på Ærend", when: "jun 2025" },
    ],
  };
  const customerActivity = (id) => CUSTOMER_ACTIVITY[id] || [];

  // ---- KOMMERSIELLE ORDRER (marketplace) ----
  const ORDERS = [
    { id: "AE-3207", customer: "Didrik Haugen", partner: "Forstandsby Store", courier: "Jonas Kvam", st: "active", stage: "Under levering", total: 189, zone: "sentrum", when: "12:41" },
    { id: "AE-3206", customer: "Ingrid Vold", partner: "Bryggen Sushi", courier: "—", st: "pending", stage: "Klargjøring", total: 264, zone: "sentrum", when: "12:38" },
    { id: "AE-3205", customer: "Magnus Lie", partner: "Fyllingsdalen Pizza", courier: "Ola Vik", st: "active", stage: "Hentet", total: 342, zone: "vest", when: "12:30" },
    { id: "AE-3204", customer: "Sofie Rygg", partner: "Sentrum Apotek", courier: "Mina Lund", st: "fulfilled", stage: "Levert", total: 118, zone: "sentrum", when: "12:12" },
    { id: "AE-3203", customer: "Live Moen", partner: "Forstandsby Store", courier: "Sara Nilsen", st: "fulfilled", stage: "Levert", total: 205, zone: "sentrum", when: "11:58" },
    { id: "AE-3202", customer: "Henrik Bru", partner: "Nordnes Bakeri", courier: "—", st: "pending", stage: "Venter godkjenning", total: 96, zone: "nord", when: "11:44" },
    { id: "AE-3201", customer: "Magnus Lie", partner: "Bryggen Sushi", courier: "Ahmed Hassan", st: "fulfilled", stage: "Levert", total: 288, zone: "nord", when: "11:20" },
  ];

  // ---- PRODUKTKATALOG (kommersiell, ikke dugnad-kampanjevarer) ----
  const CATALOG = [
    { id: "V-1", name: "Laksenigiri-sett", partner: "Bryggen Sushi", price: 149, mva: 15, available: true },
    { id: "V-2", name: "Poke bowl verde", partner: "Bryggen Sushi", price: 129, mva: 15, available: true },
    { id: "V-3", name: "Trøffel-smashburger", partner: "Fyllingsdalen Pizza", price: 189, mva: 15, available: false },
    { id: "V-4", name: "Kanelbolle", partner: "Nordnes Bakeri", price: 29, mva: 15, available: true },
    { id: "V-5", name: "Ferskpresset juice", partner: "Grønn & Go", price: 59, mva: 15, available: true },
    { id: "V-6", name: "Paracet 500mg", partner: "Sentrum Apotek", price: 49, mva: 25, available: true },
  ];

  // ---- KAMPANJER (kommersielle promoteringer, distinkt fra dugnad) ----
  const PROMOS = [
    { id: "PR-1", name: "Gratis levering over 250 kr", type: "Levering", active: true, zones: ["sentrum"] },
    { id: "PR-2", name: "−20 % første ordre", type: "Rabatt", active: true, zones: ["sentrum", "nord", "vest"] },
    { id: "PR-3", name: "Lunsjtilbud 11–14", type: "Rabatt", active: false, zones: ["sentrum"] },
  ];

  // ---- LEVERINGSPRIS — avstands-tiers (kundepris + kurér-betaling per tier) ----
  let DELIVERY_TIERS = [
    { id: "DT-1", label: "1–2 km", from: 1, to: 2, price: 49, courier: 42, active: true },
    { id: "DT-2", label: "2–3 km", from: 2, to: 3, price: 59, courier: 50, active: true },
    { id: "DT-3", label: "3–4 km", from: 3, to: 4, price: 69, courier: 58, active: true },
    { id: "DT-4", label: "4–5 km", from: 4, to: 5, price: 79, courier: 66, active: true },
    { id: "DT-5", label: "5–10 km", from: 5, to: 10, price: 99, courier: 82, active: true },
  ];
  const deliveryTiers = () => DELIVERY_TIERS;
  const deliveryTierSet = (id, patch) => { const i = DELIVERY_TIERS.findIndex((t) => t.id === id); if (i >= 0) DELIVERY_TIERS[i] = Object.assign({}, DELIVERY_TIERS[i], patch); return DELIVERY_TIERS.slice(); };
  let DELIVERY_CONFIG = { freeOver: 349, baseFee: 0, courierTipNote: true };
  const deliveryConfig = () => DELIVERY_CONFIG;
  const deliveryConfigSet = (patch) => { DELIVERY_CONFIG = Object.assign({}, DELIVERY_CONFIG, patch); return DELIVERY_CONFIG; };

  // ---- OPPGJØR / UTBETALINGSKØ (kommersiell — til partnere og kurérer) ----
  const PARTNER_PAYOUTS = [
    { who: "Forstandsby Store", period: "Uke 23", gross: 28400, commission: 5112, net: 23288, status: "pending", plan: "Ukentlig", account: "1503.44.90218" },
    { who: "Bryggen Sushi", period: "Uke 23", gross: 21200, commission: 4664, net: 16536, status: "pending", plan: "Ukentlig", account: "3625.19.55074" },
    { who: "Sentrum Apotek", period: "Uke 23", gross: 12800, commission: 1792, net: 11008, status: "paid", plan: "Ukentlig", account: "1201.55.31882" },
    { who: "Fyllingsdalen Pizza", period: "Mai", gross: 67800, commission: 13560, net: 54240, status: "paid", plan: "Månedlig", account: "9710.28.14406" },
  ];
  const COURIER_PAYOUTS = [
    { who: "Jonas Kvam", period: "Uke 23", deliveries: 61, base: 3660, distance: 1240, tips: 720, net: 5620, status: "pending", account: "1204.33.71905" },
    { who: "Mina Lund", period: "Uke 23", deliveries: 48, base: 2880, distance: 1560, tips: 540, net: 4980, status: "pending", account: "6011.09.22147" },
    { who: "Ahmed Hassan", period: "Uke 23", deliveries: 74, base: 4440, distance: 2210, tips: 610, net: 7260, status: "paid", account: "1506.71.38820" },
    { who: "Sara Nilsen", period: "Uke 23", deliveries: 39, base: 2340, distance: 610, tips: 430, net: 3380, status: "pending", account: "9001.44.60513" },
  ];

  // ---- ADMIN-TEAM (delt tilgangsstyring) ----
  const TEAM = [
    { name: "Super Admin", email: "super.admin@aerend.no", role: "Super-admin", scope: "Begge modi", init: "SA" },
    { name: "Kari Operasjon", email: "kari@aerend.no", role: "Driftsansvarlig", scope: "Kommersiell", init: "KO" },
    { name: "Tom Support", email: "tom@aerend.no", role: "Support", scope: "Kommersiell", init: "TS" },
    { name: "Lise Finans", email: "lise@aerend.no", role: "Økonomi", scope: "Begge modi", init: "LF" },
  ];

  // ---- INNHOLDS-AUTORISASJON per partner (samtykke-grinden) ----
  // status: none | active | expired | revoked
  const AUTH = {
    "P-01": { status: "active", domains: ["forstandsby.no"], scope: { text: true, images: true, prices: true }, expires: "31.12.2025", doc: "autorisasjon-forstandsby-2025.pdf", by: "Kari Nordmann, daglig leder", date: "12.01.2025" },
    "P-02": { status: "active", domains: ["bryggensushi.no"], scope: { text: true, images: true, prices: false }, expires: "30.09.2025", doc: "avtale-bryggen-sushi.pdf", by: "Yuki Tanaka, eier", date: "03.03.2025" },
    "P-03": { status: "expired", domains: ["nordnesbakeri.no"], scope: { text: true, images: true, prices: true }, expires: "01.05.2025", doc: "nordnes-bakeri-avtale.pdf", by: "Per Nordnes", date: "01.05.2024" },
    "P-04": { status: "active", domains: ["fyllingsdalenpizza.no", "fpizza.no"], scope: { text: true, images: false, prices: true }, expires: "31.12.2025", doc: "fyllingsdalen-pizza.pdf", by: "Adnan Coric, franchisetaker", date: "20.02.2025" },
    "P-05": { status: "none" },
    "P-06": { status: "revoked", domains: ["sentrumapotek.no"], scope: { text: true, images: false, prices: false }, expires: "—", doc: "apotek-avtale.pdf", by: "Marte Solberg", date: "10.01.2025" },
  };

  // ---- IMPORT-KILDER per partner ----
  // method: feed | api | markup | csv | manual   status: idle | running | done | failed
  const SOURCES = {
    "P-01": [
      { id: "S-01", method: "feed", ref: "forstandsby.no/feed/products.xml", schedule: "daily", autoPrice: true, status: "done", last: "I dag 06:00", items: 214 },
      { id: "S-02", method: "markup", ref: "forstandsby.no/butikk (schema.org/Product)", schedule: "weekly", autoPrice: false, status: "idle", last: "3 dager siden", items: 38 },
    ],
    "P-02": [
      { id: "S-03", method: "markup", ref: "bryggensushi.no/meny (selektor: .menu-item)", schedule: "weekly", autoPrice: false, status: "failed", last: "I går 22:10", items: 0, error: "Selektor fant 0 elementer" },
    ],
    "P-04": [
      { id: "S-05", method: "csv", ref: "meny-fyllingsdalen-v3.csv", schedule: "once", autoPrice: false, status: "done", last: "5 dager siden", items: 42 },
    ],
    "P-06": [],
  };
  const METHOD_LABEL = { feed: "Partner-feed", api: "Plattform-API", markup: "Strukturert markup", csv: "CSV-opplasting", manual: "Manuell" };
  const scrapeMethod = (m) => m === "markup" || m === "feed"; // metoder som krever autorisasjon-grind

  // ---- PRODUKTER per partner (med provenans) ----
  // source: import | manual   img = brandfarge for placeholder
  const PRODUCTS = [
    { id: "PD-101", partner: "P-01", name: "Norvegia skivet 500g", ean: "7038010001215", brand: "Tine", price: 79, mva: 15, cat: "Meieri", available: true, source: "import", published: true, img: "#E6B800", prov: { url: "forstandsby.no/p/norvegia-500", fetched: "I dag 06:00", auth: "forstandsby.no" }, locked: false },
    { id: "PD-102", partner: "P-01", name: "Kokekaffe Mørk 250g", ean: "7038010013805", brand: "Friele", price: 69, mva: 25, cat: "Kolonial", available: true, source: "import", published: true, img: "#6B4226", prov: { url: "forstandsby.no/p/friele-mork", fetched: "I dag 06:00", auth: "forstandsby.no" }, locked: true },
    { id: "PD-103", partner: "P-01", name: "Bananer økologisk pr kg", ean: "0000000000094", brand: "Eplet", price: 32, mva: 15, cat: "Frukt & grønt", available: true, source: "import", published: true, img: "#F2C744", prov: { url: "forstandsby.no/p/banan-oko", fetched: "I dag 06:00", auth: "forstandsby.no" }, locked: false },
    { id: "PD-104", partner: "P-01", name: "Håndlaget matpakke", ean: "", brand: "Forstandsby", price: 129, mva: 15, cat: "Ferskvare", available: true, source: "manual", published: true, img: "#7F5FC4", locked: false },
    { id: "PD-105", partner: "P-01", name: "Farris Naturell 1,5L", ean: "7044610874203", brand: "Farris", price: 24, mva: 25, cat: "Drikke", available: false, source: "import", published: false, img: "#4E9CD6", prov: { url: "forstandsby.no/p/farris-15", fetched: "I dag 06:00", auth: "forstandsby.no" }, locked: false },
    { id: "PD-201", partner: "P-02", name: "Laksenigiri-sett 8 stk", ean: "", brand: "Bryggen Sushi", price: 149, mva: 15, cat: "Nigiri", available: true, source: "import", published: true, img: "#D96B6B", prov: { url: "bryggensushi.no/meny/laksenigiri", fetched: "I går 22:10", auth: "bryggensushi.no" }, variants: ["8 stk", "12 stk", "16 stk"], locked: false },
    { id: "PD-202", partner: "P-02", name: "Poke bowl verde", ean: "", brand: "Bryggen Sushi", price: 129, mva: 15, cat: "Bowls", available: true, source: "manual", published: true, img: "#3E8E7E", variants: ["Liten", "Stor"], locked: true },
    { id: "PD-601", partner: "P-06", name: "Paracet 500mg 20 stk", ean: "7046211012345", brand: "Weifa", price: 49, mva: 25, cat: "Reseptfritt", available: true, source: "manual", published: true, img: "#B25A8A", locked: false },
  ];
  const productsOf = (pid) => PRODUCTS.filter((p) => p.partner === pid);
  const productById = (id) => PRODUCTS.find((p) => p.id === id);

  // ---- ÆREND SWIPE (kuraterte tilbud i Sveip-feeden) ----
  // Kobler eksisterende partnerprodukter til et tidsbegrenset tilbud som vises i Sveip.
  const SWIPE_DEALS = [
    { id: "SW-1", productId: "PD-103", tag: "−31 %", offer: 22, blurb: "Ukens frukttilbud — begrenset antall.", active: true },
    { id: "SW-2", productId: "PD-201", tag: "−20 %", offer: 119, blurb: "Fersk sushi levert hjem etter kampen.", active: true },
    { id: "SW-3", productId: "PD-102", tag: "2 for 1", offer: 69, blurb: "Kjøp én, få én kaffe med på kjøpet.", active: false },
  ];
  const swipeDeals = () => SWIPE_DEALS;
  const swipeById = (id) => SWIPE_DEALS.find((d) => d.id === id);
  const swipeSave = (d) => { const i = SWIPE_DEALS.findIndex((x) => x.id === d.id); if (i >= 0) SWIPE_DEALS[i] = d; else SWIPE_DEALS.unshift(d); return SWIPE_DEALS.slice(); };
  const swipeDelete = (id) => { const i = SWIPE_DEALS.findIndex((x) => x.id === id); if (i >= 0) SWIPE_DEALS.splice(i, 1); return SWIPE_DEALS.slice(); };

  // ---- FREMHEVEDE TILBUD (Ærend-eksklusivt tilbud — hero-karusell på kundeforsiden) ----
  const FEATURED_OFFERS = [
    { id: "FT-1", eyebrow: "Kun i kveld", title: "Pizzakveld", sub: "2 for 1 på alle pizzaer", badge: "2-for-1", was: 298, now: 149, partner: "Fyllingsdalen Pizza", grad: "linear-gradient(135deg,#f0a868,#c4622e)", active: true },
    { id: "FT-2", eyebrow: "Helgekos", title: "Sushi-fest", sub: "Fri levering i helgen", badge: "Fri frakt", was: 49, now: 0, partner: "Bryggen Sushi", grad: "linear-gradient(135deg,#8a9bd8,#4b5da8)", active: true },
    { id: "FT-3", eyebrow: "Søtt avbrekk", title: "Kakefredag", sub: "−30 % på bakeri", badge: "−30 %", was: 89, now: 62, partner: "Nordnes Bakeri", grad: "linear-gradient(135deg,#e89bb8,#b8557e)", active: false },
  ];
  const featuredOffers = () => FEATURED_OFFERS;
  const featuredById = (id) => FEATURED_OFFERS.find((o) => o.id === id);
  const featuredSave = (o) => { const i = FEATURED_OFFERS.findIndex((x) => x.id === o.id); if (i >= 0) FEATURED_OFFERS[i] = o; else FEATURED_OFFERS.unshift(o); return FEATURED_OFFERS.slice(); };
  const featuredDelete = (id) => { const i = FEATURED_OFFERS.findIndex((x) => x.id === id); if (i >= 0) FEATURED_OFFERS.splice(i, 1); return FEATURED_OFFERS.slice(); };

  // ---- ÆREND FEED (innlegg vi i Ærend publiserer på vegne av butikkene) ----
  // media: image | video · vises i kundens feed under «Publisert av Ærend» (IKKE på butikkens egen feed-profil)
  const AEREND_FEED = [
    { id: "AF-1", partner: "Bryggen Sushi", cat: "Restaurant", media: "video", cap: "Ærend-eksklusivt 🍣 20% på alle sushifat hos Bryggen Sushi — kun denne uken!", image: null, grad: "linear-gradient(135deg,#8a9bd8,#4b5da8)", offer: "20 % rabatt", active: true, when: "1 time siden" },
    { id: "AF-2", partner: "Fyllingsdalen Pizza", cat: "Restaurant", media: "image", cap: "Ukens Ærend-tilbud 🔥 2 steinovnspizzaer til 199 kr hos Fyllingsdalen Pizza.", image: null, grad: "linear-gradient(135deg,#f0a868,#c4622e)", offer: "2 for 199 kr", active: true, when: "3 timer siden" },
    { id: "AF-3", partner: "Nordnes Bakeri", cat: "Restaurant", media: "image", cap: "Ærend spanderer gratis kaffe til kaken din hos Nordnes Bakeri i dag ☕", image: null, grad: "linear-gradient(135deg,#e89bb8,#b8557e)", offer: "Gratis kaffe", active: false, when: "5 timer siden" },
  ];
  const aerendFeed = () => AEREND_FEED;
  const aerendFeedById = (id) => AEREND_FEED.find((o) => o.id === id);
  const aerendFeedSave = (o) => { const i = AEREND_FEED.findIndex((x) => x.id === o.id); if (i >= 0) AEREND_FEED[i] = o; else AEREND_FEED.unshift(o); return AEREND_FEED.slice(); };
  const aerendFeedDelete = (id) => { const i = AEREND_FEED.findIndex((x) => x.id === id); if (i >= 0) AEREND_FEED.splice(i, 1); return AEREND_FEED.slice(); };


  // ---- FORSIDESEKSJONER (kuraterte rader på kundeforsiden — overskrift + innhold) ----
  // kind: featured (hero-karusell) | swipe (Sveip) | stores (butikk-rad)
  const HOME_SECTIONS = [
    { id: "HS-1", title: "Ærend-eksklusivt tilbud", kind: "featured", active: true },
    { id: "HS-2", title: "Lunsj i nærheten", kind: "stores", partners: ["Bryggen Sushi", "Fyllingsdalen Pizza"], active: true },
    { id: "HS-3", title: "Raskest levering", kind: "stores", partners: ["Forstandsby Store", "Sentrum Apotek"], active: true },
    { id: "HS-4", title: "Sveip for tilbud", kind: "swipe", active: true },
  ];
  const homeSections = () => HOME_SECTIONS;

  // ---- KATEGORIER (kundeappens kategorihjul) ----
  const CATEGORIES = [
    { id: "restaurant", name: "Restaurant", icon: "store", active: true, partners: ["P-02", "P-03", "P-04"] },
    { id: "mote", name: "Mote", icon: "shirt", active: true, partners: [] },
    { id: "matfisk", name: "Mat & fisk", icon: "box", active: true, partners: ["P-01", "P-05", "P-06"] },
    { id: "kunst", name: "Kunst", icon: "sparkle", active: true, partners: [] },
    { id: "gaver", name: "Gaver", icon: "tag", active: true, partners: [] },
    { id: "interior", name: "Interiør", icon: "home", active: true, partners: [] },
  ];
  const categories = () => CATEGORIES;
  const categorySave = (c2) => { const i = CATEGORIES.findIndex((x) => x.id === c2.id); if (i >= 0) CATEGORIES[i] = c2; else CATEGORIES.push(c2); return CATEGORIES.slice(); };
  const categoryDelete = (id) => { const i = CATEGORIES.findIndex((x) => x.id === id); if (i >= 0) CATEGORIES.splice(i, 1); return CATEGORIES.slice(); };
  const categoryReorder = (orderedIds) => { CATEGORIES.sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)); return CATEGORIES.slice(); };
  const categoriesOfPartner = (pid) => CATEGORIES.filter((x) => (x.partners || []).includes(pid));
  const setPartnerCategories = (pid, catIds) => { CATEGORIES.forEach((x) => { const has = catIds.includes(x.id); const inList = (x.partners || []).includes(pid); if (has && !inList) x.partners = (x.partners || []).concat(pid); else if (!has && inList) x.partners = x.partners.filter((p) => p !== pid); }); return CATEGORIES.slice(); };


  // ---- ÆREND FEED (Customer-appens Instagram-lignende feed) ----
  // Speiler ui_kits/customer/Feed.jsx — butikker, innlegg, historier, kommentarer.
  const FEED_STORES = [
    { id: "midori", name: "Sushi no Midori", grad: "linear-gradient(135deg,#f4a36a,#c44e2f)", bio: "Fersk sushi i Bergen sentrum", posts: 48, followers: "7,1K", story: true, explore: true },
    { id: "forno", name: "Pizza Forno", grad: "linear-gradient(135deg,#e8b04a,#b5701c)", bio: "Steinovnsbakt pizza · Markedet 3", posts: 32, followers: "4,3K", story: true, explore: true },
    { id: "forstand", name: "Forstandsby Store", grad: "linear-gradient(135deg,#2A6272,#173E48)", bio: "Restaurant · Se innlegg og historier", posts: 61, followers: "12K", story: true, explore: true },
    { id: "shakaraku", name: "Shakaraku Joy", grad: "linear-gradient(135deg,#d98a5a,#9c4e2e)", bio: "Smashburgere & sides · Bryggen 4", posts: 27, followers: "3,8K", story: false, explore: true },
    { id: "mola", name: "Mola Udon", grad: "linear-gradient(135deg,#7fbfa8,#3f7e68)", bio: "Håndlaget udon · Torget 6", posts: 19, followers: "2,1K", story: true, explore: true },
  ];
  const feedStores = () => FEED_STORES;
  const feedStoreById = (id) => FEED_STORES.find((s) => s.id === id);
  const feedStoreSave = (s) => { const i = FEED_STORES.findIndex((x) => x.id === s.id); if (i >= 0) FEED_STORES[i] = s; return FEED_STORES.slice(); };

  // status: visible | featured | hidden ; reported: antall rapporteringer
  const FEED_POSTS = [
    { id: "p1", storeId: "midori", img: "img-sushi", likes: 142, comments: 12, cap: "Dagens laksenigiri er klar 🍣 Friskt råstoff levert i morges fra Fisketorget.", time: "2 timer siden", status: "featured", reported: 0 },
    { id: "p2", storeId: "shakaraku", img: "img-burger", likes: 98, comments: 7, cap: "Trøffel-smashburgeren er tilbake denne uken 🔥", time: "4 timer siden", status: "visible", reported: 0 },
    { id: "p3", storeId: "forno", img: "img-pizza", likes: 76, comments: 5, cap: "Margherita rett fra steinovnen. Hvem blir sulten? 🍕", time: "6 timer siden", status: "visible", reported: 0 },
    { id: "p4", storeId: "mola", img: "img-bowl", likes: 54, comments: 3, cap: "Ny på menyen: poke bowl verde 🥗", time: "8 timer siden", status: "visible", reported: 0 },
    { id: "p5", storeId: "forstand", img: "img-cake", likes: 31, comments: 2, cap: "Kjøp 2 desserter, få 1 gratis i helgen 🍰", time: "1 dag siden", status: "hidden", reported: 2 },
  ];
  const feedPosts = () => FEED_POSTS;
  const feedPostById = (id) => FEED_POSTS.find((p) => p.id === id);
  const feedPostSave = (p) => { const i = FEED_POSTS.findIndex((x) => x.id === p.id); if (i >= 0) FEED_POSTS[i] = p; return FEED_POSTS.slice(); };
  const feedPostDelete = (id) => { const i = FEED_POSTS.findIndex((x) => x.id === id); if (i >= 0) FEED_POSTS.splice(i, 1); return FEED_POSTS.slice(); };

  // Rapporterte kommentarer (moderering)
  const FEED_REPORTS = [
    { id: "fr1", postId: "p5", who: "anon_449", text: "Dette er bare reklame, slett det.", reason: "Spam", time: "3 t siden" },
    { id: "fr2", postId: "p5", who: "kritiker22", text: "Fikk dårlig mat her sist 👎", reason: "Upassende", time: "5 t siden" },
    { id: "fr3", postId: "p2", who: "bot_xz", text: "Kjøp følgere billig → lenke", reason: "Spam", time: "I går" },
  ];
  const feedReports = () => FEED_REPORTS;
  const feedReportDelete = (id) => { const i = FEED_REPORTS.findIndex((x) => x.id === id); if (i >= 0) FEED_REPORTS.splice(i, 1); return FEED_REPORTS.slice(); };

  // Globale feed-funksjoner (av/på)
  const FEED_SETTINGS = { stories: true, comments: true, explore: true, likeCounts: true, requireApproval: false, allowSharing: true };
  const feedSettings = () => FEED_SETTINGS;
  const feedSettingSet = (k, v) => { FEED_SETTINGS[k] = v; return Object.assign({}, FEED_SETTINGS); };

  // ---- ÆREND AI (styring av anbefalinger, forslag, kunnskap og adferd) ----
  const AI_SETTINGS = { enabled: true, greeting: "Jeg anbefaler å sjekke ut disse butikkene i dag", maxRecs: 4, tone: "Vennlig", prioritizeOffers: true, onlyOpen: true, excludeSoldout: true, showSources: true, allowFreeText: true };
  const aiSettings = () => AI_SETTINGS;
  const aiSettingSet = (k, v) => { AI_SETTINGS[k] = v; return Object.assign({}, AI_SETTINGS); };

  const AI_REC_STORES = PARTNERS.map((p, i) => ({ id: p.id, name: p.name, cat: p.cat, rec: true, pin: i < 2 }));
  const aiRecStores = () => AI_REC_STORES;
  const aiRecStoreSet = (id, patch) => { const i = AI_REC_STORES.findIndex((x) => x.id === id); if (i >= 0) AI_REC_STORES[i] = Object.assign({}, AI_REC_STORES[i], patch); return AI_REC_STORES.slice(); };

  const AI_REC_PRODUCTS = PRODUCTS.filter((p) => p.published).map((p, i) => ({ id: p.id, name: p.name, partner: p.partner, price: p.price, rec: true, pin: i < 3 }));
  const aiRecProducts = () => AI_REC_PRODUCTS;
  const aiRecProductSet = (id, patch) => { const i = AI_REC_PRODUCTS.findIndex((x) => x.id === id); if (i >= 0) AI_REC_PRODUCTS[i] = Object.assign({}, AI_REC_PRODUCTS[i], patch); return AI_REC_PRODUCTS.slice(); };

  const AI_PROMPTS = [
    "Hvor kan jeg kjøpe de billigste solbrillene?",
    "Hvor lenge har restauranter i Bergen åpent?",
    "Finn vegansk lunsj under 150 kr i nærheten",
  ];
  const aiPrompts = () => AI_PROMPTS;
  const aiPromptsSet = (arr) => { AI_PROMPTS.length = 0; arr.forEach((x) => AI_PROMPTS.push(x)); return AI_PROMPTS.slice(); };

  const AI_KNOWLEDGE = [
    { id: "kn1", q: "Hvor kan jeg kjøpe de billigste solbrillene?", a: "Bergen Optikk på Torgallmenningen har solbriller fra 149 kr, og de leverer med Ærend i dag." },
    { id: "kn2", q: "Hvor lenge har restauranter i Bergen åpent?", a: "De fleste restauranter i sentrum har åpent til kl. 22 i kveld. Sushi no Midori og Pizza Forno tar imot bestillinger til 21:30." },
    { id: "kn3", q: "Finn vegansk lunsj under 150 kr i nærheten", a: "Mola Udon har en vegansk poke bowl til 129 kr, og Le St Andre Cafe har en falafelwrap til 119 kr — begge leveres på 20–30 min." },
  ];
  const aiKnowledge = () => AI_KNOWLEDGE;
  const aiKnowledgeSave = (k) => { const i = AI_KNOWLEDGE.findIndex((x) => x.id === k.id); if (i >= 0) AI_KNOWLEDGE[i] = k; else AI_KNOWLEDGE.unshift(k); return AI_KNOWLEDGE.slice(); };
  const aiKnowledgeDelete = (id) => { const i = AI_KNOWLEDGE.findIndex((x) => x.id === id); if (i >= 0) AI_KNOWLEDGE.splice(i, 1); return AI_KNOWLEDGE.slice(); };

  // Kjøkkenkategorier AI kan anbefale
  const AI_CUISINES = [
    { id: "sushi", name: "Sushi", rec: true }, { id: "pizza", name: "Pizza", rec: true },
    { id: "burger", name: "Burger", rec: true }, { id: "bakeri", name: "Bakeri", rec: true },
    { id: "asiatisk", name: "Asiatisk", rec: true }, { id: "kolonial", name: "Kolonial", rec: false },
    { id: "kafe", name: "Kafé", rec: true }, { id: "apotek", name: "Apotek", rec: false },
  ];
  const aiCuisines = () => AI_CUISINES;
  const aiCuisineSet = (id, patch) => { const i = AI_CUISINES.findIndex((x) => x.id === id); if (i >= 0) AI_CUISINES[i] = Object.assign({}, AI_CUISINES[i], patch); return AI_CUISINES.slice(); };

  // Leveringssoner AI dekker
  const AI_ZONES = ZONES.filter((z) => !z.master).map((z) => ({ id: z.id, name: z.name, color: z.color, rec: !!z.active }));
  const aiZones = () => AI_ZONES;
  const aiZoneSet = (id, patch) => { const i = AI_ZONES.findIndex((x) => x.id === id); if (i >= 0) AI_ZONES[i] = Object.assign({}, AI_ZONES[i], patch); return AI_ZONES.slice(); };

  // Diett-filtre AI tar hensyn til
  const AI_DIETARY = [
    { id: "vegan", name: "Vegansk", on: true }, { id: "veg", name: "Vegetar", on: true },
    { id: "gluten", name: "Glutenfri", on: true }, { id: "halal", name: "Halal", on: true },
    { id: "lactose", name: "Laktosefri", on: false }, { id: "nut", name: "Nøttefri", on: false },
  ];
  const aiDietary = () => AI_DIETARY;
  const aiDietarySet = (id, patch) => { const i = AI_DIETARY.findIndex((x) => x.id === id); if (i >= 0) AI_DIETARY[i] = Object.assign({}, AI_DIETARY[i], patch); return AI_DIETARY.slice(); };

  // Tid på døgnet — hva AI løfter frem
  const AI_DAYPARTS = [
    { id: "morning", label: "Morgen", time: "06–10", on: true, focus: "Kaffe, bakeri og frokost" },
    { id: "lunch", label: "Lunsj", time: "11–14", on: true, focus: "Rask lunsj og salater" },
    { id: "dinner", label: "Middag", time: "16–21", on: true, focus: "Restauranter og familiemiddag" },
    { id: "late", label: "Sent", time: "21–24", on: false, focus: "Sen mat og snacks" },
  ];
  const aiDayparts = () => AI_DAYPARTS;
  const aiDaypartSet = (id, patch) => { const i = AI_DAYPARTS.findIndex((x) => x.id === id); if (i >= 0) AI_DAYPARTS[i] = Object.assign({}, AI_DAYPARTS[i], patch); return AI_DAYPARTS.slice(); };




  // ---- REVIEW-KØ (import-resultat, venter på godkjenning) ----
  // group: new | update | conflict | skipped
  const REVIEW = [
    { id: "R-1", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "new", name: "Gilde Kjøttdeig 400g", ean: "7020610100048", brand: "Gilde", price: 65, mva: 15, img: "#C0392B", match: "Ny vare" },
    { id: "R-2", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "new", name: "Q Skummet melk 1L", ean: "7038010009457", brand: "Q-Meieriene", price: 21, mva: 15, img: "#4E9CD6", match: "Ny vare" },
    { id: "R-3", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "update", name: "Kokekaffe Mørk 250g", ean: "7038010013805", brand: "Friele", img: "#6B4226", match: "EAN-treff", before: { price: 69 }, after: { price: 64 } },
    { id: "R-4", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "update", name: "Norvegia skivet 500g", ean: "7038010001215", brand: "Tine", img: "#E6B800", match: "EAN-treff", before: { price: 79, name: "Norvegia 500g" }, after: { price: 82, name: "Norvegia skivet 500g" } },
    { id: "R-5", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "conflict", name: "Bananer økologisk", ean: "0000000000094", brand: "Eplet", img: "#F2C744", match: "Manuelt endret lokalt", existing: { price: 32, name: "Bananer økologisk pr kg" }, incoming: { price: 29, name: "Bananer øko" } },
    { id: "R-6", partner: "P-01", job: "Jobb #182 · Partner-feed", group: "skipped", name: "Ukjent vare uten EAN", ean: "", brand: "—", img: "#9E9E9E", match: "Mangler EAN og pris" },
    { id: "R-7", partner: "P-04", job: "Jobb #177 · CSV", group: "new", name: "Trøffel-smashburger", ean: "", brand: "Fyllingsdalen Pizza", price: 189, mva: 15, img: "#8B5A2B", match: "Ny vare" },
    { id: "R-8", partner: "P-04", job: "Jobb #177 · CSV", group: "update", name: "Margherita 30cm", ean: "", brand: "Fyllingsdalen Pizza", img: "#C0392B", match: "Navn-treff", before: { price: 159 }, after: { price: 165 } },
  ];

  // ---- MASTER-KATALOG (delte produkter på tvers, nøkkel EAN) ----
  const MASTER = [
    { ean: "7038010001215", name: "Norvegia skivet 500g", brand: "Tine", img: "#E6B800", stores: ["Forstandsby Store"], price: 79 },
    { ean: "7038010013805", name: "Friele Kokekaffe Mørk 250g", brand: "Friele", img: "#6B4226", stores: ["Forstandsby Store"], price: 69 },
    { ean: "7044610874203", name: "Farris Naturell 1,5L", brand: "Farris", img: "#4E9CD6", stores: ["Forstandsby Store", "Sentrum Apotek"], price: 24 },
    { ean: "7046211012345", name: "Paracet 500mg 20 stk", brand: "Weifa", img: "#B25A8A", stores: ["Sentrum Apotek"], price: 49 },
  ];

  const partnerById = (id) => PARTNERS.find((p) => p.id === id);
  const partnerReorder = (orderedIds) => { PARTNERS.sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)); return PARTNERS.slice(); };
  const courierById = (id) => COURIERS.find((x) => x.id === id);
  const deleteCourier = (id) => { const i = COURIERS.findIndex((x) => x.id === id); if (i >= 0) COURIERS.splice(i, 1); };

  // ---- KURÉR: leveringshistorikk, dokumenter, vurderinger (per kurér) ----
  const COURIER_HISTORY = {
    "K-101": [
      { id: "AE-3207", store: "Forstandsby Store", customer: "Didrik H.", when: "I dag · 12:41", km: 3.4, min: 22, pay: 88, tip: 20, status: "Levert" },
      { id: "AE-3198", store: "Bryggen Sushi", customer: "Ingrid V.", when: "I dag · 11:15", km: 2.1, min: 18, pay: 72, tip: 0, status: "Levert" },
      { id: "AE-3187", store: "Nordnes Bakeri", customer: "Live M.", when: "I går · 17:52", km: 4.8, min: 27, pay: 96, tip: 15, status: "Levert" },
      { id: "AE-3172", store: "Forstandsby Store", customer: "Henrik B.", when: "I går · 14:08", km: 1.9, min: 15, pay: 60, tip: 30, status: "Levert" },
      { id: "AE-3160", store: "Sentrum Apotek", customer: "Sofie R.", when: "2 dager siden · 19:30", km: 3.1, min: 21, pay: 78, tip: 0, status: "Kansellert" },
    ],
    "K-102": [
      { id: "AE-3201", store: "Bryggen Sushi", customer: "Magnus L.", when: "I dag · 12:03", km: 1.6, min: 19, pay: 64, tip: 10, status: "Levert" },
      { id: "AE-3190", store: "Grønn & Go", customer: "Ingrid V.", when: "I går · 16:40", km: 2.4, min: 24, pay: 70, tip: 5, status: "Levert" },
      { id: "AE-3181", store: "Nordnes Bakeri", customer: "Didrik H.", when: "I går · 10:22", km: 1.2, min: 14, pay: 58, tip: 0, status: "Levert" },
    ],
    "K-103": [
      { id: "AE-3205", store: "Fyllingsdalen Pizza", customer: "Magnus L.", when: "I dag · 12:30", km: 5.2, min: 34, pay: 118, tip: 25, status: "Levert" },
      { id: "AE-3193", store: "Forstandsby Store", customer: "Sofie R.", when: "I går · 18:11", km: 4.1, min: 28, pay: 92, tip: 0, status: "Levert" },
      { id: "AE-3179", store: "Sentrum Apotek", customer: "Live M.", when: "2 dager siden · 13:45", km: 6.0, min: 39, pay: 132, tip: 40, status: "Levert" },
    ],
    "K-105": [
      { id: "AE-3184", store: "Fyllingsdalen Pizza", customer: "Henrik B.", when: "I går · 20:02", km: 3.8, min: 26, pay: 84, tip: 0, status: "Levert" },
      { id: "AE-3168", store: "Grønn & Go", customer: "Sofie R.", when: "2 dager siden · 17:20", km: 2.9, min: 23, pay: 74, tip: 10, status: "Levert" },
    ],
    "K-106": [
      { id: "AE-3204", store: "Sentrum Apotek", customer: "Sofie R.", when: "I dag · 12:12", km: 2.2, min: 23, pay: 76, tip: 15, status: "Levert" },
      { id: "AE-3196", store: "Bryggen Sushi", customer: "Magnus L.", when: "I går · 15:33", km: 3.5, min: 25, pay: 82, tip: 20, status: "Levert" },
      { id: "AE-3175", store: "Forstandsby Store", customer: "Ingrid V.", when: "I går · 11:47", km: 1.8, min: 16, pay: 60, tip: 0, status: "Levert" },
    ],
  };
  const courierHistory = (id) => COURIER_HISTORY[id] || [];

  const COURIER_DOCS = {
    "K-101": [
      { name: "BankID-verifisering", type: "Identitet", status: "valid", updated: "12.01.2025", expires: "—" },
      { name: "Førerkort klasse A", type: "Sertifisering", status: "valid", updated: "12.01.2025", expires: "04.2031" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "valid", updated: "01.06.2025", expires: "01.06.2026" },
      { name: "Vognkort — Vespa Primavera", type: "Kjøretøy", status: "valid", updated: "12.01.2025", expires: "—" },
    ],
    "K-102": [
      { name: "BankID-verifisering", type: "Identitet", status: "valid", updated: "03.02.2025", expires: "—" },
      { name: "Helseattest (sykkel)", type: "Sertifisering", status: "valid", updated: "03.02.2025", expires: "02.2028" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "expiring", updated: "10.07.2025", expires: "31.07.2026" },
    ],
    "K-103": [
      { name: "BankID-verifisering", type: "Identitet", status: "valid", updated: "20.11.2024", expires: "—" },
      { name: "Førerkort klasse B", type: "Sertifisering", status: "valid", updated: "20.11.2024", expires: "09.2029" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "valid", updated: "15.01.2025", expires: "15.01.2026" },
      { name: "Vognkort — Toyota Corolla", type: "Kjøretøy", status: "valid", updated: "20.11.2024", expires: "—" },
    ],
    "K-104": [
      { name: "BankID-verifisering", type: "Identitet", status: "missing", updated: "—", expires: "—" },
      { name: "Førerkort", type: "Sertifisering", status: "missing", updated: "—", expires: "—" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "missing", updated: "—", expires: "—" },
    ],
    "K-105": [
      { name: "BankID-verifisering", type: "Identitet", status: "valid", updated: "05.03.2025", expires: "—" },
      { name: "Førerkort klasse A", type: "Sertifisering", status: "valid", updated: "05.03.2025", expires: "07.2030" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "valid", updated: "05.03.2025", expires: "05.03.2026" },
    ],
    "K-106": [
      { name: "BankID-verifisering", type: "Identitet", status: "valid", updated: "10.12.2024", expires: "—" },
      { name: "Førerkort klasse B", type: "Sertifisering", status: "valid", updated: "10.12.2024", expires: "11.2028" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "valid", updated: "10.12.2024", expires: "10.12.2025" },
      { name: "Vognkort — VW Golf", type: "Kjøretøy", status: "valid", updated: "10.12.2024", expires: "—" },
    ],
  };
  const courierDocs = (id) => COURIER_DOCS[id] || [];

  const COURIER_REVIEWS = {
    "K-101": [
      { customer: "Didrik H.", stars: 5, when: "I dag", text: "Superrask og hyggelig! Kom før tiden." },
      { customer: "Live M.", stars: 5, when: "I går", text: "Alltid blid og profesjonell." },
      { customer: "Henrik B.", stars: 4, when: "3 dager siden", text: "Fin levering, litt vanskelig å finne frem." },
      { customer: "Ingrid V.", stars: 5, when: "1 uke siden", text: "Maten var varm og alt var med. Topp!" },
    ],
    "K-102": [
      { customer: "Magnus L.", stars: 5, when: "I dag", text: "Rask på el-sykkel selv i rushet." },
      { customer: "Didrik H.", stars: 4, when: "4 dager siden", text: "Bra service, kom som avtalt." },
    ],
    "K-103": [
      { customer: "Sofie R.", stars: 5, when: "I går", text: "Veldig imøtekommende, hjalp meg opp med posene." },
      { customer: "Magnus L.", stars: 4, when: "5 dager siden", text: "Alt ok, litt forsinket pga trafikk." },
      { customer: "Live M.", stars: 5, when: "1 uke siden", text: "Proff levering, anbefales." },
    ],
    "K-105": [
      { customer: "Henrik B.", stars: 5, when: "I går", text: "Kjapp levering til Fyllingsdalen." },
      { customer: "Sofie R.", stars: 4, when: "6 dager siden", text: "Grei og effektiv." },
    ],
    "K-106": [
      { customer: "Sofie R.", stars: 5, when: "I dag", text: "Kjempeservice, veldig blid sjåfør." },
      { customer: "Ingrid V.", stars: 5, when: "2 dager siden", text: "Presis og ryddig levering." },
      { customer: "Magnus L.", stars: 5, when: "1 uke siden", text: "Alltid pålitelig." },
    ],
  };
  const courierReviews = (id) => COURIER_REVIEWS[id] || [];

  const COURIER_PAYOUT_HISTORY = {
    "K-101": [
      { period: "Uke 23", paid: "10.06.2025", deliveries: 61, base: 3660, distance: 1240, tips: 720, net: 5620, status: "paid" },
      { period: "Uke 22", paid: "03.06.2025", deliveries: 58, base: 3480, distance: 1180, tips: 540, net: 5200, status: "paid" },
      { period: "Uke 21", paid: "27.05.2025", deliveries: 63, base: 3780, distance: 1310, tips: 610, net: 5700, status: "paid" },
      { period: "Uke 24", paid: "—", deliveries: 42, base: 2520, distance: 890, tips: 380, net: 3790, status: "pending" },
    ],
    "K-102": [
      { period: "Uke 23", paid: "10.06.2025", deliveries: 39, base: 2340, distance: 610, tips: 430, net: 3380, status: "paid" },
      { period: "Uke 22", paid: "03.06.2025", deliveries: 41, base: 2460, distance: 650, tips: 390, net: 3500, status: "paid" },
      { period: "Uke 24", paid: "—", deliveries: 28, base: 1680, distance: 420, tips: 260, net: 2360, status: "pending" },
    ],
    "K-103": [
      { period: "Mai", paid: "01.06.2025", deliveries: 214, base: 12840, distance: 6120, tips: 2180, net: 21140, status: "paid" },
      { period: "April", paid: "01.05.2025", deliveries: 198, base: 11880, distance: 5740, tips: 1960, net: 19580, status: "paid" },
    ],
    "K-105": [
      { period: "Uke 23", paid: "10.06.2025", deliveries: 31, base: 1860, distance: 720, tips: 210, net: 2790, status: "paid" },
      { period: "Uke 24", paid: "—", deliveries: 22, base: 1320, distance: 510, tips: 140, net: 1970, status: "pending" },
    ],
    "K-106": [
      { period: "Uke 23", paid: "10.06.2025", deliveries: 48, base: 2880, distance: 1560, tips: 540, net: 4980, status: "paid" },
      { period: "Uke 22", paid: "03.06.2025", deliveries: 52, base: 3120, distance: 1610, tips: 620, net: 5350, status: "paid" },
      { period: "Uke 24", paid: "—", deliveries: 35, base: 2100, distance: 1080, tips: 410, net: 3590, status: "pending" },
    ],
  };
  const courierPayouts = (id) => COURIER_PAYOUT_HISTORY[id] || [];

  const COURIER_TICKETS = {
    "K-101": [
      { id: "S-4102", subject: "Kunde svarte ikke ved levering", when: "I går · 18:20", priority: "med", status: "resolved" },
      { id: "S-4088", subject: "Spørsmål om tips-utbetaling", when: "3 dager siden", priority: "low", status: "resolved" },
    ],
    "K-103": [
      { id: "S-4110", subject: "Feil adresse i app", when: "I dag · 09:14", priority: "high", status: "open" },
      { id: "S-4095", subject: "Ba om pause i tildeling", when: "4 dager siden", priority: "low", status: "resolved" },
    ],
    "K-104": [
      { id: "S-4114", subject: "Får ikke fullført BankID", when: "I dag · 11:02", priority: "high", status: "open" },
    ],
    "K-105": [
      { id: "S-4099", subject: "Scooter til reparasjon", when: "5 dager siden", priority: "med", status: "pending" },
    ],
    "K-106": [
      { id: "S-4106", subject: "Ønsker flere soner", when: "2 dager siden", priority: "low", status: "resolved" },
    ],
  };
  const courierTickets = (id) => COURIER_TICKETS[id] || [];

  const COURIER_ACTIVITY = {
    "K-101": [
      { icon: "check", text: "Fullførte levering AE-3207", when: "I dag · 12:41" },
      { icon: "zap", text: "Aksepterte oppdrag i Bergen sentrum", when: "I dag · 12:19" },
      { icon: "truck", text: "Logget på — status Pålogget", when: "I dag · 08:02" },
      { icon: "wallet", text: "Mottok utbetaling uke 23 (5 620 kr)", when: "10.06.2025" },
      { icon: "star", text: "Fikk 5-stjerners vurdering fra Didrik H.", when: "3 dager siden" },
    ],
    "K-102": [
      { icon: "check", text: "Fullførte levering AE-3201", when: "I dag · 12:03" },
      { icon: "truck", text: "Logget på — status Pålogget", when: "I dag · 09:30" },
      { icon: "wallet", text: "Mottok utbetaling uke 23 (3 380 kr)", when: "10.06.2025" },
    ],
    "K-103": [
      { icon: "check", text: "Fullførte levering AE-3205", when: "I dag · 12:30" },
      { icon: "message", text: "Opprettet support-sak S-4110", when: "I dag · 09:14" },
      { icon: "truck", text: "Logget av — status Frakoblet", when: "I går · 20:40" },
    ],
    "K-104": [
      { icon: "user", text: "Konto opprettet — venter på BankID", when: "I dag · 10:58" },
      { icon: "message", text: "Opprettet support-sak S-4114", when: "I dag · 11:02" },
    ],
    "K-105": [
      { icon: "truck", text: "Logget av — status Frakoblet", when: "I går · 20:10" },
      { icon: "check", text: "Fullførte levering AE-3184", when: "I går · 20:02" },
    ],
    "K-106": [
      { icon: "check", text: "Fullførte levering AE-3204", when: "I dag · 12:12" },
      { icon: "truck", text: "Logget på — status Pålogget", when: "I dag · 07:45" },
      { icon: "wallet", text: "Mottok utbetaling uke 23 (4 980 kr)", when: "10.06.2025" },
    ],
  };
  const courierActivity = (id) => COURIER_ACTIVITY[id] || [];

  // ---- PARTNER: ordre, utbetaling, dokumenter, vurderinger, saker, aktivitet (per partner) ----
  const PARTNER_ORDERS = {
    "P-01": [
      { id: "AE-3207", customer: "Didrik H.", items: 3, total: 189, when: "I dag · 12:41", status: "Levert" },
      { id: "AE-3203", customer: "Live M.", items: 5, total: 205, when: "I dag · 11:58", status: "Levert" },
      { id: "AE-3175", customer: "Ingrid V.", items: 2, total: 96, when: "I går · 11:47", status: "Levert" },
      { id: "AE-3141", customer: "Henrik B.", items: 4, total: 152, when: "2 dager siden", status: "Refundert" },
    ],
    "P-02": [
      { id: "AE-3206", customer: "Ingrid V.", items: 2, total: 264, when: "I dag · 12:38", status: "Klargjøring" },
      { id: "AE-3201", customer: "Magnus L.", items: 3, total: 288, when: "I dag · 11:20", status: "Levert" },
      { id: "AE-3196", customer: "Magnus L.", items: 2, total: 178, when: "I går · 15:33", status: "Levert" },
    ],
    "P-03": [
      { id: "AE-3202", customer: "Henrik B.", items: 4, total: 96, when: "I dag · 11:44", status: "Venter godkjenning" },
      { id: "AE-3187", customer: "Live M.", items: 2, total: 74, when: "I går · 17:52", status: "Levert" },
    ],
    "P-04": [
      { id: "AE-3205", customer: "Magnus L.", items: 3, total: 342, when: "I dag · 12:30", status: "Levert" },
      { id: "AE-3184", customer: "Henrik B.", items: 2, total: 219, when: "I går · 20:02", status: "Levert" },
    ],
    "P-06": [
      { id: "AE-3204", customer: "Sofie R.", items: 3, total: 118, when: "I dag · 12:12", status: "Levert" },
      { id: "AE-3179", customer: "Live M.", items: 1, total: 49, when: "2 dager siden", status: "Levert" },
    ],
  };
  const partnerOrders = (id) => PARTNER_ORDERS[id] || [];

  const PARTNER_PAYOUT_HISTORY = {
    "P-01": [
      { period: "Uke 23", paid: "10.06.2025", gross: 28400, commission: 5112, net: 23288, status: "pending" },
      { period: "Uke 22", paid: "03.06.2025", gross: 26100, commission: 4698, net: 21402, status: "paid" },
      { period: "Uke 21", paid: "27.05.2025", gross: 29800, commission: 5364, net: 24436, status: "paid" },
    ],
    "P-02": [
      { period: "Uke 23", paid: "10.06.2025", gross: 21200, commission: 4664, net: 16536, status: "pending" },
      { period: "Uke 22", paid: "03.06.2025", gross: 19800, commission: 4356, net: 15444, status: "paid" },
    ],
    "P-03": [
      { period: "Uke 22", paid: "03.06.2025", gross: 8900, commission: 1424, net: 7476, status: "paid" },
      { period: "Uke 20", paid: "20.05.2025", gross: 9400, commission: 1504, net: 7896, status: "paid" },
    ],
    "P-04": [
      { period: "Mai", paid: "01.06.2025", gross: 67800, commission: 13560, net: 54240, status: "paid" },
      { period: "April", paid: "01.05.2025", gross: 61200, commission: 12240, net: 48960, status: "paid" },
    ],
    "P-06": [
      { period: "Uke 23", paid: "10.06.2025", gross: 12800, commission: 1792, net: 11008, status: "paid" },
      { period: "Uke 22", paid: "03.06.2025", gross: 11900, commission: 1666, net: 10234, status: "paid" },
    ],
  };
  const partnerPayoutHistory = (id) => PARTNER_PAYOUT_HISTORY[id] || [];

  const PARTNER_DOCS = {
    "P-01": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "valid", updated: "12.01.2025", expires: "—" },
      { name: "MVA-registrering", type: "Skatt", status: "valid", updated: "12.01.2025", expires: "—" },
      { name: "Serveringsbevilling", type: "Bevilling", status: "valid", updated: "01.02.2025", expires: "01.02.2027" },
      { name: "Ansvarsforsikring", type: "Forsikring", status: "valid", updated: "01.06.2025", expires: "01.06.2026" },
    ],
    "P-02": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "valid", updated: "20.01.2025", expires: "—" },
      { name: "MVA-registrering", type: "Skatt", status: "valid", updated: "20.01.2025", expires: "—" },
      { name: "Skjenkebevilling", type: "Bevilling", status: "expiring", updated: "05.02.2025", expires: "31.07.2026" },
    ],
    "P-03": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "valid", updated: "15.11.2024", expires: "—" },
      { name: "Mattilsynet-godkjenning", type: "Bevilling", status: "valid", updated: "15.11.2024", expires: "11.2026" },
    ],
    "P-04": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "valid", updated: "10.10.2024", expires: "—" },
      { name: "Serveringsbevilling", type: "Bevilling", status: "valid", updated: "10.10.2024", expires: "10.2027" },
    ],
    "P-05": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "missing", updated: "—", expires: "—" },
      { name: "MVA-registrering", type: "Skatt", status: "missing", updated: "—", expires: "—" },
    ],
    "P-06": [
      { name: "Firmaattest (Brønnøysund)", type: "Selskap", status: "valid", updated: "05.12.2024", expires: "—" },
      { name: "Apotekkonsesjon", type: "Bevilling", status: "valid", updated: "05.12.2024", expires: "12.2029" },
    ],
  };
  const partnerDocs = (id) => PARTNER_DOCS[id] || [];

  const PARTNER_REVIEWS = {
    "P-01": [
      { customer: "Didrik H.", stars: 5, when: "I dag", text: "Ferske varer og rask pakking. Alltid fornøyd!" },
      { customer: "Live M.", stars: 4, when: "I går", text: "Bra utvalg, men manglet én vare." },
      { customer: "Ingrid V.", stars: 5, when: "3 dager siden", text: "Beste nærbutikken på Ærend." },
    ],
    "P-02": [
      { customer: "Magnus L.", stars: 5, when: "I dag", text: "Nydelig sushi, alltid fersk." },
      { customer: "Ingrid V.", stars: 4, when: "4 dager siden", text: "God kvalitet, litt lang klargjøringstid." },
    ],
    "P-03": [
      { customer: "Live M.", stars: 5, when: "I går", text: "Kanelbollene er magiske 🤤" },
    ],
    "P-04": [
      { customer: "Magnus L.", stars: 5, when: "I dag", text: "Beste pizzaen i Fyllingsdalen!" },
      { customer: "Henrik B.", stars: 4, when: "5 dager siden", text: "God pizza, kom litt sent." },
    ],
    "P-06": [
      { customer: "Sofie R.", stars: 5, when: "I dag", text: "Rask og profesjonell apotektjeneste." },
    ],
  };
  const partnerReviews = (id) => PARTNER_REVIEWS[id] || [];

  const PARTNER_TICKETS = {
    "P-01": [
      { id: "P-2201", subject: "Feil pris på importert vare", when: "I går · 14:10", priority: "med", status: "resolved" },
      { id: "P-2188", subject: "Spørsmål om oppgjør uke 22", when: "4 dager siden", priority: "low", status: "resolved" },
    ],
    "P-02": [
      { id: "P-2210", subject: "Ønsker lengre klargjøringstid", when: "I dag · 10:30", priority: "low", status: "open" },
    ],
    "P-03": [
      { id: "P-2195", subject: "Midlertidig stengt — ferie", when: "6 dager siden", priority: "med", status: "resolved" },
    ],
    "P-05": [
      { id: "P-2214", subject: "Får ikke fullført onboarding", when: "I dag · 09:40", priority: "high", status: "open" },
      { id: "P-2209", subject: "Mangler Stripe-tilkobling", when: "2 dager siden", priority: "high", status: "pending" },
    ],
    "P-06": [
      { id: "P-2203", subject: "Oppdatering av åpningstider", when: "3 dager siden", priority: "low", status: "resolved" },
    ],
  };
  const partnerTickets = (id) => PARTNER_TICKETS[id] || [];

  const PARTNER_ACTIVITY = {
    "P-01": [
      { icon: "receipt", text: "Mottok ordre AE-3207", when: "I dag · 12:41" },
      { icon: "box", text: "Publiserte 3 nye varer i sortiment", when: "I dag · 09:15" },
      { icon: "link", text: "Kjørte innholdsimport (feed)", when: "I dag · 06:00" },
      { icon: "wallet", text: "Oppgjør uke 22 utbetalt (21 402 kr)", when: "03.06.2025" },
    ],
    "P-02": [
      { icon: "receipt", text: "Mottok ordre AE-3206", when: "I dag · 12:38" },
      { icon: "store", text: "Endret status til Åpen", when: "I dag · 10:45" },
    ],
    "P-03": [
      { icon: "store", text: "Endret status til Stengt", when: "I går · 18:00" },
      { icon: "receipt", text: "Mottok ordre AE-3202", when: "I dag · 11:44" },
    ],
    "P-04": [
      { icon: "receipt", text: "Mottok ordre AE-3205", when: "I dag · 12:30" },
      { icon: "wallet", text: "Oppgjør mai utbetalt (54 240 kr)", when: "01.06.2025" },
    ],
    "P-05": [
      { icon: "user", text: "Partner opprettet — onboarding pågår", when: "I dag · 09:38" },
      { icon: "message", text: "Opprettet support-sak P-2214", when: "I dag · 09:40" },
    ],
    "P-06": [
      { icon: "receipt", text: "Mottok ordre AE-3204", when: "I dag · 12:12" },
      { icon: "shield", text: "Fornyet apotekkonsesjon", when: "05.12.2024" },
    ],
  };
  const partnerActivity = (id) => PARTNER_ACTIVITY[id] || [];

  window.COM = {
    kr, VEHICLE, ZONES, COURIERS, PARTNERS, CUSTOMERS, ORDERS, CATALOG, PROMOS,
    DELIVERY_TIERS, deliveryTiers, deliveryTierSet, DELIVERY_CONFIG, deliveryConfig, deliveryConfigSet,
    PARTNER_PAYOUTS, COURIER_PAYOUTS, TEAM, zoneById, zoneName,
    AUTH, SOURCES, METHOD_LABEL, scrapeMethod, PRODUCTS, productsOf, productById,
    REVIEW, MASTER, partnerById, partnerReorder, courierById, deleteCourier,
    courierHistory, courierDocs, courierReviews,
    courierPayouts, courierTickets, courierActivity,
    partnerOrders, partnerPayoutHistory, partnerDocs, partnerReviews, partnerTickets, partnerActivity,
    customerById, customerOrders, customerMethods, customerActivity,
    SWIPE_DEALS, swipeDeals, swipeById, swipeSave, swipeDelete,
    FEATURED_OFFERS, featuredOffers, featuredById, featuredSave, featuredDelete,
    AEREND_FEED, aerendFeed, aerendFeedById, aerendFeedSave, aerendFeedDelete,
    HOME_SECTIONS, homeSections,
    CATEGORIES, categories, categorySave, categoryDelete, categoryReorder, categoriesOfPartner, setPartnerCategories,
    FEED_STORES, feedStores, feedStoreById, feedStoreSave,
    FEED_POSTS, feedPosts, feedPostById, feedPostSave, feedPostDelete,
    FEED_REPORTS, feedReports, feedReportDelete,
    FEED_SETTINGS, feedSettings, feedSettingSet,
    AI_SETTINGS, aiSettings, aiSettingSet,
    AI_REC_STORES, aiRecStores, aiRecStoreSet,
    AI_REC_PRODUCTS, aiRecProducts, aiRecProductSet,
    AI_PROMPTS, aiPrompts, aiPromptsSet,
    AI_KNOWLEDGE, aiKnowledge, aiKnowledgeSave, aiKnowledgeDelete,
    AI_CUISINES, aiCuisines, aiCuisineSet,
    AI_ZONES, aiZones, aiZoneSet,
    AI_DIETARY, aiDietary, aiDietarySet,
    AI_DAYPARTS, aiDayparts, aiDaypartSet,
  };
})();
