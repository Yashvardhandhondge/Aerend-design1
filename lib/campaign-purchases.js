/* Reen Dugnad — kampanjekjøp: livssyklus, delt datakilde for app og admin.

   Livssyklusen styrer alt:
     AWAITING → tracker synlig, metoden kan endres (frem til fristen)
     LOCKED   → fristen passert, dagen ikke passert: tracker synlig, endring blokkert
     ARCHIVED → dagen passert: ut av trackeren, inn i arkivet

   Panelet er kilden til vindu, hentested, metoder, gebyr og frist; appen leser
   det samme. «Nå» er frosset i prototypen så alle tre tilstander alltid finnes. */
(function () {
  /* Frosset klokke: 23. mai 2026 kl 12:00. Kjøpene under er lagt rundt den. */
  var NOW = new Date(2026, 4, 23, 12, 0, 0).getTime();

  var CONFIG = {
    lockHoursDefault: 24, /* global endringsfrist: timer før vinduets start */
  };

  /* ---- Kjøpte kampanjer ---- */
  var PURCHASES = [
    {
      id: "kp1", club: "fana", clubName: "Fana Fotball", team: "Gutter 16–17",
      campaign: "Sommerens grillkasse", box: "Grillkasse Familie",
      img: "c2", logo: "dugnad/assets/fana-fotball.png",
      bought: "12. mai 2026", boughtAt: new Date(2026, 4, 12, 18, 20).getTime(), amount: 749, points: 75,
      windowStart: new Date(2026, 5, 7, 15, 0).getTime(), /* 7. juni 15:00 */
      windowLabel: "7. juni 2026 · kl. 15:00–19:00",
      method: "levering", addr: "Storhaugen 12, 5223 Nesttun",
      pickup: { name: "Fana Fotball klubbhus", addr: "Nesttunvegen 94, 5221 Nesttun" },
      methods: ["henting", "levering"], changeFee: 49, lockHours: null,
    },
    {
      id: "kp5", club: "fana", clubName: "Fana Fotball", team: "Jenter 16–17",
      campaign: "Frukt- & bærkasse", box: "Fruktkasse Standard",
      img: "c4", logo: "dugnad/assets/fana-fotball.png",
      bought: "20. mai 2026", boughtAt: new Date(2026, 4, 20, 11, 5).getTime(), amount: 449, points: 45,
      windowStart: new Date(2026, 5, 14, 14, 0).getTime(), /* 14. juni 14:00 — AWAITING */
      windowLabel: "14. juni 2026 · kl. 14:00–18:00",
      method: "henting", addr: "Storhaugen 12, 5223 Nesttun",
      pickup: { name: "Fana Fotball klubbhus", addr: "Nesttunvegen 94, 5221 Nesttun" },
      methods: ["henting", "levering"], changeFee: 0, lockHours: null,
    },
    {
      id: "kp2", club: "fana", clubName: "Fana Fotball", team: "Jenter 14",
      campaign: "Fersk fiskekasse", box: "Fiskekasse Standard",
      img: "c3", logo: "dugnad/assets/fana-fotball.png",
      bought: "18. mai 2026", boughtAt: new Date(2026, 4, 18, 9, 40).getTime(), amount: 549, points: 55,
      windowStart: new Date(2026, 4, 24, 10, 0).getTime(), /* i morgen 10:00 — LOCKED */
      windowLabel: "24. mai 2026 · kl. 10:00–14:00",
      method: "henting", addr: null,
      pickup: { name: "Fana Fotball klubbhus", addr: "Nesttunvegen 94, 5221 Nesttun" },
      methods: ["henting", "levering"], changeFee: 49, lockHours: null,
    },
    {
      id: "kp3", club: "fana", clubName: "Fana Fotball", team: "Gutter 12–13",
      campaign: "17. mai-spekemat", box: "Spekemat Premium",
      img: "c1", logo: "dugnad/assets/fana-fotball.png",
      bought: "2. mai 2026", boughtAt: new Date(2026, 4, 2, 14, 10).getTime(), amount: 649, points: 65,
      windowStart: new Date(2026, 4, 16, 15, 0).getTime(), /* passert — ARCHIVED */
      windowLabel: "16. mai 2026 · kl. 15:00–19:00",
      method: "levering", addr: "Storhaugen 12, 5223 Nesttun",
      pickup: { name: "Fana Fotball klubbhus", addr: "Nesttunvegen 94, 5221 Nesttun" },
      methods: ["henting", "levering"], changeFee: 0, lockHours: null,
    },
    {
      id: "kp4", club: "fana", clubName: "Fana Fotball", team: "Old boys",
      campaign: "Påskens kaffekasse", box: "Kaffekasse Standard",
      img: "c4", logo: "dugnad/assets/fana-fotball.png",
      bought: "18. mars 2026", boughtAt: new Date(2026, 2, 18, 16, 0).getTime(), amount: 449, points: 45,
      windowStart: new Date(2026, 2, 28, 12, 0).getTime(), /* mars — ARCHIVED */
      windowLabel: "28. mars 2026 · kl. 12:00–16:00",
      method: "henting", addr: null,
      pickup: { name: "Fana Fotball klubbhus", addr: "Nesttunvegen 94, 5221 Nesttun" },
      methods: ["henting"], changeFee: 0, lockHours: null,
    },
  ];

  PURCHASES.push(
    {
      id: "ks1", club: "saedalen", clubName: "Sædalen IL", team: "Gutter 16",
      campaign: "Sommerens grillkasse", box: "Grillkasse Familie",
      img: "s1", logo: "dugnad/assets/saedalen.png",
      bought: "16. mai 2026", boughtAt: new Date(2026, 4, 16, 20, 15).getTime(), amount: 749, points: 75,
      windowStart: new Date(2026, 5, 7, 16, 0).getTime(), /* 7. juni — AWAITING */
      windowLabel: "7. juni 2026 · kl. 16:00–20:00",
      method: "levering", addr: "Sædalsvegen 118, 5099 Bergen",
      pickup: { name: "Sædalen IL klubbhus", addr: "Sædalsvegen 270, 5099 Bergen" },
      methods: ["henting", "levering"], changeFee: 39, lockHours: null,
    },
    {
      id: "ks2", club: "saedalen", clubName: "Sædalen IL", team: "Damer senior",
      campaign: "17. mai-spekemat", box: "Spekemat Standard",
      img: "s2", logo: "dugnad/assets/saedalen.png",
      bought: "4. mai 2026", boughtAt: new Date(2026, 4, 4, 12, 30).getTime(), amount: 549, points: 55,
      windowStart: new Date(2026, 4, 16, 12, 0).getTime(), /* passert — ARCHIVED */
      windowLabel: "16. mai 2026 · kl. 12:00–16:00",
      method: "henting", addr: null,
      pickup: { name: "Sædalen IL klubbhus", addr: "Sædalsvegen 270, 5099 Bergen" },
      methods: ["henting", "levering"], changeFee: 0, lockHours: null,
    }
  );

  PURCHASES.push(
    {
      id: "ks3", club: "saedalen", clubName: "Sædalen IL", team: "Jenter 14",
      campaign: "Fersk fiskekasse", box: "Fiskekasse Familie",
      img: "s3", logo: "dugnad/assets/saedalen.png",
      bought: "19. mai 2026", boughtAt: new Date(2026, 4, 19, 8, 45).getTime(), amount: 649, points: 65,
      windowStart: new Date(2026, 4, 24, 11, 0).getTime(), /* i morgen — LOCKED */
      windowLabel: "24. mai 2026 · kl. 11:00–15:00",
      method: "henting", addr: null,
      pickup: { name: "Sædalen IL klubbhus", addr: "Sædalsvegen 270, 5099 Bergen" },
      methods: ["henting", "levering"], changeFee: 39, lockHours: null,
    },
    {
      id: "ks4", club: "saedalen", clubName: "Sædalen IL", team: "Gutter 12–13",
      campaign: "Frukt- & bærkasse", box: "Fruktkasse Standard",
      img: "s4", logo: "dugnad/assets/saedalen.png",
      bought: "21. mai 2026", boughtAt: new Date(2026, 4, 21, 19, 5).getTime(), amount: 449, points: 45,
      windowStart: new Date(2026, 5, 18, 15, 0).getTime(), /* 18. juni — AWAITING, gratis å endre */
      windowLabel: "18. juni 2026 · kl. 15:00–19:00",
      method: "levering", addr: "Sædalsvegen 118, 5099 Bergen",
      pickup: { name: "Sædalen IL klubbhus", addr: "Sædalsvegen 270, 5099 Bergen" },
      methods: ["henting", "levering"], changeFee: 0, lockHours: null,
    },
    {
      id: "ks5", club: "saedalen", clubName: "Sædalen IL", team: "Old boys",
      campaign: "Påskens kaffekasse", box: "Kaffekasse Premium",
      img: "s5", logo: "dugnad/assets/saedalen.png",
      bought: "20. mars 2026", boughtAt: new Date(2026, 2, 20, 13, 15).getTime(), amount: 549, points: 55,
      windowStart: new Date(2026, 2, 29, 13, 0).getTime(), /* mars — ARCHIVED */
      windowLabel: "29. mars 2026 · kl. 13:00–17:00",
      method: "henting", addr: null,
      pickup: { name: "Sædalen IL klubbhus", addr: "Sædalsvegen 270, 5099 Bergen" },
      methods: ["henting"], changeFee: 0, lockHours: null,
    }
  );

  /* Endringslogg per kjøp — panelet viser den, appen skriver til den. */
  var CHANGES = [
    { id: "kp1", from: "henting", to: "levering", when: "14. mai 2026 · 09:12", fee: 0 },
  ];

  /* Samme mønster som lib/clubshop.js: tåler klubbobjekt, id eller navn. */
  function clubKey(club) {
    if (!club) return null;
    var n = String(club.id || club.short || club.name || club).toLowerCase();
    if (n.indexOf("sædal") >= 0 || n.indexOf("saedal") >= 0 || n.indexOf("sil") >= 0) return "saedalen";
    if (n.indexOf("fana") >= 0) return "fana";
    return null;
  }
  function forClub(list, club) {
    var k = clubKey(club);
    return k ? list.filter(function (x) { return x.club === k; }) : list;
  }

  /* Ordrenummer: langt og ugjettbart, som i appen — utledet av id-en så det er
     stabilt mellom renders. Klubbandelen er de samme 8 % prototypen viser ellers. */
  function orderNo(p) {
    var h = 0;
    for (var i = 0; i < p.id.length; i++) h = (h * 131 + p.id.charCodeAt(i)) % 1e9;
    var base = String(h) + String(p.boughtAt).slice(-7) + String(p.amount);
    return "#" + (base + "0000000000000000").slice(0, 16);
  }
  function clubShare(p) { return Math.round(p.amount * 0.08); }

  function lockHours(p) { return p.lockHours == null ? CONFIG.lockHoursDefault : p.lockHours; }
  function lockAt(p) { return p.windowStart - lockHours(p) * 3600 * 1000; }
  /* Dagen er «passert» ved midnatt etter vinduets start. */
  function dayEnd(p) { var d = new Date(p.windowStart); d.setHours(24, 0, 0, 0); return d.getTime(); }
  function stateOf(p, now) {
    var t = now == null ? NOW : now;
    if (t >= dayEnd(p)) return "archived";
    if (t >= lockAt(p)) return "locked";
    return "awaiting";
  }
  function progress(p, now) {
    var t = now == null ? NOW : now;
    var a = p.boughtAt || (p.windowStart - 30 * 86400000);
    var span = p.windowStart - a;
    if (span <= 0) return 1;
    return Math.max(0, Math.min(1, (t - a) / span));
  }
  function remaining(p, now) {
    var t = now == null ? NOW : now;
    var ms = Math.max(0, p.windowStart - t);
    var d = Math.floor(ms / 86400000);
    var h = Math.floor((ms % 86400000) / 3600000);
    var m = Math.floor((ms % 3600000) / 60000);
    var s = Math.floor((ms % 60000) / 1000);
    return { ms: ms, d: d, h: h, m: m, s: s };
  }
  function fmtLockAt(p) {
    var d = new Date(lockAt(p));
    var dd = d.getDate() + ". " + ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"][d.getMonth()];
    var hh = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    return dd + " kl. " + hh;
  }

  window.CAMP_PURCHASES = {
    NOW: NOW, CONFIG: CONFIG, PURCHASES: PURCHASES, CHANGES: CHANGES,
    stateOf: stateOf, remaining: remaining, progress: progress, lockAt: lockAt, lockHours: lockHours, fmtLockAt: fmtLockAt,
    clubKey: clubKey, orderNo: orderNo, clubShare: clubShare,
    all: function (club) { return forClub(PURCHASES, club).slice().sort(function (a, b) { return b.boughtAt - a.boughtAt; }); },
    active: function (club, now) { return forClub(PURCHASES, club).filter(function (p) { return stateOf(p, now) !== "archived"; }).sort(function (a, b) { return a.windowStart - b.windowStart; }); },
    archived: function (club, now) { return forClub(PURCHASES, club).filter(function (p) { return stateOf(p, now) === "archived"; }).sort(function (a, b) { return b.windowStart - a.windowStart; }); },
  };
})();
