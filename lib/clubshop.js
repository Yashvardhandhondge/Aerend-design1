/* Reen Dugnad — klubbshop: delt datakilde for appen og admin-panelet.
   Admin er kilden: medlemsliste (som medlemsnummeret valideres mot), partner,
   kolleksjoner med produkter/størrelser/lager, og ordrene med ordrenummer.
   Appen leser det samme, så et produkt eller en pris endret i panelet slår
   direkte inn i shopen — og ordrenummeret appen genererer er det panelet
   validerer mot ved henting.

   Ingen kobling til STØ, poeng eller nivåer: shopen er handel. */
(function () {
  /* ---- Medlemslister per klubb ---- */
  var MEMBERS = [
    { no: "FF-10428", name: "Ingrid Sæle",     club: "fana", team: "Jenter 16–17", since: "2019", active: true },
    { no: "FF-10517", name: "Mathias Rong",    club: "fana", team: "Gutter 12–13", since: "2021", active: true },
    { no: "FF-10774", name: "Didrik Eide",     club: "fana", team: "Gutter 16–17", since: "2018", active: true },
    { no: "FF-11026", name: "Hanne Lid",       club: "fana", team: "Jenter 14",    since: "2022", active: true },
    { no: "FF-11190", name: "Sondre Vik",      club: "fana", team: "Gutter 14",    since: "2023", active: true },
    { no: "FF-11233", name: "Live Mjelde",     club: "fana", team: "Jenter 12–13", since: "2024", active: true },
    { no: "FF-09855", name: "Petter Aardal",   club: "fana", team: "Old boys",     since: "2011", active: false },
    { no: "SIL-2041", name: "Nora Bakkevig",   club: "saedalen", team: "Jenter 15", since: "2020", active: true },
    { no: "SIL-2088", name: "Jonas Hetland",   club: "saedalen", team: "Gutter 13", since: "2022", active: true },
    { no: "SIL-2143", name: "Selma Aarø",      club: "saedalen", team: "Jenter 11", since: "2024", active: true },
  ];

  /* ---- Partner / kilde til kolleksjonen, per klubb ---- */
  var PARTNERS = [
    { club: "fana", name: "Intersport Lagunen", contact: "Lars Mydland", role: "Butikksjef",
      email: "lars.mydland@intersport.no", phone: "+47 55 13 40 20",
      address: "Laguneveien 1, 5239 Rådal", pickup: "Kundeservice, plan 2", pin: "4812",
      notes: "Utlevering i butikk mot ordrenummer. Klubbavtale reforhandles i januar." },
    { club: "saedalen", name: "Torshov Sport Bergen", contact: "Mette Rygg", role: "Salgsansvarlig",
      email: "mette@torshovsport.no", phone: "+47 55 20 88 10",
      address: "Kanalveien 62, 5068 Bergen", pickup: "Skranken innenfor hovedinngangen", pin: "7390",
      notes: "Ny avtale fra 2026. Leverer trykk av navn og nummer." },
  ];

  /* ---- Kolleksjoner og produkter ----
     aud = målgruppe (Herre / Dame / Barn). Et plagg kan høre til flere: sokker
     og bag selges til alle tre, mens vinterjakka ikke finnes i barnestørrelser.
     price = ordinær pris, disc = medlemsrabatt i prosent.
     stock: antall per størrelse. 0 = utsolgt, 1–4 = få igjen. */
  var COLLECTIONS = [
    {
      id: "fana-2026", club: "fana", name: "Fana Fotball 2026-kolleksjon",
      partner: "Intersport Lagunen", season: "2026", disc: 20, visible: true, points: 75,
      blurb: "Klubbens offisielle kolleksjon for 2026-sesongen. Medlemsrabatten trekkes automatisk i kassen.",
      products: [
        { id: "p1", aud: ["Herre","Dame"], nm: "Treningsjakke Fana 2026", cat: "Overdel", price: 899, disc: 20, visible: true,
          desc: "Lett treningsjakke i klubbens farger, med brodert klubbmerke på brystet. Vindavvisende ytterstoff og børstet innside.",
          sizes: [{ s: "S", n: 8 }, { s: "M", n: 14 }, { s: "L", n: 3 }, { s: "XL", n: 6 }, { s: "XXL", n: 0 }] },
        { id: "p2", aud: ["Herre","Dame","Barn"], nm: "Spillershorts", cat: "Underdel", price: 349, disc: 20, visible: true,
          desc: "Offisielle kampshorts med klubbmerke. Lett, pustende stoff med strikk og snøring i livet.",
          sizes: [{ s: "S", n: 12 }, { s: "M", n: 9 }, { s: "L", n: 11 }, { s: "XL", n: 2 }] },
        { id: "p3", aud: ["Herre","Dame"], nm: "Hettegenser Fana", cat: "Overdel", price: 749, disc: 25, visible: true,
          desc: "Tykk hettegenser i bomullsmiks, med klubbmerke på brystet og logo i nakken. Kan brukes både på og utenfor banen.",
          sizes: [{ s: "S", n: 4 }, { s: "M", n: 16 }, { s: "L", n: 12 }, { s: "XL", n: 7 }, { s: "XXL", n: 3 }] },
        { id: "p4", aud: ["Herre","Dame","Barn"], nm: "Trenings-T-skjorte", cat: "Overdel", price: 299, disc: 20, visible: true,
          desc: "Funksjonell T-skjorte i teknisk materiale som transporterer fukt bort fra kroppen.",
          sizes: [{ s: "S", n: 20 }, { s: "M", n: 18 }, { s: "L", n: 14 }, { s: "XL", n: 9 }] },
        { id: "p5", aud: ["Herre","Dame","Barn"], nm: "Klubbsokker (2-pk)", cat: "Tilbehør", price: 199, disc: 15, visible: true,
          desc: "To par offisielle klubbsokker med forsterket hæl og tå.",
          sizes: [{ s: "31–34", n: 10 }, { s: "35–38", n: 15 }, { s: "39–42", n: 6 }, { s: "43–46", n: 4 }] },
        { id: "p6", aud: ["Herre","Dame","Barn"], nm: "Bagpack 30 l", cat: "Tilbehør", price: 649, disc: 20, visible: true,
          desc: "Romslig treningsbag med eget rom for sko og våte klær. Klubbmerke på fronten.",
          sizes: [{ s: "Én størrelse", n: 11 }] },
        { id: "p7", aud: ["Herre","Dame"], nm: "Vinterjakke Fana", cat: "Overdel", price: 1499, disc: 20, visible: true,
          desc: "Vattert vinterjakke for kalde treninger og kamper på sidelinjen. Vind- og vannavvisende.",
          sizes: [{ s: "S", n: 2 }, { s: "M", n: 5 }, { s: "L", n: 0 }, { s: "XL", n: 3 }] },
      ],
    },
    {
      id: "saedalen-2026", club: "saedalen", name: "Sædalen IL 2026-kolleksjon",
      partner: "Torshov Sport Bergen", season: "2026", disc: 15, visible: true, points: 75,
      blurb: "Klubbens kolleksjon for 2026. Medlemsrabatt trekkes automatisk i kassen.",
      products: [
        { id: "s1", aud: ["Herre","Dame"], nm: "Treningsjakke Sædalen", cat: "Overdel", price: 849, disc: 15, visible: true,
          desc: "Treningsjakke i klubbens farger med brodert merke.",
          sizes: [{ s: "S", n: 6 }, { s: "M", n: 10 }, { s: "L", n: 8 }, { s: "XL", n: 2 }] },
        { id: "s2", aud: ["Herre","Dame","Barn"], nm: "Hettegenser Sædalen", cat: "Overdel", price: 699, disc: 15, visible: true,
          desc: "Hettegenser i bomullsmiks med klubbmerke.",
          sizes: [{ s: "S", n: 5 }, { s: "M", n: 12 }, { s: "L", n: 9 }, { s: "XL", n: 0 }] },
        { id: "s3", aud: ["Herre","Dame","Barn"], nm: "Klubbsokker (2-pk)", cat: "Tilbehør", price: 189, disc: 15, visible: true,
          desc: "To par klubbsokker med forsterket hæl og tå.",
          sizes: [{ s: "31–34", n: 8 }, { s: "35–38", n: 12 }, { s: "39–42", n: 5 }] },
      ],
    },
  ];

  /* ---- Ordrer. Ordrenummeret er nøkkelen appen og panelet deler.
     points = poengsummen ordren ga, frosset ved kjøp. */
  var ORDERS = [
    { no: "RD-8412-7735", club: "fana", partner: "Intersport Lagunen", member: "FF-10428", name: "Ingrid Sæle",
      token: "k7Qm2XpR9vLtA4hN6bWzYcJd", placed: "14. juli 2026 · 18:42", points: 75, status: "klar",
      lines: [{ nm: "Treningsjakke Fana 2026", size: "M", qty: 1, price: 899, disc: 20 },
              { nm: "Klubbsokker (2-pk)", size: "35–38", qty: 2, price: 199, disc: 15 }] },
    { no: "RD-8409-2286", club: "fana", partner: "Intersport Lagunen", member: "FF-10774", name: "Didrik Eide",
      token: "T3nBvE8sKqWm5RxZ7aYpUj2L", placed: "12. juli 2026 · 09:15", points: 75, status: "utlevert", pickedAt: "12. juli 2026 · 16:04",
      lines: [{ nm: "Hettegenser Fana", size: "L", qty: 1, price: 749, disc: 25 }] },
    { no: "RD-8396-5108", club: "fana", partner: "Intersport Lagunen", member: "FF-11026", name: "Hanne Lid",
      token: "Zc4Hm9DvRt6QsL1nXbKw8Ype", placed: "9. juli 2026 · 20:03", points: 75, status: "utlevert", pickedAt: "10. juli 2026 · 11:27",
      lines: [{ nm: "Spillershorts", size: "S", qty: 2, price: 349, disc: 20 },
              { nm: "Trenings-T-skjorte", size: "S", qty: 1, price: 299, disc: 20 }] },
    { no: "RD-8388-9041", club: "saedalen", partner: "Torshov Sport Bergen", member: "SIL-2041", name: "Nora Bakkevig",
      token: "M6wPjF2rNq8VtB5cHzLy4XkA", placed: "7. juli 2026 · 16:20", points: 75, status: "behandles",
      lines: [{ nm: "Treningsjakke Sædalen", size: "M", qty: 1, price: 849, disc: 15 }] },
  ];

  /* ---- Hjelpere ---- */
  function clubKey(club) {
    if (!club) return "fana";
    var n = (club.id || club.short || club.name || "").toLowerCase();
    if (n.indexOf("sædal") >= 0 || n.indexOf("saedal") >= 0 || n.indexOf("sil") >= 0) return "saedalen";
    return "fana";
  }
  function memberPrice(p) { return Math.round(p.price * (1 - (p.disc || 0) / 100)); }
  function lineOrdinary(l) { return l.price * l.qty; }
  function lineDiscount(l) { return (l.price - Math.round(l.price * (1 - (l.disc || 0) / 100))) * l.qty; }
  function orderSums(lines) {
    var ord = 0, dis = 0;
    (lines || []).forEach(function (l) { ord += lineOrdinary(l); dis += lineDiscount(l); });
    return { ordinary: ord, discount: dis, total: ord - dis };
  }
  function stockLabel(n) { return n <= 0 ? "Utsolgt" : n <= 4 ? "Få igjen" : "På lager"; }

  /* Validerer et medlemsnummer mot klubbens liste. Returnerer et resultat med
     årsak, så appen kan vise en presis feilmelding i stedet for «ugyldig». */
  function validateMember(input, club) {
    var key = (input || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!key) return { ok: false, reason: "empty", msg: "Skriv inn medlemsnummeret ditt." };
    var ck = clubKey(club);
    var hit = MEMBERS.find(function (m) { return m.no.toUpperCase() === key; });
    if (!hit) return { ok: false, reason: "unknown", msg: "Vi finner ikke dette medlemsnummeret. Sjekk at det står riktig, eller kontakt klubben." };
    if (hit.club !== ck) return { ok: false, reason: "otherclub", msg: "Dette nummeret hører til en annen klubb. Bytt klubb for å handle i deres shop." };
    if (!hit.active) return { ok: false, reason: "inactive", msg: "Medlemskapet er ikke aktivt. Ta kontakt med klubben for å fornye." };
    return { ok: true, member: hit };
  }

  /* Verifiserings-URL. QR-en encoder denne, ikke ordrenummeret: et gjettbart
     nummer ville latt hvem som helst slå opp fremmede ordrer.
     I prototypen peker den på verifiseringssiden i samme mappe; ved bygging
     byttes basen til reen.no/verify/. */
  var VERIFY_BASE = (function () {
    try {
      var p = location.pathname.replace(/[^/]*$/, "");
      return encodeURI(location.origin + p + "Reen-Verify.html") + "?ordre=";
    } catch (e) { return "https://reen.no/verify/"; }
  })();
  function verifyUrl(token) { return VERIFY_BASE + encodeURIComponent(token); }

  /* 24 tegn fra et alfabet på 62 → rundt 143 bit. Ikke kryptografisk sterkt
     (Math.random), men riktig FORM: ved bygging byttes den mot crypto-tilfeldighet
     generert på serveren. */
  function newToken() {
    var A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", s = "";
    for (var i = 0; i < 24; i++) s += A[Math.floor(Math.random() * A.length)];
    return s;
  }

  /* Hentestatus deles mellom appen, verifiseringssiden og admin-panelet. De er
     tre separate sider på samme opphav, så localStorage er det som binder dem
     sammen i prototypen — her ligger den ene tingen backend skal eie. */
  var STORE_KEY = "reen_shop_pickups";
  function readPickups() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function writePickup(token, entry) {
    var all = readPickups();
    all[token] = entry;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) {}
    return all;
  }
  function nowStamp() {
    var d = new Date();
    return d.toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" }) +
      " · " + d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  }
  /* Slår sammen seeddata med det som er markert hentet siden. */
  function ordersWithPickups() {
    var picked = readPickups();
    return ORDERS.map(function (o) {
      var p = picked[o.token];
      return p ? Object.assign({}, o, { status: "utlevert", pickedAt: p.at, pickedBy: p.by }) : o;
    });
  }

  /* Ordrenummer: RD-<4 siffer>-<4 siffer>. Lett å lese opp i butikk. */
  function newOrderNo() {
    var a = 8400 + Math.floor(Math.random() * 599);
    var b = 1000 + Math.floor(Math.random() * 8999);
    return "RD-" + a + "-" + b;
  }

  /* Skanne-symbol for ordrenummeret. Dette er et deterministisk mønster
     avledet av ordrenummeret — ikke en ekte QR-koding. Det gir prototypen en
     troverdig skanneflate; ved bygging byttes den mot en reell QR. */
  function codeMatrix(seedStr, n) {
    n = n || 25;
    var s = String(seedStr || ""), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    var rnd = function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    var g = [];
    for (var y = 0; y < n; y++) { g.push([]); for (var x = 0; x < n; x++) g[y].push(rnd() > 0.52 ? 1 : 0); }
    var finder = function (ox, oy) {
      for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
        var edge = x === 0 || y === 0 || x === 6 || y === 6;
        var core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        g[oy + y][ox + x] = edge || core ? 1 : 0;
      }
      for (var k = -1; k <= 7; k++) {
        if (oy - 1 >= 0 && ox + k >= 0 && ox + k < n) g[oy - 1][ox + k] = 0;
        if (oy + 7 < n && ox + k >= 0 && ox + k < n) g[oy + 7][ox + k] = 0;
        if (ox - 1 >= 0 && oy + k >= 0 && oy + k < n) g[oy + k][ox - 1] = 0;
        if (ox + 7 < n && oy + k >= 0 && oy + k < n) g[oy + k][ox + 7] = 0;
      }
    };
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    for (var t = 8; t < n - 8; t++) { g[6][t] = t % 2 === 0 ? 1 : 0; g[t][6] = t % 2 === 0 ? 1 : 0; }
    return g;
  }

  /* ---- Poeng for klubbklær-kjøp ----
     FLAT per gjennomført ordre, ikke per vare — samme prinsipp som resten av
     poengsystemet. Poengene knyttes til handlingen «gjennomført kjøp», ikke til
     medlemskapet: medlemsnummeret låser bare opp shopen.

     Konfigureres per kolleksjon i admin (feltet «Poeng per ordre»), med en
     global standard for kolleksjoner som ikke har satt egen verdi. Verdien
     mates inn i eksisterende poeng-kanal — ingen egen beregning her. */
  var SHOP_POINTS_DEFAULT = 75;
  function shopOrderPoints(clubOrColl) {
    if (!clubOrColl) return SHOP_POINTS_DEFAULT;
    /* Kan kalles med en kolleksjon eller en klubb. */
    var coll = clubOrColl.products ? clubOrColl : null;
    if (!coll) { var k = clubKey(clubOrColl); coll = COLLECTIONS.find(function (c) { return c.club === k; }); }
    if (!coll) return SHOP_POINTS_DEFAULT;
    return typeof coll.points === "number" ? coll.points : SHOP_POINTS_DEFAULT;
  }

  window.CLUBSHOP = {
    MEMBERS: MEMBERS, PARTNERS: PARTNERS, COLLECTIONS: COLLECTIONS, ORDERS: ORDERS,
    /* Målgruppene shopens hovedkategori bygges av — rekkefølgen her er
       rekkefølgen i segmentkontrollen. */
    AUDIENCES: ["Herre", "Dame", "Barn"],
    SHOP_POINTS_DEFAULT: SHOP_POINTS_DEFAULT, shopOrderPoints: shopOrderPoints,
    clubKey: clubKey, memberPrice: memberPrice, orderSums: orderSums, stockLabel: stockLabel,
    validateMember: validateMember, newOrderNo: newOrderNo, codeMatrix: codeMatrix,
    newToken: newToken, verifyUrl: verifyUrl, VERIFY_BASE: VERIFY_BASE,
    readPickups: readPickups, writePickup: writePickup, nowStamp: nowStamp, ordersWithPickups: ordersWithPickups,
    findByToken: function (tok) {
      var q = (tok || "").trim();
      var picked = readPickups(), hit = ORDERS.find(function (o) { return o.token === q; });
      if (!hit) return null;
      var p = picked[hit.token];
      return p ? Object.assign({}, hit, { status: "utlevert", pickedAt: p.at, pickedBy: p.by }) : hit;
    },
    pinFor: function (club) { var k = clubKey(club); var p = PARTNERS.find(function (x) { return x.club === k; }); return (p && p.pin) || "0000"; },
    partnerFor: function (club) { var k = clubKey(club); return PARTNERS.find(function (p) { return p.club === k; }) || PARTNERS[0]; },
    collectionFor: function (club) { var k = clubKey(club); return COLLECTIONS.find(function (c) { return c.club === k; }) || COLLECTIONS[0]; },
    membersFor: function (k) { return MEMBERS.filter(function (m) { return m.club === k; }); },
    findOrder: function (no) { var q = (no || "").trim().toUpperCase().replace(/\s+/g, ""); return ORDERS.find(function (o) { return o.no.toUpperCase() === q; }) || null; },
  };
})();
