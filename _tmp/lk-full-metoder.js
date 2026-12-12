  // ---- Sporing · kartet i fullskjerm ----
  // Kartet har ett vindu (V): kortet (362 × 420) eller hele skjermen. Kameraets midtpunkt står midt i vinduet; alt som regner i skjermpunkter bruker V.
  lkVp() { return this._lkVp || this._lkVp0 || (this._lkVp0 = { w: 362, h: 420, cx: 181, cy: 210 }); }
  // Det som dekker kartet: arket (bare på kortet), «Budet er her», brikkene øverst og fullskjermknappene.
  // Kartlogoen, «Sentrer» og «Budet er her» står klar av arket, og kameraet får et fritt felt (_lkFri) å holde Ægil og nålen i.
  lkMaal(kort) {
    const V = this.lkVp(), full = !!kort._lkFull, kr = kort.getBoundingClientRect(), sk = (kr.width / V.w) || 1, lg = kort.querySelector('[data-gm-logo]'), dk = kort.querySelector('[data-gm-doer]'), sn = kort.querySelector('[aria-label="Sentrer kartet"]'), ark = document.querySelector('[data-sp-ark]');
    let dekk = full ? 16 : 0;
    if (!full && ark) { const ar = ark.getBoundingClientRect(); if (ar.height > 0 && ar.top < kr.bottom) dekk = Math.max(0, Math.min(300, (kr.bottom - ar.top) / sk)); }
    dekk = Math.round(dekk); const dh = dk ? dk.offsetHeight : 0;
    if (dk) { const b = (12 + dekk) + 'px'; if (dk.style.bottom !== b) dk.style.bottom = b; }
    if (lg) { const opp = dk ? dekk + dh + 13 : dekk + 2; if (lg._gmOpp !== opp) { lg._gmOpp = opp; lg.style.transform = 'translate3d(0,' + (-opp) + 'px,0)'; } }
    if (sn) { const b = (dk ? 22 + dekk + dh : 12 + dekk) + 'px'; if (sn.style.bottom !== b) sn.style.bottom = b; }
    // Øverst: budbrikken, og i fullskjerm også pillen og knappen. Tidsblokken over kortet teller ikke (i fullskjerm ligger den under kartet).
    let topp = 12, bud = null;
    const legg = (el) => { if (full && el.closest('[data-sp-hode]')) return; const r = el.getBoundingClientRect(); if (r.width <= 0) return;
      const q = [(r.left - kr.left) / sk, (r.top - kr.top) / sk, (r.right - kr.left) / sk, (r.bottom - kr.top) / sk]; if (q[3] <= 0 || q[1] >= V.h * .5 || q[2] <= 0 || q[0] >= V.w) return;
      topp = Math.max(topp, q[3] + 6); if (!el.closest('[data-sp-hode]') && !el.closest('[data-lk-kort]')) bud = q; };
    document.querySelectorAll('[data-gm-topp] > *').forEach(legg); if (full) kort.querySelectorAll('[data-lk-fullpille],[data-lk-fullknapp]').forEach(legg);
    const F = { topp: Math.round(topp), bunn: Math.round(V.h - dekk - (dk ? dh + 41 : 24)), dekk, bud: bud ? bud.map(v => Math.round(v)) : null, full }, O = this._lkFri;
    this._lkFri = F;
    // Endrer feltet seg, finner kameraet ny plass med en gang (rolig, over 0,6 s)
    const K = this._lk; if (K && K.folg && !this._lkFullAnim && (!O || O.full !== F.full || Math.abs(O.topp - F.topp) > 6 || Math.abs(O.bunn - F.bunn) > 6)) K.camFase = null;
  }
  // Kortet blir hele skjermen (eller kortet igjen) uten animasjon. Kameraet flyttes like mye som vinduets midtpunkt, så kartet står stille på skjermen.
  lkFullLayout(kort, paa) {
    const box = kort.parentNode, scr = kort.closest('[data-sp-skjerm]'); if (!box || !scr) return;
    const off = (el) => { let x = 0, y = 0; while (el && el !== scr) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
    const V0 = this.lkVp(), o0 = off(kort);
    if (!kort._lkOrig) kort._lkOrig = { left: kort.style.left, right: kort.style.right, top: kort.style.top, width: kort.style.width, height: kort.style.height, borderRadius: kort.style.borderRadius, boxShadow: kort.style.boxShadow };
    kort._lkFull = !!paa;
    if (paa) { const b = off(box); Object.assign(kort.style, { left: (-b.x) + 'px', right: 'auto', top: (-b.y) + 'px', width: scr.clientWidth + 'px', height: scr.clientHeight + 'px', borderRadius: '0px', boxShadow: 'none' }); }
    else Object.assign(kort.style, kort._lkOrig);
    box.style.zIndex = paa ? '7' : '';
    const kant = kort.querySelector('[data-lk-kant]'); if (kant) kant.style.opacity = paa ? '0' : '';
    const w = kort.offsetWidth, h = kort.offsetHeight, o1 = off(kort);
    this._lkVp = paa ? { w, h, cx: w / 2, cy: h / 2 } : null; const V1 = this.lkVp();
    const dx = (o1.x + V1.cx) - (o0.x + V0.cx), dy = (o1.y + V1.cy) - (o0.y + V0.cy), K = this._lk;
    if (K) { const sh = (C) => { if (C) { C.x += dx / C.z; C.y += dy / C.z; } }; sh(K.cam); if (K.camT0 != null) { sh(K.camFra); sh(K.camM); }
      const Kl = this._gmK; if (Kl && Kl.fly) { sh(Kl.fly.fra); sh(Kl.fly.til); }
      K.camBrukt = ''; if (K.bx != null) { K.bx += o0.x - o1.x; K.by += o0.y - o1.y; } }
    this.lkMaal(kort);
  }
  lkTegnNaa(kort) { const c = kort.querySelector('canvas[data-gm]'); if (c && c._sp && c._sp.gm) this.gmTegn(c); }
  // Fullskjerm av og på. Inn: vinduet vokser fra kortet til hele skjermen (klipp), knappene og «Budet er her» glir med, kameraet finner ny plass.
  // Ut: vinduet krymper tilbake til kortet mens kameraet går dit kortet vil ha det, og først da blir kortet kortet igjen, så ingenting hopper.
  lkFullSett(paa) {
    const kort = document.querySelector('[data-lk-kort]'); if (this._lkFullAnim || !kort || !!paa === !!this.state.lkFull) return;
    const scr = kort.closest('[data-sp-skjerm]'); if (!scr) return;
    if (!window.__aeLkEsc) { window.__aeLkEsc = true; document.addEventListener('keydown', (e) => { const L = window.__aeKBLive; if (e.key === 'Escape' && L && L.state && L.state.lkFull && L.lkFullSett) L.lkFullSett(false); }); }
    const rolig = this.gmRolig(), T = rolig ? 1 : 580, EZ = 'cubic-bezier(.32,.72,0,1)', sr = scr.getBoundingClientRect(), sk = (sr.width / scr.offsetWidth) || 1;
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left - sr.left) / sk, y: (r.top - sr.top) / sk, w: r.width / sk, h: r.height / sk }; };
    const off = (el) => { let x = 0, y = 0; while (el && el !== scr) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
    const bunnEl = () => ['[data-gm-doer]', '[data-gm-logo]', '[aria-label="Sentrer kartet"]'].map(s => kort.querySelector(s)).filter(Boolean);
    const knapp = () => kort.querySelector('[data-lk-fullknapp]'), budEl = () => document.querySelector('[data-screen-label="Bud-identitet"]'), skjul = () => scr.querySelectorAll('[data-sp-hode],[data-sp-ark]');
    const A = this._lkFullA = [], ani = (el, kf, o) => { if (el && el.animate) { const a = el.animate(kf, o); A.push(a); return a; } return null; }, K = this._lk;
    const W = scr.offsetWidth, H = scr.offsetHeight, inn = (g) => [g.y, W - g.x - g.w, H - g.y - g.h, g.x].map(v => Math.max(0, v).toFixed(1) + 'px').join(' ');
    if (paa) {
      this._lkFullAnim = 'inn';
      const o = off(kort), g0 = { x: o.x, y: o.y, w: kort.offsetWidth, h: kort.offsetHeight }, fra = new Map();
      [knapp(), budEl()].concat(bunnEl()).forEach(el => { if (el) fra.set(el, rel(el)); });
      this._lkKortGeo = g0; this._lkFriKort = this._lkFri ? Object.assign({}, this._lkFri) : null;
      this.setState({ lkFull: true }, () => {
        if (!kort.isConnected) { this._lkFullA = null; this._lkFullAnim = null; return; }
        this.lkFullLayout(kort, true); if (K && K.folg) K.camFase = null; this.lkTegnNaa(kort);
        const klipp = ani(kort, [{ clipPath: 'inset(' + inn(g0) + ' round 28px)' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: T, easing: EZ });
        fra.forEach((r0, el) => { if (!el.isConnected) return; const r1 = rel(el), dx = r0.x - r1.x, dy = r0.y - r1.y; if (Math.abs(dx) + Math.abs(dy) > .5) ani(el, [{ translate: dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px' }, { translate: '0px 0px' }], { duration: T, easing: EZ }); });
        const ferdig = () => { if (this._lkFullA !== A) return; A.forEach(a => { try { a.cancel(); } catch (e) {} }); this._lkFullA = null; this._lkFullAnim = null; if (kort._lkFull) skjul().forEach(el => { el.style.visibility = 'hidden'; }); };
        if (klipp && !rolig) klipp.onfinish = ferdig; else ferdig();
      });
      return;
    }
    this._lkFullAnim = 'ut'; skjul().forEach(el => { el.style.visibility = ''; });
    const g0 = this._lkKortGeo || { x: 14, y: 136, w: 362, h: 420 };
    // Kameraet går dit kortet vil ha det, regnet om til fullskjermvinduet
    if (K && K.folg) { const Vf = this.lkVp(), Ff = this._lkFri, Vk = { w: g0.w, h: g0.h, cx: g0.w / 2, cy: g0.h / 2 }; this._lkVp = Vk; this._lkFri = this._lkFriKort;
      const fase = this.lkFase(K), Mk = this.lkKamMaal(this.lkPkt(K.sD), fase, this.erPartnerLev()); this._lkVp = Vf; this._lkFri = Ff;
      const ts = performance.now() / 1000, dx = (g0.x + Vk.cx) - Vf.cx, dy = (g0.y + Vk.cy) - Vf.cy;
      K.camFra = { x: K.cam.x, y: K.cam.y, z: K.cam.z }; K.camM = { x: Mk.x - dx / Mk.z, y: Mk.y - dy / Mk.z, z: Mk.z }; K.camT0 = ts; K.camSist = ts; K.camFase = fase; }
    const kn = knapp(); if (kn) { const r = rel(kn); ani(kn, [{ translate: '0px 0px' }, { translate: (g0.x + g0.w - 12 - r.w - r.x).toFixed(1) + 'px ' + (g0.y + 12 - r.y).toFixed(1) + 'px' }], { duration: T, easing: EZ, fill: 'forwards' }); }
    const bud = budEl(); if (bud) ani(bud, [{ translate: '0px 0px' }, { translate: '0px ' + (g0.y + 40 - rel(bud).y).toFixed(1) + 'px' }], { duration: T, easing: EZ, fill: 'forwards' });
    bunnEl().concat([kort.querySelector('[data-lk-fullpille]')]).forEach(el => { if (el) ani(el, [{ opacity: 1 }, { opacity: 0 }], { duration: rolig ? 1 : 160, easing: 'ease-out', fill: 'forwards' }); });
    const klipp = ani(kort, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: 'inset(' + inn(g0) + ' round 28px)' }], { duration: T, easing: EZ, fill: 'forwards' });
    const ferdig = () => { if (this._lkFullA !== A) return;
      this.setState({ lkFull: false }, () => {
        if (kort.isConnected) { this.lkFullLayout(kort, false); this.lkTegnNaa(kort); } else this._lkVp = null;
        A.forEach(a => { try { a.cancel(); } catch (e) {} }); this._lkFullA = null; this._lkFullAnim = null;
        if (!rolig) bunnEl().forEach(el => { if (el.animate) el.animate([{ opacity: 0, translate: '0px 10px' }, { opacity: 1, translate: '0px 0px' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' }); });
      }); };
    if (klipp && !rolig) klipp.onfinish = ferdig; else ferdig();
  }
  // Uten animasjon tilbake til kortet (kunden forlot sporingen, stadiet skiftet, eller kartet ble illustrert)
  lkFullAv() {
    if (this._lkFullA) { this._lkFullA.forEach(a => { try { a.cancel(); } catch (e) {} }); this._lkFullA = null; }
    this._lkFullAnim = null; const kort = document.querySelector('[data-lk-kort]');
    if (kort && kort._lkFull) this.lkFullLayout(kort, false); else this._lkVp = null;
    document.querySelectorAll('[data-sp-hode],[data-sp-ark]').forEach(el => { if (el.style.visibility === 'hidden') el.style.visibility = ''; });
    const K = this._lk; if (K) { K.folg = true; K.camFase = null; }
    if (this.state.lkFull) this.setState({ lkFull: false });
  }
  lkFullSjekk() {
    const st = this.state; if (!st.lkFull && !this._lkVp && !this._lkFullAnim) return;
    if (!(st.skjerm === 'sporing' && (st.spStadie ?? 0) === 2 && st.levModus !== 'henting' && !st.splash && this.gmPaa())) this.lkFullAv();
  }
