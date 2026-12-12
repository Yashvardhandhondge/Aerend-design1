// Del 1 av byggingen for Partner (kjøres av _tmp/pt-bfk-bygg.js med L, rep, finn, foer, etter, feil, F).
// Hjelpere rett før kundeblikk
const HJELP = String.raw`  // ---------- Bud før kjøkken (prompt 3 av 3). Bestillingen kommer med budet. Budets framdrift (courier_progress) er et eget felt, o.cp, skilt fra ordrestatusen:
  // assigned (har sagt ja, har ikke dratt) · en_route_pickup (på vei til butikken) · at_pickup (i butikken) · none (bestillingen har mistet budet sitt).
  // «Aksepter» og «Merk som klar» endrer bare ordrestatusen. Det budet gjør, endrer bare o.cp. Alt som viser budet, leser bpCp(o).
  bpCp(o) { if (!o || o.type !== 'LEV' || o.delivery_actor === 'partner' || o.hentSelv) return null; if (o.cp) return o.cp; if (o.bud && this.S.bud[o.bud]) { const e = this.S.bud[o.bud].eta; return e === 0 ? 'at_pickup' : (e ? 'en_route_pickup' : 'assigned'); } return o.delivery_actor === 'aerend_courier' ? 'none' : null; }
  bpFor(o) { return !!o && (o.stadium === 'ny' || o.stadium === 'prep' || o.stadium === 'klar') && !!this.bpCp(o); }
  bpNavn(o) { const b = o && o.bud ? this.S.bud[o.bud] : null; return b ? b.navn : 'Budet'; }
  bpHentKl(o) { const [h, m] = this.lovet(o).split('–')[0].split(':').map(Number); return this.tid(h * 60 + m - 7); }
  bpKundeTid(o) { return o.nyTid || this.lovet(o); }
  bpEgen(o) { return !!o.sokEgen || !o.cp; }
  bpGul(o) { return this.bpFor(o) && this.bpCp(o) === 'none' && (o.sokSteg || 0) >= 5; }
  bpBudTx(o) {
    const cp = this.bpCp(o), n = this.bpNavn(o);
    if (cp === 'assigned') return n + ' · henter ' + this.bpHentKl(o);
    if (cp === 'en_route_pickup') return n + ' · 4 min unna';
    if (cp === 'at_pickup') return n + ' · er her';
    if ((o.sokSteg || 0) >= 12) return 'Finner fortsatt bud · kunden har fått ny tid';
    if ((o.sokSteg || 0) >= 5) return 'Finner bud · det tar lenger tid enn vanlig';
    if (this.bpEgen(o)) return o.stadium === 'klar' ? 'Finner bud' : 'Finner bud til maten er klar';
    return 'Finner nytt bud';
  }
  bpKunde(o) {
    const B = this.S.butikk.navn, klar = o.stadium === 'klar', cp = this.bpCp(o);
    if (o.stadium === 'ny') return 'Bekreftet · ' + B + ' har fått bestillingen.';
    if (cp === 'assigned') return 'Tilberedes · ' + (klar ? 'Maten er klar. Et bud er klart til å hente den.' : B + ' lager maten. Et bud er klart til å hente den.');
    if (cp === 'en_route_pickup') return 'Tilberedes · Budet er på vei til ' + B + '.';
    if (cp === 'at_pickup') return 'Tilberedes · ' + (klar ? 'Budet henter bestillingen' : 'Budet er hos ' + B + ' og venter på maten.');
    if (o.nyTid) return 'Tilberedes · Ny tid ' + o.nyTid;
    if (this.bpEgen(o)) return 'Tilberedes · ' + (klar ? 'Maten er klar. Vi finner bud.' : B + ' lager maten. Vi finner bud til den er klar.');
    return 'Tilberedes · ' + (klar ? 'Maten er klar. Vi finner et nytt bud.' : B + ' lager maten. Vi finner et nytt bud.');
  }
  // Linjen «Neste ·»: i Klar følger den budet. Uten bud gjelder den også i Lages. Ellers som før (null).
  bpNeste(o) {
    const cp = this.bpCp(o); if (!cp || !this.bpFor(o)) return null;
    if (cp === 'none') return o.stadium === 'klar' ? 'Posen blir liggende på hylle ' + (o.hylle || '—') + ' til budet kommer.' : (o.stadium === 'prep' ? 'Merk klar → hylle tildeles. ' + (this.bpEgen(o) ? 'Vi finner bud.' : 'Vi finner nytt bud.') : null);
    if (o.stadium !== 'klar') return null;
    if (cp === 'assigned') return this.bpNavn(o) + ' henter ' + this.bpHentKl(o) + '. Posen ligger på hylle ' + (o.hylle || '—') + '.';
    if (cp === 'en_route_pickup') return 'Budet er på vei. Gi posen når det står her.';
    return 'Gi posen til ' + this.bpNavn(o) + ' → ordren går til Hentet.';
  }
  bpLoggfor(hva) { this.setState(s => ({ bpLogg: (s.bpLogg || []).concat([{ kl: this.S.NOW.klokke, hva }]) })); }
  // Budene og butikkens egne tekster i arkene fra serveren (egne felt; budets felt i M.AVVIK står urørt). Æ-42K kommer med Kari.
  bpInit(liste) {
    const B = this.S.bud, A = this.M ? this.M.AVVIK : null, lag = (navn) => ({ navn, eta: null, tekst: navn });
    if (!B.kari) B.kari = lag((this.M && this.M.ORDRE.bud.navn) || 'Kari'); if (!B.leah) B.leah = lag('Leah'); if (!B.siri) B.siri = lag('Siri');
    ['kari', 'leah', 'siri'].forEach(k => { B[k].eta = null; });
    if (A && !A.COLLECT_INSTEAD) {
      Object.assign(A.COURIER_ABORTED_BEFORE_PICKUP, { partnerKode: 'HAND_BACK', partnerHttp: 200, partnerTittel: 'Kari måtte avbryte', partnerTekst: 'Vi finner nytt bud. Dere trenger ikke gjøre noe.', partnerCta: 'OK', partnerKunde: 'Tilberedes' });
      Object.assign(A.ORDER_ALREADY_CANCELLED, { partnerTittel: 'Bestillingen er avlyst', partnerTekst: 'Kunden avbestilte før dere aksepterte. Dere trenger ikke gjøre noe. Kunden er ikke belastet.', partnerKunde: 'Avlyst', partnerKundeLinje: 'Bestillingen er avlyst, og du er ikke belastet.' });
      A.COLLECT_INSTEAD = { http: 200, partnerTittel: 'Kunden henter selv', partnerTekst: 'Kunden henter posen selv.', partnerCta: 'OK', partnerKunde: 'Henter selv', partnerKundeLinje: 'Du henter selv hos ' + this.S.butikk.navn + '. Du betaler ikke for levering.', partner: 'Kunden henter selv' };
    }
    const fk = this.M ? this.M.ORDRE.id : null;
    return (liste || []).map(o => o.kode === fk && o.cp === undefined ? { ...o, cp: 'assigned', bud: 'kari', sokSteg: 0, nyTid: null, sokEgen: false, selvSvart: false, hentSelv: false } : o);
  }
  // Det budet gjør (fra Ærend Bud). Returnerer false når steget ikke passer, så den simulerte flyten hopper over det.
  bpDrar(kode) { const o = this.O(kode); if (!o || !this.bpFor(o) || o.stadium === 'ny' || this.bpCp(o) !== 'assigned') return false; this.patch(kode, { cp: 'en_route_pickup' }); this.bpLoggfor('courier_on_my_way'); this.si(this.bpNavn(o) + ' er på vei · 4 min unna'); return true; }
  bpErHer(kode) { const o = this.O(kode), cp = this.bpCp(o); if (!o || !this.bpFor(o) || o.stadium === 'ny' || (cp !== 'assigned' && cp !== 'en_route_pickup')) return false; this.patch(kode, { cp: 'at_pickup', budVenterMin: 1 }); this.bpLoggfor('courier_arrived_store'); this.si(this.bpNavn(o) + ' er i butikken · gi posen for ' + kode); return true; }
  bpTimer(ms, f) { this._sim = (this._sim || []).concat([setTimeout(f, ms)]); }
  // Budet gir tilbake turen: courier_progress blir none. Ordrestatusen endres ikke.
  bpGiTilbake(kode) { const o = this.O(kode); this.setState({ toast: '', demo: false }); this.patch(kode, { cp: 'none', bud: null, budVenterMin: 0, sokSteg: 0, sokEgen: false, selvSvart: false, forrigeBud: this.bpNavn(o) }); this.bpLoggfor('hendelse HAND_BACK'); this.avvikVis('COURIER_ABORTED_BEFORE_PICKUP', { tittel: this.bpNavn(o) + ' måtte avbryte', kunde: this.bpKunde({ ...o, cp: 'none', sokEgen: false, sokSteg: 0 }) }); }
  bpSok(kode, steg) { const o = this.O(kode); this.patch(kode, { sokSteg: steg, nyTid: steg >= 12 ? '18:24–18:34' : (o.nyTid || null) }); this.bpLoggfor('search_step ' + steg); this.setState({ demo: false }); }
  bpNyttBud(kode, bud, cp) { const o = this.O(kode), N = this.S.bud[bud].navn; this.patch(kode, { cp, bud, sokSteg: 0, sokEgen: false, selvSvart: true, budVenterMin: 0 }); this.bpLoggfor('hendelse COURIER_FOUND'); if (cp === 'en_route_pickup') { this.si(N + ' har tatt turen · 4 min unna'); if (o.stadium === 'klar') this.bpTimer(8000, () => this.bpErHer(kode)); } else this.si(N + ' har tatt turen · henter ' + this.bpHentKl(o)); }
  // Butikken leverer selv etter «Vil dere levere selv?»: bestillingen blir en egen levering, og ingen bud kommer.
  bpLeverSelv(kode) { this.patch(kode, { delivery_actor: 'partner', cp: null, bud: null, sokSteg: 0, nyTid: null, selvSvart: true, levValgt: true, klarSiden: this.S.NOW.min }); this.levLogg(kode, 'Vi leverer selv · fant ikke bud'); this.si(kode + ' · dere leverer selv · vi leter ikke lenger etter bud'); }
  // Kunden henter selv i stedet for å vente: bestillingen vises som en bestilling kunden henter.
  bpHentSelv(kode) { const o = this.O(kode), A = this.M.AVVIK.COLLECT_INSTEAD; this.setState({ toast: '', demo: false }); this.patch(kode, { type: 'HENT', hentSelv: true, cp: null, bud: null, sokSteg: 0, kode_levering: false, budVenterMin: 0 }); this.bpLoggfor('hendelse COLLECT_INSTEAD'); this.avvikVis('COLLECT_INSTEAD', { tittel: 'Kunden henter selv · ' + kode, tekst: o.stadium === 'klar' ? 'Kunden henter posen selv. Den blir liggende på hylle ' + (o.hylle || '—') + '.' : 'Kunden henter posen selv. Merk den klar som vanlig.' }); }
  // Butikken sender selv en bestilling til Ærend-bud: vi begynner å finne bud med en gang, og et bud tar turen etter 8 sekunder.
  bpSendTilBud(kode) { this.patch(kode, { cp: 'none', sokEgen: true, bud: null, sokSteg: 0 }); this.bpTimer(8000, () => { const o = this.O(kode); if (!o || !this.bpFor(o) || this.bpCp(o) !== 'none' || !o.sokEgen) return; this.bpNyttBud(kode, 'siri', 'assigned'); }); }
`;
// kundeblikk
let n = F(/^  kundeblikk\(o\) \{/); const nKB = n;
rep(n + 1, 'const S = this.S, st = this.state;', "const S = this.S, st = this.state;\n    if (this.bpFor(o)) return this.bpKunde(o);");
rep(n + 2, "if (st.finnerBud) return 'Tilberedes · Finner bud · maten holdes varm'; if (key === 'order_cancelled') return 'Kansellert · refunderes til Vipps'; if (key === 'order_status_rejected') return 'Avslått · refunderes til Vipps'; const s = this.M.statusVed(key); if (s) return s.kunde + ' · ' + s.kundeLinje; }", "if (key === 'order_cancelled') return 'Avlyst · ikke belastet'; if (key === 'order_status_rejected') return 'Avslått · ikke belastet'; const s = this.M.statusVed(key); if (s && !o.hentSelv && o.delivery_actor !== 'partner') return s.kunde + ' · ' + String(s.kundeLinje).replace(/\\d{2}:\\d{2}–\\d{2}:\\d{2}/, this.bpKundeTid(o)); }");
n = F(/^    return 'Avvist · ' \+ \(o\.avvistGrunn \|\| ''\) \+ ' · refundert';/); rep(n, "return 'Avvist · ' + (o.avvistGrunn || '') + ' · refundert';", "return (o.avvistGrunn === 'Avlyst' ? 'Avlyst' : 'Avvist · ' + (o.avvistGrunn || '')) + ' · ikke belastet';");
n = F(/'budet er i butikken' : 'budet er på vei til butikken'\)/); rep(n, "'Klar · ' + (o.bud && S.bud[o.bud].eta === 0 ? 'budet er i butikken' : 'budet er på vei til butikken')", "'Tilberedes · Maten er klar.'");
// etterFlytt
n = F(/^  etterFlytt\(o\) \{/);
rep(n + 5, "if (o.stadium === 'klar') return (bud ? bud.navn + ' er varslet' : 'Budet er varslet') + '. Legg posen på hylle ' + (o.hylle || '—') + '.';", "if (o.stadium === 'klar') return (this.bpCp(o) === 'none' ? (this.bpEgen(o) ? 'Vi finner bud' : 'Vi finner nytt bud') : (bud ? bud.navn + ' er varslet' : 'Budet er varslet')) + '. Legg posen på hylle ' + (o.hylle || '—') + '.';");
rep(n + 9, "return 'Ferdig. Beløpet ligger i Solgt i kveld.';", "return o.stadium === 'avvist' ? 'Kunden er ikke belastet.' : 'Ferdig. Beløpet ligger i Solgt i kveld.';");
// veileder: «BUD I BUTIKKEN» også i Lages, og «FINNER BUD» når det tar tid
n = F(/^    const bv = klar\.find\(o => o\.budVenterMin && o\.bud\);/);
rep(n, "const bv = klar.find(o => o.budVenterMin && o.bud);", "const fb = prep.concat(klar).find(o => this.bpGul(o));\n    if (fb) return ut('ÆREND AI · FINNER BUD', 'gul', fb.kode + ' har ikke fått bud ennå', (fb.sokSteg || 0) >= 12 ? 'Kunden har fått ny tid. Vi leter videre. Finner vi ikke bud, får dere betalt for maten.' : 'Vi leter videre. Dere trenger ikke gjøre noe. ' + (fb.stadium === 'klar' ? 'Posen blir liggende på hylle ' + (fb.hylle || '—') + '.' : 'Lag maten som vanlig.'), fb.kode);\n    const bv = klar.find(o => o.budVenterMin && o.bud && this.bpCp(o) === 'at_pickup');\n    const bvP = prep.find(o => o.budVenterMin && o.bud && this.bpCp(o) === 'at_pickup');\n    if (!bv && bvP) return ut('ÆREND AI · BUD I BUTIKKEN', 'rust', S.bud[bvP.bud].navn + ' venter på ' + bvP.kode, 'Trykk «Merk som klar» når posen er pakket.', bvP.kode);");
// flytt: meldingen når bestillingen er uten bud
n = F(/^  flytt\(kode, stadium, tx, angre\) \{/);
rep(n + 1, 'const gml = this.O(kode); if (!gml) return;', "const gml = this.O(kode); if (!gml) return;\n    if (stadium === 'klar' && this.bpCp(gml) === 'none') tx = kode + ' er klar · ' + (this.bpEgen(gml) ? 'vi finner bud' : 'vi finner nytt bud');");
// simFelles: Kari sa ja før butikken fikk bestillingen. Nå drar hun, og så kommer hun.
n = F(/^  simFelles\(til\) \{/);
if (n) { let e = n; while (e < n + 16 && !/^  \}\s*$/.test(L[e - 1])) e++; if (e - n > 14) feil.push('simFelles-slutt'); else { for (let i = n; i < e; i++) L[i] = DEL;
  L[n - 1] = String.raw`  simFelles(til) {
    const FK = this.M.ORDRE.id, S = this.S;
    const srv = (h) => { const r = this.M.server.handle(h); this.setState({ ordreStatus: r.status }); return r; };
    if (til === 'klar') { this.bpTimer(2500, () => this.bpDrar(FK)); this.bpTimer(8000, () => this.bpErHer(FK)); }
    if (til === 'hentet') {
      const BN = this.bpNavn(this.O(FK));
      this.bpTimer(5000, () => { srv('courier_arrived_customer'); this.si(BN + ' er fremme hos ' + this.O(FK).kunde); });
      this.bpTimer(9000, () => { srv('courier_confirm_delivery'); this.patch(FK, { stadium: 'levert', levertKl: S.NOW.klokke, budVenterMin: 0 }); this.si(FK + ' levert av ' + BN + ' · lagt til Solgt i kveld'); });
    }
  }`; } }
n = F(/^  nullstillFlyt\(\) \{/); rep(n + 3, 'this.setState({ ordrer: this._lag(),', 'this.setState({ bpLogg: [{ kl: this.S.NOW.klokke, hva: \'hendelse COURIER_BOOKED\' }], ordrer: this.bpInit(this._lag()),');
// arkene fra serveren: butikkens egne tekster i egne felt. Ingen kort melding samtidig med et ark.
n = F(/^  avvikVis\(kode\) \{/);
if (n) L[n - 1] = "  avvikVis(kode, x) { const A = this.M.AVVIK[kode]; if (!A) return; x = x || {}; const kb = x.kunde ? String(x.kunde).split(' · ') : null; clearTimeout(this._t); this.setState({ toast: '', angre: null, avvik: { kode, visKode: A.partnerKode || kode, http: A.partnerHttp || A.http, tittel: x.tittel || A.partnerTittel || A.budTittel, tekst: x.tekst || A.partnerTekst || A.budTekst, cta: A.partnerCta || A.budCta, kunde: kb ? kb[0] : (A.partnerKunde || A.kunde), kundeLinje: kb ? kb.slice(1).join(' · ') : (A.partnerKundeLinje || A.kundeLinje || ''), partner: A.partner } }); }";
n = F(/^  avvikLukk\(\) \{/); rep(n + 2, "avvistGrunn: 'Kansellert av kunden'", "avvistGrunn: 'Avlyst'");
// «Trenger deg»
n = F(/^  trengerListe\(\) \{/);
rep(n + 5, "st.ordrer.filter(o => o.stadium === 'klar' && o.budVenterMin).forEach(", "st.ordrer.filter(o => o.stadium === 'klar' && o.budVenterMin && o.bud && this.bpCp(o) === 'at_pickup').forEach(");
rep(n + 6, "st.ordrer.filter(o => o.stadium === 'prep' && o.budVenterMin).forEach(", "st.ordrer.filter(o => this.bpFor(o) && this.bpCp(o) === 'none' && (o.sokSteg || 0) >= 10 && !o.selvSvart && st.lev.can_self_deliver).forEach(o => L.push({ navn: 'Vil dere levere selv? · ' + o.kode, under: 'Vi finner ikke bud akkurat nå', cta: 'Svar', dot: '#B9441A', fn: () => { this.setState({ levValg: 'aerend_courier', toast: '' }); this.ark({ type: 'bpSelv', kode: o.kode }); } }));\n    st.ordrer.filter(o => o.stadium === 'prep' && o.budVenterMin && this.bpCp(o) === 'at_pickup').forEach(");
// Ordrekortet
n = F(/^    const budtx = o\.delivery_actor === 'partner' \?/);
if (n) { const l = L[n - 1], i = l.indexOf(" : o.felles && this.M ? (() => {"); if (i < 0) feil.push('budtx'); else L[n - 1] = l.slice(0, i) + " : this.bpFor(o) ? this.bpBudTx(o) : o.felles && this.M ? (({ order_status_out_for_delivery: this.bpNavn(o) + ' · på vei til kunden', order_status_courier_arrived: this.bpNavn(o) + ' · hos kunden', order_status_delivered: 'Levert av ' + this.bpNavn(o) })[this.M.server.status()] || '') : (o.bud && S.bud[o.bud] ? S.bud[o.bud].navn : '');"; }
n = F(/^    if \(manuellNy\) \{ primTx = \(o\.felles \? 'Aksepter · klar ' : 'Godta · '\) \+ this\.lovet\(o\)\.split\('–'\)\[0\];/);
rep(n, "primTx = (o.felles ? 'Aksepter · klar ' : 'Godta · ') + this.lovet(o).split('–')[0];", "primTx = (o.felles ? 'Aksepter · klar ' + (this.bpCp(o) ? this.bpHentKl(o) : this.lovet(o).split('–')[0]) : 'Godta · ' + this.lovet(o).split('–')[0]);");
rep(n, "+ '» · tilbud sendes til budpool');", "+ '» · ' + this.bpNavn(o) + ' henter ' + this.bpHentKl(o));");
rep(n, "if (o.type === 'LEV' && !o.felles && this.state.lev.can_self_deliver && !o.levValgt) {", "if (o.type === 'LEV' && !o.felles && this.state.lev.can_self_deliver && !o.levValgt && !this.bpCp(o)) {");
rep(n, "this.patch(o.kode, { delivery_actor: this.levModus() === 'self_only' ? 'partner' : 'aerend_courier' });", "this.patch(o.kode, { delivery_actor: (this.bpCp(o) || this.levModus() !== 'self_only') ? 'aerend_courier' : 'partner' });");
n = F(/visAktor: o\.type === 'LEV' && o\.stadium !== 'ny',/); rep(n, "visAktor: o.type === 'LEV' && o.stadium !== 'ny',", "visAktor: o.type === 'LEV' && (o.stadium !== 'ny' || !!this.bpCp(o)),");
n = F(/budC: o\.bud && S\.bud\[o\.bud\]\.eta === 0 \? '#2E7E4F' : '#57534B', visBudVenter: !!o\.budVenterMin && o\.stadium === 'klar',/);
rep(n, "budC: o.bud && S.bud[o.bud].eta === 0 ? '#2E7E4F' : '#57534B', visBudVenter: !!o.budVenterMin && o.stadium === 'klar',", "budC: this.bpGul(o) ? '#8A5A12' : (this.bpFor(o) && this.bpCp(o) === 'at_pickup' ? '#2E7E4F' : '#57534B'), visBudVenter: !!o.budVenterMin && (o.stadium === 'klar' || o.stadium === 'prep') && this.bpCp(o) === 'at_pickup',");

// Kortet: knapper, «Neste ·», merker
n = F(/^    else if \(o\.stadium === 'klar' && o\.type === 'LEV'\) \{ primTx = 'Gi til bud';/);
rep(n, "{ primTx = 'Gi til bud'; primFn = () => this.ark({ type: 'utlevertBud', kode: o.kode }); }", "{ if (this.bpCp(o) !== 'none') { primTx = 'Gi til bud'; primFn = () => this.ark({ type: 'utlevertBud', kode: o.kode }); } }");
n = F(/^    const maaVelge = o\.stadium === 'ny' && o\.type === 'LEV' && !o\.felles/);
rep(n, "&& !o.levValgt;", "&& !o.levValgt && !this.bpCp(o);");
rep(n + 2, "(o.type === 'LEV' && this.levModus() === 'per_order' && !o.delivery_actor);", "(o.type === 'LEV' && this.levModus() === 'per_order' && !o.delivery_actor && !this.bpCp(o));");
n = F(/^    else if \(o\.stadium === 'paavei'\) nesteTx = 'Be kunden om koden ved døra/);
etter(n, "    { const bn = this.bpNeste(o); if (bn) nesteTx = bn; }");
n = F(/erFerdig: ferdig, erAktiv: !ferdig, steg, nesteTx, visNeste: !!nesteTx && !!primTx,/);
rep(n, "visNeste: !!nesteTx && !!primTx,", "visNeste: !!nesteTx && (!!primTx || (this.bpFor(o) && this.bpCp(o) === 'none')),");
n = F(/\(o\.type === 'LEV' && o\.stadium !== 'ny'\) \|\| !!o\.kode_levering/);
rep(n, "(o.type === 'LEV' && o.stadium !== 'ny') || !!o.kode_levering", "(o.type === 'LEV' && (o.stadium !== 'ny' || !!this.bpCp(o))) || !!o.kode_levering");
n = F(/^      budBg: bud && bud\.eta === 0 \? 'rgba\(46,126,79,\.1\)' : 'rgba\(30,79,92,\.06\)',/);
rep(n, "budBg: bud && bud.eta === 0 ? 'rgba(46,126,79,.1)' : 'rgba(30,79,92,.06)',", "budBg: this.bpGul(o) ? 'rgba(242,193,78,.18)' : (this.bpFor(o) && this.bpCp(o) === 'at_pickup' ? 'rgba(46,126,79,.1)' : 'rgba(30,79,92,.06)'),");
// patch: en bestilling butikken selv sender til Ærend-bud, begynner å finne bud med en gang. Egen levering har ikke bud.
n = F(/^  patch\(kode, p\) \{/);
rep(n + 1, "let flyttet = false;", "let flyttet = false; const g0 = this.O(kode);\n    if (p.delivery_actor === 'partner' && p.cp === undefined) p = { ...p, cp: null, sokEgen: false };\n    if (p.delivery_actor === 'aerend_courier' && p.cp === undefined && g0 && g0.type === 'LEV' && !g0.bud && !g0.cp && !g0.ov) setTimeout(() => this.bpSendTilBud(kode), 0);");
// hjelperne settes inn til slutt, rett før kundeblikk
foer(nKB, HJELP.replace(/\s+$/, ''));
