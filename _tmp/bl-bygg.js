// Bygger Ærend Bud med mørk + lys (Skydans) i samme fil. Kilde: _tmp/ba.txt (mørk). Ut: bud-lys-work.dc.html
// Bruk i run_script: await new (Object.getPrototypeOf(async function(){}).constructor)('h', src)({ readFile, saveFile, log })
const S = new Function(await h.readFile('_tmp/pl-lib.js'))();
const M = new Function('S', await h.readFile('_tmp/pl-engine.js'))(S);
const MG = new Function(await h.readFile('_tmp/merge.js'))();
const K = JSON.parse(await h.readFile('_tmp/bl-konfig.json'));
let Bt = await h.readFile('_tmp/ba.txt');
const en = (txt, a, b) => { const n = txt.split(a).length - 1; if (n !== 1) throw new Error('forventet én forekomst (' + n + '): ' + a.slice(0, 90)); return txt.replace(a, () => b); };
const GLASS = 'background:radial-gradient(90% 60% at 12% 0%,rgba(255,255,255,.14),rgba(255,255,255,0) 60%),linear-gradient(160deg,#2A6272,#1E4F5C 60%,#173E48);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.24),0 18px 30px -20px rgba(4,18,26,.8);color:#F5F3EF;';
// ---------- 1) Felles lapper i malen (gjelder begge moduser)
const IK = 'position:absolute;transition:transform .45s cubic-bezier(.3,1.4,.5,1),opacity .3s ease;';
const BRYTER = '        <span onClick="{{ modusBytt }}" role="button" aria-label="{{ modBytteTx }}" data-modusbryter="topp" style-active="transform:scale(.92);" style="cursor:pointer;position:relative;width:34px;height:34px;flex:none;border-radius:50%;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;transition:transform .14s ease;" data-screen-label="Fargemodus · knapp"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="' + IK + 'transform:{{ modIkMaane }};opacity:{{ modIkMaaneOp }};"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"></path></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE3A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="' + IK + 'transform:{{ modIkSol }};opacity:{{ modIkSolOp }};"><circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"></path></svg></span>\n';
const PILLE = '        <span style="display:flex;align-items:center;gap:6px;border-radius:999px;padding:7px 11px;background:rgba(15,31,43,.5);';
Bt = en(Bt, PILLE, BRYTER + PILLE);
const FJ = 'background:linear-gradient(160deg,#2A6272,#173E48);', HV = 'background:#FFFFFF;box-shadow:0 0 0 1px rgba(30,79,92,.16);';
const flis = (fn, on, o, navn, under, kort, strek) => '            <div onClick="{{ ' + fn + ' }}" role="radio" aria-checked="{{ ' + on + ' }}" aria-label="' + navn + ' modus" style-active="transform:scale(.97);" style="cursor:pointer;position:relative;min-width:0;border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:9px;background:{{ ' + o + '.rBg }};border:1.5px solid {{ ' + o + '.rBd }};box-shadow:inset 0 1px 0 rgba(255,255,255,.1);transition:background .2s ease,border-color .2s ease,transform .14s ease;">' +
  '<span style="display:flex;flex-direction:column;gap:4px;height:68px;box-sizing:border-box;padding:6px;border-radius:11px;background:linear-gradient(180deg,#F7FBFD,#E7F5FA);box-shadow:0 0 0 1px rgba(35,32,29,.1);"><span style="flex:none;height:11px;border-radius:5px;' + FJ + '"></span><span style="flex:1;border-radius:6px;' + kort + 'display:flex;align-items:center;gap:4px;padding:0 6px;"><span style="width:20px;height:4px;border-radius:2px;background:' + strek + ';"></span><span style="flex:1;"></span><span style="width:14px;height:8px;border-radius:4px;background:#5CE0B8;"></span></span><span style="flex:none;height:10px;border-radius:5px;background:#F26D3D;"></span></span>' +
  '<span style="display:flex;align-items:center;gap:8px;min-height:24px;"><span style="flex:none;width:20px;height:20px;box-sizing:border-box;border-radius:50%;border:2px solid {{ ' + o + '.ring }};display:flex;align-items:center;justify-content:center;transition:border-color .2s ease;"><span style="width:10px;height:10px;border-radius:50%;background:#5CE0B8;opacity:{{ ' + o + '.dOp }};transition:opacity .2s ease;"></span></span><span style="min-width:0;font-size:14px;font-weight:800;color:{{ ' + o + '.tFg }};">' + navn + '</span><span style="font-size:12px;font-weight:600;color:#B9CDD4;">' + under + '</span></span></div>\n';
const UTSEENDE = '      <div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;color:{{ tekst2 }};margin:18px 8px 8px;">UTSEENDE</div>\n      <div data-modusbryter="profil" style="border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:12px;' + GLASS + '" data-screen-label="Utseende">\n          <div style="font-size:12.5px;font-weight:600;color:#B9CDD4;line-height:1.4;padding:0 2px;">Velg det som er lettest å lese ute. Nattmodus er alltid mørk.</div>\n          <div role="radiogroup" aria-label="Fargemodus" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">\n' +
  flis('modusMork', 'modErMork', 'modM', 'Mørk', 'Fjord', FJ, '#FFFFFF') + flis('modusLys', 'modErLys', 'modL', 'Lys', 'Skydans', HV, '#03313C') + '          </div>\n      </div>\n';
const PG = '      <sc-for list="{{ profilGrupper }}" as="g" hint-placeholder-count="3">\n';
Bt = en(Bt, PG, UTSEENDE + PG);
{ const a = Bt.indexOf('<symbol id="b-merke-flat"'), b = Bt.indexOf('</symbol>', a); let s = Bt.slice(a, b); const n = s.split('stroke="#FFFFFF"').length - 1; s = s.split('stroke="#FFFFFF"').join('stroke="#FFFFFF" style="stroke:var(--ae-flat,#FFFFFF);"'); Bt = Bt.slice(0, a) + s + Bt.slice(b); h.log('flat-symbol: hvite streker', n); }
Bt = en(Bt, 'data-screen-label="Login"', 'data-screen-label="Login" data-behold-mork="1"');
for (const p of (K.fellesLapper || [])) Bt = en(Bt, p.finn, p.erstatt);
// ---------- 2) Motor: lys mal
await h.saveFile('_tmp/bb.txt', Bt);
const B = Bt.split('\n'), L = B.slice();
const finn = (s, fra) => { const i = B.findIndex((l, k) => k >= (fra || 0) && l.includes(s)); if (i < 0) throw new Error('fant ikke linje: ' + s); return i + 1; };
const blockEnd = (a) => { let d = 0; for (let i = a - 1; i < B.length; i++) { d += (B[i].match(/<sc-if\b/g) || []).length - (B[i].match(/<\/sc-if>/g) || []).length; if (d <= 0) return i + 1; } };
const blokk = (s) => { const a = finn(s); return [a, blockEnd(a)]; };
const fra = finn('data-bud-tlf="1"') + 1, til = finn('<!-- UTVIKLERVISNING') - 2;
const splash = blokk('<sc-if value="{{ visSplash }}"'), topp = [fra, blokk('<sc-if value="{{ offline }}"')[1]];
const keep = [splash, topp, blokk('<sc-if value="{{ erLogin }}"'), blokk('<sc-if value="{{ demoAapen }}"'), blokk('<sc-if value="{{ erNav }}"'), blokk('<sc-if value="{{ kameraVis }}"'), [finn('<sc-if value="{{ turPillVis }}"'), blokk('<sc-if value="{{ turLagVis }}"')[1]], blokk('<sc-if value="{{ visToast }}"')];
for (const s of (K.behold || [])) keep.push(blokk(s));
const force = {}; for (const f of (K.tving || [])) { const a = finn(f.linje); force[a + (f.pluss || 0)] = f.som; }
const illKeep = (K.illBehold || []).map(s => { const a = finn(s); return [a, a]; });
const PV = []; { const inK = (n) => keep.some(k => n >= k[0] && n <= k[1]); const pv = (d, l) => { let i = PV.findIndex(x => x[0] === d && x[1] === l); if (i < 0) { PV.push([d, l]); i = PV.length - 1; } return 'var(--ae-p' + i + ',' + d + ')'; };
  for (let ln = fra; ln <= til; ln++) { if (inK(ln) || B[ln - 1].indexOf(' style-') < 0) continue;
    B[ln - 1] = B[ln - 1].replace(/(\sstyle-(?:hover|active|focus)=")([^"]*)(")/g, (f, a, v, c) => a + v.split(';').map(d => { const i = d.indexOf(':'); if (i < 0) return d; const p = d.slice(0, i).trim(), val = d.slice(i + 1).trim(); let n = null;
      if (p === 'background' || p === 'background-color') { const kd = S.bgKind(val); if (kd === 'morkglass') n = '#FFFFFF'; else if (kd === 'glass') n = 'rgba(30,79,92,.07)'; }
      else if (p === 'border-color') n = S.mapBd(val);
      else if (p === 'color') n = S.mapTx(val, true);
      return n && n !== val ? p + ':' + pv(val, n) : d; }).join(';') + c); }
  for (let i = 0; i < L.length; i++) L[i] = B[i]; h.log('pseudo-variabler', PV.length); }
const r = M.run(L, { S, from: fra, to: til, keep, force, holeSurf: K.hullFlate || {}, illKeep });
h.log('motor', JSON.stringify(r.stats));
Bt = B.join('\n'); await h.saveFile('_tmp/bb.txt', Bt);
let Lt = L.join('\n'); for (const p of (K.lysLapper || [])) Lt = en(Lt, p.finn, p.erstatt);
await h.saveFile('_tmp/bl-log.txt', r.log.join('\n')); await h.saveFile('_tmp/bl-holes.json', JSON.stringify(r.holes));
// ---------- 3) Flett
const mg = MG.run(Bt, Lt, {});
const flagg = {}; for (const x of mg.rapport) { const k = x.split(' ').slice(2, 3).join(' '); flagg[k] = (flagg[k] || 0) + 1; }
h.log('flett', JSON.stringify(mg.stat), 'flagg', JSON.stringify(flagg)); await h.saveFile('_tmp/bl-rapport.txt', mg.rapport.join('\n'));
for (const [n, d, l] of mg.regler) if (/[{}<]/.test(d + l)) throw new Error('ugyldig regel ' + n + ': ' + (d + ' | ' + l).slice(0, 200));
if (mg.liste.length) throw new Error('uventede variabler: ' + mg.liste.length);
const LAGER = 'aerend.bud.modus.v1';
const css = '<style data-modus-vars="1">\n' + mg.regler.map(([n, d, l]) => (d ? ':root:not([data-ae-modus="lys"]) .' + n + '{' + d + '}\n' : '') + (l ? ':root[data-ae-modus="lys"] .' + n + '{' + l + '}\n' : '')).join('') +
  'html[data-ae-vt]::view-transition-old(root),html[data-ae-vt]::view-transition-new(root){animation:none;mix-blend-mode:normal;}html[data-ae-vt]::view-transition-new(root){will-change:clip-path;}\n' +
  ':root[data-ae-modus="lys"] [data-mork]::placeholder{color:rgba(75,94,100,.62);}\n:root[data-ae-modus="lys"] [data-behold-mork] [data-mork]::placeholder{color:rgba(220,233,236,.5);}\n' + (PV.length ? ':root[data-ae-modus="lys"]{' + PV.map((x, i) => '--ae-p' + i + ':' + x[1] + ';').join('') + '}\n' : '') + (K.css || []).join('\n') + '\n</style>\n<script>try{if(localStorage.getItem(\'' + LAGER + '\')===\'lys\')document.documentElement.setAttribute(\'data-ae-modus\',\'lys\');}catch(e){}</script>';
let t = mg.ut.join('\n'); t = en(t, '</helmet>', css + '\n</helmet>');
// ---------- 4) Logikk
// tabell for __sky: nøkkel → kategorier, par (tekst ↔ bakgrunn), og toppnøkler som bare brukes i fjord-soner
const T = {}, PAR = {}; for (const x of r.holes) { if (x.ctx !== 'fjord') continue; const c = x.cat === 'tx' ? 't' : x.cat === 'bg' ? 'b' : x.cat === 'bd' ? 'd' : x.cat === 'sh' ? 's' : 'v'; const e = T[x.key] || ''; if (e.indexOf(c) < 0) T[x.key] = e + c; if ((c === 't' || c === 'v') && x.bgKey && !PAR[x.key]) PAR[x.key] = x.bgKey; }
for (const k of (K.aldri || [])) delete T[k];
for (const k of Object.keys(K.ekstraNokler || {})) T[k] = K.ekstraNokler[k];
const SKIP = {}; for (const R of keep.concat(r.keepR || [])) { const alias = {}; for (let i = R[0]; i <= R[1]; i++) { const l = B[i - 1]; for (const m of l.matchAll(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"/g)) { alias[m[2]] = 1; if (!alias[m[1].split('.')[0]]) SKIP[m[1].split('.')[0]] = 1; } for (const m of l.matchAll(/\{\{\s*(\w+)\.[\w.]+\s*\}\}/g)) if (!alias[m[1]]) SKIP[m[1]] = 1; } }
for (const k of (K.hoppOverTopp || [])) SKIP[k] = 1;
h.log('sky-tabell', Object.keys(T).length, 'par', Object.keys(PAR).length, 'hopp over', Object.keys(SKIP).join(','));
const KN = {}; for (const k of (K.knapp || [])) KN[k] = 1;
const SF = {}; for (const k of Object.keys(r.surf)) SF[k] = 1; for (const k of (K.flate || [])) SF[k] = 1; for (const k of (K.ikkeFlate || [])) delete SF[k];
h.log('flater (fjord → hvit)', Object.keys(SF).join(','));
const lib = (await h.readFile('_tmp/pl-lib.js')).split('\n').filter(l => !/^\/\//.test(l)).join('\n');
t = en(t, 'class Component extends DCLogic {\n', String.raw`class Component extends DCLogic {
  // Fargemodus: 'mork' (fjord-glass, standard) eller 'lys' (Skydans). Malen: klassene mk* i <style data-modus-vars> følger html[data-ae-modus]. Logikken: __sky() oversetter fargene fra renderVals når lys er på.
  _farge0 = (() => { let m = ''; try { m = localStorage.getItem('` + LAGER + String.raw`') || ''; } catch (e) {} if (m !== 'lys' && m !== 'mork') m = (this.props && this.props.fargemodus) === 'Lys' ? 'lys' : 'mork'; const eff = (m === 'lys' && !(this.props && this.props.natt === true)) ? 'lys' : 'mork'; window.__aeLys = eff === 'lys'; window.__aeM = (d, l) => (window.__aeLys ? l : d); document.documentElement.setAttribute('data-ae-modus', eff); return m; })();
`);
t = en(t, "  state = { klar: false, modus: 'av',", "  state = { farge: this._farge0, fargeMal: this._farge0, klar: false, modus: 'av',");
t = en(t, '  componentDidUpdate(pp, ps) {\n', "  componentDidUpdate(pp, ps) {\n    if (pp && pp.fargemodus && this.props.fargemodus && pp.fargemodus !== this.props.fargemodus) this.modusSett(this.props.fargemodus === 'Lys' ? 'lys' : 'mork');\n");
t = en(t, "  renderVals() { const v = this.renderVals0(); try { Object.assign(v, this.turVals(v)); } catch (e) { console.warn('omvisning vals', e); } return v; }", String.raw`  modusSett(m, e) {
    if (m !== 'lys') m = 'mork'; { const s0 = this.state; if (m === (((s0.fargeMal || s0.farge) === 'lys' && !s0.natt) ? 'lys' : 'mork')) return; }
    const NY = m === 'lys' ? { natt: false } : {};
    const H = document.documentElement;
    const bruk = () => { window.__aeLys = m === 'lys'; H.setAttribute('data-ae-modus', m); try { localStorage.setItem('` + LAGER + String.raw`', m); } catch (x) {} };
    const etter = () => { try { this.si(m === 'lys' ? 'Lys modus · Skydans' : 'Mørk modus · Fjord'); } catch (x) {} };
    clearTimeout(this._modT); document.querySelectorAll('[data-moduslag]').forEach((n) => n.remove());
    if (this._modVT) { try { this._modVT.skipTransition(); } catch (x) {} this._modVT = null; }
    const T = document.querySelector('[data-bud-tlf]'), rolig = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || document.hidden;
    if (!T || rolig) { bruk(); this.setState({ farge: m, fargeMal: m, ...NY }, etter); return; }
    const tr = T.getBoundingClientRect(); let x = tr.left + tr.width / 2, y = tr.top + tr.height / 2;
    const el = (e && (e.currentTarget || e.target)) || document.querySelector('[data-modusbryter="topp"]'); if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); if (r.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; } }
    const R = Math.hypot(Math.max(x - tr.left, tr.right - x), Math.max(y - tr.top, tr.bottom - y)) + 12;
    // View Transition: gammel modus fryses som bilde, ny modus avdekkes i en sirkel fra bryteren (GPU).
    if (document.startViewTransition) {
      let vt = null; H.setAttribute('data-ae-vt', '1');
      try { vt = document.startViewTransition(() => new Promise((res) => { let ok = false; const f = () => { if (!ok) { ok = true; res(); } }; bruk(); this.setState({ farge: m, fargeMal: m, ...NY }, f); setTimeout(f, 1200); })); } catch (x2) { vt = null; }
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
    if (!T.animate) { bruk(); this.setState({ farge: m, fargeMal: m, ...NY }, etter); return; }
    const sk = (tr.width / T.offsetWidth) || 1, lx = (x - tr.left) / sk, ly = (y - tr.top) / sk;
    const LR = Math.hypot(Math.max(lx, T.offsetWidth - lx), Math.max(ly, T.offsetHeight - ly)) + 12, c2 = (r) => 'circle(' + r + 'px at ' + lx + 'px ' + ly + 'px)';
    const lag = document.createElement('div'); lag.setAttribute('data-moduslag', '1');
    lag.style.cssText = 'position:absolute;inset:0;z-index:400;pointer-events:none;border-radius:inherit;background:' + (m === 'lys' ? 'linear-gradient(180deg,#F7FBFD,#E7F5FA)' : 'radial-gradient(80% 50% at 14% 0%,rgba(255,255,255,.18),rgba(255,255,255,0) 60%),linear-gradient(180deg,#2A6272,#1E4F5C 50%,#173E48)') + ';clip-path:' + c2(0) + ';will-change:clip-path,opacity;';
    T.appendChild(lag); this.setState({ fargeMal: m, ...NY });
    try { lag.animate({ clipPath: [c2(0), c2(LR)] }, { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); } catch (x) {}
    this._modT = setTimeout(() => { bruk(); this.setState({ farge: m }, () => { try { lag.animate({ opacity: [1, 0] }, { duration: 380, easing: 'ease-out', fill: 'forwards' }); } catch (x) {} this._modT = setTimeout(() => { lag.remove(); etter(); }, 400); }); }, 530);
  }
  modusVals(st) {
    const lys = (st.fargeMal || st.farge) === 'lys' && !st.natt, flis = (on) => ({ rBg: on ? 'rgba(92,224,184,.14)' : 'rgba(255,255,255,.05)', rBd: on ? 'rgba(127,240,203,.6)' : 'rgba(255,255,255,.14)', tFg: on ? '#7FF0CB' : '#FFFFFF', dOp: on ? 1 : 0, ring: on ? '#5CE0B8' : 'rgba(255,255,255,.35)' });
    return { modErLys: lys, modErMork: !lys, modusBytt: (e) => this.modusSett(lys ? 'mork' : 'lys', e), modusLys: (e) => this.modusSett('lys', e), modusMork: (e) => this.modusSett('mork', e),
      modIkMaane: lys ? 'scale(.3) rotate(-90deg)' : 'scale(1) rotate(0deg)', modIkMaaneOp: lys ? 0 : 1, modIkSol: lys ? 'scale(1) rotate(0deg)' : 'scale(.3) rotate(90deg)', modIkSolOp: lys ? 1 : 0,
      modBytteTx: lys ? 'Bytt til mørk modus' : 'Bytt til lys modus', modM: flis(!lys), modL: flis(lys) };
  }
  // Skydans: fargeoversetter for verdier fra logikken (mørk fjord-glass → lys). Tabellene er laget av _tmp/pl-bygg.js fra malen: hvilke nøkler som er tekst (t), bakgrunn (b), kant (d), skygge (s) og ikon (v).
  __skyS() { return this.__S || (this.__S = (function () {
` + lib + String.raw`
  })()); }
  __SKT = ` + JSON.stringify(T) + String.raw`;
  __SKP = ` + JSON.stringify(PAR) + String.raw`;
  __SKK = ` + JSON.stringify(KN) + String.raw`;
  __SKH = ` + JSON.stringify(SKIP) + String.raw`;
  __SKF = ` + JSON.stringify(SF) + String.raw`;
  __sky(v, d, topp) {
    d = d || 0; if (d > 7 || !v || typeof v !== 'object' || v.$$typeof) return v;
    if (Array.isArray(v)) return v.map(x => this.__sky(x, d + 1));
    if (Object.getPrototypeOf(v) !== Object.prototype) return v;
    const S = this.__skyS(), T = this.__SKT, P = this.__SKP, K = this.__SKK, M = this.__skyM || (this.__skyM = new Map()), o = {};
    // rad/boble med fjord-bakgrunn som beholdes (valgt rad, egen melding): alle fargene i objektet hører til den mørke flaten
    if (!topp && typeof v.bg === 'string' && v.bg.length > 20 && !this.__SKF.bg && /^fjord(\+|$)/.test(S.bgKind(v.bg) || '')) return v;
    for (const k in v) { const x = v[k];
      if (topp && this.__SKH[k]) { o[k] = x; continue; }
      if (typeof x === 'string') { const c = T[k];
        if (!c || x.length < 4 || x.length > 600) { o[k] = x; continue; }
        if (c.indexOf('t') >= 0 || c.indexOf('v') >= 0) { const bk = P[k], bv = bk ? v[bk] : null; if (typeof bv === 'string' && bv) { const fj = /^fjord(\+|$)/.test(S.bgKind(bv) || ''); if (K[bk] || (fj ? !this.__SKF[bk] : S.sterk(bv))) { const tc = S.parseC(x); if (!(tc && !fj && S.fam(tc).f === 'mint' && (bv.match(S.COLRE) || []).map(S.parseC).filter(Boolean).every(q => S.fam(q).f === 'mint'))) { o[k] = x; continue; } } } }
        const mk = k + '|' + x; let r = M.get(mk); if (r === undefined) { r = this.__sky1(c, x, k); M.set(mk, r); } o[k] = r; }
      else o[k] = (x && typeof x === 'object') ? this.__sky(x, d + 1) : x; }
    return o;
  }
  __sky1(c, x, k) { const S = this.__skyS(); let r = null;
    if (this.__SKK[k]) { const kd = S.bgKind(x); return (!kd || kd === 'glass' || kd === 'morkglass' || kd === 'glow') ? 'linear-gradient(160deg,#2A6272,#1E4F5C 60%,#173E48)' : x; }
    if (c.indexOf('b') >= 0) { const fj = /^fjord(\+|$)/.test(S.bgKind(x) || ''); if (fj && !this.__SKF[k]) return x; if (fj && /^\s*#[0-9a-fA-F]{6}\s*$/.test(x)) return '#EDF5F9'; r = S.mapBg(x); }
    if (r == null && c.indexOf('t') >= 0 && /^(#|rgb)/.test(x)) r = S.mapTx(x, true);
    if (r == null && c.indexOf('v') >= 0 && /^(#|rgb)/.test(x)) r = S.mapSvg(x);
    if (r == null && c.indexOf('d') >= 0) r = S.mapBd(x);
    if (r == null && c.indexOf('s') >= 0) r = S.mapSh(x);
    return r == null ? x : r; }
  renderVals() {
    // effektiv modus: lys bare når nattmodus er av (nattmodus er alltid mørk)
    const st0 = this.state, eff = (st0.farge === 'lys' && !st0.natt) ? 'lys' : 'mork', H0 = document.documentElement; window.__aeLys = eff === 'lys'; if (H0.getAttribute('data-ae-modus') !== eff) H0.setAttribute('data-ae-modus', eff);
    const v = this.renderVals0(); try { Object.assign(v, this.turVals(v)); } catch (e) { console.warn('omvisning vals', e); }
    try { Object.assign(v, this.modusVals(st0)); } catch (e) {}
    return window.__aeLys ? this.__sky(v, 0, true) : v; }`);
for (const p of (K.logikkLapper || [])) t = en(t, p.finn, p.erstatt);
// ---------- 5) Tweak
{ const m = /(<script type="text\/x-dc" data-dc-script data-props=")([^"]*)(">)/.exec(t); if (!m) throw new Error('props');
  const P = JSON.parse(m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); const N = {}; for (const k of Object.keys(P)) { N[k] = P[k]; if (k === 'start') N.fargemodus = { editor: 'enum', options: ['Mørk', 'Lys'], default: 'Mørk', tsType: 'string', section: 'Visning', label: 'Fargemodus' }; }
  t = t.replace(m[0], () => m[1] + JSON.stringify(N).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + m[3]); }
// ---------- 6) Syntakssjekk og lagring
{ const a = t.indexOf('data-dc-script'); const s0 = t.indexOf('>', a) + 1, s1 = t.indexOf('</script>', s0); const kode = t.slice(s0, s1); try { new Function('DCLogic', 'React', kode + '\nreturn Component;'); h.log('syntaks OK,', kode.length, 'tegn logikk'); } catch (e) { h.log('SYNTAKSFEIL:', e.message); throw e; } }
t = en(t, "return React.createElement('svg', { width: 21, height: 21, viewBox: '0 0 24 24', fill: 'none', stroke: c || '#F5F3EF',", "if (window.__aeLys && !this._ikMork) c = this.__skyS().mapSvg(c || '#F5F3EF') || c;\n    return React.createElement('svg', { width: 21, height: 21, viewBox: '0 0 24 24', fill: 'none', stroke: c || '#F5F3EF',");
t = en(t, "return React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: '#7FF0CB',", "return React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: window.__aeLys ? '#0A8466' : '#7FF0CB',");
t = en(t, "const c = farge || '#1E4F5C', fyll =", "const c = (window.__aeLys && !this._ikMork && farge) ? (this.__skyS().mapSvg(farge) || farge) : (farge || '#1E4F5C'), fyll =");
h.log('regler', mg.regler.length, 'bytes', t.length);
await h.saveFile(K.ut || 'bud-lys-work.dc.html', t);
return { r, mg };
