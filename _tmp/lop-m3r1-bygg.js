
const src = await readFile('_tmp/lop-for-m3.txt');
const A1 = JSON.parse(await readFile('_tmp/lop-m3r1-a.json')), A2 = JSON.parse(await readFile('_tmp/lop-m3r1-b.json')), A3 = JSON.parse(await readFile('_tmp/lop-m3r1-c.json'));
let L = src.split('\n');
const idx = (pre, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.startsWith(pre)); if (i < 0) throw new Error('fant ikke: ' + pre); return i; };
const blokk = (a, b, ny) => { const i = idx(a), j = idx(b, i + 1); L.splice(i, j - i, ...(ny ? ny.replace(/\n$/, '').split('\n') : [])); };
const rep = (find, ny) => { let n = 0, at = -1; L.forEach((l, i) => { if (l.includes(find)) { n++; at = i; } }); if (n !== 1) throw new Error('rep ' + n + ' treff: ' + find.slice(0, 90)); L[at] = L[at].split(find).join(ny); };
rep('  tegn(al) {', '  tegn2d(al) {');
rep('const gl = this.glInit(), obs = [];', 'const obs = [];');
rep('if (!gl) this.vann2d(g, w, h, P, d * PX);', 'this.vann2d(g, w, h, P, d * PX);');
rep("this.fxNy({ k: 'd', x: bx + s * m * .5, y: byy - m * 2.2, vx: s * (.5 + Math.random() * 1.3), vy: -.3 - Math.random(), g: .09, l: 12 + Math.random() * 10, m: 22, s: 1 + Math.random() * 1.4, c: '#FFFFFF', sc: .8 });", 'this.fxNy(0, bx + s * m * .5, byy - m * 2.2, s * (.5 + Math.random() * 1.3), -.3 - Math.random(), .09, 12 + Math.random() * 10, 22, 1 + Math.random() * 1.4, 0, 0, 0, .8);');
rep('const harF = this.tFx(g, 0); g.restore();', 'this.tFx(g, false); g.restore();');
{ const i = L.findIndex(l => l.includes('if (topp || harF || this._toppSkitten)')); if (i < 0) throw new Error('topp'); L.splice(i, 1); }
{ const i = L.findIndex(l => l.includes('if (gl) this.tegnVann(gl, w, h, m, by, d, T, vf, obs, P, sx, sy,')); if (i < 0) throw new Error('tegnVann-kall'); L.splice(i, 1); }
{ const i = idx('  tegn2d(al) {'); L.splice(i, 0, ...A3.scene.replace(/\n$/, '').split('\n')); }
blokk('  settSeil = () => {', '  start() {', A1.settSeil);
blokk('  start() {', '  loop = (now) => {', A1.start);
blokk('  loop = (now) => {', '  // Alt her er tilbakemelding', A1.loop);
blokk('  portFeiring(i, m) {', '  // Treff: bildet fryser', A1.port);
blokk('  // Treff: bildet fryser', '  // Øverst under spilling', '');
blokk('  hud() {', '  skjermPos(o) {', A1.hud);
{ const i = idx('  vestSprekk(x, y) {'); L[i] = A1.vestSprekk; }
blokk('  hendelse(e) {', '  // Partikler (bare pynt', A1.hendelse);
blokk('  // Partikler (bare pynt', '  pauseNaa(type) {', A1.fx);
blokk('  pauseNaa(type) {', '  rundeSlutt(grunn) {', A1.pause);
rep("S.ferdig = true; this.stopp(); this._dod = grunn === 'treff' ? 1 : 0; this._frys = false;", "S.ferdig = true; this.stopp(); this._dod = grunn === 'treff' ? 1 : 0; this._frys = false; this._scroll = 0;");
rep("() => { this.tellOpp(m); if (rekord) { this.konfetti(80, '#F2C14E'); this.lyd('rekord'); } else if (nye.length) this.konfetti(44); this.tomgangStart(); }", "() => { this.tellOpp(m); if (rekord) { this.konfetti(80, true); this.lyd('rekord'); } else if (nye.length) this.konfetti(44); this.konfStart(); }");
blokk('  pekNed = ', '  snap() {', A1.pek);
rep('    window.__aeLop = this; this._snap = this.snap();', '    window.__aeLop = this; this._snap = this.snap(); this.fxInit();');
rep("im.addEventListener('load', () => { if (!this._kjor) this.tegn(0); }, { once: true });", "im.addEventListener('load', () => { this._atDirty = true; if (!this._kjor) this.tegn(0); }, { once: true });");
rep('this._dim = { w: c.width, h: c.height }; this._him = null; if (!this._kjor) this.tegnAlt();', "this._dim = { w: c.width, h: c.height }; this._him = null; this._atDirty = true; if (this._hudE && this.state.skjerm === 'spill') this.hudMaal(); if (!this._kjor) this.tegnAlt();");
rep("this._ko = []; this._fx = []; this._sky = null;", "this._neste = 0; this.fxTom(); this._sky = null;");
rep("this.setState({ skjerm: 'spill', pause: { type: 'bruker', n: 0 } }, () => { this.tegn(0); this.hud();", "this.setState({ skjerm: 'spill', pause: { type: 'bruker', n: 0 } }, () => { this.hudForbered(); this.tegn(0); this.hud();");
rep('document.fonts.ready.then(() => this.tegnAlt());', 'document.fonts.ready.then(() => { this._fontOk = true; this.tegnAlt(); });');
rep('    this.stopp(); clearInterval(this._ned); clearTimeout(this._tt); clearTimeout(this._dt); clearInterval(this._tell);', '    this.stopp(); cancelAnimationFrame(this._konfRaf); clearInterval(this._tell);');
rep('  tegnAlt() { if (!this._kjor) this.tegn(0);', '  tegnAlt() { this._atDirty = true; if (!this._kjor) this.tegn(0);');
blokk('  glInit() {', '  vann2d(', A2.gl);
blokk('  aarSprut(bx, by, m) {', '  // Redningsvesten: en livbøye', A3.aarSprut);
blokk('  // lag 0 = spillerretet', '  // Banen som er seilt', A3.tFx);
rep('this._sim = null; this._fx = []; this._dod = 0;', 'this._sim = null; this.fxTom(); this._dod = 0;');
rep('felt: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i })), ', 'felt: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i })), ftPool: this.FTP, flPool: this.FTP, ytelseVis: !!pr.ytelse, ');
rep('onPointerUp="{{ pekOpp }}" style="position:absolute;inset:0;width:100%;height:100%;display:block;"', 'onPointerUp="{{ pekOpp }}" onPointerCancel="{{ pekOpp }}" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;"');
{ const i = L.findIndex(l => l.includes('<canvas ref="{{ fRef }}"')); L.splice(i + 1, 0, '  <sc-if value="{{ ytelseVis }}" hint-placeholder-val="{{ false }}"><div data-lop-ytelse="1" style="position:absolute;left:8px;bottom:8px;z-index:80;pointer-events:none;max-width:calc(100% - 16px);box-sizing:border-box;border-radius:10px;padding:7px 9px;background:rgba(10,33,40,.9);border:1px solid rgba(255,255,255,.18);font-size:10.5px;font-weight:700;line-height:1.5;color:#D4FBEB;font-variant-numeric:tabular-nums;white-space:pre;" data-screen-label="Ytelsesmåler">Måler …</div></sc-if>'); }
rep('<span style="flex:none;width:7px;height:7px;border-radius:50%;background:#5CE0B8;animation:lopPuls 1.8s ease-in-out infinite;"></span>', '<span style="flex:none;width:7px;height:7px;border-radius:50%;background:#5CE0B8;"></span>');
{ const i = idx('  <div data-lop-pop="1"'); L.splice(i, 0,
  '  <sc-for list="{{ ftPool }}" as="p" hint-placeholder-count="6"><div data-lop-ft="{{ p.i }}" style="position:absolute;left:0;top:0;width:0;height:0;z-index:22;opacity:0;pointer-events:none;"><span style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);white-space:nowrap;font-size:15px;font-weight:800;letter-spacing:-.01em;text-shadow:0 0 3px rgba(10,33,40,.95),0 2px 8px rgba(10,33,40,.8);"></span></div></sc-for>',
  '  <sc-for list="{{ flPool }}" as="p" hint-placeholder-count="6"><div data-lop-fl="{{ p.i }}" style="position:absolute;left:0;top:0;width:0;height:0;z-index:23;opacity:0;pointer-events:none;"><svg width="20" height="20" viewBox="-10 -10 20 20" style="position:absolute;left:-10px;top:-10px;display:block;"><rect x="-8.5" y="-8.5" width="17" height="17" rx="2.5" fill="#DDB06E" stroke="#6B4420" stroke-width="1.4"></rect><circle r="4" fill="#5CE0B8"></circle></svg><svg width="18" height="18" viewBox="-9 -9 18 18" style="position:absolute;left:-9px;top:-9px;display:none;"><path d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z" fill="#7FF0CB"></path></svg></div></sc-for>'); }
{ const i = L.findIndex(l => l.startsWith('<script type="text/x-dc" data-dc-script')); const m = L[i].match(/data-props="([^"]*)"/); const un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), es = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const P = JSON.parse(un(m[1])), Q = {}; for (const k of Object.keys(P)) { Q[k] = P[k]; if (k === 'lyd') Q.ytelse = { editor: 'boolean', default: false, tsType: 'boolean', section: 'Fjordløpet' }; }
  L[i] = L[i].replace(m[0], () => 'data-props="' + es(JSON.stringify(Q)) + '"'); }
const ci = L.findIndex(l => l.includes('class Component extends DCLogic')), rest = [];
L.forEach((l, i) => { if (i > ci && /this\._fx\b|this\._ko\b|fxNy\(\{|this\._U\b|_glS\b|etterTreff|tegnVann\(/.test(l)) rest.push((i + 1) + ': ' + l.trim().slice(0, 160)); });
const ut = L.join('\n');
const a = ut.indexOf('class Component extends DCLogic'), b = ut.indexOf('</script>', a); new Function('DCLogic', 'React', ut.slice(a, b) + '\nreturn Component;');
return { ut, rest };
