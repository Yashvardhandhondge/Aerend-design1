  // ---- Sporing · Google-realistisk kart (tweaken «Kart») ----
  // Det Google Maps kan vise i appen: flatt kart rett ovenfra med nord opp, ensfargede flater (land, vann, parker, bygninger), veier og navn.
  // Bare kartbildet tegnes her. Kamera, Ægil, boksen, «Sentrer» og tilstandene kommer fra lk* (lkRamme) og er de samme som i det illustrerte kartet.
  gmPaa() { return !/illustr/i.test(String((this.props && this.props.kart) || '')); }
  gmData() {
    if (this._gmD) return this._gmD;
    // Leser en sti (M, L, C med absolutte tall) til punkter, så navn kan skrives langs gaten og bygninger settes langs den
    const les = (d, steg) => {
      const tk = d.match(/[MLCZ]|-?\d+(?:\.\d+)?/g), pts = []; let i = 0, cmd = 'M', x = 0, y = 0;
      while (i < tk.length) {
        if (/[MLCZ]/.test(tk[i])) { cmd = tk[i++]; continue; }
        if (cmd === 'C') { const q = tk.slice(i, i + 6).map(Number); i += 6; const n = Math.max(3, Math.ceil((Math.hypot(q[0] - x, q[1] - y) + Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(q[4] - q[2], q[5] - q[3])) / steg));
          for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; pts.push([u * u * u * x + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t * t * t * q[4], u * u * u * y + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t * t * t * q[5]]); } x = q[4]; y = q[5]; }
        else { const nx = +tk[i], ny = +tk[i + 1]; i += 2; if (cmd === 'M') { pts.push([nx, ny]); cmd = 'L'; } else { const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / steg)); for (let k = 1; k <= n; k++) pts.push([x + (nx - x) * k / n, y + (ny - y) * k / n]); } x = nx; y = ny; }
      }
      return pts;
    };
    const linje = (d) => { const pts = les(d, 1.5), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, len, tot: len[len.length - 1] }; };
    const ved = (Ln, s) => { const L = Ln.len, P = Ln.pts; s = Math.max(0, Math.min(Ln.tot, s)); let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
      const f = (s - L[lo]) / Math.max(1e-6, L[hi] - L[lo]), a = P[Math.max(0, lo - 1)], b = P[Math.min(P.length - 1, hi + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [P[lo][0] + (P[hi][0] - P[lo][0]) * f, P[lo][1] + (P[hi][1] - P[lo][1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    // Bergen sentrum, forenklet: Vågen, Puddefjorden, Lille og Store Lungegårdsvann
    const VANN = ['M150 -14 L248 -14 C258 6 274 26 284 44 C290 56 290 80 285 96 C282 108 278 118 270 126 C264 132 254 134 246 132 C238 128 232 120 226 112 C212 92 196 68 184 50 C172 30 160 8 150 -14 Z',
      'M-14 -14 L62 -14 C56 14 44 44 36 72 C28 104 22 140 22 172 C22 196 28 214 24 236 C20 262 8 290 -14 312 Z',
      'M277.4 283 L259 301.4 L233 301.4 L214.6 283 L214.6 257 L233 238.6 L259 238.6 L277.4 257 Z',
      'M270 434 C276 404 296 384 324 376 C344 370 360 368 376 366 L376 434 Z'];
    // Byparken, ringen rundt Lille Lungegårdsvann, Nygårdsparken, Fjellsiden og en liten park på Nordnes
    const PARK = ['M183.5 211 L212 211 L199 262 L170 262 Z', 'M282.5 285.1 L261.1 306.5 L230.9 306.5 L209.5 285.1 L209.5 254.9 L230.9 233.5 L261.1 233.5 L282.5 254.9 Z',
      'M10 326 C22 318 38 320 43 332 C46 350 44 376 39 394 C32 404 18 404 9 396 Z', 'M356 -14 L376 -14 L376 160 C366 130 360 100 359 70 C358 40 358 14 356 -14 Z', 'M84 122 L104 126 L101 142 L81 138 Z'];
    // Veier: [sti, klasse (3 plass, 2 hovedvei, 1 liten vei), navn]. De fire første følger ruten til budet.
    const VEI = [['M262 -14 C276 14 296 40 300 70 C300 110 280 136 250 150', 2, 'Bryggen'], ['M250 150 C215 166 195 186 180 204', 3, 'Torgallmenningen'], ['M180 204 C165 230 150 244 118 256', 2, 'Vaskerelven'],
      ['M118 256 C88 268 74 300 68 340 C66 356 62 392 58 434', 2, 'Nygårdsgaten'], ['M250 150 C286 156 332 174 376 199', 2, 'Kong Oscars gate'], ['M229 161 L194 300', 2, 'Christies gate'], ['M194 300 C190 330 196 384 206 434', 2, 'Lars Hilles gate'],
      ['M208 136 L180 204 L150 322', 2, 'Olav Kyrres gate'], ['M72.6 317 C120 324 170 322 196 318 C240 314 290 314 320 306 C340 300 358 296 376 292', 2, 'Strømgaten'], ['M270 154 C282 196 288 250 286 312', 2, 'Kaigaten'],
      ['M250 150 C238 140 224 126 214 112 C200 92 182 68 170 46 C160 28 150 8 140 -14', 2, 'Strandkaien'], ['M230.7 160 C212 144 194 116 178 88 C164 62 142 32 118 -14', 2, 'Strandgaten'],
      ['M298 -14 C310 16 328 44 332 72 C334 100 324 132 297 162', 1, 'Øvregaten'], ['M328 -14 C338 20 346 50 348 80 C350 110 342 142 326 174', 1, ''], ['M279 18 L306 8 L334 2', 1, ''], ['M298.5 86 L333 88 L349 92', 1, ''], ['M291 110 L328 120 L346 124', 1, ''],
      ['M279 195 C306 200 340 212 376 228', 1, 'Marken'], ['M285.5 250 C310 250 344 256 376 262', 1, ''], ['M316 169 L308 204 L304 252 L308 309', 1, ''], ['M346 184 L338 216 L336 258 L342 300', 1, ''],
      ['M222.5 188 L277 184', 1, 'Allehelgens gate'], ['M216.5 212 L281 210', 1, 'Rådhusgaten'], ['M250 150 L249 186 L248 211', 1, 'Småstrandgaten'], ['M180 204 L217 208', 1, ''], ['M164.3 266 L202.6 266', 1, ''],
      ['M176 92 L160 150 L146 200 L130 251', 1, 'Markeveien'], ['M152 44.5 L132 110 L116 170 L104 236 L101.8 265.5', 1, 'Teatergaten'], ['M98 -14 L90 46 L82 100 L74 160 L70 204 L68 248 L77 300', 1, 'Klostergaten'],
      ['M72 -14 C66 14 54 46 46 74 C38 106 32 140 32 172 C32 196 38 214 34 238 C32 262 40 284 54 300', 1, 'Nøstegaten'], ['M155 18 L112 40 L78 52 L52 60', 1, ''], ['M170 46 L130 68 L90 82 L45 80', 1, ''],
      ['M192 80 L150 100 L106 114 L62 118 L38 114', 1, ''], ['M214 112 L178 134 L140 150 L96 158 L52 160 L32 162', 1, ''], ['M33 200 L70 204 L108 212 L146 200', 1, ''], ['M34.5 240 L68 248 L103 242 L134 236', 1, ''],
      ['M54 300 L77 300 L120 294 L157 293', 1, 'Welhavens gate'], ['M130 251 L128 294 L126 321.5', 1, ''], ['M54 300 L50 360 L46 434', 1, 'Parkveien'], ['M110 322.5 L104 372 L100 434', 1, 'Fosswinckels gate'], ['M150 322 L148 376 L150 434', 1, 'Allégaten'],
      ['M66 355.5 L106 350 L149 350 L193.5 352', 1, 'Harald Hårfagres gate'], ['M63.7 377.5 L104 372 L148 376 L198 388', 1, 'Olaf Ryes vei'], ['M246 314.5 L244 362 L250 410 L254 434', 1, ''], ['M196.5 368 L244 362 L290 372', 1, ''], ['M320 306 L300 344 L290 372 L276 434', 1, '']];
    // Navn som står i ro: [tekst, type, x, y, vises fra zoom, til zoom]. Bydeler og store steder zoomet ut, steder og parker nærmere.
    const PUNKT = [['Bergen', 'by', 148, 178, 0, 1.6], ['Nordnes', 'bydel', 96, 106, 0, 2.1], ['Sandviken', 'bydel', 322, 13, 0, 2.1], ['Møhlenpris', 'bydel', 38, 280, 0, 2.1], ['Nygårdshøyden', 'bydel', 124, 340, 1.3, 2.6],
      ['Vågen', 'vann', 243, 99, 0, 9], ['Lille\nLungegårdsvann', 'vann', 246, 270, 1.3, 9], ['Store\nLungegårdsvann', 'vann', 326, 404, 1.3, 9], ['Bryggen', 'sted', 332, 34, 0, 2.2], ['Fisketorget', 'sted', 218, 143, 1.3, 9], ['Byparken', 'park', 191, 237, 1.3, 9]];
    const FAM = 'Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif';
    const stil = { by: { font: '500 13.5px ' + FAM, px: 13.5, farge: '#EEF4F5', kant: 3.2, lh: 15, pri: 0 }, bydel: { font: '500 11px ' + FAM, px: 11, farge: '#C4D6DA', kant: 3, lh: 13, pri: 1 },
      vann: { font: 'italic 400 10.5px ' + FAM, px: 10.5, farge: '#86B4C1', kant: 2.6, lh: 12, pri: 2 }, sted: { font: '500 10.5px ' + FAM, px: 10.5, farge: '#DCE8EA', kant: 3, lh: 12, pri: 3 },
      park: { font: '500 10px ' + FAM, px: 10, farge: '#8FD0B2', kant: 3, lh: 12, pri: 3 }, gate2: { font: '400 10px ' + FAM, px: 10, farge: '#DCE8EA', kant: 2.8, lh: 12, pri: 4 }, gate1: { font: '400 9.5px ' + FAM, px: 9.5, farge: '#C9DADD', kant: 2.6, lh: 12, pri: 5 } };
    const HB = { 1: 1.6, 2: 2.3, 3: 3.4 }, veier = VEI.map(v => ({ d: v[0], k: v[1], n: v[2], hb: HB[v[1]], l: linje(v[0]), p: new Path2D(v[0]) }));
    const samle = (liste) => { const p = new Path2D(); liste.forEach(d => p.addPath(new Path2D(d))); return p; };
    // Bygninger: flate grunnflater langs gatene. Et rutenett holder dem unna vann, parker, veier og hverandre.
    const MG = 16, MS = 2, mw = (362 + 2 * MG) * MS, mh = (420 + 2 * MG) * MS, mc = document.createElement('canvas'); mc.width = mw; mc.height = mh;
    const mx = mc.getContext('2d', { willReadFrequently: true }); mx.setTransform(MS, 0, 0, MS, MG * MS, MG * MS); mx.fillStyle = '#fff'; mx.strokeStyle = '#fff'; mx.lineJoin = 'round'; mx.lineCap = 'round';
    VANN.forEach(d => { const p = new Path2D(d); mx.fill(p); mx.lineWidth = 9; mx.stroke(p); }); PARK.forEach(d => { const p = new Path2D(d); mx.fill(p); mx.lineWidth = 3; mx.stroke(p); });
    veier.forEach(v => { mx.lineWidth = 2 * v.hb; mx.stroke(v.p); });
    const im = mx.getImageData(0, 0, mw, mh).data, G = new Uint8Array(mw * mh); for (let i = 0; i < G.length; i++) G[i] = im[i * 4] > 60 ? 1 : 0;
    const rekt = (cx, cy, tx, ty, hl, hw, merk) => {
      const ex = Math.abs(tx) * hl + Math.abs(ty) * hw + 1, ey = Math.abs(ty) * hl + Math.abs(tx) * hw + 1;
      const x0 = Math.floor((cx - ex + MG) * MS), x1 = Math.ceil((cx + ex + MG) * MS), y0 = Math.floor((cy - ey + MG) * MS), y1 = Math.ceil((cy + ey + MG) * MS);
      if (x0 < 0 || y0 < 0 || x1 >= mw || y1 >= mh) return false;
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const px = xx / MS - MG - cx, py = yy / MS - MG - cy;
        if (Math.abs(px * tx + py * ty) <= hl + .8 && Math.abs(py * tx - px * ty) <= hw + .8) { if (merk) G[yy * mw + xx] = 1; else if (G[yy * mw + xx]) return false; } }
      return true;
    };
    let fro = 20261124; const rnd = () => { fro = fro + 0x6D2B79F5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const bygg = new Path2D(), hus = (cx, cy, tx, ty, hl, hw) => { if (!rekt(cx, cy, tx, ty, hl, hw, false)) return false; rekt(cx, cy, tx, ty, hl, hw, true); const ax = tx * hl, ay = ty * hl, bx = -ty * hw, by = tx * hw;
      bygg.moveTo(cx - ax - bx, cy - ay - by); bygg.lineTo(cx + ax - bx, cy + ay - by); bygg.lineTo(cx + ax + bx, cy + ay + by); bygg.lineTo(cx - ax + bx, cy - ay + by); bygg.closePath(); return true; };
    // Bryggen: lange, smale gårder på tvers av kaien
    for (let s = 30; s < 112; s += 5.4) { const q = ved(veier[0].l, s), o = veier[0].hb + 1.9 + 11; hus(q[0] + q[3] * o, q[1] - q[2] * o, q[3], -q[2], 11, 1.9); }
    veier.forEach(v => { [1, -1].forEach(side => { let s = 2 + rnd() * 4;
      while (s < v.l.tot - 4) { const lb = 7 + rnd() * 11, db = (v.k === 1 ? 6 : 8) + rnd() * 5, q = ved(v.l, s + lb / 2), o = v.hb + 1.9 + db / 2, cx = q[0] + q[3] * side * o, cy = q[1] - q[2] * side * o;
        if (cx > -8 && cx < 370 && cy > -8 && cy < 428 && hus(cx, cy, q[2], q[3], lb / 2, db / 2)) s += lb + (rnd() < .14 ? 3.5 : 1); else s += 2.5; } }); });
    // Navn: de som står i ro, og de som skrives langs gaten (ett sted per ca. 500 m, så lange gater kan ha navnet flere ganger)
    const navn = []; mx.setTransform(1, 0, 0, 1, 0, 0);
    PUNKT.forEach(p => { const tl = p[0].split('\n'), S = stil[p[1]]; mx.font = S.font; navn.push({ t: p[0], tl, k: p[1], x: p[2], y: p[3], z0: p[4], z1: p[5], w: Math.max.apply(null, tl.map(s => mx.measureText(s).width)), h: tl.length * S.lh, pri: S.pri, a: 0, mal: 0 }); });
    const langs = (t, k, Ln, z0, ant) => { mx.font = stil[k].font; const tg = Array.from(t), cw = tg.map(ch => mx.measureText(ch).width + .35), w = cw.reduce((a, b) => a + b, 0), n = ant || Math.max(1, Math.round(Ln.tot / 105));
      for (let j = 0; j < n; j++) navn.push({ t, tg, k, Ln, sA: Ln.tot * (j + .5) / n, cw, w, z0, z1: 9, pri: stil[k].pri + Math.abs(j - (n - 1) / 2) * .01, a: 0, mal: 0 }); };
    langs('Puddefjorden', 'vann', linje('M9 250 C11 200 9 150 15 110 C21 70 31 40 43 8'), 0, 1);
    veier.forEach(v => { if (v.n) langs(v.n, v.k === 1 ? 'gate1' : 'gate2', v.l, v.k === 3 ? 1.3 : v.k === 2 ? 1.6 : 2.2); });
    navn.forEach((N, i) => { N.i = i; });
    const pick = (k) => { const p = new Path2D(); veier.forEach(v => { if (v.k === k) p.addPath(v.p); }); return p; };
    return (this._gmD = { vann: samle(VANN), park: samle(PARK), liten: pick(1), hoved: pick(2), plass: pick(3), bygg, navn, stil, ved });
  }
  gmInit(c) {
    c._sp = { feil: true };
    let x = null; try { x = c.getContext('2d', { alpha: false }); } catch (e) {}
    if (!x) return;
    const lag = () => document.createElement('canvas');
    c._sp = { gl: { getExtension: () => null }, gm: true, x, D: this.gmData(), bunn: lag(), navn: lag(), bN: '', nN: '', sist: '' };
  }
  // Én gang per ramme: kartbunnen tegnes bare på nytt når kameraet flytter seg, navnene bare når de bytter plass eller toner.
  gmTegn(c) {
    const g = c._sp, D = g.D, x = g.x, dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1)), W = Math.round(362 * dpr), H = Math.round(420 * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; g.bunn.width = g.navn.width = W; g.bunn.height = g.navn.height = H; g.bN = g.nN = g.sist = ''; }
    const LK = this.lkRamme(c), K = this._lk, R = this.lkRute(), z = LK.z, n = performance.now(), kort = c.parentNode;
    const ck = LK.x.toFixed(2) + '|' + LK.y.toFixed(2) + '|' + z.toFixed(3);
    // Kartlogoen og rettighetene skal aldri dekkes: de flytter seg opp når «Budet er her» eller arket ligger over kartet
    if (kort && n - (g.mT || 0) > 400) { g.mT = n; const lg = kort.querySelector('[data-gm-logo]');
      if (lg) { const kr = kort.getBoundingClientRect(), sk = (kr.width / 362) || 1, dk = kort.querySelector('[data-gm-doer]'), ark = document.querySelector('[data-sp-ark]'); let opp = dk ? dk.offsetHeight + 8 : 0;
        if (ark) { const ar = ark.getBoundingClientRect(); if (ar.height > 0 && ar.top < kr.bottom) opp = Math.max(opp, (kr.bottom - ar.top) / sk - 4); }
        opp = Math.round(Math.max(0, Math.min(330, opp))); if (opp !== g.opp) { g.opp = opp; lg.style.transform = 'translate3d(0,' + (-opp) + 'px,0)'; } } }
    if (ck !== g.bN) { g.bN = ck; this.gmBunn(g, LK, dpr); }
    if (ck !== g.nK || n - (g.nT || 0) > 200) { g.nK = ck; g.nT = n; this.gmPlasser(c, g, LK, K, R); }
    const dt = Math.min(.1, (n - (g.t0 || n)) / 1000); g.t0 = n; let sig = ck;
    for (let i = 0; i < D.navn.length; i++) { const N = D.navn[i]; if (N.a !== N.mal) { N.a += (N.mal - N.a) * Math.min(1, dt * 9); if (Math.abs(N.a - N.mal) < .05) N.a = N.mal; } if (N.a > 0) sig += '|' + i + ':' + N.a.toFixed(2); }
    if (sig !== g.nN) { g.nN = sig; this.gmNavn(g, LK, dpr); }
    const sD = LK.prog < 0 ? 0 : Math.min(R.tot, LK.prog * R.tot), fs = sig + '#' + (sD * z).toFixed(1);
    if (fs === g.sist) return; g.sist = fs;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(g.bunn, 0, 0);
    // Ruten (vår egen, oppå kartet): glød med runde ender og en bredere, svak linje under. Bak Ægil er den tynn og svak.
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (181 - LK.x * z), dpr * (210 - LK.y * z)); x.lineCap = 'round'; x.lineJoin = 'round';
    const P = R.pts, Ls = R.lens, pk = this.lkPkt(sD); let lo = 0, hi = Ls.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Ls[m] <= sD) lo = m; else hi = m; }
    if (sD > .5) { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (let i = 1; i < hi; i++) x.lineTo(P[i][0], P[i][1]); x.lineTo(pk.x, pk.y); x.strokeStyle = 'rgba(242,109,61,.42)'; x.lineWidth = 2.4 / z; x.stroke(); }
    if (sD < R.tot - .5) { x.beginPath(); x.moveTo(pk.x, pk.y); for (let i = hi; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.strokeStyle = 'rgba(242,109,61,.26)'; x.lineWidth = 12 / z; x.stroke(); x.strokeStyle = '#F26D3D'; x.lineWidth = 5 / z; x.stroke(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(g.navn, 0, 0);
  }
  // Kartbunnen i fjordstilen: land, parker, vann, veier og (fra bydelsnivå) bygninger. Bare flater og linjer, ingenting som beveger seg.
  gmBunn(g, LK, dpr) {
    const x = g.bx || (g.bx = g.bunn.getContext('2d', { alpha: false })), D = g.D, z = LK.z, b = Math.pow(z, .72) / z;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#1E4651'; x.fillRect(0, 0, g.bunn.width, g.bunn.height);
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (181 - LK.x * z), dpr * (210 - LK.y * z)); x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = '#1F5548'; x.fill(D.park); x.fillStyle = '#16363F'; x.fill(D.vann);
    const ba = Math.max(0, Math.min(1, (z - 1.45) / .3));
    if (ba > 0) { x.globalAlpha = ba; x.fillStyle = '#24505C'; x.fill(D.bygg); x.strokeStyle = 'rgba(17,46,55,.55)'; x.lineWidth = .7 / z; x.stroke(D.bygg); x.globalAlpha = 1; }
    x.strokeStyle = '#2C5E6B'; x.lineWidth = 2.8 * b; x.stroke(D.liten);
    x.strokeStyle = 'rgba(20,52,62,.75)'; x.lineWidth = 4.4 * b + 1.6 / z; x.stroke(D.hoved); x.lineWidth = 7 * b + 1.6 / z; x.stroke(D.plass);
    x.strokeStyle = '#3A7381'; x.lineWidth = 4.4 * b; x.stroke(D.hoved); x.lineWidth = 7 * b; x.stroke(D.plass);
  }
  // Bokstavene til et navn langs gaten, i skjermpunkter. Samme størrelse på skjermen uansett zoom.
  gmGlyf(N, LK) {
    const z = LK.z, half = N.w / 2 / z; if (N.sA - half < 1 || N.sA + half > N.Ln.tot - 1) return null;
    const ved = this._gmD.ved, m = ved(N.Ln, N.sA), mx = (m[0] - LK.x) * z + 181, my = (m[1] - LK.y) * z + 210; if (mx < -60 || mx > 422 || my < -60 || my > 480) return null;
    const a0 = ved(N.Ln, N.sA - half), a1 = ved(N.Ln, N.sA + half); if (a0[2] * a1[2] + a0[3] * a1[3] < .7) return null;
    const snu = m[2] < 0, ut = []; let acc = 0;
    for (let i = 0; i < N.tg.length; i++) { const off = (acc + N.cw[i] / 2 - N.w / 2) / z; acc += N.cw[i]; const q = ved(N.Ln, N.sA + (snu ? -off : off));
      ut.push([N.tg[i], (q[0] - LK.x) * z + 181, (q[1] - LK.y) * z + 210, Math.atan2(q[3], q[2]) + (snu ? Math.PI : 0)]); }
    return ut;
  }
  // Hvilke navn som vises: etter zoom og rang, aldri oppå hverandre, og aldri oppå Ægil, boksen, nålene, ruten foran Ægil eller kartlogoen.
  gmPlasser(c, g, LK, K, R) {
    const D = g.D, z = LK.z, SX = (x) => (x - LK.x) * z + 181, SY = (y) => (y - LK.y) * z + 210, kort = c.parentNode, tatt = [];
    if (K) { const pk = this.lkPkt(K.sD), ax = SX(pk.x), ay = SY(pk.y); tatt.push([ax - 36, ay - 70, ax + 36, ay + 14]);
      for (let s = K.sD; s <= R.tot; s += 7 / z) { const q = this.lkPkt(s), X = SX(q.x), Y = SY(q.y); if (X > -8 && X < 370 && Y > -8 && Y < 428) tatt.push([X - 5, Y - 5, X + 5, Y + 5]); } }
    if (kort && kort.querySelectorAll) { const kr = kort.getBoundingClientRect(), sk = (kr.width / 362) || 1;
      Array.from(kort.querySelectorAll('[data-gm-hind],[data-lk-boks]')).concat(Array.from(document.querySelectorAll('[data-gm-topp] > *'))).forEach(el => { if (el.style.opacity === '0') return; const r = el.getBoundingClientRect(); if (r.width > 0) tatt.push([(r.left - kr.left) / sk - 3, (r.top - kr.top) / sk - 3, (r.right - kr.left) / sk + 3, (r.bottom - kr.top) / sk + 3]); }); }
    const fri = (r) => { for (let i = 0; i < tatt.length; i++) { const o = tatt[i]; if (r[2] > o[0] && r[0] < o[2] && r[3] > o[1] && r[1] < o[3]) return false; } return true; };
    const inne = (r) => r[0] >= 4 && r[1] >= 4 && r[2] <= 358 && r[3] <= 416, satt = {};
    D.navn.slice().sort((a, b) => (a.pri - b.pri) || ((b.a > .5) - (a.a > .5)) || (a.i - b.i)).forEach(N => {
      N.mal = 0; if (z < N.z0 - .001 || z > N.z1) return; let rs;
      if (N.Ln) { const gl = this.gmGlyf(N, LK); if (!gl) return; const hs = D.stil[N.k].px * .56, m = gl[gl.length >> 1], f = satt[N.t]; if (f && f.some(p => Math.hypot(p[0] - m[1], p[1] - m[2]) < 190)) return;
        rs = gl.map(q => [q[1] - hs, q[2] - hs, q[1] + hs, q[2] + hs]); if (!rs.every(r => inne(r) && fri(r))) return; (satt[N.t] = f || []).push([m[1], m[2]]); }
      else { const sx = SX(N.x), sy = SY(N.y), hw = N.w / 2 + 3, hh = N.h / 2 + 2; rs = [[sx - hw, sy - hh, sx + hw, sy + hh]]; if (!inne(rs[0]) || !fri(rs[0])) return; }
      N.mal = 1; rs.forEach(r => tatt.push(r)); });
  }
  // Navnene: ren tekst med mørk kant i en nøytral skrift (appen kan ikke velge skrift på kartets navn), aldri brikker.
  gmNavn(g, LK, dpr) {
    const x = g.nx || (g.nx = g.navn.getContext('2d')), D = g.D, z = LK.z;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, g.navn.width, g.navn.height); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(11,34,42,.92)';
    D.navn.forEach(N => { if (N.a <= 0) return; const S = D.stil[N.k]; x.globalAlpha = N.a; x.font = S.font; x.lineWidth = S.kant; x.fillStyle = S.farge;
      if (N.Ln) { const gl = this.gmGlyf(N, LK); if (!gl) return;
        for (let pass = 0; pass < 2; pass++) gl.forEach(q => { const cs = Math.cos(q[3]) * dpr, sn = Math.sin(q[3]) * dpr; x.setTransform(cs, sn, -sn, cs, q[1] * dpr, q[2] * dpr); if (pass) x.fillText(q[0], 0, 0); else x.strokeText(q[0], 0, 0); }); }
      else { x.setTransform(dpr, 0, 0, dpr, 0, 0); const sx = (N.x - LK.x) * z + 181, sy = (N.y - LK.y) * z + 210; N.tl.forEach((ln, i) => { const yy = sy + (i - (N.tl.length - 1) / 2) * S.lh; x.strokeText(ln, sx, yy); x.fillText(ln, sx, yy); }); } });
    x.globalAlpha = 1;
  }
