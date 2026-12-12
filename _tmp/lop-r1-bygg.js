
const src = await readFile('_tmp/lop-for-mp2.txt');
const D = JSON.parse(await readFile('_tmp/lop-r1-logikk.json')), M = JSON.parse(await readFile('_tmp/lop-r1-mal.json'));
let L = src.split('\n');
const idx = (pre, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.startsWith(pre)); if (i < 0) throw new Error('fant ikke: ' + pre); return i; };
const blokk = (a, b, ny) => { const i = idx(a), j = idx(b, i + 1); L.splice(i, j - i, ...ny.replace(/\n$/, '').split('\n')); };
const rep = (find, ny) => { let n = 0, at = -1; L.forEach((l, i) => { if (l.includes(find)) { n++; at = i; } }); if (n !== 1) throw new Error('rep ' + n + ' treff: ' + find.slice(0, 70)); L[at] = replaceText(L[at], find, ny); };

// ---------- mal
{ const i = idx('  <div onClick="{{ tilSporing }}" role="button" aria-label="Åpne sporing"'), j = idx('  </div>', i);
  L.splice(i, j - i + 1, '  <sc-if value="{{ ikkeSpill }}" hint-placeholder-val="{{ true }}">', ...L.slice(i, j + 1), '  </sc-if>', ...M.smal.split('\n')); }
{ const i = idx('  <sc-if value="{{ erSpill }}" hint-placeholder-val="{{ false }}">', idx('  <sc-if value="{{ erStart }}"')), j = idx('  </sc-if>', i); L.splice(i, j - i + 1, ...M.spill.split('\n')); }
{ const i = idx('      <sc-if value="{{ pKnapper }}" hint-placeholder-val="{{ false }}">'); L.splice(i + 1, 0, ...M.lyd.split('\n')); }
{ const i = idx('  <sc-if value="{{ erSlutt }}" hint-placeholder-val="{{ false }}">'), a = idx('  <sc-if value="{{ arkListe }}"', i); let j = a; while (L[j] !== '  </sc-if>') j--;
  const s0 = L.findIndex((l, k) => k > i && l.includes('data-screen-label="Statistikk"')), s1 = L.findIndex((l, k) => k > s0 && l === '      <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px;">');
  if (s0 < 0 || s1 < 0 || s1 > j) throw new Error('fant ikke statistikk/merker');
  const midt = L.slice(s0, s1);
  L.splice(i, j - i + 1, ...M.sluttTopp.split('\n'), ...midt, ...M.sluttBunn.split('\n')); }

// ---------- logikk
rep("state = { skjerm: 'start', pause: null, ark: null, siste: null };", "state = { skjerm: 'start', pause: null, ark: null, siste: null, lyd: null };");
rep('aRef = React.createRef();', 'aRef = React.createRef(); k2Ref = React.createRef();');
rep("UKE = 47; UKENS = 1318; LAGER = 'aerend.lopet.v1'; MOTOR = 3; BK = 60;", "UKE = 47; UKENS = 1318; LAGER = 'aerend.lopet.v1'; MOTOR = 4; BK = 60; FELT = 8;");
L[idx('  MERKER = [')] = "  MERKER = [['kasse', 'Kassejeger', '40 kasser i løpet av uken', 40, 'uK', ' kasser'], ['nerver', 'Stålnerver', '10 nære på i løpet av uken', 10, 'uN', ' nære på'], ['brygga', 'Bryggevant', '1 000 m seilt i løpet av uken', 1000, 'uM', ' m']];\n  HVA = { boye: 'Bøyen', stokk: 'Tømmerstokken', garn: 'Fiskegarnet', kajakk: 'Kajakken', beffen: 'Beffen', maake: 'Måken' };";
rep('Hver kasse gir 20 m. Løpet', 'Åtte kasser eller «Nære på» gir en redningsvest som tåler ett treff. Løpet');
rep("o = { uke: this.UKE, best: 412, total: (o && o.total) || 6240 }; return o; }", "o = { uke: this.UKE, best: 412, total: (o && o.total) || 6240 }; if (o.uK == null) { o.uK = 22; o.uN = 4; o.uM = 640; } return o; }");
L[idx('  harVest() {')] = "  harVest() { const n = this.props.nivaa || 'Bronse'; return (n === 'Gull' || n === 'Platina') && !(this.ses().brukt > 0); }\n  // Måleren ved start: Gull og Platina starter bestillingens første seilas med full måler (redningsvest).\n  maal0() { return Math.max(this.harVest() ? this.FELT : 0, Math.max(0, Math.min(this.FELT, Math.round(this.props.maalerStart ?? 0)))); }\n  motorKey() { return this.MOTOR + (this.props.tetthet || 'Normal').charAt(0); }";
blokk('  led() {', '  beffenX(', D.led);
rep('treff(L, tk, d, occ, i0, s) {', 'treff(L, tk, d, occ, i0, s, bev) {');
rep('e = s ? 1500 : 0;', 'e = s ? 1000 : 0;');
{ const i = idx('      const t = o.t;', idx('  treff(L, tk')); L[i] = "      const t = o.t; if (bev && t !== 'beffen' && t !== 'maake') continue;"; }
{ const i = idx('  // Validatoren seiler alle mulige veier'), j = idx('  // ---------- simulering', i); L.splice(i, j - i, ...D.ledSjekk.split('\n')); }
blokk('  simNy(', '  // ---------- spillflyt', D.sim + '\n');
blokk('  settSeil = () => {', '  start() {', D.settSeil);
blokk('  loop = (now) => {', '  nesteTx(S) {', D.loopHud);
blokk('  nesteTx(S) {', '  pop(tx, c) {', D.nesteHend);
blokk('  fxSteg(dt) {', '  pauseNaa(type) {', D.fxSteg);
blokk('  rundeSlutt(grunn) {', '  tellOpp(m) {', D.rundeSlutt);
rep("skjerm: s.skjerm, ark: s.ark }; }", "skjerm: s.skjerm, ark: s.ark, lydP: !!p.lyd, tett: p.tetthet }; }");
rep("this._sim = hv.sim; this._portI = hv.portI; this._flaggBest = hv.fb; this._nm = hv.nm || 0; this._vest0 = hv.v0; this._ko = []; this._fx = []; this._sky = null; this._mk = {};", "this._sim = hv.sim; this._portI = hv.portI; this._flaggBest = hv.fb; this._m0 = hv.m0 || 0; this._rekSagt = !!hv.rek; this._smell = hv.smell || {}; this._ko = []; this._fx = []; this._sky = null; this._mk = {}; this._mVis = hv.sim.maal; this._vestT = hv.sim.vest ? -1 : 0;");
blokk('  componentDidUpdate() {', '  componentWillUnmount() {', D.didUpdate);
rep("window.__aeLopHvil = { sim: S, portI: this._portI, fb: this._flaggBest, nm: this._nm, v0: this._vest0, nr: this.ses().nr };", "window.__aeLopHvil = { sim: S, portI: this._portI, fb: this._flaggBest, m0: this._m0, rek: this._rekSagt, smell: this._smell, nr: this.ses().nr };");
rep("clearInterval(this._tell); if (this._ro) this._ro.disconnect();", "clearInterval(this._tell); if (this._ro) this._ro.disconnect(); try { if (this._ac) this._ac.close(); } catch (e) {}");
L[idx('  tegnAlt() {')] = "  tegnAlt() { if (!this._kjor) this.tegn(0); this.tegnKart(); const si = this.state.siste; if (this.state.skjerm === 'slutt' && si && this.k2Ref.current) this.tegnKart(this.k2Ref.current, { m: si.dM, l: si.lane }); }";
rep("' if(uBaat>0.&&s>0.&&s<24.){float u=s/2.2;", "' float wl=15.+15.*uV;if(uBaat>0.&&s>0.&&s<wl){float u=s/2.2;");
rep("float arm=ss(.75,0.,abs(dx-hb))*ss(24.,2.,s);", "float arm=ss(.75,0.,abs(dx-hb))*ss(wl,2.,s);");
rep("float kj=ss(hb*.85,0.,dx)*ss(8.,0.,s);", "float kj=ss(hb*.85,0.,dx)*ss(6.+6.*uV,0.,s);");
rep("m = this._zm = this._zm ? this._zm + (zm - this._zm) * .06 : zm; }", "m = this._zm = this._zm ? this._zm + (zm - this._zm) * .06 : zm; if (!rolig && this._nmZ) { const u = (performance.now() - this._nmZ) / 200; if (u < 1) m *= 1 + .03 * Math.sin(u * Math.PI); else this._nmZ = 0; } }");
rep("const byy = by - .8 * m; this._bx = bx; this._byy = byy;", "const byy = by - .8 * m; this._bx = bx; this._byy = byy; { const C = this._cam || (this._cam = {}); C.by = by; C.d = d; C.PX = PX; C.LX = LX; C.w = w; C.h = h; }");
rep("if (S && S.slutt && !rolig && (this._rist || 0) < 16)", "if (S && S.slutt && !rolig && !this._frys && (this._rist || 0) < 16)");
rep("g.save(); g.translate(sx, sy); g.lineCap = 'round'; g.lineJoin = 'round';", "g.save(); g.translate(sx, sy); g.lineCap = 'round'; g.lineJoin = 'round';\n    // Svake skumstriper mellom de tre banene. De følger vannet, så farten synes.\n    if (S) { g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 2.2; g.setLineDash([10, 24]); g.lineDashOffset = -((d * PX) % 34); for (const x of [(LX[0] + LX[1]) / 2, (LX[1] + LX[2]) / 2]) { g.beginPath(); g.moveTo(x, -34); g.lineTo(x, h + 34); g.stroke(); } g.setLineDash([]); }");
rep("for (const p of this.PORTER) { const y = Y(p[0] * 1000); if (y > -70 && y < h + 70) this.tPort(g, w, y, p, T); }", "for (let i = 0; i < this.PORTER.length; i++) { const p = this.PORTER[i], y = Y(p[0] * 1000); if (y > -70 && y < h + 70) this.tPort(g, w, y, p, T, !!(this._smell && this._smell[i])); }");
rep("    this.tFx(g, false); g.restore();", "    if (this._glimt) { const u = (performance.now() - this._glimt) / 420; if (u < 1) { g.fillStyle = 'rgba(242,193,78,' + (.4 * (1 - u)).toFixed(3) + ')'; g.fillRect(-20, -20, w + 40, h + 40); } else this._glimt = 0; }\n    const harF = this.tFx(g, 0); g.restore();");
rep("if (topp || this._toppSkitten) { const fo = this.lerret(this.fRef.current, this._dim); if (fo) { fo.g.clearRect(0, 0, fo.w, fo.h); if (topp) this.tFx(fo.g, true); this._toppSkitten = topp; } }", "if (topp || harF || this._toppSkitten) { const fo = this.lerret(this.fRef.current, this._dim); if (fo) { fo.g.clearRect(0, 0, fo.w, fo.h); if (topp || harF) this.tFx(fo.g, 1); this._toppSkitten = topp || harF; } }");
blokk('  tPort(g, w, y, p, T) {', '  tFlagg(', D.tPort);
rep("if (S && S.vest) { g.strokeStyle = 'rgba(127,240,203,.9)'; g.lineWidth = 2; g.setLineDash([5, 6]); g.lineDashOffset = -tk * .5; this.sirkel(g, 0, 0, m * 2.75); g.stroke(); g.setLineDash([]); }", "if (S && S.vest && this._vestT && !dod) this.tVest(g, m, tk);");
{ const i = idx('  tBaat(g, x, y, tilt, tk, S, m, dod) {'); L.splice(i, 0, ...D.tVest.replace(/\n$/, '').split('\n')); }
blokk('  tFx(g, bareKonfetti) {', '  // Banen som er seilt', D.tFx);
rep("bruk = !!(sk && sk.motor === this.MOTOR && sk.inn && sk.inn.length), key = best + '|' + (bruk ? sk.inn.length : 0);", "bruk = !!(sk && sk.motor === this.motorKey() && sk.inn && sk.inn.length), key = best + '|' + this.motorKey() + '|' + (bruk ? sk.inn.length : 0);");
rep("const L = this.led(), S = this.simNy(true), p = []; let i = 0;", "const L = this.led(), S = this.simNy(this.FELT), p = []; let i = 0;");
{ const i = idx('  tegnKart() {'); L[i] = '  tegnKart(c, stopp) {'; if (!L[i + 1].includes('const o = this.lerret(this.kRef.current); if (!o) return;')) throw new Error('tegnKart'); L[i + 1] = replaceText(L[i + 1], 'this.lerret(this.kRef.current)', 'this.lerret(c || this.kRef.current)');
  const j = idx('  startVals(lg, plass) {', i); if (L[j - 1] !== '  }') throw new Error('tegnKart slutt');
  L.splice(j - 1, 0, "    if (stopp && stopp.m < best - 3) { const x = X(stopp.m), y = ly(stopp.l == null ? 1 : stopp.l); g.fillStyle = '#23201D'; this.sirkel(g, x, y, 7.5); g.fill(); g.strokeStyle = '#F5F3EF'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke(); }"); }
blokk('  merkeVals(si, mk) {', '  renderVals() {', D.vals);
rep("kRef: this.kRef, gRef: this.gRef,", "kRef: this.kRef, k2Ref: this.k2Ref, gRef: this.gRef,");
rep("erStart: st.skjerm === 'start', erSpill: st.skjerm === 'spill', erSlutt: st.skjerm === 'slutt',", "erStart: st.skjerm === 'start', erSpill: st.skjerm === 'spill', erSlutt: st.skjerm === 'slutt', ikkeSpill: st.skjerm !== 'spill',\n      felt: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i })), lydPaa: this.lydPaa(), lydAv: !this.lydPaa(), lydBytt: this.lydBytt,");
rep("merker: this.merkeVals(null, mk),", "merker: this.merkeVals(null, mk, lg),");
{ const i = idx("      hPiller: this.PORTER.map("); L.splice(i, 1); }
{ const i = idx('      sOver: '), j = idx('      ...this.sluttVals(', i);
  L.splice(i, j - i + 1, "      sM: this.tall(si.m) + ' m', sRekord: !!si.rekord, sIgjenTx: 'Seil igjen · ' + igjen + ' igjen',", "      sPoeng: poeng > 0 ? '+' + poeng + ' poeng når ærendet er levert' : 'Ingen poeng ennå · Bøye 1 ligger på 200 m',", "      ...this.sluttVals(si, ses, lg, mk, opp),"); }
{ const i = idx('    const nP = this.PORTER.findIndex(x => si.dM < x[0]), nG ='); L[i] = '    const mk = lg.merker || {};'; }
{ const i = L.findIndex(l => l.startsWith('<script type="text/x-dc" data-dc-script')); const m = L[i].match(/data-props="([^"]*)"/); const un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), es = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const P = JSON.parse(un(m[1])), sec = 'Fjordløpet', Q = {};
  for (const k of Object.keys(P)) { Q[k] = P[k]; if (k === 'startSpill') { Q.maalerStart = { editor: 'int', default: 0, min: 0, max: 8, tsType: 'number', section: sec }; Q.tetthet = { editor: 'enum', options: ['Rolig', 'Normal', 'Tett'], default: 'Normal', tsType: 'string', section: sec }; Q.spokelse = { editor: 'boolean', default: true, tsType: 'boolean', section: sec }; Q.rival = { editor: 'boolean', default: true, tsType: 'boolean', section: sec }; Q.lyd = { editor: 'boolean', default: false, tsType: 'boolean', section: sec }; } }
  L[i] = L[i].replace(m[0], () => 'data-props="' + es(JSON.stringify(Q)) + '"'); }
const ut = L.join('\n');
const a = ut.indexOf('class Component extends DCLogic'), b = ut.indexOf('</script>', a), kode = ut.slice(a, b);
const Comp = new Function('DCLogic', 'React', kode + '\nreturn Component;')(class { setState() {} forceUpdate() {} }, { createRef: () => ({ current: null }) });
for (const tett of ['Normal', 'Rolig', 'Tett']) {
  const c = new Comp(); c.props = { tetthet: tett }; c.state = c.state || {}; window.__aeLopLed = null;
  const t0 = performance.now(), Ld = c.led(), ms = Math.round(performance.now() - t0), DT = Ld.DT, tk = Ld.tkFor;
  log('== ' + tett + ': led ms', ms, 'ting', Ld.it.length, 'fjernet', Ld.fjernet, 'rader', Ld.rader.length);
  const typ = {}; for (const o of Ld.it) if (o.d < 1000000) typ[o.t] = (typ[o.t] || 0) + 1; log('0-1000 m', JSON.stringify(typ));
  for (const [x0, x1] of [[0, 200], [200, 500], [500, 700], [700, 1000], [1000, 1500]]) { const k = Ld.it.filter(o => o.t === 'kasse' && o.d >= x0 * 1000 && o.d < x1 * 1000).length, r = Ld.rader.filter(R => DT[R.t] >= x0 * 1000 && DT[R.t] < x1 * 1000); const g = []; for (let i = 1; i < r.length; i++) if (!r[i - 1].pust) g.push(((r[i].t - r[i - 1].t) / 60)); log(x0 + '-' + x1, 'kasser', k, 'rader', r.length, 'sek mellom rader min/snitt/maks', Math.min(...g).toFixed(2), (g.reduce((p, q) => p + q, 0) / g.length).toFixed(2), Math.max(...g).toFixed(2)); }
  { const hT = (o) => o.t === 'maake' ? o.ts + 65 : o.te || tk(o.d), ev = Ld.it.filter(o => o.t !== 'byge' && o.d < 3000000).map(hT).sort((p, q) => p - q); let mx = 0, f = tk(40000); for (const e of ev) { if (e - f > mx) mx = e - f; if (e > f) f = e; } log('lengste tid uten valg etter 40 m (s):', (mx / 60).toFixed(2)); }
  if (tett === 'Normal') log('første rader:', Ld.rader.slice(0, 16).map(R => (DT[R.t] / 1000).toFixed(0) + R.ty + (R.pust ? '|' : '')).join(' '));
  const bot = (grad) => { const S = c.simNy(0); let n = 0; while (!S.slutt && S.d < 3000000 && n++ < 30000) { let dir = 0; if (S.mv === 0) { const fri = (lane) => { for (let k = 1; k <= 60; k++) { const T = S.tk + k; if (c.treff(Ld, T, DT[T], 1 << lane, S.i0, 0) >= 0) return k; } return 99; }; const cur = fri(S.lane); if (cur < grad && cur > 4) { let bv = cur, bl = S.lane; for (const q of [S.lane - 1, S.lane + 1]) if (q >= 0 && q <= 2) { const v = fri(q); if (v > bv) { bv = v; bl = q; } } dir = bl - S.lane; } } c.simSteg(S, dir); } return S; };
  for (const g of [30, 16, 9]) { const S = bot(g); log('bot (bytter ' + g + ' steg før):', Math.floor(S.d / 1000) + ' m', 'kasser', S.kasser, 'nære på', S.nm, 'vest brukt', S.vestBrukt, 'stoppet av', S.avT, 'sek', Math.round(S.tk / 60)); }
}
window.__aeLopLed = null;
if (!TORR) { await saveFile('Fjordlopet.dc.html', ut); log('lagret', ut.length); }
