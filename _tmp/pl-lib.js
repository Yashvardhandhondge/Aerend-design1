// Skydans-bibliotek: fargeoversettelse mørk fjord-glass → lys Skydans. Brukes av motoren (bygg) og av __sky (kjøretid i Partner).
// Bruk: const S = new Function(src)();
const COLRE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)/g;
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), r2 = (x) => Math.round(x * 100) / 100;
function parseC(tok) { tok = String(tok).trim(); let m;
  if (tok[0] === '#') { let h = tok.slice(1); if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join(''); if (h.length !== 6 && h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 }; }
  if ((m = tok.match(/^rgba?\(([^)]*)\)$/))) { const p = m[1].split(/[,\/\s]+/).filter(Boolean).map(Number); if (p.length < 3 || p.some(isNaN)) return null; return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  return null; }
function fam(c) { const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), ch = (mx - mn) / 255, l = (mx + mn) / 510; let h = 0;
  if (mx !== mn) { const d = mx - mn; h = mx === c.r ? ((c.g - c.b) / d) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4; h *= 60; if (h < 0) h += 360; }
  let f;
  if (ch < .09) f = 'noy'; else if (h >= 175 && h < 235) f = l < .45 ? 'fjord' : 'noy'; else if (h >= 140 && h < 175) f = 'mint'; else if (h >= 8 && h < 30) f = 'glod'; else if (h >= 30 && h < 58) f = 'gull'; else if (h >= 340 || h < 8) f = 'rod'; else f = 'annet';
  return { f, l, h, ch, mork: l < .2 }; }
const INK = { tittel: '#03313C', brod: '#142226', sterk: '#2C464E', sek: '#4B5E64', dempet: '#627276', mint: '#046850', glod: '#A63B0E', gull: '#7A4F08', rod: '#B3261E' };
function mapTx(tok, bold) { const c = parseC(tok); if (!c) return null; const k = fam(c);
  if (k.f === 'noy') { if (k.l < .55) return null; const s = k.l * c.a; return s >= .9 ? (bold ? INK.tittel : INK.brod) : s >= .82 ? INK.sterk : s >= .7 ? INK.sek : INK.dempet; }
  if (k.l < .5) return null;
  if (k.f === 'mint') return INK.mint; if (k.f === 'glod') return INK.glod; if (k.f === 'gull') return INK.gull; if (k.f === 'rod') return k.l >= .6 ? INK.rod : null;
  return null; }
function mapSvg(tok) { if (!tok || /\{\{|none|url\(|currentColor|transparent/.test(tok)) return null; const c = parseC(tok); if (!c) return null; const k = fam(c);
  if (k.f === 'noy') { if (k.l < .55) return null; const s = k.l * c.a; if (k.l >= .85) return c.a >= .95 ? '#1E4F5C' : 'rgba(30,79,92,' + r2(cl(c.a, .3, 1)) + ')'; return s >= .7 ? INK.sek : INK.dempet; }
  if (k.l < .5) return null;
  if (k.f === 'mint') return c.a >= .95 ? '#0A8466' : 'rgba(10,132,102,' + r2(cl(c.a, .35, 1)) + ')';
  if (k.f === 'glod') return k.l >= .62 ? '#E0582A' : null; if (k.f === 'gull') return k.l >= .58 ? '#B8821A' : null; if (k.f === 'rod') return k.l >= .65 ? '#C8372D' : null;
  return null; }
// ett fargetoken i en bakgrunn på omgjort flate
function bgTok(tok, glow) { const c = parseC(tok); if (!c) return tok; const k = fam(c);
  if (c.a <= .001) return tok;
  if (c.a < .9) {
    if (k.f === 'noy' && k.l >= .85) return c.a > .45 ? tok : 'rgba(30,79,92,' + r2(glow ? cl(c.a * .18, .01, .04) : cl(c.a * .62, .04, .13)) + ')';
    if (k.mork || k.f === 'fjord' || (k.f === 'noy' && k.l < .3)) return 'rgba(30,79,92,' + r2(cl(c.a * .22, .04, .1)) + ')';
    if (k.f === 'mint') return 'rgba(92,224,184,' + r2(cl(c.a * 1.8, .16, .46)) + ')';
    if (k.f === 'glod') return 'rgba(242,109,61,' + r2(cl(c.a * 1.5, .1, .3)) + ')';
    if (k.f === 'gull') return 'rgba(242,193,78,' + r2(cl(c.a * 1.7, .18, .42)) + ')';
    return tok; }
  if (k.f === 'fjord' || k.mork) return '#FFFFFF';
  if (k.f === 'noy' && k.l >= .9 && k.ch > .02 && c.r > c.b + 4) return '#E8F3F7'; // varm nesten-hvit → kjølig
  return tok; }
const mapBgTokens = (v, glow) => String(v).replace(COLRE, t => bgTok(t, glow));
function bgKind(v) { v = String(v); if (/\{\{/.test(v)) return 'hole'; if (/url\(/.test(v)) return 'media';
  const toks = (v.match(COLRE) || []).map(parseC).filter(Boolean); if (!toks.length) return /^\s*(transparent|none)\s*$/.test(v) ? null : (/\bwhite\b/i.test(v) ? 'lys' : null);
  const K = toks.map(c => ({ c, k: fam(c) })), op = K.filter(x => x.c.a >= .9), syn = K.filter(x => x.c.a > .001 && x.c.a < .9), hasZero = K.some(x => x.c.a <= .02);
  const dark = (x) => x.k.f === 'fjord' || x.k.mork || (x.k.f === 'noy' && x.k.l < .3);
  if (op.length) {
    const fjOp = (x) => x.k.f === 'fjord' || (x.k.l < .2 && x.c.b > x.c.r + 6);
    if (op.every(dark) && !op.some(fjOp)) return 'annet'; // nøytral svart (blekk-merker, kamera) beholdes
    if (op.every(dark)) { if (hasZero && K.every(x => dark(x)) && /^\s*linear-gradient/.test(v)) return 'fjordfade'; const o = syn.find(x => x.k.f === 'mint' || x.k.f === 'glod' || x.k.f === 'gull'); return o ? 'fjord+' + o.k.f : 'fjord'; }
    if (op.every(x => x.k.l >= .85)) return 'lys';
    if (op.every(x => x.k.f === 'mint' && x.k.l >= .55)) return 'mint';
    if (op.some(x => x.k.f === 'glod' || x.k.f === 'rod')) return 'glod';
    if (op.some(x => x.k.f === 'gull')) return 'gull';
    return 'annet'; }
  if (!syn.length) return null;
  const maxA = Math.max(...syn.map(x => x.c.a));
  if (syn.every(x => x.k.f === 'noy' && x.k.l >= .85)) return maxA > .45 ? 'lysalfa' : (hasZero && /radial-gradient/.test(v) ? 'glow' : 'glass');
  if (syn.every(dark)) return hasZero ? 'fade' : 'morkglass';
  if (syn.every(x => x.k.f === 'mint')) return 'mintglass'; if (syn.every(x => x.k.f === 'glod' || x.k.f === 'rod')) return 'glodglass'; if (syn.every(x => x.k.f === 'gull')) return 'gullglass';
  return 'blandglass'; }
const KORT = { 'fjord': 'linear-gradient(180deg,#FFFFFF,#F3F9FC)', 'fjord+mint': 'linear-gradient(160deg,#E2FBF2,#F5FDFA)', 'fjord+glod': 'linear-gradient(160deg,#FFECE4,#FFF8F5)', 'fjord+gull': 'linear-gradient(160deg,#FFF4D8,#FFFCF2)' };
const DIS = { 'fjord': '#EDF5F9', 'fjord+mint': '#DDF9EE', 'fjord+glod': '#FFEAE1', 'fjord+gull': '#FFF1CF' };
// bakgrunn fra logikken (hull): flate ukjent → «kort» for store fjordflater
const bar = (v) => /^\s*(#[0-9a-fA-F]{3,8}|rgba?\([^()]*\))\s*$/.test(String(v));
function mapBg(v) { const k = bgKind(v); if (!k || k === 'hole' || k === 'media') return null;
  if (bar(v) && /^fjord/.test(k)) return null; // ren fjordfarge fra logikken = merke/prikk/knapp, beholdes
  if (KORT[k]) return KORT[k];
  if (k === 'fjordfade') return String(v).replace(COLRE, t => { const c = parseC(t); return c ? 'rgba(255,255,255,' + r2(c.a) + ')' : t; });
  if (k === 'glass' || k === 'glow' || k === 'morkglass' || k === 'mintglass' || k === 'glodglass' || k === 'gullglass' || k === 'blandglass' || k === 'fade') { const n = mapBgTokens(v, k === 'glow'); return n === v ? null : n; }
  if (k === 'lys') { const n = mapBgTokens(v); return n === v ? null : n; }
  return null; }
const sterk = (v) => { const k = bgKind(v); return k === 'glod' || k === 'gull' || k === 'mint' || k === 'annet' || k === 'media' || (bar(v) && /^fjord/.test(k || '')); };
function mapBd(v, kutt) { let ch = false; const n = String(v).replace(COLRE, tok => { const c = parseC(tok); if (!c) return tok; const k = fam(c); let o = null;
    if (c.a >= .9) { if (k.f === 'fjord' || k.mork) o = kutt || '#FFFFFF'; else if (k.f === 'noy' && k.l >= .85) o = 'rgba(30,79,92,.22)'; else if (k.f === 'noy' && k.l >= .55) o = 'rgba(30,79,92,.3)'; else if (k.f === 'mint' && k.l >= .55) o = '#35C79F'; }
    else if (c.a > .001) { if (k.f === 'noy' && k.l >= .7) o = 'rgba(30,79,92,' + r2(cl(c.a * .8, .1, .24)) + ')'; else if (k.mork || (k.f === 'noy' && k.l < .3)) o = 'rgba(30,79,92,' + r2(cl(c.a * .6, .08, .2)) + ')';
      else if (k.f === 'mint') o = 'rgba(4,120,92,' + r2(cl(c.a * .6, .22, .55)) + ')'; else if (k.f === 'gull') o = 'rgba(176,122,18,' + r2(cl(c.a * .9, .3, .6)) + ')'; else if (k.f === 'glod') o = 'rgba(214,84,36,' + r2(cl(c.a, .3, .6)) + ')'; }
    if (o && o !== tok) { ch = true; return o; } return tok; });
  return ch ? n : null; }
function splitTop(s) { const out = []; let d = 0, cur = ''; for (const ch of String(s)) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
function mapSh(v) { v = String(v); if (/^\s*none\s*$/.test(v)) return null; let ch = false;
  const n = splitTop(v).map(part => { const inset = /\binset\b/.test(part);
    return part.replace(COLRE, tok => { if (tok === 'rgba(190,178,155,.85)') { ch = true; return '#C3DCE6'; } if (tok === 'rgba(120,100,70,.3)') { ch = true; return 'rgba(3,49,60,.14)'; }
      const c = parseC(tok); if (!c) return tok; const k = fam(c);
      if ((k.mork || k.f === 'fjord' || (k.f === 'noy' && k.l < .3)) && c.a > .001) { const ring = /^\s*0 0 0 1(\.5)?px/.test(part); const a = ring ? cl(c.a * 2.4, .12, .18) : inset ? cl(c.a * .35, .05, .16) : cl(c.a * .3, .06, .26); ch = true; return 'rgba(3,49,60,' + r2(a) + ')'; }
      return tok; }); }).join(',');
  return ch ? n : null; }
return { COLRE, parseC, fam, INK, mapTx, mapSvg, bgTok, mapBgTokens, bgKind, mapBg, mapBd, mapSh, sterk, KORT, DIS, splitTop };
