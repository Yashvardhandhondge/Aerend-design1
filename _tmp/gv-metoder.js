  // ---- Sporing · verdenskart og jordklode (masterprompt «Sporing: verdenskart og jordkloden», spec §8.8) ----
  // Kartet kan zoomes ut fra gate til verden (flatt, Web Mercator, som Google Maps). Kystlinjer og grenser er ekte data (aerend-geo.js, Natural Earth).
  // Zoomer kunden ut én gang til, toner kartet over i jordkloden: Ærends egen tegning (WebGL), uten grenser, navn og kartlogo.
  gmRolig() { if (this._gmRo == null) { try { this._gmRo = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { this._gmRo = false; } } return this._gmRo; }
  // Lokalt kart (362 × 420, 5 m per punkt) er festet til Bergen sentrum. S = punkter per lengdegrad. ZMIN svarer til zoom 2 i Google Maps.
  gmKonst() {
    if (this._gmC) return this._gmC;
    const LON0 = 5.3233, LAT0 = 60.3925, S = 111319.49 * Math.cos(LAT0 * Math.PI / 180) / 5, md = (la) => Math.log(Math.tan(Math.PI / 4 + Math.max(-85.0511, Math.min(85.0511, la)) * Math.PI / 360)) * 180 / Math.PI, M0 = md(LAT0), gz = (n) => 256 * Math.pow(2, n) / (360 * S);
    return (this._gmC = { LON0, LAT0, S, md, M0, X: (lon) => 181 + (lon - LON0) * S, Y: (lat) => 210 - (md(lat) - M0) * S, WX0: 181 + (-180 - LON0) * S, WX1: 181 + (180 - LON0) * S, WY0: 210 - (180 - M0) * S, WY1: 210 + (180 + M0) * S, ZMIN: gz(2), ZBY: gz(11), ZLAND: gz(4) });
  }
  gmGeo() {
    if (this._gmG) return this._gmG; const R = window.__AE_GEO; if (!R || !R.lag) return null;
    const md = this.gmKonst().md, Z0 = [0, 3.5e-4, 1.6e-3], lag = R.lag.map((l, li) => {
      const pkt = (r) => { const p = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p.push(x / l.q, -md(y / l.q)); } return p; };
      const sti = (ringer, lukk) => { const p = new Path2D(); ringer.forEach(r => { const q = pkt(r); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); if (lukk) p.closePath(); }); return p; };
      // Nær byen er kystlinjen grov (1:10 mill.). Hjørnene rundes av, så den ikke ser kantete ut.
      const myk = (ringer) => { const p = new Path2D(); ringer.forEach(r => { const q = pkt(r), n = q.length / 2; if (n < 3) return; p.moveTo((q[2 * n - 2] + q[0]) / 2, (q[2 * n - 1] + q[1]) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; p.quadraticCurveTo(q[2 * i], q[2 * i + 1], (q[2 * i] + q[2 * j]) / 2, (q[2 * i + 1] + q[2 * j + 1]) / 2); } p.closePath(); }); return p; };
      return { boks: l.boks, z0: Z0[li] || 0, land: sti(l.land, true), grense: sti(l.grense, false), myk: li === 2 ? myk(l.land) : null }; });
    return (this._gmG = { lag });
  }
  gmZMin() { return this.gmPaa() && this.gmGeo() ? this.gmKonst().ZMIN : 1; }
  // Kameraet når kartet er zoomet ut: det lokale kartet er alltid i bildet nær byen (ingen hopp når kunden zoomer inn igjen), friere jo lenger ut, og aldri utenfor verden.
  gmKlem(C) {
    const G = this.gmKonst(); C.z = Math.max(G.ZMIN, C.z); const hw = 181 / C.z, hh = 210 / C.z, u = Math.max(0, Math.min(1, Math.log(.02 / C.z) / Math.log(.02 / G.ZMIN))), m = 1 + 1.4 * u * u;
    C.x = Math.max(181 - m * (hw - 181), Math.min(181 + m * (hw - 181), C.x)); C.y = Math.max(210 - m * (hh - 210), Math.min(210 + m * (hh - 210), C.y));
    C.x = Math.max(G.WX0 + hw, Math.min(G.WX1 - hw, C.x)); C.y = Math.max(G.WY0 + hh, Math.min(G.WY1 - hh, C.y)); return C;
  }
  // Flyturen tilbake til budet: lengre jo lenger ut kartet står, høyst 1,4 s. Med redusert bevegelse: ingen flyving, bare en rolig toning.
  gmFlyTid(z0) { if (this.gmRolig()) { this._gmTon = performance.now(); return .001; } return Math.min(1.4, .6 + .07 * Math.log2(1 / z0)); }
  gmKlodeNy() { return { paa: false, a: 0, klar: false, feil: false, psi: null, hj: 0, th: null, ror: 0, laas: 0, aapnetT: 0, apning: null, fly: null, minT: null, minS: null, pek: new Map() }; }
  // Kunden zoomer ut når kartet allerede står helt ute: én gang til (ny bevegelse) åpner jordkloden.
  gmVedMin(z1, f) {
    const Kl = this._gmK; if (!Kl) return; const zm = this.gmZMin(), n = performance.now();
    if (zm >= 1 || f >= 1 || z1 > zm * 1.0005) { if (f > 1 || z1 > zm * 1.5) Kl.minT = Kl.minS = null; return; }
    if (Kl.minS != null && n - Kl.minS > 280 && n - Kl.minT > 450) { Kl.minT = Kl.minS = null; this.gmKlodeApne('zoom'); return; }
    if (Kl.minT == null) Kl.minT = n; Kl.minS = n;
  }
  // Før hver ramme: «leveringen går foran», åpningen, tweaken «Zoom» og flyvingen den setter i gang.
  gmFor(c, g, n) {
    const K = this.lkSim(n), Kl = this._gmK, st = this.state, t = n / 1000, fase = this.lkFase(K);
    if (!g.t00) g.t00 = n;
    if (fase !== g.fase) { if (g.fase && fase !== 'paavei' && (Kl.paa || (!K.folg && K.cam.z < 1))) this.gmTilBudet('levering'); g.fase = fase; }
    if (this._gmApneNaa) { this._gmApneNaa = false; this.gmApneSjekk(500); }
    const A = Kl.apning;
    if (A) { if (st.spSkifte) A.sk = n;
      if (!Kl.paa) { if (Kl.klar && !Kl.feil) { if (this.gmKlodeApne('apning')) Kl.a = 1; else Kl.apning = null; } else if (n - A.t0 > 700) Kl.apning = null; }
      else if (fase !== 'paavei') this.gmKlodeLukk('levering');
      else if (!st.spSkifte && n > Math.max(A.t0 + A.hold, (A.sk || 0) + 450)) this.gmKlodeLukk('apning'); }
    const V = this._gmVent; if (V && !Kl.apning && !st.spSkifte && n - g.t00 > 1700) { this._gmVent = null; this.gmHopp(V.niv); }
    const F = Kl.fly;
    if (F) { const u = Math.min(1, (n - F.t0) / F.dur), e = u * u * (3 - 2 * u), C = K.cam; C.z = Math.exp(Math.log(F.fra.z) + (Math.log(F.til.z) - Math.log(F.fra.z)) * e);
      const f = (1 - e) * F.fra.z / C.z; C.x = F.til.x + (F.fra.x - F.til.x) * f; C.y = F.til.y + (F.fra.y - F.til.y) * f; if (u >= 1) this.lkKlem(C); K.folg = false; K.camT0 = null; K.ror = t;
      if (u >= 1) { Kl.fly = null; if (F.saa === 'klode') this.gmKlodeApne('tweak'); } }
    if (Kl.paa) K.ror = t;
  }
  // Etter hver ramme: målestokken når kartet er zoomet ut, nålene og ruten skjules når ruten er kortere enn 12 px, og Ægils linje første gang på verdenskartet.
  gmEtter(c, g, LK, K, R, n, ck) {
    const z = LK.z, kort = c.parentNode, E = c._lkE, C = this.gmKonst(), Kl = this._gmK, P = this.props || {};
    if (ck !== g.eN) { g.eN = ck;
      if (z < 1 && E && E.maalTx && E.maalBar) { const lat = 2 * Math.atan(Math.exp((C.M0 - (LK.y - 210) / C.S) * Math.PI / 180)) - Math.PI / 2, mpp = 5 * Math.cos(lat) / Math.cos(C.LAT0 * Math.PI / 180) / z, e10 = Math.pow(10, Math.floor(Math.log10(mpp * 58)));
        const d = [5, 2, 1].map(k => k * e10).find(v => v <= mpp * 58) || e10, tx = d >= 1000 ? (d / 1000) + ' km' : d + ' m'; if (E.maalTx.textContent !== tx) E.maalTx.textContent = tx; E.maalBar.style.width = (d / mpp).toFixed(1) + 'px'; }
      const ra = Math.max(0, Math.min(1, (R.tot * z - 12) / 6)); if (ra !== g.ra && kort) { g.ra = ra; kort.querySelectorAll('[data-gm-nal]').forEach(el => { el.style.opacity = ra.toFixed(2); el.style.display = ra > 0 ? '' : 'none'; }); } }
    if (z <= C.ZMIN * 1.03 && !K.folg && !Kl.paa && !Kl.apning && !Kl.fly && (P.spForsteVerden ?? true) && !this._gmTipsVist) { this._gmTipsVist = true; this.setState({ gmTips: true }); }
    else if (this.state.gmTips && (z > C.ZMIN * 4 || K.folg)) this.setState({ gmTips: false });
  }
  // Tweaken «Zoom»: flyr kartet til gate, by, land eller verden, eller åpner jordkloden.
  gmHopp(niv) {
    const K = this._lk, Kl = this._gmK, C = this.gmKonst(); if (!K || !Kl) return; const n = performance.now();
    if (niv === 'Gate') { this.gmTilBudet('tweak'); return; }
    if (this.gmZMin() >= 1) return;
    if (Kl.paa) { if (niv === 'Klode') return; this.gmKlodeLukk('tweak', 'bli'); }
    if (niv === 'Klode' && K.cam.z <= C.ZMIN * 1.02) { this.gmKlodeApne('tweak'); return; }
    const z = niv === 'By' ? C.ZBY : niv === 'Land' ? C.ZLAND : C.ZMIN, pk = this.lkPkt(K.sD), til = this.lkKlem({ x: pk.x, y: pk.y - 24 / z, z });
    K.folg = false; K.camT0 = null; K.ror = n / 1000; Kl.fly = { fra: { x: K.cam.x, y: K.cam.y, z: K.cam.z }, til, t0: n, dur: this.gmRolig() ? 1 : 900, saa: niv === 'Klode' ? 'klode' : null }; if (this.gmRolig()) this._gmTon = n;
    if (!this.state.lkSentrerVis) this.setState({ lkSentrerVis: true });
  }
  gmTilBudet(grunn) {
    const K = this._lk, Kl = this._gmK; if (!K || !Kl) return; Kl.fly = null; if (Kl.paa) { this.gmKlodeLukk(grunn); return; }
    K.folg = true; K.camFase = null; if (this.state.lkSentrerVis || this.state.gmTips) this.setState({ lkSentrerVis: false, gmTips: false });
  }
  gmTweak() {
    const P = this.props || {}, v = P.spZoom || 'Gate', ap = !!(P.spApning ?? true), fv = !!(P.spForsteVerden ?? true), Kl = this._gmK, K = this._lk;
    if (!this.gmPaa()) { if (K && K.cam.z < 1) { K.cam.z = 1; this.lkKlem(K.cam); K.folg = true; K.camFase = null; } if (Kl && (Kl.paa || Kl.a > 0)) { Kl.paa = false; Kl.a = 0; Kl.apning = null; Kl.fly = null; if (this.state.gmKlode) this.setState({ gmKlode: false }); } }
    if (this._gmTwA === undefined) { this._gmTwZ = v; this._gmTwA = ap; this._gmTwF = fv; return; }
    if (ap !== this._gmTwA) { this._gmTwA = ap; if (ap) { this._gmApnetFor = null; this._gmApneNaa = true; } }
    if (fv !== this._gmTwF) { this._gmTwF = fv; if (fv) this._gmTipsVist = false; else if (this.state.gmTips) this.setState({ gmTips: false }); }
    if (v === this._gmTwZ) return; this._gmTwZ = v; if (!this.gmPaa()) return;
    const st = this.state, paaKart = st.skjerm === 'sporing' && (st.spStadie ?? 0) === 2 && st.levModus !== 'henting' && !st.splash;
    this._gmVent = { niv: v }; this._gmApneNaa = false;
    if (paaKart) return;
    if (!st.spT0 || st.liveAvsluttet || (st.spStadie ?? 0) >= 3) this.startSporing();
    this.setState({ splash: false, onbFerdig: true, rt: null, kArk: null, skjerm: 'sporing', lkSentrerVis: false }); if ((this.state.spStadie ?? 0) !== 2) this.settStadie(2);
  }
  // Åpningen: første gang kartet vises for et ærend, starter skjermen på kloden og flyr ned til budet. Aldri fra «Ved døra», aldri to ganger, ikke med redusert bevegelse.
  gmApneSjekk(hold) {
    const Kl = this._gmK || (this._gmK = this.gmKlodeNy()), P = this.props || {}, st = this.state, nk = 'o' + (st.lopNr || 0);
    if (this._gmApnetFor === nk) return; this._gmApnetFor = nk;
    if (!(P.spApning ?? true) || this.gmRolig() || this._gmVent || st.levModus === 'henting' || this.erPartnerLev() || this.lkFase(this.lkSim(performance.now())) !== 'paavei') return;
    Kl.apning = { t0: performance.now(), hold: hold || 1400, sk: 0 };
  }
  gmKlodeApne(kilde) {
    const Kl = this._gmK, K = this._lk; if (!Kl || !K || Kl.paa || !Kl.klar || Kl.feil || this.gmZMin() >= 1) return false;
    const fase = this.lkFase(K); if (fase === 'veddora' || fase === 'langtunna' || this.erPartnerLev()) return false;
    const n = performance.now(), C = this.gmKonst(), pk = this.lkPkt(K.sD);
    Kl.paa = true; Kl.kilde = kilde; Kl.ror = n; Kl.aapnetT = n; Kl.psi = null; Kl.th = null; Kl.fly = null; Kl.minT = Kl.minS = null; Kl.laas = 0; Kl.pek.clear();
    K.folg = false; K.camT0 = null; K.ror = n / 1000; K.cam.z = C.ZMIN; K.cam.x = pk.x; K.cam.y = pk.y - 24 / C.ZMIN; this.lkKlem(K.cam);
    if (kilde !== 'apning') this.setState({ gmKlode: true, gmTips: false, lkSentrerVis: true });
    return true;
  }
  // Tilbake til budet: kloden zoomer mot Norge og toner over i kartet, mens kartet flyr ned til budet. «straks» hopper rett dit, «bli» blir stående på verdenskartet.
  gmKlodeLukk(grunn, modus) {
    const Kl = this._gmK, K = this._lk; if (!Kl || !Kl.paa) return; const n = performance.now();
    Kl.paa = false; Kl.apning = null; Kl.pek.clear(); Kl.laas = modus === 'bli' ? 0 : n + 1500; if (modus === 'straks') Kl.a = Math.min(Kl.a, .3);
    if (K && modus !== 'bli') { K.folg = true; K.camFase = null;
      if (modus === 'straks') { const fase = this.lkFase(K), M = this.lkKamMaal(this.lkPkt(K.sD), fase, false); K.cam.x = M.x; K.cam.y = M.y; K.cam.z = M.z; K.camM = M; K.camFase = fase; K.camT0 = null; K.camSist = n / 1000; } }
    if (this.state.gmKlode || (modus !== 'bli' && this.state.lkSentrerVis)) this.setState(modus === 'bli' ? { gmKlode: false } : { gmKlode: false, lkSentrerVis: false });
  }
  // Berøring mens kloden vises: trykk på Ægil ringer med bjella, trykk utenfor eller zoom inn lukker. Ingenting annet på kloden kan røres.
  gmKlodeNed(e) {
    const Kl = this._gmK; if (!Kl) return false; const n = performance.now();
    if (Kl.paa && Kl.apning) { this.gmKlodeLukk('berøring', 'straks'); return true; }
    if (!Kl.paa) return n < Kl.laas;
    Kl.ror = n; Kl.pek.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: n, aeg: !!(e.target && e.target.closest && e.target.closest('[data-gm-kaeg]')) }); return true;
  }
  gmKlodeFlytt(e) {
    const Kl = this._gmK; if (!Kl || !Kl.paa) return false; const p = Kl.pek.get(e.pointerId); Kl.ror = performance.now();
    if (p) { p.x = e.clientX; p.y = e.clientY; if (Kl.pek.size >= 2) { const a = Array.from(Kl.pek.values()), d0 = Math.hypot(a[0].x0 - a[1].x0, a[0].y0 - a[1].y0), d1 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (d0 > 8 && d1 / d0 > 1.18) this.gmKlodeLukk('zoom'); } }
    return true;
  }
  gmKlodeOpp(e) {
    const Kl = this._gmK; if (!Kl) return false; const p = Kl.pek.get(e.pointerId); if (!p) return false; Kl.pek.delete(e.pointerId); if (!Kl.paa) return true;
    if (e.type === 'pointerup' && Kl.pek.size === 0 && Math.hypot(p.x - p.x0, p.y - p.y0) < 10 && performance.now() - p.t < 600) { if (p.aeg) this.gmBjelle(); else this.gmKlodeLukk('trykk'); }
    return true;
  }
  gmKlodeHjul(e) {
    const Kl = this._gmK; if (!Kl) return false; const n = performance.now();
    if (!Kl.paa) { if (n < Kl.laas) { e.preventDefault(); return true; } return false; }
    e.preventDefault(); Kl.ror = n; if (e.deltaY < -2 && n - Kl.aapnetT > 500) this.gmKlodeLukk('zoom'); return true;
  }
  gmBjelle() {
    const Kl = this._gmK; if (Kl) Kl.ror = performance.now();
    try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { const c = this._lkLyd || (this._lkLyd = new AC()); if (c.state === 'suspended') c.resume(); const t0 = c.currentTime + .01;
      [0, .17].forEach(d => [[2637, .1], [3520, .05], [5274, .022]].forEach(([f, v]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(v, t0 + d + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .5); o.connect(g); g.connect(c.destination); o.start(t0 + d); o.stop(t0 + d + .55); })); } } catch (e) {}
    const lag = document.querySelector('[data-gm-klode]'); if (!lag) return; const v = lag.querySelector('[data-gm-kvink]'), b = lag.querySelector('[data-gm-kbjelle]');
    if (v && v.animate && !this.gmRolig()) v.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-9deg)', offset: .2 }, { transform: 'rotate(6deg)', offset: .45 }, { transform: 'rotate(-4deg)', offset: .7 }, { transform: 'rotate(0deg)' }], { duration: 700, easing: 'ease-in-out' });
    if (b && b.animate) b.animate([{ opacity: 0, transform: 'translateX(5px) scale(.7)' }, { opacity: 1, transform: 'translateX(0) scale(1)', offset: .2 }, { opacity: 1, transform: 'translateX(-3px) scale(1.1)', offset: .6 }, { opacity: 0, transform: 'translateX(-8px) scale(1.2)' }], { duration: 800, easing: 'ease-out' });
  }
  // Jordkloden i WebGL: hav i fjord, land i dempet mint, myke skyer, tynn atmosfære og stjerner. Landmasken bakes fra de samme kystlinjene som verdenskartet.
  gmKlodeInit(c) {
    const Kl = this._gmK || (this._gmK = this.gmKlodeNy()), G = window.__AE_GEO;
    if (!G || !G.lag) { c._sp = null; return; }
    c._sp = { feil: true }; let gl = null;
    try { gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: true }); } catch (e) {}
    if (!gl) { Kl.feil = true; return; }
    const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes, uC, uA; uniform float uDpr, uT, uR, uNord, uRegn, uNatt; uniform mat3 uM; uniform vec3 uB; uniform sampler2D uL;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hs3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hs3(i), hs3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hs3(i + vec3(0.0, 1.0, 0.0)), hs3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hs3(i + vec3(0.0, 0.0, 1.0)), hs3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hs3(i + vec3(0.0, 1.0, 1.0)), hs3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 d = (p - uC) / uR; float r = length(d);
  vec3 col = mix(vec3(0.018, 0.082, 0.104), vec3(0.027, 0.125, 0.153), p.y / uRes.y);
  vec2 sc = floor(p / 9.0); float h = hs(sc);
  if (h > 0.9) { vec2 so = (vec2(hs(sc + 3.1), hs(sc + 7.7)) * 0.7 + 0.15) * 9.0; float sd = length(p - (sc * 9.0 + so)); float tw = 0.65 + 0.35 * sin(uT * (0.8 + h * 2.0) + h * 80.0);
    col += vec3(0.86, 0.95, 0.96) * smoothstep(0.55 + (h - 0.9) * 8.0, 0.0, sd) * tw * (0.4 + (h - 0.9) * 6.0); }
  col += vec3(0.42, 0.90, 0.80) * 0.32 * exp(-max(r - 1.0, 0.0) * uR / 6.5) * step(1.0, r);
  if (r < 1.0) {
    vec3 n = vec3(d.x, -d.y, sqrt(1.0 - r * r));
    vec3 g = n * uM;
    float lat = asin(clamp(g.y, -1.0, 1.0)), lon = atan(g.x, g.z);
    vec4 t = texture2D(uL, vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.14159265));
    float land = smoothstep(0.35, 0.65, t.r), kyst = t.g * (1.0 - land), nz = fbm(g * 5.0);
    vec3 hav = mix(vec3(0.070, 0.225, 0.268), vec3(0.118, 0.310, 0.361), 0.4 + 0.6 * n.z);
    hav = mix(hav, vec3(0.165, 0.430, 0.470), kyst * 0.85);
    vec3 jord = mix(vec3(0.300, 0.590, 0.520), vec3(0.480, 0.770, 0.660), nz);
    jord = mix(jord, vec3(0.870, 0.925, 0.905), smoothstep(1.13, 1.30, abs(lat) + (nz - 0.5) * 0.14) * 0.85);
    vec3 c = mix(hav, jord, land);
    c = mix(c, vec3(0.86, 0.92, 0.91), smoothstep(1.38, 1.47, abs(lat) + (nz - 0.5) * 0.06) * (1.0 - land) * 0.75);
    vec3 L = normalize(vec3(-0.42, 0.50, 0.76)); float dif = clamp(dot(n, L), 0.0, 1.0);
    c *= mix(0.50, 1.08, dif) * mix(1.0, 0.86, uNatt);
    c += vec3(0.75, 0.95, 0.90) * pow(clamp(reflect(-L, n).z, 0.0, 1.0), 24.0) * 0.16 * (1.0 - land);
    float sk = fbm(g * 2.4 + vec3(uT * 0.012, 0.0, uT * 0.007)); sk = smoothstep(0.52, 0.74, sk + (fbm(g * 6.0 - uT * 0.01) - 0.5) * 0.18);
    c = mix(c, vec3(0.93, 0.96, 0.95) * mix(0.62, 1.05, dif), sk * 0.7);
    if (uNord > 0.0) { float la = lat * 57.29578, lo = lon * 57.29578, inn = smoothstep(64.0, 34.0, abs(lo - 16.0));
      float baand = exp(-pow((la - 69.0 - 2.2 * sin(lo * 0.09 + uT * 0.15)) / 3.0, 2.0)) * inn;
      float gard = 0.5 + 0.5 * sin(lo * 0.55 + uT * 0.7 + 5.0 * vn(vec3(lo * 0.12, uT * 0.2, 1.0)));
      c += (vec3(0.36, 0.88, 0.72) * baand * (0.55 + 0.45 * gard) * 0.62 + vec3(0.30, 0.78, 0.80) * exp(-pow((la - 69.0) / 8.0, 2.0)) * inn * 0.2) * uNord; }
    vec2 q = (p - uA) / vec2(32.0, 7.0); c *= 1.0 - 0.34 * exp(-dot(q, q));
    c = mix(c, vec3(0.55, 0.93, 0.84), pow(1.0 - n.z, 3.0) * 0.62);
    col = mix(col, c, smoothstep(1.0, 1.0 - 1.6 / uR, r));
  }
  if (uRegn > 0.0 && uB.z > 0.12) {
    vec2 e = p - (uC + uR * vec2(uB.x, -uB.y) + vec2(0.0, -9.0));
    float sd = min(min(length(e - vec2(-4.2, 1.0)) - 3.3, length(e - vec2(0.2, -1.2)) - 4.4), length(e - vec2(4.4, 1.2)) - 3.1);
    sd = min(sd, max(abs(e.x) - 5.0, abs(e.y - 2.4) - 1.9));
    float sx = e.x + (e.y - 4.0) * 0.25, dr = smoothstep(0.75, 0.25, abs(mod(sx + 5.5, 3.0) - 1.5)) * step(abs(sx), 5.5) * step(4.6, e.y) * step(e.y, 11.5);
    dr *= step(0.45, fract(e.y / 4.0 - uT * 2.2 + floor((sx + 5.5) / 3.0) * 0.37));
    col = mix(col, vec3(0.70, 0.86, 0.92), dr * 0.85 * uRegn);
    col = mix(col, mix(vec3(0.62, 0.70, 0.74), vec3(0.90, 0.94, 0.95), smoothstep(3.0, -3.5, e.y)), smoothstep(0.6, -0.6, sd) * uRegn);
  }
  gl_FragColor = vec4(col, 1.0);
}`;
    const logg = [], sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { logg.push(gl.getShaderInfoLog(s)); return null; } return s; };
    const v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}'), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) { console.warn('Jordkloden:', logg.join(' ')); Kl.feil = true; return; }
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('Jordkloden:', gl.getProgramInfoLog(pr)); Kl.feil = true; return; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uC', 'uA', 'uDpr', 'uT', 'uR', 'uNord', 'uRegn', 'uNatt', 'uM', 'uB', 'uL'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
    const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 512; const tx = tc.getContext('2d'), l = G.lag[0], sti = new Path2D();
    l.land.forEach(r => { let X = 0, Y = 0; for (let i = 0; i < r.length; i += 2) { X += r[i]; Y += r[i + 1]; const pu = (X / l.q + 180) * 1024 / 360, pv = (90 - Y / l.q) * 512 / 180; if (i) sti.lineTo(pu, pv); else sti.moveTo(pu, pv); } sti.closePath(); });
    tx.fillStyle = '#000'; tx.fillRect(0, 0, 1024, 512); tx.fillStyle = '#ff0000'; tx.fill(sti, 'evenodd');
    tx.globalCompositeOperation = 'lighter'; try { tx.filter = 'blur(5px)'; } catch (e) {} tx.fillStyle = '#00ff00'; tx.fill(sti, 'evenodd'); try { tx.filter = 'none'; } catch (e) {}
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    c._sp = { gl, pr, U, klode: true, tex }; Kl.klar = true; Kl.feil = false;
    if (!c._spLytt) { c._spLytt = true; c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); c._sp = { feil: true }; if (this._gmK) this._gmK.klar = false; }); c.addEventListener('webglcontextrestored', () => { c._sp = null; }); }
  }
  // Kloden og det som står på den. Ægil står på toppen, omtrent der Norge er (referansepunktet Q). Kloden ruller under ham bare når budet er i fart.
  gmKlodeGeo(Kl, snu) {
    const CX = 196, CY = 250, RR = 112, AL = 42 * Math.PI / 180, sa = Math.sin(AL), ca = Math.cos(AL), tx = snu === 1 ? -1 : 1, rad = Math.PI / 180;
    const QLAT = 74 * rad, QLON = 16 * rad, fi = QLAT - AL, th = -QLON, cf = Math.cos(fi), sf = Math.sin(fi), ct = Math.cos(th), st = Math.sin(th);
    // M0 = Rx(fi) · Ry(th): Q havner under Ægil, nord opp
    const M0 = [[ct, 0, st], [sf * st, cf, -sf * ct], [-cf * st, sf, cf * ct]];
    // Rull om aksen A = P × T (P = der Ægil står, T = retningen han sykler): bakken går bakover under ham
    const A = [0, ca * tx, -sa * tx], w = -(Kl.psi || 0) * rad, cw = Math.cos(w), sw = Math.sin(w), k = 1 - cw;
    const Rr = [[cw + A[0] * A[0] * k, A[0] * A[1] * k - A[2] * sw, A[0] * A[2] * k + A[1] * sw], [A[1] * A[0] * k + A[2] * sw, cw + A[1] * A[1] * k, A[1] * A[2] * k - A[0] * sw], [A[2] * A[0] * k - A[1] * sw, A[2] * A[1] * k + A[0] * sw, cw + A[2] * A[2] * k]];
    const M = [0, 1, 2].map(i => [0, 1, 2].map(j => Rr[i][0] * M0[0][j] + Rr[i][1] * M0[1][j] + Rr[i][2] * M0[2][j]));
    const bl = 60.3925 * rad, bo = 5.3233 * rad, gb = [Math.cos(bl) * Math.sin(bo), Math.sin(bl), Math.cos(bl) * Math.cos(bo)], B = M.map(r => r[0] * gb[0] + r[1] * gb[1] + r[2] * gb[2]);
    const t2 = (Kl.th == null ? 90 : Kl.th) * rad, pin = [tx * Math.sin(t2), sa * Math.cos(t2), ca * Math.cos(t2)];
    return { CX, CY, RR, sa, ca, tx, M, B, pin, ax: CX, ay: CY - RR * sa };
  }
  gmKlodeTegn(c, tt) {
    const g = c._sp, gl = g.gl, Kl = this._gmK, lag = c.parentNode; if (!Kl || !lag) return;
    const n = performance.now(), dt = Math.min(.1, Math.max(0, (n - (g.n0 || n)) / 1000)); g.n0 = n;
    const K = this._lk, R = this.lkRute(), rolig = this.gmRolig();
    if (Kl.paa && K && !Kl.apning) { if (K.folg) this.gmKlodeLukk('sentrer'); else if (n - Kl.ror > 8000) this.gmKlodeLukk('tid'); }
    const mal = Kl.paa ? 1 : 0; if (Kl.a !== mal) Kl.a = mal > Kl.a ? Math.min(1, Kl.a + dt / .4) : Math.max(0, Kl.a - dt / .4);
    const kort = lag.parentNode, logo = kort && kort.querySelector ? kort.querySelector('[data-gm-logo]') : null;
    if (Kl.a <= 0) { if (g.vist !== false) { g.vist = false; lag.style.opacity = '0'; lag.style.visibility = 'hidden'; lag.style.pointerEvents = 'none'; lag.style.transform = 'none'; if (logo) logo.style.opacity = ''; } return; }
    const e = Kl.a * Kl.a * (3 - 2 * Kl.a), kk = 1 - e, sk = rolig ? 1 : (Kl.paa ? 1 + .16 * kk : 1 + 1.5 * kk * kk);
    g.vist = true; lag.style.visibility = 'visible'; lag.style.pointerEvents = Kl.paa ? 'auto' : 'none'; lag.style.opacity = e.toFixed(3); lag.style.transform = sk === 1 ? 'none' : 'scale(' + sk.toFixed(4) + ')'; if (logo) logo.style.opacity = (1 - e).toFixed(2);
    // Sannheten på kloden: fart, stillstand og gammel posisjon kommer fra den samme turen som kartet viser
    const alder = K ? K.t - K.tikk.t : 0, gammel = alder > 20, fart = K && !gammel ? Math.max(0, Math.min(1.4, K.vD / R.v0)) : 0, iFart = fart > .12, snu = K ? K.snu : 1;
    if (Kl.psi == null) Kl.psi = -12;
    if (!rolig && iFart) { Kl.psi += 3 * fart * dt; Kl.hj -= 400 * fart * dt; }
    const m = K ? Math.max(0, R.tot - K.sD) * R.mPx : 3000, thM = 27 + 63 * Math.min(1, m / 3000); Kl.th = Kl.th == null ? thM : Kl.th + (thM - Kl.th) * Math.min(1, dt * 3);
    const Gk = this.gmKlodeGeo(Kl, snu);
    let E = g.E; if (!E || !E.aeg || !E.aeg.isConnected || n - E.t > 500) { const q = (s) => lag.querySelector(s); E = g.E = { t: n, aeg: q('[data-gm-kaeg]'), snu: q('[data-gm-ksnu]'), len: q('[data-gm-klen]'), i: q('[data-gm-ki]'), strek: q('[data-gm-kstrek]'), pin: q('[data-gm-kpin]'), hjul: Array.from(lag.querySelectorAll('[data-gm-hjul]')), kj: (q('[data-gm-kj]') || { getAttribute: () => 'sykkel' }).getAttribute('data-gm-kj') }; g.iF = null; }
    if (E.aeg) { const tr = 'translate3d(' + (Gk.ax - 55).toFixed(1) + 'px,' + (Gk.ay - 97).toFixed(1) + 'px,0)'; if (E.aeg._tr !== tr) { E.aeg._tr = tr; E.aeg.style.transform = tr; } const op = gammel ? '0.5' : '1'; if (E.aeg.style.opacity !== op) E.aeg.style.opacity = op; }
    if (E.snu) E.snu.style.transform = 'scaleX(' + snu + ')';
    if (iFart !== g.iF) { g.iF = iFart; if (E.len) E.len.style.transform = iFart ? 'rotate(0deg)' : 'rotate(-3.5deg)';
      if (E.i) E.i.style.animation = iFart && !rolig ? (E.kj === 'bil' ? 'hopp 1.1s ease-in-out infinite' : E.kj === 'fots' ? 'aegGang .5s linear infinite' : 'hopp .55s ease-in-out infinite') : 'none'; }
    if (E.strek) E.strek.style.opacity = iFart ? Math.max(0, Math.min(1, (fart - .25) * 1.8)).toFixed(2) : '0';
    if (E.hjul.length) { const hr = 'rotate(' + Kl.hj.toFixed(1) + 'deg)'; E.hjul.forEach(h => { h.style.transform = hr; }); }
    if (E.pin) E.pin.style.transform = 'translate3d(' + (Gk.CX + Gk.RR * Gk.pin[0]).toFixed(1) + 'px,' + (Gk.CY - Gk.RR * Gk.pin[1]).toFixed(1) + 'px,0) rotate(' + (Math.atan2(Gk.pin[0], Gk.pin[1]) * 57.2958).toFixed(1) + 'deg)';
    if (Kl.paa && this.state.gmKlode && n - (g.fu || 0) > 1000) { g.fu = n; this.forceUpdate(); }
    const w = 362, h = 420, dpr = Math.max(.5, Math.min(Math.min(2, window.devicePixelRatio || 1), Math.sqrt((this._sgBud || 300000) / (w * h)))), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const P = this.spPal(), U = g.U, M = Gk.M;
    gl.viewport(0, 0, W, H); gl.useProgram(g.pr);
    gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uDpr, W / w); gl.uniform1f(U.uT, rolig ? 0 : tt % 3600); gl.uniform2f(U.uC, Gk.CX, Gk.CY); gl.uniform1f(U.uR, Gk.RR); gl.uniform2f(U.uA, Gk.ax, Gk.ay);
    gl.uniform1f(U.uNord, P.night > .5 ? 1 : 0); gl.uniform1f(U.uRegn, P.rain ? 1 : 0); gl.uniform1f(U.uNatt, P.night);
    gl.uniformMatrix3fv(U.uM, false, [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]); gl.uniform3f(U.uB, Gk.B[0], Gk.B[1], Gk.B[2]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.uniform1i(U.uL, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Navn utenfor byen: steder, byer, land og hav. Posisjonene er lengde- og breddegrader. Byer kan stå under Ægil når han dekker dem.
  gmGeoNavn(navn, stil, mx) {
    const K = this.gmKonst(), F = 'Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif', ZM = K.ZMIN * .98;
    Object.assign(stil, { land: { font: '500 12px ' + F, px: 12, farge: '#D2E1E4', kant: 3.2, lh: 14, pri: .5 }, by2: { font: '500 10.5px ' + F, px: 10.5, farge: '#DCE8EA', kant: 3, lh: 12, pri: 1.5 },
      hav: { font: 'italic 400 10.5px ' + F, px: 10.5, farge: '#86B4C1', kant: 2.6, lh: 12, pri: 2.5 }, sted2: { font: '500 10px ' + F, px: 10, farge: '#C4D6DA', kant: 2.8, lh: 12, pri: 3.5 } });
    const ALT = [[0, 0], [0, 26], [0, -84]];
    const legg = (k, liste) => liste.forEach((p, i) => { const tl = p[0].split('\n'), S = stil[k]; mx.font = S.font; navn.push({ t: p[0], tl, k, x: K.X(p[2]), y: K.Y(p[1]), z0: p[3] || ZM, z1: p[4], w: Math.max.apply(null, tl.map(s => mx.measureText(s).width)), h: tl.length * S.lh, pri: S.pri + i * .004, a: 0, mal: 0, alt: k === 'by2' ? ALT : null }); });
    legg('land', [['Norge', 61.9, 10.6, 0, 4e-3], ['Sverige', 62, 15.8, 0, 4e-3], ['Danmark', 56.1, 9.3, 0, 4e-3], ['Storbritannia', 53.6, -1.8, 0, 4e-3], ['Finland', 63.6, 26.6, 0, 4e-3], ['Island', 64.9, -18.6, 0, 4e-3], ['Tyskland', 51, 10.3, 0, 4e-3], ['Frankrike', 46.6, 2.4, 0, 4e-3], ['Russland', 57.5, 42, 0, 4e-3], ['Grønland', 72.5, -41, 0, 4e-3],
      ['Irland', 53.2, -8, 0, 4e-3], ['Polen', 52, 19.3, 0, 4e-3], ['Spania', 40.2, -3.6, 0, 4e-3], ['Italia', 42.9, 12.6, 0, 4e-3], ['Ukraina', 49, 31.4, 0, 4e-3], ['Tyrkia', 39, 35, 0, 4e-3], ['Algerie', 28, 2.6, 0, 4e-3], ['Libya', 27, 17.6, 0, 4e-3], ['Egypt', 26.6, 29.8, 0, 4e-3], ['Marokko', 32, -6.2, 0, 4e-3], ['Kasakhstan', 48.2, 67, 0, 4e-3], ['Iran', 32.6, 54.3, 0, 4e-3], ['Saudi-Arabia', 24, 45, 0, 4e-3],
      ['Canada', 58, -104, 0, 4e-3], ['USA', 39.5, -98.5, 0, 4e-3], ['Mexico', 23.8, -102.5, 0, 4e-3], ['Brasil', -10, -52, 0, 4e-3], ['Argentina', -35, -65, 0, 4e-3], ['Kina', 35.5, 103, 0, 4e-3], ['India', 22.5, 79, 0, 4e-3], ['Mongolia', 46.8, 103.5, 0, 4e-3], ['Japan', 36.5, 138.5, 0, 4e-3], ['Indonesia', -2, 114, 0, 4e-3], ['Australia', -25, 134, 0, 4e-3], ['Sør-Afrika', -30, 24.5, 0, 4e-3], ['Nigeria', 9.5, 8, 0, 4e-3], ['Etiopia', 8.5, 39.5, 0, 4e-3], ['Sudan', 16, 30, 0, 4e-3], ['Mali', 17.5, -2, 0, 4e-3],
      ['Nederland', 52.2, 5.6, 8e-4, 4e-3], ['Belgia', 50.6, 4.6, 1.2e-3, 4e-3], ['Estland', 58.7, 25.6, 8e-4, 4e-3], ['Latvia', 56.9, 25.4, 8e-4, 4e-3], ['Litauen', 55.3, 24, 8e-4, 4e-3], ['Portugal', 39.6, -8.1, 6e-4, 4e-3], ['Færøyene', 62.1, -6.9, 1.2e-3, 4e-3]]);
    legg('by2', [['Bergen', 60.3925, 5.3233, 5e-4, .02], ['Oslo', 59.913, 10.752, 6e-4, .03], ['Stavanger', 58.97, 5.733, 1.2e-3, .03], ['Trondheim', 63.43, 10.395, 8e-4, .03], ['Stockholm', 59.329, 18.069, 6e-4, .02], ['København', 55.676, 12.568, 6e-4, .02], ['London', 51.507, -0.128, 6e-4, .02], ['Helsinki', 60.17, 24.94, 6e-4, .02], ['Reykjavik', 64.147, -21.94, 6e-4, .02],
      ['Haugesund', 59.413, 5.268, 2.4e-3, .04], ['Kristiansand', 58.147, 7.996, 1.6e-3, .03], ['Ålesund', 62.472, 6.155, 1.6e-3, .03], ['Göteborg', 57.709, 11.975, 1.2e-3, .02], ['Edinburgh', 55.953, -3.188, 1e-3, .02], ['Tromsø', 69.65, 18.956, 8e-4, .02], ['Bodø', 67.28, 14.405, 1.2e-3, .02], ['Dublin', 53.35, -6.26, 8e-4, .02], ['Amsterdam', 52.37, 4.9, 8e-4, .02], ['Hamburg', 53.55, 9.99, 1e-3, .02], ['Berlin', 52.52, 13.405, 6e-4, .02], ['Paris', 48.857, 2.352, 6e-4, .02],
      ['Moskva', 55.755, 37.617, 6e-4, .02], ['St. Petersburg', 59.94, 30.31, 8e-4, .02], ['Warszawa', 52.23, 21.01, 8e-4, .02], ['Madrid', 40.417, -3.704, 6e-4, .02], ['Roma', 41.9, 12.5, 6e-4, .02], ['Aberdeen', 57.15, -2.09, 1.6e-3, .02], ['Tórshavn', 62.01, -6.77, 1.6e-3, .02], ['Lerwick', 60.155, -1.145, 1.6e-3, .03], ['Molde', 62.737, 7.16, 2.4e-3, .03], ['Lillehammer', 61.115, 10.466, 2.4e-3, .03],
      ['Førde', 61.452, 5.857, 4e-3, .05], ['Florø', 61.6, 5.03, 4e-3, .05], ['Voss', 60.628, 6.415, 5e-3, .06], ['Odda', 60.069, 6.546, 5e-3, .06], ['Leirvik', 59.78, 5.5, 5e-3, .06], ['Sogndal', 61.23, 7.1, 5e-3, .05]]);
    legg('hav', [['Atlanterhavet', 47, -28, 0, 1.4e-3], ['Norskehavet', 66.5, 2, 0, 4e-3], ['Nordsjøen', 57.6, 2.6, 4e-4, .012], ['Middelhavet', 35.2, 18.3, 0, 2e-3], ['Østersjøen', 56.8, 19.3, 6e-4, 6e-3], ['Barentshavet', 74.5, 38, 0, 2e-3], ['Svartehavet', 43.3, 34.5, 5e-4, 4e-3], ['Stillehavet', 8, -135, 0, 1.4e-3], ['Stillehavet', 15, 165, 0, 1.4e-3], ['Indiahavet', -22, 78, 0, 1.4e-3], ['Atlanterhavet', -18, -18, 0, 1.4e-3],
      ['Sognefjorden', 61.1, 5.45, 3e-3, .05], ['Hardangerfjorden', 59.95, 5.85, 4e-3, .05], ['Bjørnafjorden', 60.08, 5.5, 8e-3, .1], ['Korsfjorden', 60.15, 5.15, .012, .2], ['Hjeltefjorden', 60.52, 4.98, .012, .2], ['Byfjorden', 60.43, 5.235, .03, .6]]);
    legg('sted2', [['Åsane', 60.467, 5.325, .012, .6], ['Fana', 60.264, 5.343, .012, .6], ['Arna', 60.42, 5.466, .02, .6], ['Os', 60.187, 5.469, .012, .3], ['Sotra', 60.3, 5.08, .008, .3], ['Knarvik', 60.546, 5.283, .012, .3], ['Osterøy', 60.55, 5.6, .008, .3]]);
    navn.forEach(N => { if (N.k === 'by') N.alt = ALT; });
  }
  // Kartbunnen. Fra gatenivå og inn er det lokale kartet alene. Zoomet ut ligger ekte kystlinjer og grenser under, og det lokale kartet toner ut.
  gmBunn(g, LK, dpr) {
    const x = g.bx || (g.bx = g.bunn.getContext('2d', { alpha: false })), z = LK.z, W = g.bunn.width, H = g.bunn.height;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // Hele bildet inne i det lokale kartet (slik det alltid er fra gatenivå og inn, unntatt et øyeblikk mens kartet flyr): bare det lokale kartet tegnes
    if (z >= 1 && LK.x - 181 / z >= -.5 && LK.x + 181 / z <= 362.5 && LK.y - 210 / z >= -.5 && LK.y + 210 / z <= 420.5) { x.fillStyle = '#1E4651'; x.fillRect(0, 0, W, H); this.gmLokal(x, g, LK, dpr); return; }
    const K = this.gmKonst(), G = this.gmGeo(); x.fillStyle = G ? '#16363F' : '#1E4651'; x.fillRect(0, 0, W, H);
    if (G) { const a = dpr * z * K.S; x.setTransform(a, 0, 0, a, dpr * ((181 - K.LON0 * K.S - LK.x) * z + 181), dpr * ((210 + K.M0 * K.S - LK.y) * z + 210)); x.lineJoin = 'round'; x.lineCap = 'round';
      G.lag.forEach(l => { if (z < l.z0) return; x.save();
        if (l.boks) { const b = l.boks, y0 = -K.md(b[3]), hh = K.md(b[3]) - K.md(b[1]); x.beginPath(); x.rect(b[0], y0, b[2] - b[0], hh); x.clip(); x.fillStyle = '#16363F'; x.fillRect(b[0], y0, b[2] - b[0], hh); }
        x.fillStyle = '#1E4651'; x.fill(l.myk && z > .03 ? l.myk : l.land, 'evenodd');
        if (z < .03) { x.strokeStyle = 'rgba(96,152,164,.6)'; x.lineWidth = 1 / (z * K.S); x.stroke(l.grense); }
        x.restore(); }); }
    const la = z >= 1 ? 1 : Math.max(0, Math.min(1, (z - .55) / .4));
    if (la > 0) { const lc = g.lok || (g.lok = document.createElement('canvas')); if (lc.width !== W || lc.height !== H) { lc.width = W; lc.height = H; } const lx = g.lx || (g.lx = lc.getContext('2d'));
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, W, H); lx.save();
      lx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (181 - LK.x * z), dpr * (210 - LK.y * z)); lx.beginPath(); lx.rect(0, 0, 362, 420); lx.clip(); lx.fillStyle = '#1E4651'; lx.fillRect(0, 0, 362, 420);
      this.gmLokal(lx, g, LK, dpr);
      // Myk kant, så det lokale kartet glir over i landskapet rundt
      const fw = z >= 1 ? 0 : 46 * Math.max(0, Math.min(1, (1 - z) / .1));
      if (fw > .5) { lx.globalCompositeOperation = 'destination-in'; [[362, 0, fw / 362], [0, 420, fw / 420]].forEach(q => { const gr = lx.createLinearGradient(0, 0, q[0], q[1]); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(q[2], '#000'); gr.addColorStop(1 - q[2], '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = gr; lx.fillRect(0, 0, 362, 420); }); }
      lx.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = la; x.drawImage(lc, 0, 0); x.globalAlpha = 1; }
  }
  // Det lokale kartet over Bergen sentrum: parker, vann, bygninger (fra bydelsnivå) og veier. Bare flater og linjer, ingenting som beveger seg.
  gmLokal(x, g, LK, dpr) {
    const D = g.D, z = LK.z, b = Math.pow(z, .72) / z;
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (181 - LK.x * z), dpr * (210 - LK.y * z)); x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = '#1F5548'; x.fill(D.park); x.fillStyle = '#16363F'; x.fill(D.vann);
    const ba = Math.max(0, Math.min(1, (z - 1.45) / .3));
    if (ba > 0) { x.globalAlpha = ba; x.fillStyle = '#24505C'; x.fill(D.bygg); x.strokeStyle = 'rgba(17,46,55,.55)'; x.lineWidth = .7 / z; x.stroke(D.bygg); x.globalAlpha = 1; }
    x.strokeStyle = '#2C5E6B'; x.lineWidth = 2.8 * b; x.stroke(D.liten);
    x.strokeStyle = 'rgba(20,52,62,.75)'; x.lineWidth = 4.4 * b + 1.6 / z; x.stroke(D.hoved); x.lineWidth = 7 * b + 1.6 / z; x.stroke(D.plass);
    x.strokeStyle = '#3A7381'; x.lineWidth = 4.4 * b; x.stroke(D.hoved); x.lineWidth = 7 * b; x.stroke(D.plass);
  }
