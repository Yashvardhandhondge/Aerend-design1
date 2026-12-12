// Del 3: «Neste bud», Henting, arkene, utviklervisningen, Demo-radene og tekstene
let n;
// Æ-42K får budet sitt når appen starter (bpInit trenger M og S)
n = F(/^  renderVals0\(\) \{/);
etter(n, "    if (this.M && this.S && !this._bpKlar && this.state.ordrer && this.state.ordrer.length) { this._bpKlar = true; const fk0 = this.M.ORDRE.id; if (this.state.ordrer.some(o => o.kode === fk0 && o.cp === undefined)) setTimeout(() => this.setState(s => ({ ordrer: this.bpInit(s.ordrer) })), 0); else this.bpInit([]); }");
// «Neste bud»: det som skjer først
n = F(/kpBudVal: budNeste \? \(budNeste\.eta === 0 \? 'Her nå'/);
if (n) { const l = L[n - 1], m = l.match(/kpBudVal: budNeste \? .*?kpBudHar: !!budNeste,/); if (!m) feil.push('kpBud'); else L[n - 1] = l.replace(m[0], () => '...this.bpNesteBud(),'); }
n = F(/^  solgtIKveld\(\) \{/);
foer(n, String.raw`  bpNesteBud() {
    const A = this.state.ordrer.filter(o => this.bpFor(o)), cp = (o) => this.bpCp(o);
    let o = A.find(x => cp(x) === 'at_pickup'); if (o) return { kpBudVal: 'Her nå', kpBudUnder: this.bpNavn(o) + ' står i butikken', kpBudHar: true };
    o = A.find(x => cp(x) === 'en_route_pickup'); if (o) return { kpBudVal: '4 min', kpBudUnder: this.bpNavn(o) + ' er på vei', kpBudHar: true };
    o = A.find(x => cp(x) === 'none'); if (o) return { kpBudVal: 'Finner bud', kpBudUnder: o.kode + ' har ikke bud ennå', kpBudHar: true };
    o = A.filter(x => cp(x) === 'assigned').sort((a, b) => (this.bpHentKl(a) < this.bpHentKl(b) ? -1 : 1))[0]; if (o) return { kpBudVal: this.bpHentKl(o), kpBudUnder: this.bpNavn(o) + ' henter ' + o.kode, kpBudHar: true };
    return { kpBudVal: 'Ingen', kpBudUnder: 'Ingen bud på vei', kpBudHar: false };
  }
  // Arket «Vil dere levere selv?» etter 10 minutter uten bud: to valg og «Bekreft». «Vent på bud» er valgt når arket åpnes.
  bpSelvBekreft(kode) { const v = this.state.levValg; this.setState({ levValg: null }); this.lukk(); if (v === 'partner') this.bpLeverSelv(kode); else this.patch(kode, { selvSvart: true }); }`);
// Henting
n = F(/hvem: o\.type === 'HENT' \? o\.kunde \+ ' henter selv' : \(o\.bud \? S\.bud\[o\.bud\]\.tekst \|\| S\.bud\[o\.bud\]\.navn : 'bud tildeles'\),/);
rep(n, "(o.bud ? S.bud[o.bud].tekst || S.bud[o.bud].navn : 'bud tildeles'),", "(o.delivery_actor === 'partner' ? 'Vi leverer' : (this.bpFor(o) ? this.bpBudTx(o) : (o.bud && S.bud[o.bud] ? S.bud[o.bud].navn : 'Finner bud'))),");
// «Hele bestillingen»
n = F(/'Ærend-bud · tildeles når ordren er klar'/); rep(n, "'Ærend-bud · tildeles når ordren er klar'", "'Ærend-bud · vi finner bud'");
// Når butikken selv sender en bestilling til Ærend-bud
alle('Tilbud går til budpoolen når ordren er klar', 'Vi begynner å finne bud med en gang');
alle('Tilbudet sendes til budpoolen med en gang. Kunden ser «Finner bud».', 'Vi begynner å finne bud med en gang. Kunden ser «Finner bud».');
alle("'Ærend-bud · tilbud sendt til poolen'", "'Ærend-bud · vi finner bud'");
alle("' akseptert · dere leverer selv · ingen tilbud til budpoolen'", "' akseptert · dere leverer selv'");
alle("if (tilBud && o.felles) { this.setState({ finnerBud: true }); }", "", 0);
// Arket med to valg, bygget av listearket: to rader og «Bekreft»
n = F(/arkErLevBytt: true, arkTittel: tilBud \? 'Bytt til Ærend-bud'/);
if (n) { const pre = "    if (A === 'bpSelv' && o)"; if (!/^    if \(A === 'levBytt' && o\) \{/.test(L[n - 1])) feil.push('levBytt-betingelsen'); else foer(n, pre + " { const ko = o.kode, vg = st.levValg === 'partner' ? 'partner' : 'aerend_courier', G = this.M ? this.M.LEVERING.gebyrKr : 29; return { ...base, arkTittel: 'Vi finner ikke bud akkurat nå', arkLinje: 'Vil dere levere denne selv?', arkRader: [rad('Vi leverer selv', 'Dere beholder leveringsgebyret · ' + G + ' kr på denne ordren', vg === 'partner' ? 'Valgt' : '', () => this.setState({ levValg: 'partner' })), rad('Vent på bud', 'Vi leter videre', vg === 'aerend_courier' ? 'Valgt' : '', () => this.setState({ levValg: 'aerend_courier' }))], visArkCta: true, arkCta: 'Bekreft', arkCtaFn: () => this.bpSelvBekreft(ko) }; }"); }
// Utviklervisningen
n = F(/^    const kunde = st\.finnerBud \? \['Tilberedes', 'Finner bud · maten holdes varm'\]/);
if (n) { L[n - 1] = String.raw`    const fo = O ? st.ordrer.find(x => x.kode === O.ORDRE.id) : null, cpU = fo ? this.bpCp(fo) : null, forU = !!fo && this.bpFor(fo), kbU = fo && (forU || fo.stadium === 'hentet') ? this.kundeblikk(fo).split(' · ') : null, selvU = !!fo && fo.delivery_actor === 'partner', hentU = !!fo && !!fo.hentSelv;
    const kunde = key === 'order_cancelled' ? ['Avlyst', 'Bestillingen er avlyst, og du er ikke belastet.'] : key === 'order_status_rejected' ? ['Avslått', 'Du er ikke belastet.'] : hentU ? ['Henter selv', 'Du henter selv hos ' + this.S.butikk.navn + '. Du betaler ikke for levering.'] : kbU ? [kbU[0], kbU.slice(1).join(' · ')] : s ? [s.kunde, s.kundeLinje] : ['–', ''];
    const bud = key === 'order_cancelled' ? ['Fjernet', '422 ORDER_ALREADY_CANCELLED ved neste handling'] : selvU ? ['–', 'Ingen tilbud · budene ser ikke ordren'] : hentU ? ['–', ''] : forU ? ({ assigned: ['Bestilt tur', 'Har sagt ja · henter ' + this.bpHentKl(fo)], en_route_pickup: ['Bud på vei til butikk', 'Aktiv ordre, navigasjon'], at_pickup: ['Budet henter', 'Hentesjekkliste'], none: ['Ingen bud', 'Turen tilbys ett bud om gangen'] })[cpU] : s ? [s.nb, s.bud] : ['–', ''];
    const partner = selvU ? ['Vi leverer', 'delivery_actor = partner'] : hentU ? ['Kunden henter selv', ''] : forU ? [({ ny: 'Ny ordre', prep: 'Tilbereder', klar: 'Klar' })[fo.stadium], fo.stadium === 'ny' ? (O.PARTNER_KOLONNE[key] || '') : this.bpBudTx(fo)] : [s ? s.partner : (key === 'order_cancelled' ? 'Avlyst' : '–'), O ? (O.PARTNER_KOLONNE[key] || '') : ''];
    const logg = (st.bpLogg || [{ kl: this.S.NOW.klokke, hva: 'hendelse COURIER_BOOKED' }]).concat(O ? O.server.logg() : []).slice(-4).map(l => l.kl + ' ' + l.hva).join(' · ');`;
  if (!/^    const bud = st\.finnerBud/.test(L[n]) || !/^    const partner = st\.finnerBud/.test(L[n + 1]) || !/^    const logg = O \?/.test(L[n + 2])) feil.push('utviklervisningen'); else { L[n] = DEL; L[n + 1] = DEL; L[n + 2] = DEL; } }
alle("'Ingen tilbud · ordren finnes ikke i poolen'", "'Ingen tilbud · budene ser ikke ordren'");
n = F(/visAvvik: !!a, avvikHttp: a \? 'HTTP ' \+ a\.http : '', avvikKode: a \? a\.kode : '',/); rep(n, "avvikKode: a ? a.kode : '',", "avvikKode: a ? (a.visKode || a.kode) : '',");
n = F(/visForslag: !!f && st\.fane !== 'hentet',/); rep(n, "visForslag: !!f && st.fane !== 'hentet',", "visForslag: false,");
n = F(/utvKey: key, utvHttp: a \? 'HTTP ' \+ a\.http \+ ' · ' \+ a\.kode : 'HTTP 200',/); rep(n, "utvKey: key, utvHttp: a ? 'HTTP ' + a.http + ' · ' + a.kode : 'HTTP 200',", "utvKey: key + (forU ? ' · courier_progress: ' + cpU : ''), utvHttp: a ? 'HTTP ' + a.http + ' · ' + (a.visKode || a.kode) : 'HTTP 200',");
// Demo-panelet: radene om budet, i ny rekkefølge der «Ingen bud innen 5 min» sto
n = F(/'Ingen bud innen 5 min'/);
if (n) { let l = L[n - 1]; const m0 = l.match(/(\w+)\('Ingen bud innen 5 min', '[^']*', 'fellesIngenBud'\)/), mH = l.match(/,\s*\w+\('Budet er her \(fra Ærend Bud\)', '[^']*', 'fellesBudHer'\)/), mM = l.match(/,\s*\w+\('Budet melder vare mangler', '([^']*)', 'fellesBudMangler'\)/), mA = l.match(/,\s*\w+\('Budet avbryter før henting', '[^']*', 'fellesBudAvbryter'\)/);
  if (!m0 || !mH || !mM || !mA) feil.push('demoradene: ' + [!!m0, !!mH, !!mM, !!mA].join(',')); else { const d = m0[1], r = (a, b, c) => d + "('" + a + "', '" + b + "', '" + c + "')";
    l = l.replace(mH[0], '').replace(mM[0], '').replace(mA[0], '');
    l = l.replace(m0[0], () => [r('Budet drar (fra Ærend Bud)', 'courier_on_my_way · 4 min unna', 'fellesBudDrar'), r('Budet er her (fra Ærend Bud)', 'courier_arrived_store', 'fellesBudHer'), r('Budet melder vare mangler', mM[1], 'fellesBudMangler'), r('Budet gir tilbake turen', 'HAND_BACK · vi finner nytt bud', 'fellesBudAvbryter'), r('Uten bud · 5 min', 'search_step 5 · butikken blir ikke spurt', 'utenBud5'), r('Uten bud · 10 min', 'search_step 10 · Vil dere levere selv?', 'utenBud10'), r('Uten bud · 12 min', 'search_step 12 · kunden får ny tid', 'utenBud12'), r('Nytt bud tar turen', 'COURIER_FOUND · Leah · 4 min unna', 'nyttBud'), r('Kunden henter selv', 'COLLECT_INSTEAD · etter 12 min', 'kundenHenter')].join(', '));
    L[n - 1] = l; } }
// Ikke belastet, ikke refundert
alle('Kunden får beskjed og refunderes', 'Kunden får beskjed og belastes ikke', 0);
alle('Kunden får beskjed. Refusjonen gjøres av Ærend, ikke av butikken. Grunnen deles med kunden.', 'Kunden får beskjed og belastes ikke. Grunnen deles med kunden.', 0);
alle('Refusjonen håndteres av Ærend.', 'Kunden får beskjed og belastes ikke.', 0);
alle('Avvist · kunden er refundert', 'Avvist · kunden er ikke belastet', 0);
// Omvisningen
alle('Her ser dere når budet kommer. Tiden justeres når det er travelt — trykk klokka på kortet.', 'Her ser dere tiden kunden har fått. Budet står på linjen under. Er det travelt, trykk klokka på kortet.', 0);

alle("'Butikken er pauset automatisk · ' + nyeste.kode + ' avlyst · kunden er ikke belastet'", "'Butikken er pauset automatisk · ' + nyeste.kode + ' avlyst · kunden er ikke belastet'", 0);
alle("' ble kansellert og refundert. Kunden fikk beskjed.", "' ble avlyst. Kunden fikk beskjed og er ikke belastet.", 0);
alle("'Kunden får beskjed og ' + this.sum(o) + ' kr refunderes innen 3 dager. Grunnen deles med kunden.'", "'Kunden får beskjed og belastes ikke. Grunnen deles med kunden.'", 0);
alle("a.grunn ? 'Avvis · refunder ' + this.sum(o) + ' kr' : 'Velg en grunn'", "a.grunn ? 'Avvis ordren' : 'Velg en grunn'", 0);
alle("' · ' + this.sum(o) + ' kr refunderes', () =>", "' · kunden belastes ikke', () =>", 0);
