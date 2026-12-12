// Partner Lys-motor: lager lys (Skydans) mal fra den mørke fjord-glass-malen. Samme linjestruktur → flettes med merge.js.
// Bruk: const M = new Function('S', src)(S); const r = M.run(L, { from, to, keep:[[a,b]], force:{linje:'sterk'|'keep'}, holeSurf:{navn:'sterk'|'hvit'}, illKeep:[[a,b]] })
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'wbr', 'area', 'col', 'embed', 'track']);
const TRANSP = new Set(['sc-if', 'sc-for']);
const MEDIA = new Set(['img', 'image-slot', 'video', 'canvas', 'dc-import', 'x-import']);
const TXP = new Set(['color', '-webkit-text-fill-color', 'caret-color']), BGP = new Set(['background', 'background-color', 'background-image']), SVP = new Set(['fill', 'stroke']);
const BDP = /^(border|border-top|border-bottom|border-left|border-right|border-color|outline|border-top-color|border-bottom-color)$/;
function decls(st) { let d = 0, cur = '', o = []; for (const ch of st) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ';' && d === 0) { o.push(cur); cur = ''; } else cur += ch; } if (cur.trim()) o.push(cur);
  return o.map(x => { const i = x.indexOf(':'); return i < 0 || x.trim().startsWith('{{') ? [x, null] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }); }
const px = (v) => { if (!v) return null; const m = String(v).match(/^(-?[\d.]+)px$/); return m ? parseFloat(m[1]) : (/^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : null); };
const holeNames = (v) => [...String(v).matchAll(/\{\{\s*([^}]*?)\s*\}\}/g)].map(m => m[1]);
function run(L, opts) { const log = [], stats = {}, holes = [], uses = {}, surf = {}, keepR = []; const st = (k) => { stats[k] = (stats[k] || 0) + 1; };
  const keeps = opts.keep || [], illKeep = opts.illKeep || [], force = opts.force || {}, holeSurf = opts.holeSurf || {};
  const inR = (R, n) => R.some(k => n >= k[0] && n <= k[1]);
  const base = { tag: '#', bs: 'page', ls: 'ull', colOrig: '#23201D', colEff: '#23201D', bold: false, svg: null, holeBg: null, media: false, real: true };
  const stack = [base];
  const rec = (ln, v, cat, ctx, bgKey) => { for (const p of holeNames(v)) holes.push({ ln, key: p.split('.').pop(), path: p, cat, ctx, bgKey: bgKey || null }); };
  for (let ln = opts.from; ln <= opts.to; ln++) { const line = L[ln - 1]; let forced = force[ln];
    L[ln - 1] = line.replace(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>/g, (full, close, tag, at, off) => {
      const par = stack[stack.length - 1]; const etter = line.slice(off + full.length, off + full.length + 150);
      if (opts.trace && opts.trace[ln] === undefined) opts.trace[ln] = stack.filter(f => f.real).map(f => f.tag + ':' + f.bs + '/' + f.ls).join('>');
      if (close) { if (VOID.has(tag)) return full; for (let i = stack.length - 1; i > 0; i--) { if (stack[i].tag === tag) { for (let j = i; j < stack.length; j++) if (stack[j].kS) keepR.push([stack[j].kS, ln]); stack.length = i; break; } } return full; }
      const isVoid = VOID.has(tag) || /\/\s*$/.test(at);
      const fr = { tag, bs: par.bs, ls: par.ls, colOrig: par.colOrig, colEff: par.colEff, bold: par.bold, svg: par.svg, holeBg: par.holeBg, media: false, real: !TRANSP.has(tag) };
      const push = () => { if (!isVoid) stack.push(fr); };
      if (TRANSP.has(tag)) { push(); return full; }
      if (par.bs === 'keep' || inR(keeps, ln)) { fr.bs = 'keep'; push(); return full; }
      const conv = par.bs === 'fjord';
      // ---- SVG
      if (par.svg || tag === 'svg') {
        if (tag === 'svg') { const w = px((at.match(/\swidth="([^"]*)"/) || [])[1]), h = px((at.match(/\sheight="([^"]*)"/) || [])[1]); fr.svg = (w !== null && h !== null && w <= 40 && h <= 40) ? 'icon' : 'ill';
          if (conv && fr.svg === 'ill') { if (inR(illKeep, ln)) fr.svg = 'behold'; else log.push(ln + ' SVG-STOR ' + w + 'x' + h); } }
        if (tag === 'use') { const h = at.match(/href="([^"]*)"/); if (h && conv) uses[h[1]] = (uses[h[1]] || 0) + 1; }
        if (!conv || fr.svg === 'behold') { push(); return full; }
        if (tag === 'svg' && /^<use href="#b-merke-flat"/.test(etter)) { st('flat'); push(); const m0 = at.match(/(\s)style="([^"]*)"/); return '<svg' + (m0 ? at.replace(m0[0], () => m0[1] + 'style="' + m0[2] + '--ae-flat:#1E4F5C;"') : at + ' style="--ae-flat:#1E4F5C;"') + '>'; }
        let na = at.replace(/\s(stroke|fill|stop-color|color)="([^"]*)"/g, (f, p, v) => { if (/\{\{/.test(v)) { rec(ln, v, 'svg', par.bs, par.holeBg); return f; } if (p === 'stop-color') return f; const n = opts.S.mapSvg(v); if (n) { st('svg'); if (par.holeBg) surf[par.holeBg] = 1; return ' ' + p + '="' + n + '"'; } return f; });
        na = na.replace(/(\s)style="([^"]*)"/, (f, sp, sv) => { let ch = false; const ds = decls(sv); for (const d of ds) { if (d[1] === null) continue; if (/\{\{/.test(d[1])) { if (SVP.has(d[0]) || d[0] === 'color') rec(ln, d[1], 'svg', par.bs, par.holeBg); continue; } if (SVP.has(d[0]) || d[0] === 'color') { const n = opts.S.mapSvg(d[1]); if (n) { d[1] = n; ch = true; st('svg'); } } }
          return ch ? sp + 'style="' + ds.map(d => d[1] === null ? d[0] : d[0] + ':' + d[1]).join(';') + ';"' : f; });
        push(); return '<' + tag + na + '>'; }
      if (MEDIA.has(tag)) { par.media = true; for (let i = stack.length - 1; i > 0 && !stack[i].real; i--) stack[i - 1].media = true; fr.bs = 'sterk'; push(); return full; }
      const sm = at.match(/(\s)style="([^"]*)"/); const ds = sm ? decls(sm[2]) : []; const get = p => { const d = ds.find(x => x[0] === p); return d ? d[1] : null; };
      const setD = (p, v) => { const d = ds.find(x => x[0] === p); if (d) d[1] = v; else ds.push([p, v]); };
      const rebuild = () => { const s = ds.map(d => d[1] === null ? d[0] : d[0] + ':' + d[1]).join(';') + ';'; if (sm) return at.replace(sm[0], () => sm[1] + 'style="' + s + '"'); return at + ' style="' + s + '"'; };
      const ownCol = get('color'); const fw = get('font-weight'); if (fw) { const n = parseInt(fw, 10); if (!isNaN(n)) fr.bold = n >= 700; }
      const bgP = get('background') !== null ? 'background' : (get('background-color') !== null ? 'background-color' : (get('background-image') !== null ? 'background-image' : null));
      const bgV = bgP ? get(bgP) : null; let k = bgV ? opts.S.bgKind(bgV) : null;
      const w = px(get('width')), h = px(get('height')), pos = get('position'), inset = get('inset');
      const abs = pos === 'absolute' || pos === 'fixed'; const screenLike = (abs && (inset === '0' || inset === '0px' || ((get('left') === '0' || get('left') === '0px') && (get('right') === '0' || get('right') === '0px') && (get('top') === '0' || get('bottom') === '0' || get('top') === '0px')))) || (w !== null && w >= 300 && h !== null && h >= 300);
      const P0 = par.bs; let bs = P0, ls = par.ls, bgNew = null, holeBg = par.holeBg;
      const hasSt = !!sm; const fo = hasSt && forced ? forced : null; if (fo) forced = null;
      if (fo === 'keep') { fr.bs = 'keep'; fr.kS = ln; if (conv && !ownCol && par.colEff !== par.colOrig) { setD('color', par.colOrig); st('farge-tilbake'); push(); return '<' + tag + rebuild() + '>'; } push(); return full; }
      if (P0 === 'sterk') { if (ownCol) { fr.colOrig = fr.colEff = ownCol; } push(); return full; }
      if (P0 === 'hvit') { if (k && (/^fjord/.test(k) || opts.S.sterk(bgV))) fr.bs = 'sterk'; if (k === 'hole') rec(ln, bgV, 'bg', 'hvit'); for (const d of ds) if (d[1] && /\{\{/.test(d[1]) && TXP.has(d[0])) rec(ln, d[1], 'tx', fr.bs); if (ownCol) { fr.colOrig = fr.colEff = ownCol; } push(); return full; }
      // P0 er 'page' eller 'fjord'
      if (fo === 'sterk') { k = 'annet'; }
      if (k === 'morkglass' && P0 === 'page' && !screenLike) { const al = (bgV.match(opts.S.COLRE) || []).map(opts.S.parseC).filter(Boolean).map(c => c.a); if (al.length && Math.min(...al) >= .8) { k = 'fjord'; st('tett-glass'); } }
      if (k && /^fjord/.test(k) && k !== 'fjordfade' && w !== null && h !== null && w <= 48 && h <= 48 && /^<svg[^>]*><use href="#b-merke-flat"/.test(etter)) { k = 'annet'; st('merke-flis'); }
      if (k && /^fjord/.test(k) && k !== 'fjordfade' && P0 === 'fjord' && /justify-content:center/.test(sm[2]) && h !== null && ((/\sonClick=/.test(at) && h >= 40 && h <= 64) || (h <= 24 && ownCol && /^#F/i.test(ownCol)))) { k = 'annet'; st('fjordknapp'); }
      if (k && /^fjord/.test(k) && k !== 'fjordfade' && P0 === 'fjord' && ownCol && /^#F/i.test(ownCol) && /^\{\{ \w+\.tx \}\}<\/div>/.test(etter)) { k = 'annet'; st('boble'); }
      if (opts.pageLog && k && P0 === 'page' && k !== 'hole' && !/^fjord/.test(k)) opts.pageLog.push(ln + ' ' + k + ' ' + (w || '') + 'x' + (h || '') + ' ' + bgV.slice(0, 90));
      if (k) { st('bg:' + P0 + ':' + k);
        if (k === 'hole') { const hp = holeNames(bgV)[0], nm = hp.split('.').pop(), hs = holeSurf['=' + hp] || holeSurf[nm]; rec(ln, bgV, 'bg', P0); if (hs === 'sterk' || hs === 'hvit' || hs === 'page') bs = hs; else { bs = 'fjord'; holeBg = nm; ls = 'dis'; if (P0 === 'page') log.push(ln + ' HULL-PAGE ' + nm); } }
        else if (/^fjord/.test(k) && k !== 'fjordfade') { if (P0 === 'page' || par.ls !== 'hvit' || fo === 'kort') { bgNew = opts.S.KORT[k]; ls = 'hvit'; } else { bgNew = opts.S.DIS[k]; ls = 'dis'; } bs = 'fjord'; holeBg = null; }
        else if (k === 'fjordfade') { const rgb = P0 === 'page' ? '236,246,250' : (par.ls === 'dis' ? '237,245,249' : '255,255,255'); bgNew = bgV.replace(opts.S.COLRE, t => { const c = opts.S.parseC(t); return c ? 'rgba(' + rgb + ',' + c.a + ')' : t; }); log.push(ln + ' FJORDFADE ' + P0); }
        else if (k === 'lys' && P0 === 'page' && screenLike) { bs = 'page'; st('lys-side'); }
        else if (k === 'lys' || k === 'lysalfa') { bs = 'hvit'; if (conv) { const n = opts.S.mapBgTokens(bgV); if (n !== bgV) bgNew = n; } }
        else if (k === 'glod' || k === 'gull' || k === 'mint' || k === 'media' || k === 'annet') { bs = 'sterk'; if (k === 'annet' && fo !== 'sterk' && !(w !== null && w <= 48) && opts.S.bgKind(bgV) === 'annet') log.push(ln + ' ANNET ' + P0 + ' ' + (w || '') + 'x' + (h || '') + ' ' + bgV.slice(0, 70)); }
        else if (conv) { // glass, glow, morkglass, fade, mint-/glod-/gullglass, blandglass
          if (abs && par.media && !screenLike) { bs = 'sterk'; log.push(ln + ' MEDIA-OVER ' + k); }
          else if ((k === 'morkglass' || k === 'fade') && abs && screenLike) { log.push(ln + ' SCRIM ' + bgV.slice(0, 50)); }
          else { const n = opts.S.mapBgTokens(bgV, k === 'glow'); if (n !== bgV) bgNew = n; if (k !== 'glow') { ls = 'dis'; holeBg = null; } } }
      }
      fr.bs = bs; fr.ls = ls; fr.holeBg = holeBg;
      let ch = false; const convNow = bs === 'fjord';
      if (!conv && !convNow) { // på siden, ikke omgjort
        if (ownCol) { fr.colOrig = fr.colEff = ownCol; const c = /\{\{/.test(ownCol) ? null : opts.S.parseC(ownCol); if (c && bs === 'page' && opts.S.fam(c).l > .8 && c.a > .5) log.push(ln + ' LYS-TEKST-PÅ-SIDE ' + ownCol); }
        for (const d of ds) if (d[1] && /\{\{/.test(d[1])) { if (TXP.has(d[0])) rec(ln, d[1], 'tx', bs); else if (BDP.test(d[0])) rec(ln, d[1], 'bd', bs); else if (d[0] === 'box-shadow') rec(ln, d[1], 'sh', bs); }
        push(); return full; }
      if (bgNew) { setD(bgP, bgNew); ch = true; }
      const kutt = par.ls === 'dis' ? '#EDF5F9' : '#FFFFFF';
      if (convNow) {
        if (ownCol) { fr.colOrig = ownCol; if (/\{\{/.test(ownCol)) { fr.colEff = ownCol; rec(ln, ownCol, 'tx', 'fjord', holeBg); } else { const n = opts.S.mapTx(ownCol, fr.bold); if (n) { setD('color', n); fr.colEff = n; ch = true; st('tekst'); if (holeBg) { surf[holeBg] = 1; log.push(ln + (k === 'hole' ? ' HULLTX ' : ' HULLTX2 ') + holeBg + ' ' + ownCol); } } else fr.colEff = ownCol; } }
        for (const d of ds) { const p = d[0], v = d[1]; if (v === null || p === 'color' || p === bgP) continue;
          if (/\{\{/.test(v)) { if (TXP.has(p)) rec(ln, v, 'tx', 'fjord', holeBg); else if (BDP.test(p)) rec(ln, v, 'bd', 'fjord'); else if (p === 'box-shadow') rec(ln, v, 'sh', 'fjord'); else if (SVP.has(p)) rec(ln, v, 'svg', 'fjord'); else if (BGP.has(p)) rec(ln, v, 'bg', P0); continue; }
          if (BDP.test(p)) { const n = opts.S.mapBd(v, kutt); if (n) { d[1] = n; ch = true; st('kant'); } }
          else if (p === 'box-shadow') { const n = opts.S.mapSh(v); if (n) { d[1] = n; ch = true; st('skygge'); } }
          else if (TXP.has(p)) { const n = opts.S.mapTx(v, fr.bold); if (n) { d[1] = n; ch = true; } }
          else if (SVP.has(p)) { const n = opts.S.mapSvg(v); if (n) { d[1] = n; ch = true; } }
          else if (p === 'text-shadow' && !/none/.test(v) && fr.colEff !== fr.colOrig) { d[1] = 'none'; ch = true; } }
        if (k && /^fjord/.test(k) && k !== 'fjordfade' && ls === 'hvit' && !ds.some(d => d[0] === 'border' && d[1] && !/^(0|none)/.test(d[1])) && !(w !== null && w <= 28)) { const sh = get('box-shadow'); if (sh === null) { setD('box-shadow', '0 0 0 1px rgba(30,79,92,.12)'); ch = true; st('ring'); } else if (!/\{\{/.test(sh) && !/0 0 0 1(\.5)?px/.test(sh)) { setD('box-shadow', '0 0 0 1px rgba(30,79,92,.12),' + get('box-shadow')); ch = true; st('ring'); } }
      } else { // sterk eller hvit inne i omgjort flate
        if (bs === 'sterk' && !ownCol && par.colEff !== par.colOrig) { setD('color', par.colOrig); fr.colEff = par.colOrig; ch = true; st('farge-tilbake'); }
        else if (ownCol) { fr.colOrig = fr.colEff = ownCol; if (/\{\{/.test(ownCol)) rec(ln, ownCol, 'tx', bs); }
        for (const d of ds) { const p = d[0], v = d[1]; if (v === null || /\{\{/.test(v)) continue;
          if (BDP.test(p)) { const c = (v.match(opts.S.COLRE) || []).map(opts.S.parseC)[0]; if (c && c.a >= .9) { const f = opts.S.fam(c); if (f.f === 'fjord' || f.mork) { d[1] = v.replace(opts.S.COLRE, kutt); ch = true; st('kutt'); } } }
          else if (p === 'box-shadow') { const n = opts.S.mapSh(v); if (n) { d[1] = n; ch = true; st('skygge'); } } }
      }
      const ps = at.match(/\sstyle-(hover|active|focus|before|after)="([^"]*)"/g); if (ps) for (const x of ps) if (/#[0-9A-Fa-f]{3,6}|rgba?\(/.test(x)) log.push(ln + ' PSEUDO' + x.slice(0, 110));
      push(); return '<' + tag + (ch ? rebuild() : at) + '>'; });
  }
  return { log, stats, holes, uses, surf, keepR }; }
return { run, decls };
