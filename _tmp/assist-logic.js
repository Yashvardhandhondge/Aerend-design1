class Component extends DCLogic {
  state = { sek: 0, scen: 0, steg: -1, spiller: true, skriver: false, synlig: false, appSrc: 'about:blank', appKlar: false };
  rotRef = React.createRef();
  chatRef = React.createRef();
  appRef = React.createRef();
  ingenGuide = () => false;
  get M() { return window.__AE_ASSIST_MOCK || { bruker: {}, dekning: [], kontakt: {}, butikker: {}, kurver: {}, scenarier: [], gratisOver: 300, frakt: 39 }; }
  tempoK() { return (this.props.tempo ?? 'rolig') === 'raskt' ? 0.55 : 1; }
  scen() { return this.M.scenarier[this.state.scen] || { steg: [] }; }

  componentDidMount() {
    const S = this.M.scenarier, i = S.findIndex(s => s.id === this.props.startScenario);
    const upd = {}; if (i >= 0) upd.scen = i; if (this.props.autoplay === false) upd.spiller = false;
    this.setState(upd);
    this._key = e => this.tast(e); window.addEventListener('keydown', this._key);
    this._rs = () => this.setState({ vw: window.innerWidth, vh: window.innerHeight }); window.addEventListener('resize', this._rs); this._rs();
    this.observer();
    const rot = this.rotRef.current; if (rot) { try { rot.focus({ preventScroll: true }); } catch (e) {} }
    this._appStartT = setTimeout(() => this.setState({ appSrc: encodeURI('Ærend Kunde Bergen.dc.html') }), 600);
    this._appPoll = setInterval(() => this.appSjekk(), 600);
  }
  componentWillUnmount() {
    window.removeEventListener('keydown', this._key); window.removeEventListener('resize', this._rs);
    this.stopp(); this._io && this._io.disconnect(); this._io2 && this._io2.disconnect();
    clearTimeout(this._appStartT); clearInterval(this._appPoll); clearTimeout(this._appT); clearTimeout(this._koblT);
  }
  componentDidUpdate() {
    const st = this.state, pr = this.props || {}, f = this._forr || {};
    if (f.steg !== st.steg || f.skriver !== st.skriver || f.scen !== st.scen) {
      const c = this.chatRef.current; if (c) requestAnimationFrame(() => { c.scrollTop = c.scrollHeight; });
    }
    const vv = pr.visVedlegg, ap = pr.autoplay;
    this._forr = { steg: st.steg, skriver: st.skriver, scen: st.scen, vv, ap };
    if ('vv' in f && f.vv !== vv) setTimeout(() => this.observer(), 50);
    if ('ap' in f && f.ap !== ap) this.setState({ spiller: ap !== false }, () => this.kjor());
    this.appVis();
  }
  observer() {
    const rot = this.rotRef.current; if (!rot) return;
    this._io && this._io.disconnect(); this._io2 && this._io2.disconnect();
    this._sekker = Array.from(rot.querySelectorAll('[data-sek]'));
    this._io = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting) this.setState({ sek: +en.target.getAttribute('data-sek') }); }); }, { root: rot, threshold: 0.55 });
    this._sekker.forEach(s => this._io.observe(s));
    this._io2 = new IntersectionObserver(es => { const v = es[0].isIntersecting; this.setState({ synlig: v }, () => v ? this.kjor() : this.stopp()); }, { root: rot, threshold: 0.3 });
    const demo = rot.querySelector('[data-sek="2"]'); if (demo) this._io2.observe(demo);
  }

  // ---- Den ekte appen i telefonen ----
  appLastet() { if (this.state.appSrc === 'about:blank') return; this._kobl = 0; this._propsSatt = false; this._tastDoc = null; this.appKobl(); }
  appKobl() {
    clearTimeout(this._koblT);
    const f = this.appRef.current; if (!f) return;
    let w, d; try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }
    const igjen = () => { if ((this._kobl = (this._kobl || 0) + 1) < 240) this._koblT = setTimeout(() => this.appKobl(), 125); };
    if (!w || !d || !d.head) return igjen();
    if (!d.getElementById('ae-assist-ramme')) {
      const s = d.createElement('style'); s.id = 'ae-assist-ramme';
      s.textContent = 'html,body{margin:0!important;padding:0!important;overflow:hidden!important;background:#132633!important;}body{visibility:hidden;}[data-tlf="1"]{visibility:visible;position:fixed!important;left:0!important;top:0!important;margin:0!important;border-radius:0!important;box-shadow:none!important;z-index:1;}';
      d.head.appendChild(s);
    }
    if (!this._propsSatt) {
      if (!(w.__dcSetProps && w.__dcRootName && w.__dcRootName())) return igjen();
      try { w.__dcSetProps(w.__dcRootName(), { visSplash: false, visOnboarding: false, visLaster: false, liveKnapp: false }); this._propsSatt = true; } catch (e) { return igjen(); }
    }
    const L = w.__aeKBLive; if (!L || !L.setState || !d.querySelector('[data-tlf="1"]')) return igjen();
    L.gKan = this.ingenGuide;
    try { L.setState({ splash: false }); } catch (e) {}
    if (this._tastDoc !== d) { this._tastDoc = d; d.addEventListener('keydown', e => this.tast(e)); }
    this._appKey = null;
    this._koblT = setTimeout(() => this.setState({ appKlar: true }, () => this.appVis(true)), 600);
  }
  app() {
    const f = this.appRef.current;
    try { const L = f && f.contentWindow && f.contentWindow.__aeKBLive; if (L && L.gKan !== this.ingenGuide) L.gKan = this.ingenGuide; return L || null; } catch (e) { return null; }
  }
  tlfNaa() { let tlf = { skjerm: 'hjem' }; this.scen().steg.slice(0, this.state.steg + 1).forEach(m => { if (m.tlf) tlf = m.tlf; }); return tlf; }
  appVis(tving) {
    if (!this.state.appKlar) return;
    const tlf = this.tlfNaa(), key = this.state.scen + '|' + JSON.stringify(tlf);
    if (!tving && key === this._appKey) return;
    const L = this.app(); if (!L) return;
    this._appKey = key;
    try { this.appSett(L, tlf); } catch (e) { console.warn('[assistent] appstyring:', e && e.message); }
  }
  appSett(L, tlf) {
    const M = this.M, kv = tlf.kurv ? M.kurver[tlf.kurv] : null, G = L.G, naa = L.state.skjerm, sk = tlf.skjerm || 'hjem';
    const lin = kv ? kv.linjer.map(l => ({ navn: l.navn, pris: l.pris, ant: l.antall })) : [];
    const kurv = { linjer: lin, ekstraAntall: lin.reduce((a, x) => a + x.ant, 0), ekstraSum: lin.reduce((a, x) => a + x.ant * x.pris, 0), saldoPaa: false, tips: 0, levModus: 'levering', levTid: 0, bet: 0, miniKurv: false, produkt: null, kArk: null };
    clearTimeout(this._appT);
    if (G && this._venteCelle && !(sk === 'venteliste' && tlf.paaListe)) { try { G.WAITLIST.delete(this._venteCelle); } catch (e) {} }
    if (sk === 'hjem' || sk === 'venteliste') {
      clearInterval(L._sp); clearInterval(L._spTick);
      const v = sk === 'venteliste', c = v && G ? G.coverage(tlf.adresse) : null;
      if (v) { this._venteCelle = c && c.cell; if (G && tlf.paaListe && c) G.waitlist(c.cell); }
      L.setState(Object.assign({}, kurv, { linjer: [], ekstraAntall: 0, ekstraSum: 0, spT0: 0, spStadie: 0, liveAvsluttet: true, levert: false, ekstraAdr: v ? [{ merke: 'Ny', adr: tlf.adresse, info: '' }] : [], adr: v ? 2 : 0, dekning: c || { covered: true }, sheet: v ? 'adresse' : null }));
      if (naa !== 'hjem') L.gaaNaa('hjem');
      if (v) setTimeout(() => { const L2 = this.app(); L2 && L2.forceUpdate(); }, 60);
    } else if (sk === 'bekreft') {
      clearInterval(L._sp); clearInterval(L._spTick);
      L.setState(Object.assign({}, kurv, { sheet: null, adr: 0, spT0: 0, liveAvsluttet: true }));
      if (naa !== 'kurv') L.gaa('kurv');
    } else {
      L.setState(Object.assign({}, kurv, { sheet: null, adr: 0 }));
      if (naa !== 'sporing') L.startSporing();
      if (sk === 'sporing') this._appT = setTimeout(() => { const L2 = this.app(); if (L2 && L2.state.skjerm === 'sporing' && (L2.state.spStadie || 0) < 1) L2.settStadie(1); }, 2600);
    }
  }
  appSjekk() {
    if (!this.state.appKlar) return; const L = this.app(); if (!L) return;
    if (this.tlfNaa().skjerm !== 'bekreft' || L.state.skjerm !== 'sporing') return;
    const st = this.scen().steg; let j = -1;
    for (let i = this.state.steg + 1; i < st.length; i++) { if (st[i].tlf && st[i].tlf.skjerm === 'ordre') { j = i; break; } }
    if (j > -1) { this.stopp(); this.setState({ steg: j, skriver: false, spiller: false }); }
  }

  // ---- Avspilling ----
  stopp() { clearTimeout(this._t); clearTimeout(this._t2); }
  kjor() {
    this.stopp(); if (!this.state.spiller || !this.state.synlig) return;
    const k = this.tempoK(), sc = this.scen(), i = this.state.steg + 1, S = this.M.scenarier;
    if (i >= sc.steg.length) { this._t = setTimeout(() => this.velg((this.state.scen + 1) % S.length), 8000 * k); return; }
    const m = sc.steg[i], f = sc.steg[this.state.steg];
    let vent = f ? ({ bruker: 1100, aktivitet: 1300, assistent: 2600, tid: 1500 }[f.fra] || 1400) : 700;
    if (f && f.tlf) vent += 2600; if (f && f.kort) vent += 1000;
    vent *= k;
    if (m.fra === 'assistent') {
      this._t = setTimeout(() => { this.setState({ skriver: true }); this._t2 = setTimeout(() => this.vis(i), (600 + Math.min(1800, (m.tekst || '').length * 16)) * k); }, vent);
    } else this._t = setTimeout(() => this.vis(i), vent);
  }
  vis(i) { this.setState({ steg: i, skriver: false }, () => this.kjor()); }
  velg(i) { this.stopp(); this.setState({ scen: i, steg: this.state.spiller ? -1 : 0, skriver: false }, () => this.kjor()); }
  neste() { this.stopp(); const i = this.state.steg + 1; if (i >= this.scen().steg.length) return; this.setState({ steg: i, skriver: false, spiller: false }); }
  forrige() { this.stopp(); this.setState({ steg: Math.max(0, this.state.steg - 1), skriver: false, spiller: false }); }
  hopp() { const st = this.scen().steg; let j = -1; for (let i = this.state.steg + 1; i < st.length; i++) { if (st[i].tlf) { j = i; break; } } this.stopp(); if (j < 0) { this.neste(); return; } this.setState({ steg: j, skriver: false, spiller: false }); }
  spill() { const p = !this.state.spiller; this.setState({ spiller: p, steg: (p && this.state.steg + 1 >= this.scen().steg.length) ? -1 : this.state.steg }, () => p ? this.kjor() : this.stopp()); }
  omstart() { this.stopp(); this.setState({ steg: -1, skriver: false, spiller: true }, () => this.kjor()); }

  tast(e) {
    const t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, s = this.state.sek; let h = true;
    if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'j') this.gaa(s + 1);
    else if (k === 'ArrowUp' || k === 'PageUp' || k === 'k') this.gaa(s - 1);
    else if (k === 'ArrowRight') { s === 2 ? this.neste() : this.gaa(s + 1); }
    else if (k === 'ArrowLeft') { s === 2 ? this.forrige() : this.gaa(s - 1); }
    else if (k === 'Home') this.gaa(0); else if (k === 'End') this.gaa(99);
    else if (/^[1-9]$/.test(k)) this.gaa(+k - 1);
    else if (k === 'p') this.spill();
    else h = false;
    if (h) e.preventDefault();
  }
  gaa(i) {
    const rot = this.rotRef.current; if (!rot) return;
    const S = this._sekker = Array.from(rot.querySelectorAll('[data-sek]')); if (!S.length) return;
    i = Math.max(0, Math.min(S.length - 1, i));
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rot.scrollTo({ top: S[i].offsetTop, behavior: rm ? 'auto' : 'smooth' });
  }

  regn() {
    if (this._regn) return this._regn;
    let s = 7; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const d = []; for (let i = 0; i < 46; i++) { d.push(React.createElement('span', { key: i, style: { position: 'absolute', left: (r() * 100).toFixed(1) + '%', top: 0, width: '1px', height: (10 + r() * 16).toFixed(0) + 'px', background: 'rgba(245,243,239,.5)', animation: 'regn ' + (1.5 + r() * 1.3).toFixed(2) + 's ' + (r() * 3).toFixed(2) + 's linear infinite', willChange: 'transform', pointerEvents: 'none' } })); }
    this._regn = React.createElement('div', { 'aria-hidden': true, style: { position: 'absolute', inset: 0, overflow: 'hidden' } }, d);
    return this._regn;
  }
  prikker() {
    if (this._prikker) return this._prikker;
    this._prikker = React.createElement('div', { style: { display: 'flex', gap: '4px', padding: '6px 2px' } }, [0, 1, 2].map(i => React.createElement('span', { key: i, style: { width: '7px', height: '7px', borderRadius: '50%', background: '#8C847C', animation: 'prikk 1.2s ' + (i * 0.16) + 's ease-in-out infinite' } })));
    return this._prikker;
  }

  renderVals() {
    const M = this.M, S = M.scenarier, sc = this.scen(), { steg, scen, sek, spiller, skriver, appKlar } = this.state;
    const kr = n => n + ' kr';
    const vist = sc.steg.slice(0, steg + 1);
    const tlf = this.tlfNaa();
    const resolveKurv = id => {
      const kv = M.kurver[id]; if (!kv) return null; const b = M.butikker[kv.butikk] || {};
      const sum = kv.linjer.reduce((a, l) => a + l.antall * l.pris, 0), lev = sum >= M.gratisOver ? 0 : M.frakt;
      return Object.assign({}, kv, { butikkNavn: b.navn, sted: b.sted, sum, levering: lev, total: sum + lev, linjer: kv.linjer.map(l => Object.assign({}, l, { sumTekst: kr(l.antall * l.pris) })), leveringTekst: lev === 0 ? 'Gratis over ' + M.gratisOver + ' kr' : kr(lev), totalTekst: kr(sum + lev) });
    };
    const meldinger = vist.map((m, i) => {
      const o = Object.assign({}, m, { erBruker: m.fra === 'bruker', erAssistent: m.fra === 'assistent', erAktivitet: m.fra === 'aktivitet', erTid: m.fra === 'tid', visButikker: m.kort === 'butikker', visKurv: m.kort === 'kurv', visOppdatert: m.kort === 'oppdatert', visKnapp: !!m.knapp });
      if (o.visButikker) o.butikkListe = (m.butikker || []).map((id, j) => { const b = M.butikker[id] || {}; return Object.assign({}, b, { nr: j + 1, prisTekst: kr(b.pris), leveringTekst: 'levering ' + kr(b.levering) }); });
      if (o.visKurv || o.visOppdatert) o.k = resolveKurv(m.kurv) || {};
      if (o.visOppdatert) { const op = (o.k && o.k.oppdatert) || {}; o.op = Object.assign({}, op, { forrigeLevTekst: kr(op.forrigePris || 0), forrigeTotalTekst: kr(op.forrigeTotal || 0), nyLevTekst: kr(o.k.sum || 0), nyTotalTekst: o.k.totalTekst, nyVindu: o.k.vindu }); }
      return o;
    });
    const k = tlf.kurv ? resolveKurv(tlf.kurv) : null, sk = tlf.skjerm || 'hjem';
    const n = sc.steg.length, titler = ['Åpning', 'Hvorfor nå', 'Prøv det', 'Slik henger det sammen', 'Hvorfor Ærend vinner her', 'Veien videre', 'Avslutning', 'Developer appendix'];
    const visVedlegg = this.props.visVedlegg !== false, antall = visVedlegg ? 8 : 7;
    const vw = this.state.vw || 1280, vh = this.state.vh || 800, mob = vw <= 900;
    const H = Math.round(mob ? Math.min(640, vw * 1.55) : Math.max(520, Math.min(780, vh - 290)));
    const s = H / 868;
    const visChip = !!(appKlar && k && (sk === 'bekreft' || sk === 'ordre' || sk === 'sporing'));
    const chipTekst = !k ? '' : sk === 'bekreft' ? (k.oppdatert ? 'Nytt tilbud ' + k.oppdatert.tid + ' · ' + k.totalTekst + ', var ' + kr(k.oppdatert.forrigeTotal) : 'Fra assistent · gyldig til ' + k.gyldigTil) : 'Bestilt via assistent · ' + k.ordre;
    return {
      rotRef: this.rotRef, chatRef: this.chatRef, appRef: this.appRef,
      tlfH: H + 'px', tlfB: Math.round(414 * s) + 'px', tlfS: s.toFixed(4),
      appSrc: this.state.appSrc, appLastet: () => this.appLastet(), appOp: appKlar ? 1 : 0, appLaster: !appKlar,
      visChip, chipTekst,
      regn: this.props.regn === false ? null : this.regn(), prikker: this.prikker(),
      faner: S.map((x, i) => ({ navn: x.navn, aktiv: i === scen, passiv: i !== scen, velg: () => this.velg(i) })),
      meldinger, skriver, tom: steg < 0 && !skriver,
      stegTekst: Math.max(0, steg + 1) + '/' + n, fremdrift: (n ? Math.max(0, steg + 1) / n * 100 : 0).toFixed(0) + '%',
      spiller, pauset: !spiller,
      neste: () => this.neste(), forrige: () => this.forrige(), spill: () => this.spill(), hopp: () => this.hopp(), omstart: () => this.omstart(),
      kontakt: (M.kontakt && M.kontakt.linje) || '',
      visVedlegg,
      vedlegg: S.map(x => ({ navn: x.navn, id: x.id, rader: x.steg.map((m, i) => ({ nr: i + 1, fra: m.fra, tekst: m.tekst, verktoy: m.verktoy || '—' })) })),
      prikkListe: Array.from({ length: antall }, (_, i) => ({ nr: i, aktiv: i === sek, passiv: i !== sek, tittel: (i + 1) + ' · ' + titler[i], gaa: () => this.gaa(i) }))
    };
  }
}
