/* Ærend Dugnad Admin — seed data. Organisasjon-først model:
   ORGANISASJON (idrettslag) → LAG → kampanjer / app-brukere / abonnenter / poeng.
   Every club colour is an existing Ærend token; "Leverandør" is a per-product
   field (Jens Eide is just ONE supplier). Exposed on window for all admin scripts. */
(function () {
  const kr = (n) => n.toLocaleString("nb-NO") + " kr";

  // ---- ORGANISASJONER (idrettslag) ----
  const ORGS = [
    {
      id: "fana", name: "Fana Fotball", short: "Fana", crest: "var(--ae-purple-600)", init: "F",
      logo: "dugnad/assets/fana-fotball.png", place: "Nesttun · Bergen", status: "open",
      teams: 6, campaigns: 3, raised: 248500, payout: 41200, clubPct: 12, seasonRank: 1,
      contact: { name: "Ingrid Solheim", role: "Dugnadsansvarlig", phone: "+47 412 33 980", email: "ingrid@fanafotball.no" },
      account: { number: "3625.18.55012", holder: "Fana Fotball Allianse", bank: "Sparebanken Vest" },
    },
    {
      id: "saedalen", name: "Sædalen IL", short: "Sædalen", crest: "var(--ae-success)", init: "S",
      logo: "dugnad/assets/saedalen.png", place: "Sædalen · Bergen", status: "open",
      teams: 4, campaigns: 2, raised: 132400, payout: 18650, clubPct: 10, seasonRank: 2,
      contact: { name: "Tor-Erik Haugen", role: "Leder dugnad", phone: "+47 905 21 447", email: "post@saedalenil.no" },
      account: { number: "3624.07.18829", holder: "Sædalen Idrettslag", bank: "Sparebanken Vest" },
    },
    {
      id: "fyll", name: "Fyllingsdalen IL", short: "Fyllingsdalen", crest: "var(--ae-warning)", init: "FY",
      logo: null, place: "Fyllingsdalen · Bergen", status: "open",
      teams: 5, campaigns: 2, raised: 96800, payout: 12300, clubPct: 10, seasonRank: 3,
      contact: { name: "Mona Lid", role: "Daglig leder", phone: "+47 481 60 220", email: "mona@fyllingsdalenil.no" },
      account: { number: "3201.44.91003", holder: "Fyllingsdalen IL", bank: "DNB" },
    },
    {
      id: "nordnes", name: "Nordnes UIL", short: "Nordnes", crest: "var(--ae-midnight)", init: "N",
      logo: null, place: "Nordnes · Bergen", status: "open",
      teams: 3, campaigns: 1, raised: 41540, payout: 5400, clubPct: 10, seasonRank: 5,
      contact: { name: "Bjørn Aas", role: "Kasserer", phone: "+47 990 12 084", email: "kasserer@nordnesuil.no" },
      account: { number: "3633.55.20471", holder: "Nordnes Ungdoms- og Idrettslag", bank: "Sparebanken Vest" },
    },
    {
      id: "gneist", name: "IL Gneist", short: "Gneist", crest: "var(--ae-purple-700)", init: "G",
      logo: null, place: "Søreide · Bergen", status: "paused",
      teams: 4, campaigns: 0, raised: 19980, payout: 0, clubPct: 11, seasonRank: 6,
      contact: { name: "Helene Vik", role: "Dugnadskontakt", phone: "+47 415 77 213", email: "dugnad@gneist.no" },
      account: { number: "3411.28.66902", holder: "Idrettslaget Gneist", bank: "Nordea" },
    },
    {
      id: "bjarg", name: "Bjarg IL", short: "Bjarg", crest: "var(--ae-error)", init: "BJ",
      logo: null, place: "Loddefjord · Bergen", status: "open",
      teams: 2, campaigns: 1, raised: 8320, payout: 1100, clubPct: 10, seasonRank: 8,
      contact: { name: "Kåre Nilsen", role: "Leder", phone: "+47 922 50 118", email: "post@bjargil.no" },
      account: { number: "3625.66.10044", holder: "Bjarg Idrettslag", bank: "Sparebanken Vest" },
    },
  ];

  // ---- LAG (teams) per organisasjon ----
  const TEAMS = {
    fana: [
      { id: "g16", org: "fana", name: "Gutter 16", level: "Aldersbestemt · G16", players: 22, campaigns: 2, raised: 86400, payout: 14200, seasonPts: 5420, rank: 1, subscribers: 18, users: 64,
        contact: { name: "Petter Bø", role: "Lagleder G16", phone: "+47 932 14 556", email: "petter.bo@gmail.com" },
        account: { number: "3625.18.77410", holder: "Fana Fotball G16", bank: "Sparebanken Vest" } },
      { id: "j15", org: "fana", name: "Jenter 15", level: "Aldersbestemt · J15", players: 19, campaigns: 1, raised: 52100, payout: 8800, seasonPts: 4180, rank: 2, subscribers: 14, users: 48,
        contact: { name: "Silje Moen", role: "Lagleder J15", phone: "+47 488 02 119", email: "silje.moen@gmail.com" },
        account: { number: "3625.18.77428", holder: "Fana Fotball J15", bank: "Sparebanken Vest" } },
      { id: "g14", org: "fana", name: "Gutter 14", level: "Aldersbestemt · G14", players: 24, campaigns: 1, raised: 38200, payout: 6100, seasonPts: 3260, rank: 4, subscribers: 9, users: 37,
        contact: { name: "Anders Lie", role: "Lagleder G14", phone: "+47 901 55 240", email: "anders.lie@gmail.com" },
        account: { number: "3625.18.77436", holder: "Fana Fotball G14", bank: "Sparebanken Vest" } },
      { id: "a-lag", org: "fana", name: "A-laget Herrer", level: "Senior · 4. divisjon", players: 26, campaigns: 0, raised: 41600, payout: 5900, seasonPts: 2980, rank: 5, subscribers: 21, users: 71,
        contact: { name: "Geir Tveit", role: "Oppmann", phone: "+47 970 88 132", email: "geir.tveit@gmail.com" },
        account: { number: "3625.18.77444", holder: "Fana Fotball A-lag", bank: "Sparebanken Vest" } },
      { id: "j13", org: "fana", name: "Jenter 13", level: "Aldersbestemt · J13", players: 17, campaigns: 0, raised: 18400, payout: 2200, seasonPts: 2110, rank: 7, subscribers: 6, users: 24,
        contact: { name: "Kari Strand", role: "Lagleder J13", phone: "+47 415 09 882", email: "kari.strand@gmail.com" },
        account: { number: "3625.18.77451", holder: "Fana Fotball J13", bank: "Sparebanken Vest" } },
      { id: "old", org: "fana", name: "Old Boys", level: "Senior · Veteran", players: 18, campaigns: 0, raised: 11800, payout: 0, seasonPts: 980, rank: 9, subscribers: 4, users: 15,
        contact: { name: "Rolf Mæland", role: "Kontakt", phone: "+47 928 41 007", email: "rolf.maeland@gmail.com" },
        account: { number: "3625.18.77469", holder: "Fana Fotball Old Boys", bank: "Sparebanken Vest" } },
    ],
    saedalen: [
      { id: "g16", org: "saedalen", name: "Gutter 16", level: "Aldersbestemt · G16", players: 20, campaigns: 1, raised: 48200, payout: 7400, seasonPts: 3980, rank: 3, subscribers: 11, users: 42,
        contact: { name: "Lars V角", role: "Lagleder", phone: "+47 911 02 553", email: "lars@gmail.com" },
        account: { number: "3624.07.30015", holder: "Sædalen IL G16", bank: "Sparebanken Vest" } },
      { id: "j14", org: "saedalen", name: "Jenter 14", level: "Aldersbestemt · J14", players: 18, campaigns: 1, raised: 34100, payout: 5100, seasonPts: 3120, rank: 4, subscribers: 8, users: 33,
        contact: { name: "Nina Berg", role: "Lagleder", phone: "+47 482 11 309", email: "nina.berg@gmail.com" },
        account: { number: "3624.07.30023", holder: "Sædalen IL J14", bank: "Sparebanken Vest" } },
      { id: "g13", org: "saedalen", name: "Gutter 13", level: "Aldersbestemt · G13", players: 21, campaigns: 0, raised: 28600, payout: 3800, seasonPts: 2540, rank: 6, subscribers: 5, users: 27,
        contact: { name: "Ove Dahl", role: "Lagleder", phone: "+47 950 77 412", email: "ove.dahl@gmail.com" },
        account: { number: "3624.07.30031", holder: "Sædalen IL G13", bank: "Sparebanken Vest" } },
      { id: "j16", org: "saedalen", name: "Jenter 16", level: "Aldersbestemt · J16", players: 16, campaigns: 0, raised: 21500, payout: 2350, seasonPts: 1870, rank: 8, subscribers: 4, users: 19,
        contact: { name: "Hege Lund", role: "Lagleder", phone: "+47 412 66 098", email: "hege.lund@gmail.com" },
        account: { number: "3624.07.30049", holder: "Sædalen IL J16", bank: "Sparebanken Vest" } },
    ],
    fyll: [
      { id: "g15", org: "fyll", name: "Gutter 15", level: "Aldersbestemt · G15", players: 23, campaigns: 1, raised: 41200, payout: 6200, seasonPts: 3340, rank: 4, subscribers: 9, users: 38,
        contact: { name: "Tom Ek", role: "Lagleder", phone: "+47 905 33 218", email: "tom.ek@gmail.com" },
        account: { number: "3201.44.50010", holder: "Fyllingsdalen IL G15", bank: "DNB" } },
      { id: "j16", org: "fyll", name: "Jenter 16", level: "Aldersbestemt · J16", players: 18, campaigns: 1, raised: 28900, payout: 3900, seasonPts: 2780, rank: 5, subscribers: 7, users: 29,
        contact: { name: "Eli Rød", role: "Lagleder", phone: "+47 488 20 771", email: "eli.rod@gmail.com" },
        account: { number: "3201.44.50028", holder: "Fyllingsdalen IL J16", bank: "DNB" } },
    ],
    nordnes: [
      { id: "g14", org: "nordnes", name: "Gutter 14", level: "Aldersbestemt · G14", players: 19, campaigns: 1, raised: 22300, payout: 3000, seasonPts: 1980, rank: 7, subscribers: 5, users: 21,
        contact: { name: "Per Aas", role: "Lagleder", phone: "+47 922 10 884", email: "per.aas@gmail.com" },
        account: { number: "3633.55.40012", holder: "Nordnes UIL G14", bank: "Sparebanken Vest" } },
    ],
    gneist: [],
    bjarg: [
      { id: "g16", org: "bjarg", name: "Gutter 16", level: "Aldersbestemt · G16", players: 17, campaigns: 1, raised: 8320, payout: 1100, seasonPts: 880, rank: 9, subscribers: 3, users: 14,
        contact: { name: "Stein Moe", role: "Lagleder", phone: "+47 970 41 226", email: "stein.moe@gmail.com" },
        account: { number: "3625.66.30017", holder: "Bjarg IL G16", bank: "Sparebanken Vest" } },
    ],
  };
  // fix a stray char
  TEAMS.saedalen[0].contact.name = "Lars Vågen";

  // ---- KAMPANJER ----
  const CAMPAIGNS = [
    { id: 5, org: "fana", team: "g16", name: "Sommerens Grillkasse", slug: "fana-g16-grill", status: "active",
      salesStart: "15. jun 2026", salesEnd: "29. jun 2026", dist: "5. jul 2026 · 13:00", place: "Nesttun stadion",
      orders: 84, gross: 33600, supplierCost: 10920, clubShare: 4032, margin: 4248, goal: 40000, raised: 33600,
      supplier: "Jens Eide", heading: "Gutter 16 — grill til sommeren", products: 2 },
    { id: 4, org: "fana", team: "j15", name: "Fana J15 Julekalender", slug: "fana-j15-jul", status: "fulfilled",
      salesStart: "1. nov 2025", salesEnd: "20. nov 2025", dist: "1. des 2025 · 16:00", place: "Klubbhuset",
      orders: 142, gross: 49700, supplierCost: 16200, clubShare: 5964, margin: 6500, goal: 45000, raised: 49700,
      supplier: "Bergen Sjokolade", heading: "Støtt J15 med årets julekalender", products: 1 },
    { id: 3, org: "fana", team: null, name: "Fana Fotball Vårlodd", slug: "fana-varlodd", status: "ended",
      salesStart: "1. apr 2026", salesEnd: "30. apr 2026", dist: "10. mai 2026 · 12:00", place: "Klubbhuset",
      orders: 210, gross: 63000, supplierCost: 0, clubShare: 7560, margin: 9100, goal: 60000, raised: 63000,
      supplier: "Norsk Lotteri", heading: "Vårlodd for hele klubben", products: 1 },
    { id: 2, org: "saedalen", team: "g16", name: "Sædalen Matkasse", slug: "saedalen-g16-mat", status: "active",
      salesStart: "10. jun 2026", salesEnd: "24. jun 2026", dist: "2. jul 2026 · 14:00", place: "Sædalen skole",
      orders: 51, gross: 24480, supplierCost: 7956, clubShare: 2448, margin: 3100, goal: 30000, raised: 24480,
      supplier: "Jens Eide", heading: "Matkasse fra Sædalen G16", products: 2 },
    { id: 1, org: "saedalen", team: "j14", name: "Sædalen J14 Kakelotteri", slug: "saedalen-j14-kake", status: "draft",
      salesStart: "1. aug 2026", salesEnd: "20. aug 2026", dist: "30. aug 2026 · 15:00", place: "Sædalen skole",
      orders: 0, gross: 0, supplierCost: 0, clubShare: 0, margin: 0, goal: 25000, raised: 0,
      supplier: "Lokal baker", heading: "Kakelotteri J14", products: 0 },
    { id: 6, org: "fyll", team: "g15", name: "Fyllingsdalen Grillkasse", slug: "fyll-g15-grill", status: "active",
      salesStart: "12. jun 2026", salesEnd: "26. jun 2026", dist: "4. jul 2026 · 13:00", place: "Fyllingsdalen Arena",
      orders: 37, gross: 14800, supplierCost: 4810, clubShare: 1480, margin: 1850, goal: 20000, raised: 14800,
      supplier: "Jens Eide", heading: "Grillkasse for G15", products: 2 },
  ];

  // ---- PRODUKTER (per kampanje) ----
  const PRODUCTS = [
    { id: 7, camp: 5, name: "Liten Grillkasse", desc: "Grillpakke for 2–3 personer", contents: "2 kg karbonadedeig · 6 grillpølser · 4 kyllingklubber · 1 grillsaus",
      price: 400, supplier: "Jens Eide", producer: 130, teamShare: 220, aerendShare: 50, active: true, stock: null, soldOut: false, sold: 51 },
    { id: 8, camp: 5, name: "Stor Grillkasse", desc: "Grillpakke for 5–6 personer", contents: "4 kg karbonadedeig · 12 grillpølser · 8 kyllingklubber · 2 grillsauser · entrecôte 600 g",
      price: 750, supplier: "Jens Eide", producer: 260, teamShare: 400, aerendShare: 90, active: true, stock: 120, soldOut: false, sold: 33 },
    { id: 9, camp: 2, name: "Matkasse Liten", desc: "Ukens middager for 2", contents: "Kjøttdeig · kylling · pasta · grønnsaker · saus",
      price: 480, supplier: "Jens Eide", producer: 156, teamShare: 264, aerendShare: 60, active: true, stock: null, soldOut: false, sold: 30 },
    { id: 10, camp: 2, name: "Matkasse Stor", desc: "Ukens middager for 4", contents: "Kjøttdeig · kylling · laks · pasta · grønnsaker · sauser",
      price: 720, supplier: "Jens Eide", producer: 248, teamShare: 380, aerendShare: 92, active: true, stock: null, soldOut: true, sold: 21 },
  ];

  // ---- GLOBAL PRODUKTKATALOG (synket til klubbene) ----
  const CATALOG = [
    { id: 1, name: "Liten Grillkasse", category: "Matkasse", price: 400, supplier: "Jens Eide", status: "active", clubs: 4 },
    { id: 2, name: "Stor Grillkasse", category: "Matkasse", price: 750, supplier: "Jens Eide", status: "active", clubs: 4 },
    { id: 3, name: "Julekalender", category: "Sjokolade", price: 350, supplier: "Bergen Sjokolade", status: "active", clubs: 2 },
    { id: 4, name: "Vårlodd", category: "Lotteri", price: 300, supplier: "Norsk Lotteri", status: "active", clubs: 6 },
    { id: 5, name: "Toalettpapir 48-pk", category: "Husholdning", price: 420, supplier: "Engros Vest", status: "inactive", clubs: 0 },
  ];

  // ---- APP-BRUKERE (per lag) ----
  const USERS = [
    { name: "Didrik Eide", phone: "+47 412 09 551", email: "didrik@gmail.com", status: "active", points: 1240, since: "Mar 2025", priv: "Synlig" },
    { name: "Mayank Chandra", phone: "+47 905 71 220", email: "mayank.c@gmail.com", status: "active", points: 980, since: "Apr 2025", priv: "Synlig" },
    { name: "Sofie Aas", phone: "+47 488 12 663", email: "sofie.aas@gmail.com", status: "active", points: 870, since: "Jan 2025", priv: "Skjult" },
    { name: "Jonas Berg", phone: "+47 922 44 018", email: "jonas.berg@gmail.com", status: "active", points: 640, since: "Mai 2025", priv: "Synlig" },
    { name: "Emma Lie", phone: "+47 415 88 207", email: "emma.lie@gmail.com", status: "paused", points: 520, since: "Feb 2025", priv: "Synlig" },
    { name: "Henrik Vik", phone: "+47 970 31 559", email: "henrik.vik@gmail.com", status: "active", points: 410, since: "Jun 2025", priv: "Skjult" },
    { name: "Thea Moen", phone: "+47 482 90 114", email: "thea.moen@gmail.com", status: "active", points: 360, since: "Aug 2025", priv: "Synlig" },
  ];

  // ---- ABONNENTER (faste givere) ----
  // ---- ABONNENTER (faste givere) — fordelt på klubb → lag ----
  const SUBSCRIBERS = [
    // Fana Fotball
    { name: "Didrik Eide", amount: 150, band: "150 kr/mnd", months: 14, status: "active", plans: 2, next: "1. jul", org: "Fana Fotball", orgId: "fana", team: "Gutter 16", account: "3625.18.77410" },
    { name: "Sofie Aas", amount: 100, band: "100 kr/mnd", months: 9, status: "active", plans: 1, next: "1. jul", org: "Fana Fotball", orgId: "fana", team: "Gutter 16", account: "3625.18.77410" },
    { name: "Henrik Vik", amount: 200, band: "200 kr/mnd", months: 6, status: "active", plans: 1, next: "1. jul", org: "Fana Fotball", orgId: "fana", team: "Gutter 16", account: "3625.18.77410" },
    { name: "Geir Tveit", amount: 250, band: "250 kr/mnd", months: 21, status: "active", plans: 3, next: "1. jul", org: "Fana Fotball", orgId: "fana", team: "A-laget Herrer", account: "3625.18.77444" },
    { name: "Emma Lie", amount: 100, band: "100 kr/mnd", months: 3, status: "paused", plans: 1, next: "—", org: "Fana Fotball", orgId: "fana", team: "Jenter 15", account: "3625.18.77428" },
    { name: "Kari Strand", amount: 100, band: "100 kr/mnd", months: 5, status: "active", plans: 1, next: "1. jul", org: "Fana Fotball", orgId: "fana", team: "Jenter 13", account: "3625.18.77451" },
    // Sædalen IL
    { name: "Ola Nyhus", amount: 150, band: "150 kr/mnd", months: 8, status: "active", plans: 1, next: "1. jul", org: "Sædalen IL", orgId: "saedalen", team: "Gutter 16", account: "3624.07.30015" },
    { name: "Mette Dahl", amount: 100, band: "100 kr/mnd", months: 4, status: "active", plans: 1, next: "1. jul", org: "Sædalen IL", orgId: "saedalen", team: "Gutter 16", account: "3624.07.30015" },
    { name: "Nina Berg", amount: 200, band: "200 kr/mnd", months: 11, status: "active", plans: 2, next: "1. jul", org: "Sædalen IL", orgId: "saedalen", team: "Jenter 14", account: "3624.07.30023" },
    // Fyllingsdalen IL
    { name: "Tom Ek", amount: 150, band: "150 kr/mnd", months: 7, status: "active", plans: 1, next: "1. jul", org: "Fyllingsdalen IL", orgId: "fyll", team: "Gutter 15", account: "3201.44.50010" },
    { name: "Per Solberg", amount: 100, band: "100 kr/mnd", months: 3, status: "active", plans: 1, next: "1. jul", org: "Fyllingsdalen IL", orgId: "fyll", team: "Gutter 15", account: "3201.44.50010" },
  ];

  // ---- POENG & KORT (per bruker) ----
  const POINTS = [
    { name: "Didrik Eide", buys: 8, subs: 14, refs: 6, lifetime: 1240, season: 420, tier: "platina", sto: 5 },
    { name: "Geir Tveit", buys: 5, subs: 21, refs: 3, lifetime: 1180, season: 360, tier: "gull", sto: 5 },
    { name: "Mayank Chandra", buys: 11, subs: 0, refs: 9, lifetime: 980, season: 310, tier: "gull", sto: 4 },
    { name: "Sofie Aas", buys: 6, subs: 9, refs: 2, lifetime: 870, season: 240, tier: "solv", sto: 4 },
    { name: "Jonas Berg", buys: 7, subs: 0, refs: 4, lifetime: 640, season: 180, tier: "solv", sto: 3 },
    { name: "Thea Moen", buys: 3, subs: 0, refs: 1, lifetime: 360, season: 90, tier: "bronse", sto: 2 },
  ];

  // ---- TOPPLISTER (tre rangeringer) ----
  const RANKINGS = {
    scorer: [ // kjøp
      { name: "Mayank Chandra", v: "11 kjøp", n: 11 },
      { name: "Didrik Eide", v: "8 kjøp", n: 8 },
      { name: "Jonas Berg", v: "7 kjøp", n: 7 },
    ],
    assist: [ // vervinger
      { name: "Mayank Chandra", v: "9 vervinger", n: 9 },
      { name: "Didrik Eide", v: "6 vervinger", n: 6 },
      { name: "Jonas Berg", v: "4 vervinger", n: 4 },
    ],
    mvp: [ // markedsverdi (livstidspoeng-vektet)
      { name: "Didrik Eide", v: "1 240 poeng", n: 1240 },
      { name: "Geir Tveit", v: "1 180 poeng", n: 1180 },
      { name: "Mayank Chandra", v: "980 poeng", n: 980 },
    ],
  };

  // ---- SESONGER (INTERNE per organisasjon — lagene konkurrerer kun mot lag
  //      i SAMME organisasjon. Organisasjoner konkurrerer aldri mot hverandre) ----
  const SEASONS = [
    { id: 1, label: "Vår 2026", org: "fana", period: "1. jan – 30. jun 2026", prize: 10000, zone: 3, goalPts: 6000, status: "active" },
    { id: 2, label: "Høst 2025", org: "fana", period: "1. aug – 31. des 2025", prize: 8000, zone: 3, goalPts: 5000, status: "ended" },
    { id: 3, label: "Vår 2026", org: "saedalen", period: "1. jan – 30. jun 2026", prize: 6000, zone: 2, goalPts: 5000, status: "active" },
    { id: 4, label: "Vår 2026", org: "fyll", period: "1. jan – 30. jun 2026", prize: 5000, zone: 2, goalPts: 4500, status: "active" },
  ];
  // Intern tabellstilling: ranger lagene i ÉN organisasjon på sesongpoeng.
  const standingsOf = (orgId) => (TEAMS[orgId] || []).slice()
    .sort((a, b) => b.seasonPts - a.seasonPts)
    .map((t, i) => ({ id: t.id, team: t.name, players: t.players, pts: t.seasonPts, orders: Math.round(t.seasonPts / 44), pos: i + 1 }));
  const seasonsOf = (orgId) => {
    const list = SEASONS.filter((s) => s.org === orgId);
    return list.length ? list : [{ id: "def-" + orgId, label: "Vår 2026", org: orgId, period: "1. jan – 30. jun 2026", prize: 5000, zone: 2, goalPts: 4000, status: "active" }];
  };

  // ---- PREMIER (per organisasjon, vises i klubbens app ved sesongslutt) ----
  // Felles datakilde med appen — se lib/prizes.js (window.AerendPrizes).
  const prizesOf = (orgId) => (window.AerendPrizes
    ? window.AerendPrizes.of(orgId)
    : { league: [{ place: 1, title: "", desc: "", value: 0, show: true }, { place: 2, title: "", desc: "", value: 0, show: true }, { place: 3, title: "", desc: "", value: 0, show: true }], awards: { scorer: { title: "", desc: "", value: 0, show: true }, assist: { title: "", desc: "", value: 0, show: true }, mvp: { title: "", desc: "", value: 0, show: true } } });

  // ---- UTBETALINGSKØ ----
  // To inntektsstrømmer: "donasjon" (fast støtte) og "kampanje". Kampanje-utbetalinger
  // splittes i to kategorier: "organisasjon" (lagets overskudd) og "leverandør" (varekost).
  const PAYOUTS = [
    // Kampanje → organisasjon (lagets overskudd)
    { id: "PO-2041", recipient: "Fana Fotball G16", org: "Fana Fotball", account: "3625.18.77410", amount: 14200, ref: "Grillkasse · settlement #5", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "pending", period: "2026-06", date: null },
    { id: "PO-2040", recipient: "Fana Fotball", org: "Fana Fotball", account: "3625.18.55012", amount: 8400, ref: "Vårlodd · settlement #3", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "pending", period: "2026-05", date: null },
    { id: "PO-2039", recipient: "Sædalen IL G16", org: "Sædalen IL", account: "3624.07.30015", amount: 7400, ref: "Matkasse · settlement #2", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "pending", period: "2026-06", date: null },
    { id: "PO-2037", recipient: "Fyllingsdalen IL G15", org: "Fyllingsdalen IL", account: "3201.44.50010", amount: 6200, ref: "Grillkasse · settlement #6", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "pending", period: "2026-06", date: null },
    // Kampanje → leverandør (varekost til produsent)
    { id: "PO-2051", recipient: "Jens Eide", org: "Leverandør", account: "3000.21.44110", amount: 10920, ref: "Grillkasse · varekost #5", stream: "kampanje", category: "leverandør", type: "Leverandør", status: "pending", period: "2026-06", date: null },
    { id: "PO-2052", recipient: "Norsk Lotteri", org: "Leverandør", account: "9710.05.11220", amount: 3400, ref: "Vårlodd · varekost #3", stream: "kampanje", category: "leverandør", type: "Leverandør", status: "pending", period: "2026-05", date: null },
    { id: "PO-2053", recipient: "Jens Eide", org: "Leverandør", account: "3000.21.44110", amount: 7956, ref: "Matkasse · varekost #2", stream: "kampanje", category: "leverandør", type: "Leverandør", status: "pending", period: "2026-06", date: null },
    // Donasjon → fast støtte (utbetales til lagets konto)
    { id: "PO-2038", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 5500, ref: "Fast støtte · jun 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "pending", period: "2026-06", date: null },
    { id: "PO-2042", recipient: "Sædalen IL", org: "Sædalen IL", account: "3624.07.30015", amount: 3120, ref: "Fast støtte · jun 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "pending", period: "2026-06", date: null },
    { id: "PO-2036", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 6500, ref: "Julekalender · settlement #4", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "paid", period: "2025-12", date: "3. des 2025", by: "Super Admin" },
    // ---- Historikk: utbetalte linjer (for periodefilter / oversikt) ----
    { id: "PO-2031", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 5500, ref: "Fast støtte · mar 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-03", date: "31. mar 2026", by: "Super Admin" },
    { id: "PO-2032", recipient: "Sædalen IL", org: "Sædalen IL", account: "3624.07.30015", amount: 3120, ref: "Fast støtte · mar 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-03", date: "31. mar 2026", by: "Super Admin" },
    { id: "PO-2030", recipient: "Fyllingsdalen IL", org: "Fyllingsdalen IL", account: "3201.44.50010", amount: 2480, ref: "Fast støtte · mar 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-03", date: "31. mar 2026", by: "Super Admin" },
    { id: "PO-2028", recipient: "Sædalen IL G16", org: "Sædalen IL", account: "3624.07.30015", amount: 9800, ref: "Påskelodd · settlement #1", stream: "kampanje", category: "organisasjon", type: "Kampanje", status: "paid", period: "2026-03", date: "28. mar 2026", by: "Super Admin" },
    { id: "PO-2029", recipient: "Norsk Lotteri", org: "Leverandør", account: "9710.05.11220", amount: 4200, ref: "Påskelodd · varekost #1", stream: "kampanje", category: "leverandør", type: "Leverandør", status: "paid", period: "2026-03", date: "28. mar 2026", by: "Super Admin" },
    { id: "PO-2026", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 5500, ref: "Fast støtte · feb 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-02", date: "28. feb 2026", by: "Super Admin" },
    { id: "PO-2027", recipient: "Sædalen IL", org: "Sædalen IL", account: "3624.07.30015", amount: 3120, ref: "Fast støtte · feb 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-02", date: "28. feb 2026", by: "Super Admin" },
    { id: "PO-2022", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 5500, ref: "Fast støtte · jan 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-01", date: "31. jan 2026", by: "Super Admin" },
    { id: "PO-2023", recipient: "Sædalen IL", org: "Sædalen IL", account: "3624.07.30015", amount: 3120, ref: "Fast støtte · jan 2026", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2026-01", date: "31. jan 2026", by: "Super Admin" },
    { id: "PO-2018", recipient: "Jens Eide", org: "Leverandør", account: "3000.21.44110", amount: 16200, ref: "Julekalender · varekost #4", stream: "kampanje", category: "leverandør", type: "Leverandør", status: "paid", period: "2025-12", date: "3. des 2025", by: "Super Admin" },
    { id: "PO-2015", recipient: "Fana Fotball J15", org: "Fana Fotball", account: "3625.18.77428", amount: 5500, ref: "Fast støtte · nov 2025", stream: "donasjon", category: "organisasjon", type: "Donasjon", status: "paid", period: "2025-11", date: "30. nov 2025", by: "Super Admin" },
  ];

  // ---- SETTLEMENTS (per kampanje) ----
  const SETTLEMENTS = [
    { id: "S-5", campId: 5, camp: "Sommerens Grillkasse", org: "Fana Fotball", gross: 33600, supplier: 10920, surplus: 22680, club: 18432, margin: 4248, net: 18432, status: "pending", period: "2026-06", date: "—" },
    { id: "S-2", campId: 2, camp: "Sædalen Matkasse", org: "Sædalen IL", gross: 24480, supplier: 7956, surplus: 16524, club: 13424, margin: 3100, net: 13424, status: "pending", period: "2026-06", date: "—" },
    { id: "S-3", campId: 3, camp: "Fana Fotball Vårlodd", org: "Fana Fotball", gross: 63000, supplier: 0, surplus: 63000, club: 53900, margin: 9100, net: 53900, status: "paid", period: "2026-05", date: "12. mai 2026" },
    { id: "S-4", campId: 4, camp: "Fana J15 Julekalender", org: "Fana Fotball", gross: 49700, supplier: 16200, surplus: 33500, club: 27000, margin: 6500, net: 27000, status: "paid", period: "2025-12", date: "3. des 2025" },
  ];

  // ---- GEBYR & FORDELING (versjonert) ----
  const FEE_VERSIONS = [
    { v: 3, from: "1. jun 2026", txnPct: 2.4, platformPct: 3.0, minFeeOre: 200, donationPoints: 20, donationFeePct: 7, clubPctDefault: 10, current: true, by: "Super Admin" },
    { v: 2, from: "1. jan 2026", txnPct: 2.6, platformPct: 3.0, minFeeOre: 250, donationPoints: 20, donationFeePct: 7, clubPctDefault: 10, current: false, by: "Super Admin" },
    { v: 1, from: "1. sep 2025", txnPct: 3.0, platformPct: 3.0, minFeeOre: 250, donationPoints: 15, donationFeePct: 8, clubPctDefault: 10, current: false, by: "Super Admin" },
  ];

  // ---- LEVERANDØRER (suppliers — for faktura) ----
  const SUPPLIERS = [
    { id: "jenseide", name: "Jens Eide", orgnr: "918 442 117", category: "Matkasse", status: "active",
      logo: null, crest: "var(--ae-error)", init: "JE",
      desc: "Lokal kjøttprodusent fra Agder med kortreist råvare. Leverer grill- og matkasser til dugnadskampanjer.",
      contact: { name: "Jens Eide", role: "Daglig leder", phone: "+47 901 22 145", email: "post@jenseide.no" },
      account: { number: "3000.21.44110", bank: "Sparebanken Sør", holder: "Jens Eide AS" },
      address: "Industrivegen 4, 4790 Lillesand", website: "jenseide.no" },
    { id: "bergensjokolade", name: "Bergen Sjokolade", orgnr: "913 770 204", category: "Sjokolade", status: "active",
      logo: null, crest: "var(--ae-warning)", init: "BS",
      desc: "Håndlaget sjokolade og julekalendere fra Bergen. Fast leverandør til adventskampanjer.",
      contact: { name: "Mette Rasmussen", role: "Salgssjef", phone: "+47 555 18 220", email: "salg@bergensjokolade.no" },
      account: { number: "3624.55.10293", bank: "Sparebanken Vest", holder: "Bergen Sjokolade AS" },
      address: "Bryggen 12, 5003 Bergen", website: "bergensjokolade.no" },
    { id: "norsklotteri", name: "Norsk Lotteri", orgnr: "984 661 185", category: "Lotteri", status: "active",
      logo: null, crest: "var(--ae-purple-600)", init: "NL",
      desc: "Leverer lodd og lotterikonsept med Lotteritilsynet-godkjenning til idrettslag.",
      contact: { name: "Ole Bremnes", role: "Konsulent", phone: "+47 480 17 552", email: "kontakt@norsklotteri.no" },
      account: { number: "9710.05.11220", bank: "DNB", holder: "Norsk Lotteri AS" },
      address: "Karl Johans gate 16, 0154 Oslo", website: "norsklotteri.no" },
    { id: "engrosvest", name: "Engros Vest", orgnr: "996 215 880", category: "Husholdning", status: "active",
      logo: null, crest: "var(--ae-success)", init: "EV",
      desc: "Grossist på husholdnings- og rekvisitavarer for klubbhus og arrangement.",
      contact: { name: "Hilde Nordbø", role: "Kundeansvarlig", phone: "+47 922 60 410", email: "ordre@engrosvest.no" },
      account: { number: "3201.18.55880", bank: "Sparebanken Vest", holder: "Engros Vest AS" },
      address: "Lagervegen 9, 5142 Fyllingsdalen", website: "engrosvest.no" },
    { id: "lokalbaker", name: "Lokal Baker AS", orgnr: "925 117 660", category: "Bakeri", status: "paused",
      logo: null, crest: "var(--ae-midnight)", init: "LB",
      desc: "Lokalt bakeri som leverer bakevarer og kaker til kampanjer og arrangement.",
      contact: { name: "Per Lothe", role: "Baker / eier", phone: "+47 415 90 887", email: "hei@lokalbaker.no" },
      account: { number: "3633.10.77660", bank: "Sparebanken Vest", holder: "Lokal Baker AS" },
      address: "Torggata 3, 5014 Bergen", website: "lokalbaker.no" },
  ];

  // ---- FAKTURAER (invoices — regnskap) ----
  // Hver faktura er ENTEN fra en leverandør ELLER fra et idrettslag — aldri begge.
  const INVOICES = [
    { id: "F-2041", number: "JE-10293", from: "supplier", supplier: "Jens Eide", supplierId: "jenseide", org: "fana", team: "g16", camp: "Sommerens Grillkasse",
      issued: "2026-06-30", due: "2026-07-14", amount: 10920, category: "Varekost", status: "pending", file: "JE-10293_grillkasse.pdf", note: "Grillkasser levert til distribusjon 5. juli." },
    { id: "F-2038", number: "BS-55218", from: "supplier", supplier: "Bergen Sjokolade", supplierId: "bergensjokolade", org: "fana", team: "j15", camp: "Fana J15 Julekalender",
      issued: "2025-11-22", due: "2025-12-06", amount: 16200, category: "Varekost", status: "paid", file: "BS-55218_julekalender.pdf", note: "Betalt 1. des." },
    { id: "F-2035", number: "JE-10188", from: "supplier", supplier: "Jens Eide", supplierId: "jenseide", org: "saedalen", team: "g16", camp: "Sædalen Matkasse",
      issued: "2026-06-25", due: "2026-07-09", amount: 7956, category: "Varekost", status: "pending", file: "JE-10188_matkasse.pdf", note: "" },
    { id: "F-2030", number: "NL-3391", from: "supplier", supplier: "Norsk Lotteri", supplierId: "norsklotteri", org: "fana", team: null, camp: "Fana Fotball Vårlodd",
      issued: "2026-05-02", due: "2026-05-16", amount: 4200, category: "Lisens/avgift", status: "overdue", file: "NL-3391_varlodd.pdf", note: "Lotteritilsynet-avgift. Purring mottatt." },
    { id: "F-2024", number: "JE-10044", from: "supplier", supplier: "Jens Eide", supplierId: "jenseide", org: "fyll", team: "g15", camp: "Fyllingsdalen Grillkasse",
      issued: "2026-06-26", due: "2026-07-10", amount: 4810, category: "Varekost", status: "pending", file: "JE-10044_grill.pdf", note: "" },
    { id: "F-2019", number: "EV-7782", from: "supplier", supplier: "Engros Vest", supplierId: "engrosvest", org: "saedalen", team: null, camp: null,
      issued: "2026-04-12", due: "2026-04-26", amount: 2480, category: "Annet", status: "paid", file: "EV-7782_rekvisita.pdf", note: "Rekvisita til klubbhus." },
    { id: "F-2046", number: "FANA-2607", from: "org", supplier: null, supplierId: null, org: "fana", team: null, camp: null,
      issued: "2026-07-01", due: "2026-07-15", amount: 6500, category: "Tjenester", status: "pending", file: "FANA-2607_dommer.pdf", note: "Dommerutgifter sommercup — viderefakturert til Ærend." },
    { id: "F-2043", number: "SAED-2605", from: "org", supplier: null, supplierId: null, org: "saedalen", team: "j14", camp: null,
      issued: "2026-05-20", due: "2026-06-03", amount: 3200, category: "Annet", status: "paid", file: "SAED-2605_utstyr.pdf", note: "Utstyr forskuttert av Ærend." },
  ];

  // ---- MEDLEMMER / POENG (per klubb → lag → bruker) ----
  // Hver bruker: kampanjekjøp, antall donasjons-abonnement + månedsbeløp (gir metall),
  // vervinger, livstids-/sesongpoeng, og delfaktorene som utgjør STØ-kort-ratingen.
  // STØ (0–5) = vektet snitt av fire pilarer (0–100): fast støtte, verving, kjøp, lojalitet.
  const stoFrom = (sb) => Math.max(1, Math.min(5, Math.round((sb.stotte * 0.34 + sb.verving * 0.22 + sb.kjop * 0.22 + sb.lojalitet * 0.22) / 20)));
  const MEMBERS = [
    // Fana Fotball
    { name: "Didrik Eide", orgId: "fana", org: "Fana Fotball", team: "Gutter 16", buys: 8, subs: 1, donAmount: 150, donStatus: "active", refs: 6, lifetime: 1240, season: 420, joined: "aug 2023", sb: { stotte: 88, verving: 80, kjop: 72, lojalitet: 92 } },
    { name: "Sofie Aas", orgId: "fana", org: "Fana Fotball", team: "Gutter 16", buys: 6, subs: 1, donAmount: 100, donStatus: "active", refs: 2, lifetime: 870, season: 240, joined: "jan 2024", sb: { stotte: 62, verving: 32, kjop: 56, lojalitet: 70 } },
    { name: "Henrik Vik", orgId: "fana", org: "Fana Fotball", team: "Gutter 16", buys: 4, subs: 1, donAmount: 200, donStatus: "active", refs: 3, lifetime: 640, season: 180, joined: "sep 2024", sb: { stotte: 76, verving: 44, kjop: 40, lojalitet: 52 } },
    { name: "Mayank Chandra", orgId: "fana", org: "Fana Fotball", team: "Gutter 16", buys: 11, subs: 0, donAmount: 0, donStatus: null, refs: 9, lifetime: 980, season: 310, joined: "mar 2024", sb: { stotte: 8, verving: 96, kjop: 92, lojalitet: 58 } },
    { name: "Geir Tveit", orgId: "fana", org: "Fana Fotball", team: "A-laget Herrer", buys: 5, subs: 1, donAmount: 250, donStatus: "active", refs: 3, lifetime: 1180, season: 360, joined: "feb 2022", sb: { stotte: 96, verving: 48, kjop: 54, lojalitet: 98 } },
    { name: "Kari Strand", orgId: "fana", org: "Fana Fotball", team: "Jenter 13", buys: 3, subs: 1, donAmount: 100, donStatus: "active", refs: 1, lifetime: 360, season: 90, joined: "nov 2024", sb: { stotte: 58, verving: 18, kjop: 34, lojalitet: 44 } },
    { name: "Emma Lie", orgId: "fana", org: "Fana Fotball", team: "Jenter 15", buys: 2, subs: 1, donAmount: 100, donStatus: "paused", refs: 0, lifetime: 240, season: 60, joined: "feb 2025", sb: { stotte: 30, verving: 8, kjop: 26, lojalitet: 30 } },
    // Sædalen IL
    { name: "Ola Nyhus", orgId: "saedalen", org: "Sædalen IL", team: "Gutter 16", buys: 6, subs: 1, donAmount: 150, donStatus: "active", refs: 4, lifetime: 760, season: 220, joined: "okt 2023", sb: { stotte: 80, verving: 55, kjop: 58, lojalitet: 74 } },
    { name: "Mette Dahl", orgId: "saedalen", org: "Sædalen IL", team: "Gutter 16", buys: 4, subs: 1, donAmount: 100, donStatus: "active", refs: 2, lifetime: 470, season: 140, joined: "mar 2024", sb: { stotte: 60, verving: 30, kjop: 42, lojalitet: 56 } },
    { name: "Jonas Berg", orgId: "saedalen", org: "Sædalen IL", team: "Gutter 16", buys: 7, subs: 0, donAmount: 0, donStatus: null, refs: 4, lifetime: 640, season: 180, joined: "jan 2024", sb: { stotte: 6, verving: 60, kjop: 70, lojalitet: 54 } },
    { name: "Nina Berg", orgId: "saedalen", org: "Sædalen IL", team: "Jenter 14", buys: 5, subs: 1, donAmount: 200, donStatus: "active", refs: 3, lifetime: 820, season: 250, joined: "aug 2023", sb: { stotte: 82, verving: 46, kjop: 52, lojalitet: 80 } },
    // Fyllingsdalen IL
    { name: "Tom Ek", orgId: "fyll", org: "Fyllingsdalen IL", team: "Gutter 15", buys: 6, subs: 1, donAmount: 150, donStatus: "active", refs: 5, lifetime: 720, season: 210, joined: "sep 2023", sb: { stotte: 78, verving: 64, kjop: 56, lojalitet: 70 } },
    { name: "Per Solberg", orgId: "fyll", org: "Fyllingsdalen IL", team: "Gutter 15", buys: 3, subs: 1, donAmount: 100, donStatus: "active", refs: 1, lifetime: 380, season: 110, joined: "feb 2025", sb: { stotte: 56, verving: 16, kjop: 36, lojalitet: 40 } },
  ].map((m) => ({ ...m, sto: stoFrom(m.sb), tier: m.lifetime >= 1000 ? "platina" : m.lifetime >= 700 ? "gull" : m.lifetime >= 400 ? "solv" : "bronse" }));

  // Donasjons-metall fra månedsbeløp (0 = ingen abonnement)
  const metalOf = (amount) => {
    if (!amount) return null;
    if (amount >= 250) return { key: "platina", label: "Platina" };
    if (amount >= 150) return { key: "gull", label: "Gull" };
    if (amount >= 100) return { key: "solv", label: "Sølv" };
    return { key: "bronse", label: "Bronse" };
  };

  window.ADM = {
    kr, ORGS, TEAMS, CAMPAIGNS, PRODUCTS, CATALOG, USERS, SUBSCRIBERS, POINTS, RANKINGS, MEMBERS, metalOf,
    SEASONS, standingsOf, seasonsOf, prizesOf, PAYOUTS, SETTLEMENTS, FEE_VERSIONS, SUPPLIERS, INVOICES,
    orgById: (id) => ORGS.find((o) => o.id === id),
    teamsOf: (orgId) => TEAMS[orgId] || [],
    teamOf: (orgId, teamId) => (TEAMS[orgId] || []).find((t) => t.id === teamId),
    campaignsOf: (orgId, teamId) => CAMPAIGNS.filter((c) => c.org === orgId && (teamId == null || c.team === teamId)),
    campaignById: (id) => CAMPAIGNS.find((c) => c.id === id),
    supplierById: (id) => SUPPLIERS.find((s) => s.id === id),
    productsOf: (campId) => PRODUCTS.filter((p) => p.camp === campId),
  };
})();
