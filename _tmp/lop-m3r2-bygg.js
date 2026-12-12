
const src = await readFile('_tmp/lop-for-m3r2.txt');
const A = JSON.parse(await readFile('_tmp/lop-m3r2-a.json')), B = JSON.parse(await readFile('_tmp/lop-m3r2-b.json'));
let L = src.split('\n');
const idx = (pre, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.startsWith(pre)); if (i < 0) throw new Error('fant ikke: ' + pre); return i; };
const blokk = (a, b, ny) => { const i = idx(a), j = idx(b, i + 1); L.splice(i, j - i, ...(ny ? ny.replace(/\n$/, '').split('\n') : [])); };
const rep = (find, ny, fra) => { let n = 0, at = -1; L.forEach((l, i) => { if ((fra == null || i > fra) && l.includes(find)) { n++; at = i; } }); if (fra != null) { at = L.findIndex((l, i) => i > fra && l.includes(find)); n = at < 0 ? 0 : 1; } if (n !== 1) throw new Error('rep ' + n + ' treff: ' + find.slice(0, 90)); L[at] = L[at].split(find).join(ny); };
const foran = (pre, ny) => { const i = idx(pre); L.splice(i, 0, ...ny.replace(/\n$/, '').split('\n')); };
{ const i = idx('  FS = ['), j = L.findIndex((l, k) => k > i && l === '  ];'); let a = i; if (L[i - 1].startsWith('  // Vannet')) a = i - 1; L.splice(a, j - a + 1, ...A.fs.replace(/\n$/, '').split('\n')); }
blokk('  glInit() {', '  // Atlaset bakes', A.glInit);
{ const i = idx('  FTP = '); L.splice(i + 1, 0, ...A.felter.replace(/\n$/, '').split('\n')); }
{ const vi = idx('  vann2d('); let vj = vi + 1; while (!/^  [a-zA-Z_$\/]/.test(L[vj])) vj++; var V2 = L.slice(vi, vj).join('\n'); }
blokk('  glTegn(', '  // Scenen: samme kamera', A.glTegn + A.kai);
if (!L.some(l => l.startsWith('  vann2d('))) { const ti = idx('  tegn2d(al) {'); L.splice(ti, 0, ...V2.split('\n')); }
{ const i = idx('    this._atN = n;'); L.splice(i, 0, ...B.atlas.replace(/\n$/, '').split('\n')); }
blokk('  // Scenen: samme kamera', '  skyggeGL(', B.tegnGL);
foran('  skyggeGL(', B.metoder);
rep("if (!M[o.id]) { M[o.id] = 1; this.plask(x, yT, 14, false); }", "if (!M[o.id]) { M[o.id] = 1; this.plask(x, yT, 14, false); this.stpKo(A.ringS, x, yT, 44, 2.6, .7); this.stpKo(A.prikk, x, yT, 22, 1.4, .6); this.ripNy(x, yT, .9); }", idx('  maakeGL('));
rep("    this.spr(A.skrog, x, y, sc, sc, rot, 1, 1, 1, a);", "    this.spr(A.skrog, x, y, sc, sc, rot, 1, 1, 1, a);\n    if (this._lysP && !dod) { const lx = x - 2.0 * s * u, ly = y + 2.0 * c * u; this.spr(A.glod, lx, ly, .9 * sc, .9 * sc, 0, 1, .84, .55, -.8 * a); this.spr(A.prikk, lx, ly, .14 * sc, .14 * sc, 0, 1, .96, .82, a); }");
rep("    const md = this._modus;", "    const md = this._modus; this._dtf = el / 16.6667;\n    if (md === 'ov') { const ferdig = this.ovSteg(now); this.fxSteg(this._dtf); this.tegn(0);\n      if (ferdig) { this._modus = 'ovV'; const E = this._ovEl; if (E) for (let i = 0; i < E.length; i++) if (E[i]) E[i].style.clipPath = ''; this.setState({ skjerm: 'spill', pause: null, ark: null }, () => { this._ovAktiv = false; this._hudE = null; this.hudForbered(); this._modus = 'spill'; this._sist = performance.now(); this._akk = 0; this._runT0 = performance.now(); this.pop('Sett seil!', '#FFFFFF'); }); }\n      this.ytelseRamme(el, t0, false); return; }\n    if (md === 'ovV') { this.tegn(0); return; }");
rep("this.plask(x, y, 36, true); this._rist = 0; }", "this.plask(x, y, 36, true); this._rist = 0; const A = this._A; if (A) { this.stpKo(A.ringS, x, y, 80, 5, .9); this.stpKo(A.prikk, x, y, 46, 3, 1); } this.ripNy(x, y, 1.2); }");
rep("    if (!this.kanStarte()) return;", "    if (!this.kanStarte() || this._ovAktiv) return;\n    const ovOk = this.state.skjerm === 'start' && !this.state.ark && !this._rolig && !this._c2d && !!(this._G && this._G.kai) && this.ovStart();");
rep("    this.setState({ skjerm: 'spill', pause: null, ark: null }, () => { this.start(); this.pop('Sett seil!', '#FFFFFF'); });", "    this._stq = []; this._rip = []; this._bRipT = 0;\n    if (ovOk) { this._ovAktiv = true; this.kjor('ov'); return; }\n    this.setState({ skjerm: 'spill', pause: null, ark: null }, () => { this.start(); this.pop('Sett seil!', '#FFFFFF'); });");
rep("  byttet(S, l0) { this.vib(6);", "  byttet(S, l0) { { const A = this._A, bx = this._bx || 195, by = this._byy || 600, sd = l0 < S.lane ? -1 : 1, mz = this._zm || 15; if (A) this.stpKo(A.prikk, bx + sd * 1.3 * mz, by, 18, 2, .45); this.ripNy(bx + sd * mz, by, .35); } this.vib(6);");
rep("if (t === 'kasse') { this.gnist(x, y - 22, 8, this.GN_KASSE);", "if (t === 'kasse') { if (this._A) this.stpKo(this._A.ringS, x, y - 20, 34, 2.2, .55); this.ripNy(x, y - 20, .5); this.gnist(x, y - 22, 8, this.GN_KASSE);");
rep("else if (t === 'vest') { this._vestT = 0; this._mVis = 0;", "else if (t === 'vest') { if (this._A) this.stpKo(this._A.ringS, x, y, 60, 4, .8); this.ripNy(x, y, .9); this._vestT = 0; this._mVis = 0;");
{ const i = L.findIndex(l => l.startsWith('<script type="text/x-dc" data-dc-script')); const m = L[i].match(/data-props="([^"]*)"/); const un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), es = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const P = JSON.parse(un(m[1])); P.vaer = { editor: null, tsType: "'regn' | 'sol' | 'solnedgang' | 'natt' | 'snø'" }; L[i] = L[i].replace(m[0], () => 'data-props="' + es(JSON.stringify(P)) + '"'); }
const ut = L.join('\n'); const a = ut.indexOf('class Component extends DCLogic'), b = ut.indexOf('</script>', a); new Function('DCLogic', 'React', ut.slice(a, b) + '\nreturn Component;');
return ut;
