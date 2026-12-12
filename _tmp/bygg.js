// Bygger sammenslått «Ærend Kunde Bergen» (mørk + lys). Kjør: await new Function('h', 'return (async () => {' + src + '\n})()')({ readFile, saveFile, log })
const M = new Function(await h.readFile('_tmp/merge.js'))();
const opts = {
  beholdL: [18188, 18486, 19200, 22235, 23395, 23437],
  helL: [6205, 6206, 21052, 22221, 23403, 23404, 23410, 23415], helB: [1995],
  poengLogikk: [21997, 21998, 21999, 22000, 22089, 22151, 22154, 22157, 22171],
  regioner: { 18406: [{ fra: 'hjFill:', til: ', hjAnim:', ekstraB: ", hjStroke: '#FFFFFF'" }], 18505: [{ fra: 'hjFill:', til: ', hjAnim:', ekstraB: ", hjStroke: '#FFFFFF'" }] },
  lapper: [
    { linje: 6, finn: 'Ærend Kunde Lys', erstatt: 'Ærend Kunde Bergen' },
    { linje: 12, finn: '<style data-lys-palett="1">[data-tlf]{', erstatt: '<style data-lys-palett="1">:root{' },
    { linje: 18188, finn: "'aegilInnst', true)", erstatt: "'aegilInnst', __aeLys)" },
    { linje: 18486, finn: "'linear-gradient(180deg,#FFFFFF,#FFFFFF)', suf: on ? '' : '-l'", erstatt: "__aeM('linear-gradient(165deg,#2A6272,#1E4F5C)', 'linear-gradient(180deg,#FFFFFF,#FFFFFF)'), suf: on || !__aeLys ? '' : '-l'" },
    { linje: 19200, finn: "'linear-gradient(180deg,#FFFFFF,#FFFFFF)', suf: n === valgt ? '' : '-l'", erstatt: "__aeM('linear-gradient(165deg,#2A6272,#1E4F5C)', 'linear-gradient(180deg,#FFFFFF,#FFFFFF)'), suf: n === valgt || !__aeLys ? '' : '-l'" },
    { linje: 19253, finn: "'rgba(255,255,255,.24)', delay:", erstatt: "'rgba(255,255,255,.24)', fg: '#FFFFFF', fgKl: 'rgba(255,255,255,.55)', delay:" },
    { linje: 20943, finn: "'rgba(255,255,255,.24)', harKort:", erstatt: "'rgba(255,255,255,.24)', fg: '#FFFFFF', fgKl: 'rgba(255,255,255,.55)', harKort:" },
    { linje: 22717, finn: "'rgba(255,255,255,.1)', fn:", erstatt: "'rgba(255,255,255,.1)', c: '#FFFFFF', fn:" },
    { linje: 22720, finn: "'rgba(255,255,255,.1)', fn:", erstatt: "'rgba(255,255,255,.1)', c: '#FFFFFF', fn:" },
    { linje: 21051, finn: 'const lysArk = a.kArkMork &&', erstatt: 'const lysArk = __aeLys && a.kArkMork &&' },
    { linje: 23395, finn: ', lys = true;', erstatt: ', lys = __aeLys;' },
    { linje: 23415, finn: 'const lys = true; const P', erstatt: 'const lys = __aeLys; const P' },
    { linje: 6204, finn: 'background:linear-gradient(180deg,#2B6A7A 0%,#1E4F5C 58%,#174553 100%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.26),inset 0 -2px 0 rgba(0,0,0,.16),0 2px 0 #123B46,0 9px 14px -6px rgba(6,40,52,.55);', erstatt: 'background:var(--x-kft);box-shadow:var(--x-kfts);' },
  ].concat(h.lapper || []),
};
// Lyse varianter for seksjoner som var fjord i Kunde Lys (poeng/premiehylla): byttes inn i L før fletting
const Btx = await h.readFile('_tmp/kb.txt'); let Ltx = await h.readFile('_tmp/kl.txt');
{ const Bl = Btx.split('\n'), Ll = Ltx.split('\n'); let PL = null; try { PL = JSON.parse(await h.readFile('_tmp/poeng-lys.json')); } catch (x) {}
  const fiks = (s) => s.split('rgba(245,243,239,').join('rgba(247,251,253,');
  const finnL = (bi) => { const s = Bl[bi], k30 = s.trim().slice(0, 40); for (let d = 0; d < 80; d++) for (const j of [bi + d, bi - d]) { if (j < 0 || j >= Ll.length) continue; if (Ll[j] === s || (k30.length > 12 && Ll[j].trim().slice(0, 40) === k30)) return j; } return -1; };
  let n = 0, mangler = [];
  if (PL) {
    for (const g of PL.mal) g.linjer.forEach((ny, i) => { const bi = g.from - 1 + i; if (ny === Bl[bi]) { const j = bi + 5; if (Ll[j] && Ll[j].trim().slice(0, 30) === Bl[bi].trim().slice(0, 30)) { Ll[j] = Bl[bi]; } return; } const j = bi + 5; if (!Ll[j] || Ll[j].trim().slice(0, 20) !== Bl[bi].trim().slice(0, 20)) { mangler.push(bi + 1); return; } Ll[j] = fiks(ny); n++; });
    const LOG = new Set(opts.poengLogikk || []);
    for (const g of PL.logikk) g.linjer.forEach((ny, i) => { const bi = g.from - 1 + i; if (!LOG.has(bi + 1) || ny === Bl[bi]) return; const j = finnL(bi); if (j < 0) { mangler.push('JS' + (bi + 1)); return; } Ll[j] = fiks(ny); n++; });
  }
  Ltx = Ll.join('\n'); h.log('poeng-lys: byttet', n, 'linjer', mangler.length ? '| mangler ' + mangler.join(',') : ''); }
const r = M.run(Btx, Ltx, opts);
const ut = r.ut; const finnL = (f, fra = 0) => { for (let i = fra; i < ut.length; i++) if (f(ut[i])) return i; throw new Error('finner ikke linje: ' + f); };
const en = (s) => s.replace(/\n\s*/g, '');
const KNOTT = 'background:linear-gradient(180deg,#FFFFFF,#EEF3F4 60%,#DCE6E8);box-shadow:inset 0 1.5px 0 #FFFFFF,inset 0 -2px 3px rgba(30,79,92,.18),0 2px 0 rgba(150,175,182,.9),0 3px 0 rgba(4,18,26,.3),0 8px 14px -6px rgba(4,18,26,.7);';
const MAANE = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"></path>';
const SOL = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"></path>';
const ik = (d, s, stil) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"' + (stil ? ' style="' + stil + '"' : '') + '>' + d + '</svg>';

// 1) Velkomstsiden: ingen modusbryter (fjernet nov. 2026)
// 2) Hjem: rund modusknapp ved varselklokka
{ const rot = finnL(l => l.includes('data-hjemrot="1"')); const k = finnL(l => l.includes('onClick="{{ apneVarsler }}"'), rot); if (k - rot > 12) throw new Error('varselknapp for langt unna');
  const tag = /<div [^>]*>/.exec(ut[k])[0]; if (!tag.includes('onClick="{{ apneVarsler }}"')) throw new Error('varsel-tag');
  const nyTag = tag.replace('onClick="{{ apneVarsler }}"', 'onClick="{{ modusBytt }}" role="button" aria-label="{{ modBytteTx }}" data-modusbryter="hjem"').replace(/animation:\{\{ bjelleAnim \}\};?/, '').replace(' style="', ' style="color:#FFFFFF;');
  const lag = 'position:absolute;left:50%;top:50%;margin:-10.5px 0 0 -10.5px;transition:transform .55s cubic-bezier(.34,1.4,.5,1),opacity .28s ease;';
  ut[k] = '        ' + nyTag + ik(MAANE, 21, lag + 'transform:{{ modIkMaane }};opacity:{{ modIkMaaneOp }};').replace('stroke-width="2.2"', 'stroke-width="2"') + ik(SOL, 21, lag + 'transform:{{ modIkSol }};opacity:{{ modIkSolOp }};').replace('stroke-width="2.2"', 'stroke-width="2"') + '</div>\n' + ut[k]; }
// 3) Innstillinger (Konto): egen seksjon «Utseende» øverst
{ const k = finnL(l => l.includes('>Adresser</div>')); if (ut.filter(l => l.includes('>Adresser</div>')).length !== 1) throw new Error('Adresser-tittel ikke unik');
  const tittel = ut[k].replace('>Adresser</div>', '>Utseende</div>'); const kort = /^\s*<div [^>]*>/.exec(ut[k + 1]); if (!kort) throw new Error('kort-tag');
  if (!ut[k].includes('padding:0 6px 8px')) throw new Error('tittel-padding'); ut[k] = ut[k].replace('padding:0 6px 8px', 'padding:16px 6px 8px');
  const hake = (op) => '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0F3A47" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="opacity:{{ ' + op + ' }};transition:opacity .2s ease;"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  const flis = (fn, lab, navn, under, sh, pr, prSh, op, prev) => en(`<div onClick="{{ ${fn} }}" role="button" aria-label="${lab}" style-active="transform:scale(.97);" style="cursor:pointer;position:relative;border-radius:16px;padding:8px 8px 10px;background:rgba(30,79,92,.05);box-shadow:{{ ${sh} }};transition:box-shadow .25s ease,transform .18s cubic-bezier(.3,1.4,.5,1);">
    ${prev}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:9px 3px 0;min-height:30px;">
      <div><div style="font-size:12.5px;font-weight:800;">${navn}</div><div style="font-size:10.5px;color:#6E6862;">${under}</div></div>
      <span style="flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:{{ ${pr} }};box-shadow:{{ ${prSh} }};transition:background .25s ease,box-shadow .25s ease;">${hake(op)}</span>
    </div>
  </div>`);
  const prevM = en(`<div style="position:relative;height:66px;border-radius:11px;overflow:hidden;background:radial-gradient(80% 60% at 14% 0%,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),linear-gradient(180deg,#2A6272 0%,#1E4F5C 55%,#173E48 100%);">
      <span style="position:absolute;left:9px;top:9px;width:38%;height:6px;border-radius:3px;background:#FFFFFF;"></span>
      <span style="position:absolute;left:9px;right:9px;top:23px;height:20px;border-radius:7px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);"></span>
      <span style="position:absolute;left:15px;top:30px;width:6px;height:6px;border-radius:50%;background:#5CE0B8;"></span>
      <span style="position:absolute;right:9px;bottom:7px;width:34%;height:9px;border-radius:5px;background:linear-gradient(180deg,#F9A273,#F26D3D);"></span>
    </div>`);
  const prevL = en(`<div style="position:relative;height:66px;border-radius:11px;overflow:hidden;background:linear-gradient(180deg,#F7FBFD 0%,#E7F5FA 100%);box-shadow:inset 0 0 0 1px rgba(31,82,95,.14);">
      <span style="position:absolute;left:9px;top:9px;width:38%;height:6px;border-radius:3px;background:#03313C;"></span>
      <span style="position:absolute;left:9px;right:9px;top:23px;height:20px;border-radius:7px;background:#FFFFFF;box-shadow:0 0 0 1px rgba(31,82,95,.1),0 4px 8px -5px rgba(6,52,62,.35);"></span>
      <span style="position:absolute;left:15px;top:30px;width:6px;height:6px;border-radius:50%;background:#1E4F5C;"></span>
      <span style="position:absolute;right:9px;bottom:7px;width:34%;height:9px;border-radius:5px;background:linear-gradient(180deg,#F9A273,#F26D3D);"></span>
    </div>`);
  const blokk = tittel + '\n' + kort[0].replace(/^\s*<div /, '        <div data-screen-label="Utseende" data-modusbryter="konto" ') + '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:10px 0 8px;">' + flis('modusMork', 'Mørk modus', 'Mørk', 'Fjord', 'modMorkSh', 'modMorkPrikk', 'modMorkPrikkSh', 'modMorkHake', prevM) + flis('modusLys', 'Lys modus', 'Lys', 'Skydans', 'modLysSh', 'modLysPrikk', 'modLysPrikkSh', 'modLysHake', prevL) + '</div><div style="padding:0 3px 10px;font-size:10.5px;line-height:1.4;color:#6E6862;">Hjem, sporing og Fjordfiske er fjordfarget i begge.</div></div>';
  ut[k] = blokk + '\n' + ut[k]; }
// 4) CSS-variabler + tidlig modus
const ekstra = [['--x-kft', 'linear-gradient(180deg,#F9A273,#F26D3D 56%,#DD5A25)', 'linear-gradient(180deg,#2B6A7A 0%,#1E4F5C 58%,#174553 100%)'], ['--x-kfts', 'inset 0 1.5px 0 rgba(255,255,255,.4),0 4px 10px -4px rgba(242,109,61,.9)', 'inset 0 1.5px 0 rgba(255,255,255,.26),inset 0 -2px 0 rgba(0,0,0,.16),0 2px 0 #123B46,0 9px 14px -6px rgba(6,40,52,.55)']];
const alle = r.liste.concat(ekstra); for (const [n, d, l] of alle) if (/[{}<;]/.test(d + l)) throw new Error('ugyldig variabelverdi ' + n);
for (const [n, d, l] of r.regler) if (/[{}<]/.test(d + l)) throw new Error('ugyldig regel ' + n + ': ' + (d + ' | ' + l).slice(0, 200));
const css = '<style data-modus-vars="1">:root{' + alle.map(x => x[0] + ':' + x[1] + ';').join('') + '}\n:root[data-ae-modus="lys"]{' + alle.map(x => x[0] + ':' + x[2] + ';').join('') + '}\n' + r.regler.map(([n, d, l]) => (d ? ':root:not([data-ae-modus="lys"]) .' + n + '{' + d + '}\n' : '') + (l ? ':root[data-ae-modus="lys"] .' + n + '{' + l + '}\n' : '')).join('') + '</style>\n<script>try{if(localStorage.getItem(\'aerend.modus.v1\')===\'lys\')document.documentElement.setAttribute(\'data-ae-modus\',\'lys\');}catch(e){}</script>';
if (!ut[13].endsWith('</style>')) throw new Error('linje 14 slutter ikke med </style>'); ut[13] = ut[13] + '\n' + css;
// 5) Logikk
let t = ut.join('\n'); const rep = (a, b) => { if (t.split(a).length !== 2) throw new Error('forventet én forekomst: ' + a.slice(0, 70) + ' (' + (t.split(a).length - 1) + ')'); t = t.replace(a, () => b); };
rep('class Component extends DCLogic {\n', String.raw`class Component extends DCLogic {
  // Fargemodus: 'mork' (fjord, standard) eller 'lys' (Skydans). Logikken bruker __aeLys / __aeM(mørk, lys); malen bruker --m*-variablene som følger html[data-ae-modus].
  _modus0 = (() => { let m = ''; try { m = localStorage.getItem('aerend.modus.v1') || ''; } catch (e) {} if (m !== 'lys' && m !== 'mork') m = (this.props && this.props.fargemodus) === 'Lys' ? 'lys' : 'mork'; window.__aeLys = m === 'lys'; window.__aeM = (d, l) => (window.__aeLys ? l : d); document.documentElement.setAttribute('data-ae-modus', m); return m; })();
`);
rep("  state = { fiskeKat: 'alle',", "  state = { modus: this._modus0, modusMal: this._modus0, fiskeKat: 'alle',");
rep('  componentDidUpdate(pp, ps) {\n', "  componentDidUpdate(pp, ps) {\n    if (pp.fargemodus !== this.props.fargemodus && this.props.fargemodus) this.modusSett(this.props.fargemodus === 'Lys' ? 'lys' : 'mork');\n");
rep('  renderVals() {\n', String.raw`  modusSett(m, e) {
    if (m !== 'lys') m = 'mork'; if (m === (this.state.modusMal || this.state.modus)) return;
    const H = document.documentElement;
    const bruk = () => { window.__aeLys = m === 'lys'; H.setAttribute('data-ae-modus', m); this._lysC = null; try { localStorage.setItem('aerend.modus.v1', m); } catch (x) {} };
    const etter = () => { try { this.si(m === 'lys' ? 'Lys modus · Skydans' : 'Mørk modus · Fjord'); } catch (x) {} };
    clearTimeout(this._modT); document.querySelectorAll('[data-moduslag]').forEach((n) => n.remove());
    if (this._modVT) { try { this._modVT.skipTransition(); } catch (x) {} this._modVT = null; }
    const T = document.querySelector('[data-tlf]'), rolig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!T || rolig) { bruk(); this.setState({ modus: m, modusMal: m }, etter); return; }
    const tr = T.getBoundingClientRect(); let x = tr.left + tr.width / 2, y = tr.top + tr.height / 2;
    const el = e && (e.currentTarget || e.target); if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); if (r.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; } }
    const R = Math.hypot(Math.max(x - tr.left, tr.right - x), Math.max(y - tr.top, tr.bottom - y)) + 12;
    // View Transition: nettleseren fryser et bilde av gammel modus, vi bytter under det, og ny modus avdekkes i en sirkel fra bryteren. Animasjonen går på GPU, så omberegningen av stiler gir ikke hakk.
    if (document.startViewTransition) {
      let vt = null; H.setAttribute('data-ae-vt', '1');
      try { vt = document.startViewTransition(() => new Promise((res) => { let ok = false; const f = () => { if (!ok) { ok = true; res(); } }; bruk(); this.setState({ modus: m, modusMal: m }, f); setTimeout(f, 1200); })); } catch (x2) { vt = null; }
      if (vt) {
        this._modVT = vt; const c = (r) => 'circle(' + r.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)';
        vt.ready.then(() => {
          H.animate({ clipPath: [c(0), c(R)] }, { duration: 760, easing: 'cubic-bezier(.55,0,.18,1)', pseudoElement: '::view-transition-new(root)', fill: 'both' });
          H.animate({ transform: ['scale(1)', 'scale(.985)'], filter: ['brightness(1)', 'brightness(' + (m === 'lys' ? '.9' : '1.08') + ')'] }, { duration: 760, easing: 'cubic-bezier(.55,0,.18,1)', pseudoElement: '::view-transition-old(root)', fill: 'both' });
        }).catch(() => {});
        vt.finished.then(() => { H.removeAttribute('data-ae-vt'); if (this._modVT === vt) this._modVT = null; etter(); }, () => { H.removeAttribute('data-ae-vt'); if (this._modVT === vt) this._modVT = null; });
        return;
      }
      H.removeAttribute('data-ae-vt');
    }
    // Reserve uten View Transitions: fargevask i den nye grunnfargen, bytte under, så tones laget bort.
    if (!T.animate) { bruk(); this.setState({ modus: m, modusMal: m }, etter); return; }
    const sk = (tr.width / T.offsetWidth) || 1, lx = (x - tr.left) / sk, ly = (y - tr.top) / sk;
    const LR = Math.hypot(Math.max(lx, T.offsetWidth - lx), Math.max(ly, T.offsetHeight - ly)) + 12, c2 = (r) => 'circle(' + r + 'px at ' + lx + 'px ' + ly + 'px)';
    const lag = document.createElement('div'); lag.setAttribute('data-moduslag', '1');
    lag.style.cssText = 'position:absolute;inset:0;z-index:400;pointer-events:none;border-radius:inherit;background:' + (m === 'lys' ? 'linear-gradient(180deg,#F7FBFD,#E7F5FA)' : 'radial-gradient(80% 50% at 14% 0%,rgba(255,255,255,.18),rgba(255,255,255,0) 60%),linear-gradient(180deg,#2A6272,#1E4F5C 50%,#173E48)') + ';clip-path:' + c2(0) + ';will-change:clip-path,opacity;';
    T.appendChild(lag); this.setState({ modusMal: m });
    try { lag.animate({ clipPath: [c2(0), c2(LR)] }, { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); } catch (x) {}
    this._modT = setTimeout(() => { bruk(); this.setState({ modus: m }, () => { try { lag.animate({ opacity: [1, 0] }, { duration: 380, easing: 'ease-out', fill: 'forwards' }); } catch (x) {} this._modT = setTimeout(() => { lag.remove(); etter(); }, 400); }); }, 530);
  }
  modusVals(st) {
    const lys = (st.modusMal || st.modus) === 'lys', paa = 'inset 0 0 0 2px #1E4F5C', av = 'inset 0 0 0 1px rgba(30,79,92,.14)', ring = 'inset 0 0 0 2px rgba(30,79,92,.3)';
    return { modErLys: lys, modErMork: !lys, modusBytt: (e) => this.modusSett(lys ? 'mork' : 'lys', e), modusLys: (e) => this.modusSett('lys', e), modusMork: (e) => this.modusSett('mork', e),
      modKnott: lys ? '100%' : '0px', modMaaneC: lys ? 'rgba(255,255,255,.8)' : '#1E4F5C', modSolC: lys ? '#1E4F5C' : 'rgba(255,255,255,.8)',
      modIkMaane: lys ? 'scale(.3) rotate(-90deg)' : 'scale(1) rotate(0deg)', modIkMaaneOp: lys ? 0 : 1, modIkSol: lys ? 'scale(1) rotate(0deg)' : 'scale(.3) rotate(90deg)', modIkSolOp: lys ? 1 : 0,
      modBytteTx: lys ? 'Bytt til mørk modus' : 'Bytt til lys modus',
      modMorkSh: lys ? av : paa, modLysSh: lys ? paa : av, modMorkPrikk: lys ? 'transparent' : '#5CE0B8', modLysPrikk: lys ? '#5CE0B8' : 'transparent', modMorkPrikkSh: lys ? ring : 'none', modLysPrikkSh: lys ? 'none' : ring, modMorkHake: lys ? 0 : 1, modLysHake: lys ? 1 : 0 };
  }
  renderVals() {
`);
rep("...this.fane('kurv', 'n4'), ...this.fane('meg', 'n5')\n    };", "...this.fane('kurv', 'n4'), ...this.fane('meg', 'n5'), ...this.modusVals(st)\n    };");
// 5b) Etterlapper: Konto-titler hvite i mørk modus, mer plass til adresseknappen på Hjem
{ let n = 0; t = t.replace(/(font-size:14px;" class="mk\w+)(">(?:Utseende|Adresser|Betaling|Innstillinger)<\/div>)/g, (m, a, b) => { n++; return a + ' mkkt' + b; }); if (n !== 4) throw new Error('konto-titler ' + n);
  rep('</style>\n<script>try{if(localStorage.getItem', ':root:not([data-ae-modus="lys"]) .mkkt{color:#FFFFFF}\nhtml[data-ae-vt]::view-transition-old(root),html[data-ae-vt]::view-transition-new(root){animation:none;mix-blend-mode:normal;}html[data-ae-vt]::view-transition-new(root){will-change:clip-path;}\n</style>\n<script>try{if(localStorage.getItem');
  rep('top:10px;height:56px;z-index:9;display:flex;align-items:center;justify-content:space-between;gap:10px;', 'top:10px;height:56px;z-index:9;display:flex;align-items:center;justify-content:space-between;gap:6px;');
  rep('min-width:0;height:52px;box-sizing:border-box;display:flex;align-items:center;gap:11px;', 'min-width:0;height:52px;box-sizing:border-box;display:flex;align-items:center;gap:8px;'); }
// 6) Tweak
{ const m = /(<script type="text\/x-dc" data-dc-script data-props=")([^"]*)(">)/.exec(t); if (!m) throw new Error('props');
  const P = JSON.parse(m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); const N = {}; for (const k of Object.keys(P)) { N[k] = P[k]; if (k === '$preview') N.fargemodus = { editor: 'enum', options: ['Mørk', 'Lys'], default: 'Mørk', tsType: 'string', section: 'Scenario', label: 'Fargemodus' }; }
  t = t.replace(m[0], () => m[1] + JSON.stringify(N).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + m[3]); }
// 7) Syntakssjekk
{ const a = t.indexOf('data-dc-script'); const s0 = t.indexOf('>', a) + 1, s1 = t.indexOf('</script>', s0); const kode = t.slice(s0, s1); try { new Function('DCLogic', 'React', kode + '\nreturn Component;'); h.log('syntaks OK,', kode.length, 'tegn logikk'); } catch (e) { h.log('SYNTAKSFEIL:', e.message); h.syntaksfeil = e; h.kode = kode; } }
h.log(JSON.stringify(r.stat)); h.log('vars', alle.length, 'regler', r.regler.length, '| rest «Kunde Lys»:', t.split('Ærend Kunde Lys').length - 1, '| bytes', t.length);
h.rapport = r.rapport; h.tekst = t;
if (!h.syntaksfeil) await h.saveFile('kunde-merge.dc.html', t);
