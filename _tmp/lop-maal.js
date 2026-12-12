
const kode = (src) => { const a = src.indexOf('class Component extends DCLogic'), b = src.indexOf('</script>', a); return src.slice(a, b); };
class DCL { constructor() { this.props = {}; this.state = {}; } setState(p, cb) { const v = typeof p === 'function' ? p(this.state) : p; this.state = Object.assign({}, this.state, v); if (cb) cb(); } forceUpdate() {} }
const lag = (src) => new Function('DCLogic', 'React', kode(src) + '\nreturn Component;')(DCL, { createRef: () => ({ current: null }), createElement: () => null });
async function maal(src, sek, props, merk) {
  const Comp = lag(src); window.__aeLopLed = null; window.__aeLopHvil = null;
  const c = new Comp(); c.props = Object.assign({ seilaser: 3, nivaa: 'Bronse', modus: 'Kveld' }, props || {}); c.state = Object.assign({}, c.state);
  const mk = (w, h) => { const e = document.createElement('canvas'); e.style.width = w + 'px'; e.style.height = h + 'px'; return e; };
  const W = 390, Hh = 844; c._dim = { w: W, h: Hh };
  c.gRef.current = mk(W, Hh); c.cRef.current = mk(W, Hh); c.fRef.current = mk(W, Hh); c.aRef.current = await readImage('assets/aegil-s/rear.png');
  if (c.kRef) c.kRef.current = null; c.rRef.current = null;
  const raf0 = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
  let ops = 0; const C2 = CanvasRenderingContext2D.prototype, nav = ['fill', 'stroke', 'drawImage', 'fillText', 'strokeText', 'fillRect', 'strokeRect'], orig = {};
  for (const n of nav) { orig[n] = C2[n]; C2[n] = function () { ops++; return orig[n].apply(this, arguments); }; }
  let glCalls = 0; const G = WebGLRenderingContext.prototype, oDA = G.drawArrays, oDE = G.drawElements; G.drawArrays = function () { glCalls++; return oDA.apply(this, arguments); }; G.drawElements = function () { glCalls++; return oDE.apply(this, arguments); };
  try {
    if (c.forbered) await c.forbered();
    c.settSeil(); c.stopp(); c._kjor = true; let now = 1000; c._sist = now; c._akk = 0;
    const S = c._sim, L = c.led(), DT = L.DT, tid = [], tegnk = [], opsF = [];
    const fri = (lane) => { for (let k = 1; k <= 60; k++) { const T = S.tk + k; if (c.treff(L, T, DT[T], 1 << lane, S.i0, 0) >= 0) return k; } return 99; };
    for (let f = 0; f < sek * 60 && !S.slutt; f++) {
      if (S.mv === 0) { const cur = fri(S.lane); if (cur < 22 && cur > 3) { let bv = cur, bl = S.lane; for (const q of [S.lane - 1, S.lane + 1]) if (q >= 0 && q <= 2) { const v = fri(q); if (v > bv) { bv = v; bl = q; } } if (bl !== S.lane) c.styr(bl - S.lane); } }
      now += 16.6667; ops = 0; glCalls = 0; const t0 = performance.now(); c.loop(now); tid.push(performance.now() - t0); tegnk.push(glCalls); opsF.push(ops);
      if (!c._kjor && !S.slutt) c._kjor = true;
    }
    const s = tid.slice(60).sort((a, b) => a - b), snitt = s.reduce((a, b) => a + b, 0) / s.length;
    return { merk, rammer: tid.length, m: c.simM(S), slutt: S.slutt, kasser: S.kasser, snitt: +snitt.toFixed(2), p95: +s[Math.floor(s.length * .95)].toFixed(2), verst: +s[s.length - 1].toFixed(2), over8: s.filter(x => x > 8).length, gl: Math.max(...tegnk), ops2d: Math.round(opsF.reduce((a, b) => a + b, 0) / opsF.length), ops2dMaks: Math.max(...opsF) };
  } finally { for (const n of nav) C2[n] = orig[n]; G.drawArrays = oDA; G.drawElements = oDE; window.requestAnimationFrame = raf0; }
}
