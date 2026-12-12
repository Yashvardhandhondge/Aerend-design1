// Slår sammen Kunde Bergen (mørk, B) og Kunde Lys (lys, L) til én fil med modusvariabler.
// Bruk: const M = new Function(src)(); const r = M.run(Btxt, Ltxt, patches) → { ut, rapport, stat }
const COLTOK = /#[0-9A-Fa-f]{3,8}\b|rgba?\([^()]*\)|var\(--[\w-]+\)/g;
const NORM = /#[0-9A-Fa-f]{3,8}\b|rgba?\([^()]*\)|var\(--[a-z-]+\)|this\.lys\('[a-z-]+'\)/g;
const norm = s => s.replace(NORM, '§');
const cp = (a, b) => { let k = 0; const n = Math.min(a.length, b.length); while (k < n && a[k] === b[k]) k++; return k; };
const sim = (a, b) => { if (a === b) return true; const x = a.trim(), y = b.trim(); if (!x.length || !y.length) return x === y; if (norm(x) === norm(y)) return true; return cp(x, y) >= Math.min(18, Math.min(x.length, y.length)); };
const STYLE_ATTR = new Set(['style', 'style-hover', 'style-active', 'style-focus', 'style-before', 'style-after']);
const PRES = new Set(['fill', 'stroke', 'stop-color', 'flood-color', 'stop-opacity', 'fill-opacity', 'stroke-opacity', 'opacity', 'stroke-width', 'color', 'stroke-dasharray', 'flood-opacity']);
const dekod = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function lagVars() {
  const m = new Map(); const liste = [];
  const V = (d, l) => { d = d.trim(); l = l.trim(); const k = d + '\u0001' + l; let n = m.get(k); if (!n) { n = '--m' + liste.length.toString(36); m.set(k, n); liste.push([n, dekod(d), dekod(l)]); } return 'var(' + n + ')'; };
  return { V, liste };
}
function lagRegler() { // klasse per unikt (mørk, lys)-par av deklarasjonslister
  const m = new Map(); const liste = [];
  const R = (d, l) => { const k = d + '\u0001' + l; let n = m.get(k); if (!n) { n = 'mk' + liste.length.toString(36); m.set(k, n); liste.push([n, dekod(d), dekod(l)]); } return n; };
  return { R, liste };
}
function splitTop(s, sep) { const out = []; let d = 0, q = null, cur = ''; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { cur += ch; if (ch === q) q = null; continue; } if (ch === "'") { q = ch; cur += ch; continue; } if (ch === '(') d++; else if (ch === ')') d--; if (ch === sep && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
function parseDecls(v) { const out = []; let n = 0; for (const part of splitTop(v, ';')) { const t = part.trim(); if (!t) continue; const i = t.indexOf(':'); if (i < 0 || t.startsWith('{{')) out.push({ p: '§' + (n++), v: t, raw: true }); else out.push({ p: t.slice(0, i).trim(), v: t.slice(i + 1).trim() }); } return out; }
const famKonflikt = (p, q) => p !== q && (p.startsWith(q + '-') || q.startsWith(p + '-') || (['top', 'left', 'right', 'bottom'].includes(p) && q === 'inset') || (p === 'inset' && ['top', 'left', 'right', 'bottom'].includes(q)));
function tokVerdi(bv, lv, V) { // fargetoken-nivå (for verdier med hull)
  const bs = bv.split(COLTOK), ls = lv.split(COLTOK); if (bs.length !== ls.length || bs.some((x, i) => x !== ls[i])) return null;
  const bt = bv.match(COLTOK) || [], lt = lv.match(COLTOK) || []; let ut = '';
  for (let i = 0; i < ls.length; i++) { ut += ls[i]; if (i < lt.length) ut += bt[i] === lt[i] ? lt[i] : V(bt[i], lt[i]); }
  return ut;
}
function hullVerdi(bv, lv, V) {
  const HULL = /(\{\{[^}]*\}\})/; const bs = bv.split(HULL), ls = lv.split(HULL); if (bs.length !== ls.length) return null; let ut = '';
  for (let i = 0; i < ls.length; i++) {
    if (bs[i] === ls[i]) { ut += ls[i]; continue; }
    if (i % 2 === 1) return null;
    const a = bs[i], b = ls[i]; let p = 0, s = 0;
    { let d = 0, k = 0, siste = 0; const n = Math.min(a.length, b.length); while (k < n && a[k] === b[k]) { if (a[k] === '(') d++; else if (a[k] === ')') d--; else if (a[k] === ',' && d === 0) siste = k + 1; k++; } p = siste; }
    { let d = 0, k = 0, siste = 0; while (k < a.length - p && k < b.length - p && a[a.length - 1 - k] === b[b.length - 1 - k]) { const ch = a[a.length - 1 - k]; if (ch === ')') d++; else if (ch === '(') d--; else if (ch === ',' && d === 0) siste = k + 1; k++; } s = siste; }
    const ma = a.slice(p, a.length - s), mb = b.slice(p, b.length - s); if (!ma.trim() || !mb.trim()) return null;
    ut += b.slice(0, p) + V(ma, mb) + b.slice(b.length - s);
  }
  return ut;
}
function mergeStyle(bv, lv, flagg) { // → { inline, dark[], light[] }
  const bd = parseDecls(bv), ld = parseDecls(lv);
  const nokkel = arr => { const c = {}; return arr.map(d => { c[d.p] = (c[d.p] || 0) + 1; return d.p + '#' + c[d.p]; }); };
  const bk = nokkel(bd), lk = nokkel(ld); const bMap = new Map(bk.map((k, i) => [k, i])), lMap = new Map(lk.map((k, i) => [k, i]));
  const flyttL = new Set(), flyttB = new Set(); const inl = []; const lokD = [], lokL = []; let nv = 0;
  const Vlok = (d, l) => { const n = '--v' + (nv++); lokD.push(n + ':' + d.trim()); lokL.push(n + ':' + l.trim()); return 'var(' + n + ')'; };
  ld.forEach((d, i) => {
    const bi = bMap.get(lk[i]);
    if (bi === undefined) { if (d.raw || d.v.includes('{{')) { flagg('ensidig-hull L:' + d.p); inl.push({ i, p: d.p, tx: d.raw ? d.v : d.p + ':' + d.v, fast: true }); } else flyttL.add(i); return; }
    const b = bd[bi];
    if (b.v === d.v) { inl.push({ i, bi, p: d.p, tx: d.raw ? d.v : d.p + ':' + d.v, fast: d.raw || d.v.includes('{{') }); return; }
    if (d.raw || b.raw) { flagg('rå-diff'); inl.push({ i, p: d.p, tx: d.v, fast: true }); return; }
    if (!b.v.includes('{{') && !d.v.includes('{{')) { flyttL.add(i); flyttB.add(bi); return; }
    let t = tokVerdi(b.v, d.v, Vlok); if (t === null) t = hullVerdi(b.v, d.v, Vlok);
    if (t === null) { flagg('hull-diff ' + d.p + ' | B:' + b.v.slice(0, 70) + ' | L:' + d.v.slice(0, 70)); inl.push({ i, p: d.p, tx: d.p + ':' + d.v, fast: true }); } else inl.push({ i, p: d.p, tx: d.p + ':' + t, fast: true });
  });
  bd.forEach((b, bi) => { if (lMap.has(bk[bi])) return; if (b.raw || b.v.includes('{{')) { flagg('ensidig-hull B:' + b.p); return; } flyttB.add(bi); });
  for (let runde = 0; runde < 4; runde++) { let endret = false; const fl = [...flyttL].map(i => ld[i].p).concat([...flyttB].map(i => bd[i].p));
    for (const e of inl) { if (e.flyttet || e.bi === undefined) continue; if (fl.some(q => famKonflikt(e.p, q))) { if (e.fast) { flagg('familie-hull ' + e.p); continue; } e.flyttet = true; flyttL.add(e.i); flyttB.add(e.bi); endret = true; } }
    if (!endret) break; }
  const dark = bd.filter((b, bi) => flyttB.has(bi)).map(b => b.p + ':' + b.v).concat(lokD), light = ld.filter((d, i) => flyttL.has(i)).map(d => d.p + ':' + d.v).concat(lokL);
  const inline = inl.filter(e => !e.flyttet).map(e => e.tx); return { inline: inline.length ? inline.join(';') + ';' : '', dark, light };
}
function parseTag(t) {
  const m = /^<(\/?)([A-Za-z][\w:-]*)([\s\S]*?)(\/?)>$/.exec(t); if (!m) return null;
  const attrs = []; const re = /\s+([^\s=>\/"]+)(?:="([^"]*)")?/g; let a, last = 0; const rest = m[3];
  while ((a = re.exec(rest))) { if (a.index !== last) return null; attrs.push({ k: a[1], v: a[2], has: a[2] !== undefined }); last = re.lastIndex; }
  if (rest.slice(last).trim() !== '') return null;
  return { close: m[1], name: m[2], attrs, self: m[4], tail: rest.slice(last) };
}
const lagTag = p => '<' + p.close + p.name + p.attrs.map(a => ' ' + a.k + (a.has ? '="' + a.v + '"' : '')).join('') + p.tail + p.self + '>';
function mergeTag(bt, lt, R, flagg) {
  const b = parseTag(bt), l = parseTag(lt);
  if (!b || !l || lagTag(b) !== bt || lagTag(l) !== lt) { flagg('tag-uparsbar'); return lt; }
  if (b.name !== l.name || b.close !== l.close) { flagg('tag-navn ' + b.name + '→' + l.name); return lt; }
  const bMap = new Map(b.attrs.map(a => [a.k, a])); const ut = []; let dark = [], light = [];
  const stil = (k, bv, lv) => { if (k !== 'style') { flagg('pseudo-stil-diff ' + k + ' | B:' + String(bv).slice(0, 60) + ' | L:' + String(lv).slice(0, 60)); if (lv !== undefined) ut.push({ k, has: true, v: lv }); return; }
    const r = mergeStyle(bv || '', lv || '', flagg); dark = dark.concat(r.dark); light = light.concat(r.light); if (r.inline) ut.push({ k, has: true, v: r.inline }); };
  for (const a of l.attrs) {
    const o = bMap.get(a.k);
    if (!o) { if (STYLE_ATTR.has(a.k)) stil(a.k, undefined, a.v); else if (PRES.has(a.k) && !String(a.v).includes('{{')) light.push(a.k + ':' + a.v); else { flagg('attr bare L: ' + a.k + '=' + String(a.v).slice(0, 40)); ut.push(a); } continue; }
    bMap.delete(a.k);
    if (o.v === a.v) { ut.push(a); continue; }
    if (STYLE_ATTR.has(a.k)) { stil(a.k, o.v, a.v); continue; }
    if (PRES.has(a.k)) {
      if (!o.v.includes('{{') && !a.v.includes('{{')) { ut.push(o); light.push(a.k + ':' + a.v); continue; }
      flagg('pres-hull ' + a.k + ' B:' + o.v + ' L:' + a.v); ut.push(a); continue;
    }
    flagg('attr-diff ' + a.k + ' | B:' + String(o.v).slice(0, 60) + ' | L:' + String(a.v).slice(0, 60)); ut.push(a);
  }
  for (const o of bMap.values()) { if (STYLE_ATTR.has(o.k)) stil(o.k, o.v, undefined); else { flagg('attr bare B: ' + o.k + '=' + String(o.v).slice(0, 40)); ut.push(o); } }
  if (dark.length || light.length) { const kl = R(dark.join(';'), light.join(';')); const c = ut.find(a => a.k === 'class'); if (c) c.v = c.v + ' ' + kl; else ut.push({ k: 'class', has: true, v: kl }); }
  return lagTag({ ...l, attrs: ut });
}
const SEG = /<!--[\s\S]*?-->|<\/?[A-Za-z][^<>]*>|[^<]+|</g;
function mergeMalLinje(bl, ll, V, flagg) {
  const bs = bl.match(SEG) || [], ls = ll.match(SEG) || [];
  if (bs.length !== ls.length) { flagg('struktur (' + bs.length + '→' + ls.length + ' segmenter)'); return ll; }
  let ut = '';
  for (let i = 0; i < ls.length; i++) {
    if (bs[i] === ls[i]) { ut += ls[i]; continue; }
    if (ls[i][0] === '<' && bs[i][0] === '<' && ls[i].length > 1) ut += mergeTag(bs[i], ls[i], V, flagg);
    else { flagg('tekst | B:' + bs[i].trim().slice(0, 60) + ' | L:' + ls[i].trim().slice(0, 60)); ut += ls[i]; }
  }
  return ut;
}
function mergeCssLinje(bl, ll, V, flagg) { const t = tokVerdi(bl, ll, V); if (t === null) { flagg('css-struktur'); return ll; } return t; }

// ---------- JS ----------
function jsTok(s) { // grov tokenisering: strenger, mal-strenger, kommentarer, regex, og fin-tokens i kode
  const T = []; let i = 0; const n = s.length; let sistKode = '';
  const fin = (kode) => { const m = kode.match(/[A-Za-z_$][\w$]*|\d[\w.]*|\s+|[^\sA-Za-z_$\d]/g) || []; for (const x of m) { T.push({ t: /^\s+$/.test(x) ? 'ws' : 'k', x }); if (!/^\s+$/.test(x)) sistKode = x; } };
  let kode = '';
  const flush = () => { if (kode) { fin(kode); kode = ''; } };
  while (i < n) {
    const ch = s[i];
    if (ch === "'" || ch === '"') { flush(); let j = i + 1; while (j < n && s[j] !== ch) { if (s[j] === '\\') j++; j++; } T.push({ t: 's', x: s.slice(i, j + 1) }); sistKode = 'S'; i = j + 1; continue; }
    if (ch === '`') { flush(); let j = i + 1, d = 0; while (j < n) { if (s[j] === '\\') { j += 2; continue; } if (d === 0 && s[j] === '`') break; if (s[j] === '$' && s[j + 1] === '{') { d++; j += 2; continue; } if (d > 0 && s[j] === '{') d++; else if (d > 0 && s[j] === '}') d--; j++; } T.push({ t: 'tpl', x: s.slice(i, j + 1) }); sistKode = 'S'; i = j + 1; continue; }
    if (ch === '/' && s[i + 1] === '/') { flush(); T.push({ t: 'c', x: s.slice(i) }); i = n; continue; }
    if (ch === '/' && s[i + 1] === '*') { flush(); let j = s.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; T.push({ t: 'c', x: s.slice(i, j) }); i = j; continue; }
    if (ch === '/') { flush(); if (sistKode === '' || /^[(,=:\[!&|?{};+\-*%<>~^]$/.test(sistKode) || sistKode === 'return' || sistKode === 'typeof') { let j = i + 1, kl = false; while (j < n) { if (s[j] === '\\') { j += 2; continue; } if (s[j] === '[') kl = true; else if (s[j] === ']') kl = false; else if (s[j] === '/' && !kl) break; j++; } let e = j + 1; while (e < n && /[a-z]/.test(s[e])) e++; T.push({ t: 'k', x: s.slice(i, e) }); sistKode = 'S'; i = e; continue; } }
    kode += ch; i++;
  }
  flush(); return T;
}
function hunker(a, b) { // grådig token-diff → [{a0,a1,b0,b1}]
  const H = []; let i = 0, j = 0; const eq = (x, y) => x.t === y.t && x.x === y.x;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && eq(a[i], b[j])) { i++; j++; continue; }
    let f = null;
    for (let d = 1; d <= 400 && !f; d++) for (let x = 0; x <= d; x++) { const y = d - x; if (i + x > a.length || j + y > b.length) continue; let ok = true, k = 0; for (; k < 3; k++) { const p = a[i + x + k], q = b[j + y + k]; if (!p && !q) break; if (!p || !q || !eq(p, q)) { ok = false; break; } } if (ok) { f = [x, y]; break; } }
    if (!f) f = [a.length - i, b.length - j];
    H.push({ a0: i, a1: i + f[0], b0: j, b1: j + f[1] }); i += f[0]; j += f[1];
  }
  return H;
}
const tx = (T, a, b) => T.slice(a, b).map(t => t.x).join('');
const APNE = '([{', LUKK = ')]}';
const forrige = (T, i) => { let k = i - 1; while (k >= 0 && (T[k].t === 'ws' || T[k].t === 'c')) k--; return k; };
const neste = (T, i) => { let k = i; while (k < T.length && (T[k].t === 'ws' || T[k].t === 'c')) k++; return k; };
function finnApner(T, fra) { let d = 0; for (let k = fra - 1; k >= 0; k--) { const t = T[k]; if (t.t !== 'k') continue; if (LUKK.includes(t.x)) d++; else if (APNE.includes(t.x)) { if (d === 0) return k; d--; } } return -1; }
function finnLukker(T, ap) { let d = 0; for (let k = ap; k < T.length; k++) { const t = T[k]; if (t.t !== 'k') continue; if (APNE.includes(t.x)) d++; else if (LUKK.includes(t.x)) { d--; if (d === 0) return k; } } return -1; }
function omslutt(B, L, h) {
  const UTTR = ['(', ',', ':', '=', '[', '?', 'return', '+', '-', '*', '/', '!', '&', '|'];
  let pL = h.b0, pB = h.a0;
  for (let it = 0; it < 12; it++) {
    const oL = finnApner(L, pL), oB = finnApner(B, pB); if (oL < 0 || oB < 0) return null;
    const cL = finnLukker(L, oL), cB = finnLukker(B, oB); if (cL < 0 || cB < 0) return null;
    const ch = L[oL].x; if (B[oB].x !== ch) return null;
    const p = forrige(L, oL), pb = forrige(B, oB); const pv = p >= 0 ? L[p].x : '', pt = p >= 0 ? L[p].t : ''; if ((pb >= 0 ? B[pb].x : '') !== pv) return null;
    const q = neste(L, cL + 1); const nv = q < L.length ? L[q].x : ''; const q2 = q < L.length ? neste(L, q + 1) : L.length; const nv2 = q2 < L.length ? L[q2].x : '';
    const uttr = pt === 'k' && UTTR.includes(pv);
    if (ch === '{' && uttr && pv !== '>') return { b0: oL, b1: cL + 1, a0: oB, a1: cB + 1, kode: '(__aeLys ? ' + tx(L, oL, cL + 1) + ' : ' + tx(B, oB, cB + 1) + ')' };
    if (ch === '[' && uttr) return { b0: oL, b1: cL + 1, a0: oB, a1: cB + 1, kode: '(__aeLys ? ' + tx(L, oL, cL + 1) + ' : ' + tx(B, oB, cB + 1) + ')' };
    if (ch === '(') {
      const param = nv === '{' || (nv === '=' && nv2 === '>');
      if (!param && uttr) return { b0: oL, b1: cL + 1, a0: oB, a1: cB + 1, kode: '(__aeLys ? ' + tx(L, oL, cL + 1) + ' : ' + tx(B, oB, cB + 1) + ')' };
      if (!param && pt === 'k' && !['if', 'for', 'while', 'switch', 'catch', 'function'].includes(pv) && /^[\w$)\]]+$/.test(pv)) return { b0: oL + 1, b1: cL, a0: oB + 1, a1: cB, kode: '...(__aeLys ? [' + tx(L, oL + 1, cL) + '] : [' + tx(B, oB + 1, cB) + '])' };
    }
    pL = oL; pB = oB;
  }
  return null;
}
function mergeJsLinje(bl, ll, flagg, behold) {
  const B = jsTok(bl), L = jsTok(ll); const H = hunker(B, L); if (!H.length) return ll;
  const ut = []; const hard = [];
  for (let hi = 0; hi < H.length; hi++) { const h = H[hi];
    let { a0, a1, b0, b1 } = h; // a = B, b = L
    const bMin = hi ? H[hi - 1].b1 : 0, bMax = hi + 1 < H.length ? H[hi + 1].b0 : L.length;
    const ren = (T, x0, x1) => T.slice(x0, x1).filter(t => t.t !== 'ws');
    const rb = ren(B, a0, a1), rl = ren(L, b0, b1);
    if (rb.length === 1 && rl.length === 1 && rb[0].t === 's' && rl[0].t === 's') { ut.push({ a0, a1, b0, b1, kode: '__aeM(' + rb[0].x + ', ' + rl[0].x + ')' }); continue; }
    const prim = t => t.t === 's' || (t.t === 'k' && /^[\w$.]+$/.test(t.x) && !/^\.$/.test(t.x));
    if (rb.length === 1 && rl.length === 1 && prim(rb[0]) && prim(rl[0])) { const p = forrige(L, b0), q = neste(L, b1); const pv = p >= 0 ? L[p].x : '', nv = q < L.length ? L[q].x : ''; const lit = (t) => t.t === 's' || /^(\d[\w.]*|\.\d+|true|false|null|undefined)$/.test(t.x); const idOk = ['(', ',', ':', '?', '[', 'return', '=', '+', '-', '*', '/', '&', '|', '!', '<', '>'].includes(pv) && !['=', ':', '('].includes(nv); if (pv !== '.' && nv !== ':' && nv !== '(' && ((lit(rb[0]) && lit(rl[0])) || idOk)) { ut.push({ a0, a1, b0, b1, kode: '(__aeLys ? ' + rl[0].x + ' : ' + rb[0].x + ')' }); continue; } }
    let ok = false;
    for (let it = 0; it < 400; it++) {
      let d = 0, min = 0; for (let k = b0; k < b1; k++) { const t = L[k]; if (t.t !== 'k') continue; if (APNE.includes(t.x)) d++; else if (LUKK.includes(t.x)) { d--; if (d < min) min = d; } }
      if (min < 0) { if (b0 <= bMin) break; b0--; a0--; continue; }
      if (d > 0) { if (b1 >= bMax) break; b1++; a1++; continue; }
      const p = forrige(L, b0), q = neste(L, b1); const pv = p >= 0 ? L[p].x : '', pt = p >= 0 ? L[p].t : '', nv = q < L.length ? L[q].x : '';
      const pp = p >= 0 ? forrige(L, p) : -1; const ppv = pp >= 0 ? L[pp].x : '';
      const startOk = p < 0 ? false : (pt === 'k' && (['(', '[', ',', '?', 'return'].includes(pv) || pv === ':' || (pv === '=' && !['=', '!', '<', '>'].includes(ppv)) || (pv === '>' && ppv === '=')));
      if (!startOk) { if (b0 <= bMin) break; b0--; a0--; continue; }
      const sluttOk = q >= L.length || [')', ']', ',', ';', '}'].includes(nv) || (nv === ':' && pv === '?');
      if (!sluttOk) { if (b1 >= bMax) break; b1++; a1++; continue; }
      ok = true; break;
    }
    const mb = tx(B, a0, a1).trim(), ml = tx(L, b0, b1).trim();
    const topp = (T, x0, x1) => { let d = 0, komma = 0, q = 0, c = 0; for (let k = x0; k < x1; k++) { const t = T[k]; if (t.t !== 'k') continue; if (APNE.includes(t.x)) d++; else if (LUKK.includes(t.x)) d--; else if (d === 0) { if (t.x === ',' || t.x === ';') komma++; else if (t.x === '?') q++; else if (t.x === ':') c++; } } return { komma, q, c }; };
    const tb = topp(B, a0, a1), tl = topp(L, b0, b1);
        if (!ok || !mb || !ml || tb.komma || tl.komma || tb.q !== tb.c || tl.q !== tl.c || ml.startsWith('{') || mb.startsWith('{')) { hard.push(h); continue; }
    ut.push({ a0, a1, b0, b1, kode: '(__aeLys ? ' + ml + ' : ' + mb + ')' });
  }
  let enh = ut;
  if (hard.length) {
    if (behold) { flagg('js-behold-L (' + hard.length + ' hunker)'); enh = ut.filter(u => !hard.some(h => h.b0 < u.b1 && u.b0 < h.b1 && !(u.b0 === h.b0 && u.b1 === h.b1))); }
    else {
      let wraps = [];
      for (const h of hard) { const w = omslutt(B, L, h); if (!w) { flagg('js-MANUELL | B:' + tx(B, h.a0, h.a1).slice(0, 90) + ' | L:' + tx(L, h.b0, h.b1).slice(0, 90)); return null; } if (!wraps.some(x => x.b0 === w.b0 && x.b1 === w.b1)) wraps.push(w); }
      wraps = wraps.filter(w => !wraps.some(o => o !== w && o.b0 <= w.b0 && o.b1 >= w.b1));
      flagg('js-omsluttet ×' + wraps.length + ' | ' + wraps.map(w => tx(L, w.b0, Math.min(w.b1, w.b0 + 12)).slice(0, 44)).join(' ¦ '));
      enh = ut.filter(u => !wraps.some(w => u.b0 < w.b1 && w.b0 < u.b1)).concat(wraps);
    }
  }
  enh.sort((x, y) => x.b0 - y.b0);
  for (let k = 1; k < enh.length; k++) if (enh[k].b0 < enh[k - 1].b1) { flagg('js-overlapp'); return null; }
  let res = '', pos = 0; for (const u of enh) { res += tx(L, pos, u.b0) + u.kode; pos = u.b1; } res += tx(L, pos, L.length);
  return res;
}

function run(Btxt, Ltxt, opts) {
  opts = opts || {};
  const B = Btxt.split('\n'), L = Ltxt.split('\n'); const rapport = []; const stat = {};
  const tell = k => { stat[k] = (stat[k] || 0) + 1; };
  // justering
  let i = 0, j = 0; const par = new Map(), bareL = [], bareB = [], blokker = [];
  while (i < B.length && j < L.length) {
    if (B[i] === L[j]) { i++; j++; continue; }
    if (sim(B[i], L[j])) { par.set(j, i); i++; j++; continue; }
    let f = null;
    for (let d = 1; d <= 60 && !f; d++) for (let a = 0; a <= d; a++) { const b = d - a; if (i + a < B.length && j + b < L.length && B[i + a].trim().length > 8 && sim(B[i + a], L[j + b])) { f = [a, b]; break; } }
    if (!f) throw new Error('mistet synk ' + (i + 1) + '/' + (j + 1));
    if (f[0] === f[1]) for (let k = 0; k < f[0]; k++) par.set(j + k, i + k);
    else { blokker.push({ b: [i, i + f[0]], l: [j, j + f[1]] }); for (let k = 0; k < f[0]; k++) bareB.push(i + k); for (let k = 0; k < f[1]; k++) bareL.push(j + k); }
    i += f[0]; j += f[1];
  }
  const cL = L.findIndex(l => l.startsWith('class Component'));
  const h0 = L.findIndex(l => l.trim() === '<helmet>'), h1 = L.findIndex(l => l.trim() === '</helmet>');
  // medlemmer i klassen (for rapport)
  const medlem = []; let cur = null; for (let k = cL; k < L.length; k++) { const m = /^  (?:async\s+|static\s+|get\s+|set\s+)?([A-Za-z_$][\w$]*)\s*(=(?!=)|\()/.exec(L[k]); if (m) cur = { navn: m[1], felt: m[2] === '=', linje: k }; medlem[k] = cur; }
  const { V, liste } = lagVars(); const Rg = lagRegler(); const ut = L.slice(); const felt = {}; const beholdL = new Set(opts.beholdL || []), helL = new Set(opts.helL || []), helB = new Set(opts.helB || []);
  for (const [lj, bi] of par) {
    if (helL.has(lj + 1)) { tell('hel L'); continue; }
    if (helB.has(lj + 1)) { ut[lj] = B[bi]; tell('hel B'); continue; }
    const reg = (opts.regioner || {})[lj + 1];
    if (reg && lj >= cL) {
      let bl = B[bi], ll = L[lj]; const sub = [];
      reg.forEach((g, n) => { const kutt = (s) => { const a = s.indexOf(g.fra); const b = s.indexOf(g.til, a); if (a < 0 || b < 0) throw new Error('region ikke funnet L' + (lj + 1) + ' ' + g.fra); return [s.slice(0, a), s.slice(a, b), s.slice(b)]; }; const x = kutt(bl), y = kutt(ll); bl = x[0] + '__REG' + n + '__' + x[2]; ll = y[0] + '__REG' + n + '__' + y[2]; sub.push('...(__aeLys ? { ' + y[1] + ' } : { ' + x[1] + (g.ekstraB || '') + ' })'); });
      const flaggR = (m) => { tell('FLAGG ' + m.split(/[ :|]/)[0]); rapport.push('L' + (lj + 1) + ' B' + (bi + 1) + ' ' + m); };
      let r = mergeJsLinje(bl, ll, flaggR, beholdL.has(lj + 1)); if (r === null) throw new Error('region-linje feilet L' + (lj + 1));
      sub.forEach((s, n) => { r = r.replace('__REG' + n + '__', () => s); }); ut[lj] = r; tell('js region'); continue;
    }
    const flagg = (m) => { tell('FLAGG ' + m.split(/[ :|]/)[0]); rapport.push('L' + (lj + 1) + ' B' + (bi + 1) + ' ' + m); };
    if (lj >= cL) {
      const r = mergeJsLinje(B[bi], L[lj], flagg, beholdL.has(lj + 1));
      if (r === null) { tell('js manuell'); } else { ut[lj] = r; tell('js auto'); const m = medlem[lj]; if (m && m.felt) { felt[m.navn] = (felt[m.navn] || 0) + 1; } }
    } else if (lj > h0 && lj < h1) { ut[lj] = mergeCssLinje(B[bi], L[lj], V, flagg); tell('helmet'); }
    else { ut[lj] = mergeMalLinje(B[bi], L[lj], Rg.R, flagg); tell('mal'); }
  }
  for (const bl of blokker) rapport.push('BLOKK B' + (bl.b[0] + 1) + '–' + bl.b[1] + ' ↔ L' + (bl.l[0] + 1) + '–' + bl.l[1]);
  // manuelle lapper: { linje (L, 1-basert), finn, erstatt } eller { linje, hel }
  for (const p of (opts.lapper || [])) { const k = p.linje - 1; if (p.hel !== undefined) { ut[k] = p.hel; continue; } if (!ut[k].includes(p.finn)) throw new Error('lapp finner ikke: L' + p.linje + ' ' + p.finn.slice(0, 60)); ut[k] = ut[k].split(p.finn).join(p.erstatt); }
  stat.vars = liste.length; stat.regler = Rg.liste.length; stat.par = par.size; stat.bareL = bareL.length; stat.bareB = bareB.length;
  return { ut, rapport, stat, liste, regler: Rg.liste, felt, cL, h0, h1, B, L, par };
}
return { run, mergeJsLinje, mergeMalLinje, jsTok, hunker, norm };
