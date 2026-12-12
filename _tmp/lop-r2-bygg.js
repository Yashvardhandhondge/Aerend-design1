
const src = await readFile('_tmp/lop-for-r2.txt');
const K = JSON.parse(await readFile('_tmp/lop-r2-a.json')), V = await readFile('_tmp/lop-r2-b.txt'), M = JSON.parse(await readFile('_tmp/lop-r2-mal.json'));
let L = src.split('\n');
const idx = (pre, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.startsWith(pre)); if (i < 0) throw new Error('fant ikke: ' + pre); return i; };
const inkl = (s, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.includes(s)); if (i < 0) throw new Error('fant ikke (inkl): ' + s.slice(0, 80)); return i; };
const blokk = (a, b, ny) => { const i = idx(a), j = idx(b, i + 1); L.splice(i, j - i, ...ny.replace(/\n$/, '').split('\n')); };
const rep = (find, ny) => { let n = 0, at = -1; L.forEach((l, i) => { if (l.includes(find)) { n++; at = i; } }); if (n !== 1) throw new Error('rep ' + n + ' treff: ' + find.slice(0, 80)); L[at] = L[at].split(find).join(ny); };
const linje = (pre, ny) => { const i = idx(pre); L.splice(i, 1, ...ny.split('\n')); };

// ---------- mal
{ const i = idx('  <sc-if value="{{ erStart }}" hint-placeholder-val="{{ true }}">'); L.splice(i + 1, 0, M.pyntChip); }
rep('box-shadow:inset 0 1px 0 rgba(255,255,255,.06);" data-screen-label="Sjøkortet">', 'box-shadow:inset 0 1px 0 rgba(255,255,255,.06);cursor:pointer;" data-screen-label="Sjøkortet" onClick="{{ apneKart }}" role="button" aria-label="Åpne sjøkortet i full skjerm">');
rep('<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ kartTx }}</span></div>', '<span style="min-width:0;display:flex;align-items:center;gap:6px;"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ kartTx }}</span>' + M.utvid + '</span></div>');
rep('border:1px solid rgba(255,255,255,.1);" data-screen-label="Sjøkortet · seilasen">', 'border:1px solid rgba(255,255,255,.1);cursor:pointer;" data-screen-label="Sjøkortet · seilasen" onClick="{{ apneKart }}" role="button" aria-label="Åpne sjøkortet i full skjerm">');
rep('<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ sKartTx }}</span></div>', '<span style="min-width:0;display:flex;align-items:center;gap:6px;"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ sKartTx }}</span>' + M.utvid + '</span></div>');
{ const i = inkl('data-screen-label="Poeng for bestillingen"'); L.splice(i + 1, 0, M.nyttMerke); }
rep('<span style="min-width:0;flex:1;font-size:14px;font-weight:800;">{{ sPlassTx }}</span>', M.plassRad);
for (const [list, ny] of [['sMerker', M.merkeS], ['merker', M.merkeU]]) { const i = inkl('<sc-for list="{{ ' + list + ' }}" as="k"'), j = L.findIndex((l, k) => k > i && l.trim() === '</sc-for>' && l.indexOf('</sc-for>') === L[i].indexOf('<sc-for')); if (j < 0) throw new Error('slutt på ' + list); L.splice(i, j - i + 1, ...ny.split('\n')); }
{ const i = inkl('<div style="margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.2);">'); L.splice(i + 1, 0, M.rivalRad); }
{ const i = idx('  <sc-if value="{{ arkVilkar }}"'); L.splice(i, 0, ...M.arker.replace(/\n$/, '').split('\n')); }

// ---------- logikk
rep('aRef = React.createRef(); k2Ref = React.createRef();', 'aRef = React.createRef(); k2Ref = React.createRef(); ksRef = React.createRef(); kfRef = React.createRef();');
rep("LAGER = 'aerend.lopet.v1'", "LAGER = 'aerend.lopet.v2'");
linje('  MERKER = [', K.merker);
{ const i = inkl("    'Resultater fra avbestilte ordrer og avviste seilaser fjernes.',"); L.splice(i, 0, "    'Merkene gir ikke poeng. Første gang du tar et merke, låser det opp pynt til båten. Tar du det igjen en senere uke, får merket en stjerne. Pynt påvirker aldri spillet.',"); }
linje('  lager() {', K.lager);
rep('lagerSett(p) { const o', 'lagerSett(p) { this._pyntV = null; const o');
{ const i = idx('  ses() {'); L[i] = L[i].split('pb: false, vest: false }').join('pb: false, vest: false, rad: 0 }'); }
rep('S.vest = 0; S.maal = 0; S.vestBrukt = true; S.immun = 60;', 'if (!S.vestBrukt) S.vestD = S.d; S.vest = 0; S.maal = 0; S.vestBrukt = true; S.immun = 60;');
rep("const tett = this.props.tetthet || 'Normal', key = this.UKE + '|' + tett;", "const tett = this.props.tetthet || 'Normal', key = this.UKE + '|' + tett + '|lm';");
{ const i = inkl('    window.__aeLopLed = L; return L;'); L.splice(i, 0, ...K.lm.split('\n')); }
linje('    this._sky = ((this.props.spokelse', K.settSky);
linje('    const G = this._sky; if (G && !G.S.slutt)', K.etterSky);
linje('      const G = this._sky; if (G) { const Q = G.S;', K.tegnSky);
linje('      this.tFlagg(g, w * .1, Y((this._flaggBest', K.flagg);
{ const i = inkl('const it = L.it, dod = this._dod || 0;'); L.splice(i + 1, 0, K.tegnLm); }
{ const i = idx('  // Skyggen: '); L.splice(i, 1); }
linje('  tSkygge(g, x, y, m) {', K.tSkygge);
{ const i = idx('  tVrak(g, x, y) {'); L.splice(i, 1); }
linje("    if (niv === 'Sølv') {", K.vimpel);
{ const i = inkl("const q = g.createLinearGradient(0, .33, 0, .45); q.addColorStop(0, '#EBC08A');"), j = L.findIndex((l, k) => k > i && l === '    }'); L.splice(j + 1, 0, ...K.figur.split('\n')); }
rep("uDod,uKau;',", "uDod,uKau,uKjA;uniform vec3 uKj;',");
rep("foam=0.,sk=0.;'", "foam=0.,sk=0.,wk=0.;'");
rep("'  foam+=(arm*ss(", "'  wk=(arm*ss(");
rep("' col*=1.-.34*sk;col=mix(col,uC5,clamp(foam,0.,1.)*.9);',", "' col*=1.-.34*sk;col=mix(col,uC5,clamp(foam+wk*(1.-uKjA),0.,1.)*.9);col=mix(col,uKj,clamp(wk,0.,1.)*.92*uKjA);',");
rep("'uKau', 'uTr'", "'uKau', 'uKjA', 'uKj', 'uTr'");
rep('gl.uniform1f(U.uKau, P.kau);', "gl.uniform1f(U.uKau, P.kau); { const kc = this.pynt().kjol; gl.uniform1f(U.uKjA, kc ? 1 : 0); if (kc === 'gull') gl.uniform3f(U.uKj, 1, .83, .43); else gl.uniform3f(U.uKj, .5, .94, .8); }");
blokk('  kartSti(best) {', '  tegnKart(c, stopp) {', K.kartSti);
{ const i = inkl('    const lb = seg[seg.length - 1][1];'); L.splice(i, 0, K.kartRival); }
rep('  startVals(lg, plass) {', '  startVals(lg, plass, rv) {');
rep("plassNr: plass + '.', plassTx: plass <= 3", "plassNr: plass + '.', plassTx: rv ? this.rivalTx(rv, lg.best, true) : plass <= 3");
blokk('  merkeVals(si, mk, lg) {', '  renderVals() {', V);
blokk('  rundeSlutt(grunn) {', '  tellOpp(m) {', K.rundeSlutt);
rep("this.tegnKart(this.k2Ref.current, { m: si.dM, l: si.lane }); }", "this.tegnKart(this.k2Ref.current, { m: si.dM, l: si.lane }); if (this.state.ark === 'kart') this.tegnStorKart(); }");
rep('    const mk = lg.merker || {};', '    const mk = lg.merker || {}, rv = (pr.rival ?? true) ? this.rival(lg.best) : null;');
rep("...this.startVals(lg, plass), merker: this.merkeVals(null, mk, lg), merkeTx: this.MERKER.filter(x => mk[x[0]]).length + ' av ' + this.MERKER.length,", "...this.startVals(lg, plass, rv), merker: this.merkeVals(null, mk, lg), merkeTx: this.ukeM().filter(x => mk[x[0]]).length + ' av 3',");
rep("arkListe: st.ark === 'liste', arkVilkar: st.ark === 'vilkar',", "arkListe: st.ark === 'liste', arkVilkar: st.ark === 'vilkar', arkKart: st.ark === 'kart', arkPynt: st.ark === 'pynt',\n      apneKart: () => { this._ksSatt = false; this.setState({ ark: 'kart' }); }, apnePynt: () => this.setState({ ark: 'pynt' }), ksRef: this.ksRef, kfRef: this.kfRef, pyntGrupper: this.pyntVals(lg),");
rep('...this.sluttVals(si, ses, lg, mk, opp),', '...this.sluttVals(si, ses, lg, mk, opp, rv),');
rep('lRader, lMegUtenfor: !iTopp,', "rivalVis: !!rv, rivalTx: rv ? this.rivalTx(rv, lg.best) : '', rivalUtenfor: !!rv && !iTopp && !rv.bak && rv.pl > 10, rivalPl: rv ? rv.pl + '.' : '', rivalNavn: rv ? rv.navn : '', rivalMTx: rv ? this.tall(rv.m) + ' m' : '',\n      lRader, lMegUtenfor: !iTopp,");
const ut = L.join('\n');
if (/\bMERKER\.length\b/.test(ut.slice(ut.indexOf('class Component')))) log('ADVARSEL: MERKER.length finnes fortsatt');
const a = ut.indexOf('class Component extends DCLogic'), b = ut.indexOf('</script>', a), kode = ut.slice(a, b);
const Comp = new Function('DCLogic', 'React', kode + '\nreturn Component;')(class { setState() {} forceUpdate() {} }, { createRef: () => ({ current: null }) });
window.__aeLopLed = null;
const c = new Comp(); c.props = {}; c.state = c.state || {};
const Ld = c.led(); log('landemerker', JSON.stringify(Ld.lm));
const lg = c.lager(); log('lager', JSON.stringify(lg).slice(0, 300));
const t0 = performance.now(), op = c.opptak(lg); log('opptak', op.inn.length, 'byttes', Math.round(performance.now() - t0) + ' ms');
log('rival 516', JSON.stringify(c.rival(516)), c.rivalTx(c.rival(516), 516, true), '|', c.rivalTx(c.rival(516), 516));
log('rival 1400', JSON.stringify(c.rival(1400)), c.rivalTx(c.rival(1400), 1400));
log('rival 900', JSON.stringify(c.rival(900)));
log('ukeM', c.ukeM().map(x => x[1]).join(', '));
log('merker', JSON.stringify(c.merkeVals(null, {}, lg).map(k => [k.navn, k.under, k.harStj])));
const si = { m: 311, dM: 311, rekord: false, fraRek: 205, grunn: 'treff', hva: 'stokk', lm: c.lmFor(311) ? c.lmFor(311).navn : '', lane: 1, kasser: 9, nm: 3, sek: 30, nye: [{ id: 'torr', navn: 'Tørrskodd', forste: true, stj: 0, pynt: 'Kjølvann i gull' }], plassFor: 31, plass: 31 };
const sv = c.sluttVals(si, c.ses(), lg, {}, 0, c.rival(lg.best)); log('slutt', sv.sHva, '|', sv.sMaal, '|', sv.sNmTittel, '|', sv.sNmTx);
log('pynt', JSON.stringify(c.pyntVals(lg).map(gr => gr.tittel + ': ' + gr.valg.map(v => v.navn + (v.laast ? '(låst)' : '') + (v.valgtVis ? '*' : '')).join(', '))));
window.__aeLopLed = null;
globalThis.__Comp = Comp;
if (!TORR) { await saveFile('Fjordlopet.dc.html', ut); log('lagret', ut.length); }
