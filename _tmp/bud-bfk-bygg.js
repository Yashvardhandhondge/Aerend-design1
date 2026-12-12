// Bygger «bud før kjøkken» inn i Ærend Bud. Kilde: _tmp/bud-bfk0.txt (Bud før endringen). Resultat: _tmp/bud-bfk.dc.html (kopieres inn på plass).
// Kjøres i run_script: const kode = await readFile('_tmp/bud-bfk-bygg.js'); await (new Function('h', 'return (async () => {' + kode + '})()'))({ readFile, saveFile, log });
const { readFile, saveFile, log } = h;
const t = await readFile('_tmp/bud-bfk0.txt'), NY = (await readFile('_tmp/bud-bfk-logikk.txt')).replace(/\s+$/, '');
const L = t.split('\n'), feil = [];
const rep = (n, a, b, ant) => { const l = L[n - 1], c = l.split(a).length - 1; if (c !== (ant || 1)) { feil.push('linje ' + n + ': ' + c + ' treff for «' + a.slice(0, 70) + '»'); return; } L[n - 1] = l.split(a).join(b); };
const finn = (re, a, b) => { for (let i = (a || 1); i <= (b || L.length); i++) if (re.test(L[i - 1])) return i; feil.push('fant ikke ' + re); return 0; };
const ind = (n) => L[n - 1].match(/^\s*/)[0];
const etter = (n, s) => { L[n - 1] = L[n - 1] + '\n' + s; }, foer = (n, s) => { L[n - 1] = s + '\n' + L[n - 1]; };
const SI = (k, v) => '<sc-if value="{{ ' + k + ' }}" hint-placeholder-val="{{ ' + (v ? 'true' : 'false') + ' }}">', SU = '</sc-if>';
const tell = (s) => [(s.match(/<sc-if\b/g) || []).length, (s.match(/<\/sc-if>/g) || []).length];
const KL = L.findIndex(l => /class Component extends DCLogic/.test(l)) + 1, for0 = tell(L.slice(0, KL - 1).join('\n'));

// ================= MALEN =================
// Vaktskjermen: kortet «FRA ÆREND AI»
let n = finn(/Ingen tok tilbudet innen 5 min/, 900, 1010);
if (n) rep(n, 'Ingen tok tilbudet innen 5 min. Samme vilkår som alle andre — først til mølla.', 'Ingen bud har tatt turen på 8 min. Redningsbonus +30 kr. Samme vilkår som alle andre.');
// Vaktskjermen: «Venter på neste tilbud» byttes med kortet «Turen er gitt videre» når vakten er på pause
const v0 = finn(/data-screen-label="Venter på tilbud"/, 900, 1010), v1 = v0 ? finn(/^      <\/div>\s*$/, v0 + 1, v0 + 40) : 0;
const utl = finn(/data-screen-label="Tilbudet er tatt"/, 1000, 1100);
if (v0 && v1 && utl) {
  const pil = (L[utl + 1].match(/<span>Neste tilbud<\/span>(<svg[\s\S]*?<\/svg>)/) || [])[1]; if (!pil) feil.push('pil i «Neste tilbud»');
  L[v0 - 1] = ind(v0) + SI('bfkIkkePause', true) + L[v0 - 1].trim(); L[v1 - 1] = L[v1 - 1] + SU + '\n'
    + '      ' + SI('bfkPause', false) + '<div style="margin-top:12px;border-radius:24px;padding:16px;animation:budInn .3s cubic-bezier(.2,.9,.3,1) both;" data-screen-label="Vakten på pause" class="mk22">\n'
    + '        <div style="display:flex;align-items:center;gap:12px;"><span style="position:relative;flex:none;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;"><span style="position:absolute;inset:0;" class="mk23"></span><span style="width:14px;height:14px;border-radius:50%;background:#8C847C;"></span></span><div style="flex:1;min-width:0;"><div style="font-size:17px;font-weight:800;">Turen er gitt videre</div><div style="font-size:13px;font-weight:600;margin-top:2px;" class="mk6">Vi hørte ikke fra deg. Vakten er satt på pause.</div></div></div>\n'
    + '        <div onClick="{{ bfkFortsett }}" role="button" style-active="transform:translateY(2px);" style="cursor:pointer;margin-top:12px;height:52px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:800;color:#1E4F5C;transition:transform .14s ease;" class="mk24"><span>Fortsett</span>' + (pil || '') + '</div>\n'
    + '      </div>' + SU;
}
// Tilbudet: merket «BESTILT TUR», på raden der «AUTOPILOT» står
const MERKE = 'border-radius:999px;padding:4px 9px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:800;letter-spacing:.05em;';
n = finn(/>AUTOPILOT<\/span><\/sc-if>/, 1000, 1100);
if (n) rep(n, SI('erAuto', false) + '<span style="' + MERKE + '">AUTOPILOT</span>' + SU, SI('bfkBestiltMerke', false) + '<span style="' + MERKE + '">BESTILT TUR</span>' + SU + SI('erAuto', false) + '<span style="' + MERKE + '">AUTOPILOT</span>' + SU);
if (n) rep(n, 'flex-wrap:wrap;max-width:70%;', 'flex-wrap:wrap;max-width:{{ bfkMerkeMaks }};');
// Tilbudet: rad A
n = finn(/Hent kl\. \{\{ tilbud\.henting \}\}/, 1000, 1100); if (n) rep(n, 'Hent kl. {{ tilbud.henting }}', '{{ tilbudHentTx }}');
// Tilbudet: den gule raden mellom flisene og rad A (samme form som «Ventetillegg fra 3 min …»)
const gul0 = finn(/class="mk2q">.*L_ventetillegg/, 1100, 1140);
if (n && gul0) {
  const g = L[gul0 - 1].trim().replace('margin-top:6px;', 'margin-top:12px;').replace('class="mk2q"', 'class="mk2q" data-screen-label="Tilbud · redningsbonus"')
    .replace(/<path d="M12 7v5l3 2"><\/path><circle cx="12" cy="12" r="9"><\/circle>/, '<circle cx="12" cy="12" r="9"></circle><path d="M12 8v8M8 12h8"></path>').replace('{{ L_ventetillegg }} · starter av seg selv fra ankomsten din', '{{ bfkGulTx }}');
  if (g.indexOf('{{ bfkGulTx }}') < 0 || g.indexOf('M12 8v8M8 12h8') < 0 || g.indexOf('margin-top:12px') < 0) feil.push('gul rad');
  const radA = n - 1; if (!/^\s*<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">\s*$/.test(L[radA - 1])) feil.push('radene A og B'); else foer(radA, ind(radA) + SI('bfkGulVis', false) + g + SU);
}
// Turen · Hent: raden «BESTILT TUR», linjen og lenken
const mat = finn(/data-screen-label="Maten"/, 1100, 1140);
if (mat) {
  if (!/^\s*<div style="display:flex;align-items:center;gap:12px;padding:9px 12px;">\s*$/.test(L[mat]) || L[mat + 3].trim() !== '</div>' || !/class="mk2n">.*\{\{ armedTx \}\}/.test(L[mat + 4]) || L[mat + 5].trim() !== '</div></div></sc-if>') feil.push('Maten-blokken');
  else {
    const i2 = ind(mat + 1);
    const rad = i2 + SI('bfkRadVis', false) + '<div style="display:flex;align-items:center;gap:12px;padding:9px 12px;" data-screen-label="Bestilt tur"><span style="position:relative;flex:none;width:36px;height:36px;"><svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3.5" class="mk2m"></circle></svg><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7FF0CB" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="mka"><rect x="4" y="5" width="16" height="15" rx="2.5"></rect><path d="M8 3v4M16 3v4M4 10h16"></path></svg></span></span><div style="flex:1;min-width:0;"><div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;" class="mk9">BESTILT TUR</div><div style="font-size:15px;font-weight:800;line-height:1.3;" class="mkc">{{ bfkRadTx }}</div></div></div>' + SU;
    const linje = i2 + SI('bfkLinjeVis', false) + L[mat + 4].trim().replace('{{ armedTx }}', '{{ bfkLinjeTx }}') + SU;
    const lenke = i2 + SI('bfkLenkeVis', false) + '<div onClick="{{ bfkGiApne }}" role="button" style-active="transform:translateY(2px);" style="cursor:pointer;margin-top:8px;min-height:54px;box-sizing:border-box;border-radius:18px;padding:6px 12px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;column-gap:6px;font-size:14px;font-weight:800;text-align:center;transition:transform .14s ease;" data-screen-label="Gi tilbake turen" class="mk3v"><span>Gi tilbake turen</span><span style="font-size:11.5px;font-weight:700;" class="mk9">· påvirker ikke tilbudene dine</span></div>' + SU;
    foer(mat + 1, rad);
    L[mat + 4] = linje + '\n' + i2 + SI('bfkArmedVis', true) + L[mat + 4].trim() + SU;
    L[mat + 5] = ind(mat + 6) + '</div>\n' + lenke + '\n' + ind(mat + 6) + '</div></sc-if>';
  }
}
// Turen · Lever: kortet «Neste tur» rett over «Ankommet» (samme form som «Autopilot tok turen»)
const cta = finn(/^\s*<sc-if value="\{\{ visCtaTrykk \}\}"/, 1150, 1260), MERKE2 = 'border-radius:999px;padding:4px 9px;background:{{ flate }};border:1px solid {{ kant }};font-size:11px;font-weight:800;letter-spacing:.05em;color:{{ tekst }};';
if (cta) foer(cta, ind(cta) + SI('bfkNtVis', false) + '<div style="margin-bottom:10px;animation:budInn .3s cubic-bezier(.2,.9,.3,1) both;" data-screen-label="Neste tur · tilbud">'
  + '<div style="border-radius:14px;padding:12px;background:rgba(46,126,79,.12);border:1px solid rgba(46,126,79,.3);"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;"><span style="' + MERKE2 + '">BESTILT TUR</span><span style="' + MERKE2 + '">NESTE TUR</span></div><div style="font-size:13.5px;font-weight:800;color:#2E7E4F;">{{ bfkNtTittel }}</div><div style="font-size:12px;font-weight:600;color:{{ tekst2 }};margin-top:2px;font-variant-numeric:tabular-nums;text-wrap:pretty;">{{ bfkNtTx }}</div></div>'
  + '<div style="display:flex;gap:8px;margin-top:10px;"><div onClick="{{ bfkNtNei }}" role="button" style="cursor:pointer;flex:1;min-width:0;height:{{ ctaH }}px;border-radius:16px;background:{{ knappBg }};border:1px solid {{ glassKant }};box-shadow:{{ knappSh }};display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:{{ tekst }};">{{ bfkNtNeiTx }}</div><div onClick="{{ bfkNtJa }}" role="button" style="cursor:pointer;flex:{{ bfkNtJaFlex }};min-width:0;height:{{ ctaH }}px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;" class="mk25">{{ bfkNtJaTx }}</div></div>'
  + '</div>' + SU);
// «Godt levert»: brikken «Neste: Burger King 18:35» under kortet
const rb = finn(/<sc-for list="\{\{ rute \}\}" as="r"/, 1070, 1100), sn = finn(/data-tur="summary-neste"/, 1200, 1300);
if (rb && sn) { const br = (L[rb - 1].match(/<sc-for list="\{\{ rute \}\}" as="r" hint-placeholder-count="2">([\s\S]*?)<\/sc-for>/) || [])[1]; if (!br) feil.push('rutebrikken'); else foer(sn, ind(sn) + SI('bfkNesteBrikkeVis', false) + '<div style="display:flex;gap:6px;margin-top:10px;" data-screen-label="Neste tur · brikke"><sc-for list="{{ bfkNesteBrikke }}" as="r" hint-placeholder-count="1">' + br + '</sc-for></div>' + SU); }
// Arket med spørsmål: uten kryss når budet må svare, og nedtellingsringen fra tilbudet
const hode = finn(/\{\{ arkTittel \}\}<\/div>.*\{\{ arkLinje \}\}/, 1600, 1700);
if (hode) { const l = L[hode - 1], i = l.lastIndexOf('<span onClick="{{ lukkArk }}"'); if (i < 0 || !/<\/span><\/div>\s*$/.test(l)) feil.push('krysset i arket'); else L[hode - 1] = l.slice(0, i) + SI('arkHarKryss', true) + l.slice(i).replace(/<\/span><\/div>\s*$/, '</span>' + SU + '</div>'); }
n = finn(/^\s*<sc-if value="\{\{ visArkTekst \}\}"/, 1600, 1700);
if (n) etter(n, ind(n) + SI('arkErPaaVei', false) + '<div style="display:flex;justify-content:center;padding:6px 0 4px;" data-screen-label="Er du på vei · nedtelling"><div style="position:relative;flex:none;width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;" class="mk1w"><div style="position:relative;width:68px;height:68px;flex:none;"><svg width="68" height="68" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="3.5"></circle><circle cx="18" cy="18" r="15" fill="none" stroke="{{ bfkRingC }}" stroke-width="3.5" stroke-dasharray="94" stroke-dashoffset="{{ bfkRingOff }}" stroke-linecap="round" transform="rotate(-90 18 18)" style="transition:stroke-dashoffset 1s linear;"></circle></svg><span style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;"><span style="font-size:21px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1;" class="mkc">{{ bfkPaaVeiSek }}</span><span style="font-size:8.5px;font-weight:800;letter-spacing:.06em;" class="mk9">SEK</span></span></div></div></div>' + SU);
// Utviklervisningen
n = finn(/Kansellert · refunderes/, KL - 60, KL); if (n) rep(n, 'Kansellert · refunderes', 'Avlyst · ikke belastet');
n = finn(/>Betalt<\/span><span style="font-weight:800;">\{\{ kundeTotal \}\}/, KL - 60, KL); if (n) rep(n, '>Betalt</span>', '>{{ kundeBetaltTx }}</span>');
// Tweaks: seksjonen «Bud før kjøkken»
n = KL - 1;
if (!/data-props="/.test(L[n - 1])) feil.push('data-props'); else {
  const m = L[n - 1].match(/data-props="([^"]*)"/), dek = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), kod = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const P = JSON.parse(dek(m[1])), E = (label, options) => ({ editor: 'enum', default: options[0], options, tsType: 'string', section: 'Bud før kjøkken', label });
  P.bfkBestilt = E('Bestilt tur', ['Dra nå', 'Dra senere']); P.bfkForAvreise = E('Før avreise', ['Venter', 'Ny tid', 'Tid for å dra', 'Er du på vei?', 'Ikke svart']); P.bfkNesteTur = E('Neste tur', ['Av', 'Tilbud', 'Godtatt']);
  L[n - 1] = L[n - 1].replace(m[0], () => 'data-props="' + kod(JSON.stringify(P)) + '"');
}

// ================= LOGIKKEN =================
const F = (re) => finn(re, KL);
n = F(/^  state = \{ farge: this\._farge0/); if (n) rep(n, "tilbudType: 'enkelt', ned: 42, utlopt: false,", "tilbudType: 'enkelt', ned: 30, ned0: 30, redning: 0, bfkSkift: 0, bfkVent: false, bfkNeste: null, bfkSpor: null, bfkPause: false, utlopt: false,");
// this.S er en kopi der summene tar med redningsbonusen
n = F(/const S = await this\.mod\('\.\/bud-seed\.js'\); this\.S = S;/); if (n) rep(n, "this.S = S;", "this.S = Object.assign({}, S, { sumBet: (b) => S.sumBet(b) + ((b && b.redning) || 0), sumLinjer: (l) => S.sumLinjer(l) + ((l && l.redning) || 0) });");
n = F(/^    O\.server\.reset\(\);\s*$/); if (n) foer(n, '    this.bfkSeed(S, O);');
n = F(/this\._t = setInterval\(\(\) => \{ const s = this\.state;/); if (n) rep(n, 'this._t = setInterval(() => { const s = this.state;', 'this._t = setInterval(() => { const s = this.state; try { this.bfkTikk(); } catch (e) {}');
n = F(/^  aktivBetaling\(\) \{/); if (n) L[n - 1] = "  aktivBetaling() { const st = this.state, t = this.tilbudObj(), b = st.bfkErNeste && !st.turOvAktiv ? { grunn: 78, avstand: 22, stabling: 0, venting: 0, vaer: 12 } : t.betaling; return { ...b, venting: st.venteTillegg, redning: this.bfkRedning(st) }; }";
n = F(/^  nyttTilbud\(type\) \{/);
if (n) { const si = (L[n - 1].match(/this\.si\(type === 'autopilot'[\s\S]*?\); \}\s*$/) || [])[0]; if (!si) feil.push('nyttTilbud'); else L[n - 1] = "  nyttTilbud(type, o) {\n    o = o || {}; const st = this.state;\n    if (st.bfkPause && !o.ov) { this.si('Vakten er på pause · trykk Fortsett'); return; }\n    const ai = o.ai !== undefined ? !!o.ai : !!(st.aiTilbud && !st.aiTilbudBorte), ned = this.bfkNed0(type, ai, o.redning, o.ov || st.turOvAktiv);\n    this.setState({ ...this.bfkNull(), modus: 'tilbud', vakt: 'paa', tilbudType: type, ned, ned0: ned, utlopt: false, slippSek: 20, tilbudVises: true, redning: o.redning || 0, bfkGitt: o.redning ? !!st.bfkGitt : false });\n    " + si; }
n = F(/^  avvikVis\(kode\) \{/); if (n) rep(n, 'this.setState({ avvik: { kode, http: A.http,', "this.setState({ avvik: { kode, visKode: A.visKode || '', http: A.http,");
n = F(/if \(tilPool\) \{ this\.O\.server\.reset\(\); this\.setState\(\{ avvik: null, modus: 'paa'/); if (n) rep(n, "this.setState({ avvik: null, modus: 'paa',", "this.setState({ ...this.bfkNull(), avvik: null, modus: 'paa',");
// godta
n = F(/^  godta\(\) \{/);
if (n) { rep(n + 1, 'const S = this.S;', 'const S = this.S, st0 = this.state, sk = this.bfkTilbudSk(st0), rb = this.bfkRedning(st0), vent = sk > 0;');
  rep(n + 5, "tilbudVises: false, plukk: {} }); this.si('Tur tatt · kjør til ' + S.tur.butikk);", "tilbudVises: false, plukk: {}, ank: null, redning: rb, bfkSkift: sk, bfkSkift0: sk, bfkVent: vent, bfkFa: 'venter', bfkErNeste: false, bfkNeste: null, bfkSpor: null, bfkGitt: false, bfkPause: false });\n    this.bfkKodeTilbake(); this._bfkNtVist = false; clearTimeout(this._bfkFaT);\n    this.si(vent ? 'Tur tatt · dra ' + this.bfkMin(S.tur.klarKl, sk - 7) : 'Tur tatt · kjør til ' + S.tur.butikk);\n    const fa = (this.props || {}).bfkForAvreise || 'Venter'; if (vent && fa !== 'Venter') this._bfkFaT = setTimeout(() => this.bfkFaSett(fa), 1400);"); }
n = F(/^  avslaa\(\) \{/); if (n) rep(n, "this.setState({ tilbudType: neste, ned: 42, utlopt: false });", "const s0 = this.state, ned = this.bfkNed0(neste, !!(s0.aiTilbud && !s0.aiTilbudBorte), 0, s0.turOvAktiv); this.setState({ tilbudType: neste, ned, ned0: ned, utlopt: false, redning: 0 });");
n = F(/^  neste\(\) \{/); if (n) rep(n + 2, "this.setState({ stage: 1, armed: false }); this.si('Ankommet ' + S.tur.butikk + ' · butikken ser «Bud er her»');", "this.setState({ stage: 1, armed: false, bfkVent: false, bfkFa: null, bfkSpor: null }); this.si('Ankommet ' + S.tur.butikk + ' · butikken ser «' + (st.turOvAktiv ? 'Bud er her' : S.bud.navn + ' · er her') + '»');");
// levert
n = F(/const ny = \{ ov: !!st\.turOvAktiv, kode: t\.koder\.join\(' \+ '\)/);
if (n) { rep(n, "kode: t.koder.join(' + '),", "kode: st.bfkErNeste && !st.turOvAktiv ? 'Æ-45N' : t.koder.join(' + '),"); rep(n, "kl: S.NOW.klokke.replace('18:00', '18:2' + st.dagens.length % 10),", "kl: this.bfkKl(S.NOW.klokke.replace('18:00', '18:2' + st.dagens.length % 10), st.turOvAktiv ? 0 : (st.bfkSkift || 0)),"); }
n = F(/linjer\.vaer \? 'regn ' \+ linjer\.vaer : ''\]/); if (n) rep(n, "linjer.vaer ? 'regn ' + linjer.vaer : '']", "linjer.vaer ? 'regn ' + linjer.vaer : '', linjer.redning ? 'redningsbonus ' + linjer.redning : '']");
n = F(/^  fraSummary\(\) \{/); if (n) { rep(n, 'fraSummary() { if (this.O)', "fraSummary() { if (this.state.bfkNeste === 'godtatt' && !this.state.turOvAktiv && !this.state.bfkErNeste) { this.bfkNesteStart(); return; } if (this.O)"); rep(n, "this.setState({ modus: 'paa', stage: 0, stopp: 0, sisteTur: null, dorNotat: null });", "this.setState({ ...this.bfkNull(), modus: 'paa', stage: 0, stopp: 0, sisteTur: null, dorNotat: null });"); }
// Demo-panelet
n = F(/^      tilbudEnkelt: \(\) => \{/); if (n) { rep(n, "this.nyttTilbud('enkelt'); },", "this.nyttTilbud('enkelt', { ai: false }); },");
  etter(n, "      tilbudRedning: () => { this.O.server.reset('order_status_ready'); this.setState({ ordreStatus: this.O.server.status(), plukk: {}, avvik: null, aiTilbud: false, demo: false }); this.nyttTilbud('enkelt', { redning: 15, ai: false }); },\n      vaktsluttTur: () => { if (!this.bfkVaktslutt()) this.si('Krever en tur som ikke er hentet'); },"); }
n = F(/^      aiDyplenke: \(\) => \{/); if (n) rep(n, "this.nyttTilbud('enkelt'); this.si('Dyplenke fra WhatsApp", "this.nyttTilbud('enkelt', { ai: true }); this.si('Dyplenke fra WhatsApp");
n = F(/^      avvTatt: \(\) => \{/); if (n) rep(n, "this.si('Neste «Godta» svarer 422 OFFER_ALREADY_TAKEN');", "this.si('Neste «Godta» svarer 409 OFFER_GONE');");
n = F(/^      avvAvbryt: \(\) => \{/); if (n) rep(n, "avvAvbryt: () => { if (st.modus !== 'live' || st.stage > 2) { this.si('Kan bare avbryte før henting'); return; } this.O.server.hendelse('COURIER_ABORTED_BEFORE_PICKUP'); this.setState({ ordreStatus: this.O.server.status() }); this.avvikVis('COURIER_ABORTED_BEFORE_PICKUP'); },", "avvAvbryt: () => this.bfkGiApne(),");
n = F(/^      avsluttVakt: \(\) => \{/); if (n) rep(n, "avsluttVakt: () => { this.setState(", "avsluttVakt: () => { if (this.bfkVaktslutt()) return; this.setState(");
n = F(/turOvTilbud\(\) \{/); if (n) rep(n, "this.nyttTilbud('enkelt'); this.turLyd();", "this.nyttTilbud('enkelt', { ov: true, ai: false }); this.turLyd();");
// forklaringen av linjene
n = F(/^  forklarSetninger\(h\) \{/); if (n) { rep(n + 2, "l.vaer ? l.vaer + ' kr værtillegg fordi det regnet.' : null,", "l.vaer ? l.vaer + ' kr værtillegg fordi det regnet.' : null, l.redning ? l.redning + ' kr i redningsbonus fordi turen manglet bud.' : null,"); }
// renderVals
n = F(/const v = this\.renderVals0\(\); try \{ Object\.assign\(v, this\.turVals\(v\)\); \}/); if (n) etter(n, "    try { Object.assign(v, this.bfkVals(v)); } catch (e) { console.warn('bud før kjøkken', e); }");
n = F(/^    const kundeStatusNavn = avv && avv\.kunde/);
if (n) { rep(n, 'const kundeStatusNavn = ', 'const kundeNavn0 = '); rep(n + 1, 'const kundeStatusLinje = ', 'const kundeLinje0 = '); etter(n + 1, '    const [kundeStatusNavn, kundeStatusLinje] = this.bfkKunde(st, kundeNavn0, kundeLinje0, avv);'); rep(n + 2, "Levert: 3, Kansellert: -1 }", "Levert: 3, Kansellert: -1, Avlyst: -1, 'Finner bud': -1 }"); }
n = F(/^      demoRader: \[demo\(/);
if (n) { rep(n, "demo('Nytt tilbud · enkelt', 'Æ-42K · Burger King → Bergenhus · Nygård', 'tilbudEnkelt'),", "demo('Nytt tilbud · enkelt', 'Æ-42K · Burger King → Bergenhus · Nygård', 'tilbudEnkelt'), demo('Nytt tilbud · etter tilbakelevering', 'Æ-42K · redningsbonus 15 kr', 'tilbudRedning'),");
  rep(n, "demo('AI-tilbudet er borte', 'Rolig «Tilbudet er tatt», ikke feil', 'aiBorte')", "demo('AI-tilbudet er borte', 'Rolig «Turen er ikke lenger ledig», ikke feil', 'aiBorte')");
  rep(n, "demo('422 · Tilbudet er tatt', 'OFFER_ALREADY_TAKEN ved Godta', 'avvTatt')", "demo('409 · Turen er ikke lenger ledig', 'OFFER_GONE ved Godta', 'avvTatt')");
  rep(n, "demo('422 · Kunden avbestilte', 'ORDER_CANCELLED_BY_CUSTOMER før henting', 'avvKansellert')", "demo('422 · Bestillingen er avlyst', 'ORDER_CANCELLED før henting', 'avvKansellert')");
  rep(n, "demo('Bud avbryter før henting', 'COURIER_ABORTED_BEFORE_PICKUP · pool', 'avvAvbryt')", "demo('Bud gir tilbake turen', 'HAND_BACK · turen går videre', 'avvAvbryt')");
  rep(n, "demo('Avslutt vakt', 'Vaktsammendrag', 'avsluttVakt')", "demo('409 · Bestilt tur ved vaktslutt', 'BOOKED_TRIP · før henting', 'vaktsluttTur'), demo('Avslutt vakt', 'Vaktsammendrag', 'avsluttVakt')"); }
n = F(/ringOff: 94 - Math\.round\(94 \* \(st\.ned \/ 42\)\)/); if (n) rep(n, 'ringOff: 94 - Math.round(94 * (st.ned / 42))', 'ringOff: 94 - Math.round(94 * (st.ned / (st.ned0 || 30)))');
n = F(/aapneAiTilbud: \(\) => \{/); if (n) rep(n, "return; } this.nyttTilbud('enkelt'); },", "return; } this.nyttTilbud('enkelt', { ai: true }); },");
n = F(/\['Regn', st\.regn \? bet\.vaer : 0, '#5CE0B8'\]\]/); if (n) rep(n, "['Regn', st.regn ? bet.vaer : 0, '#5CE0B8']]", "['Regn', st.regn ? bet.vaer : 0, '#5CE0B8'], ['Redningsbonus', bet.redning || 0, '#F2C14E']]");
n = F(/nesteTilbud: \(\) => \{ this\.setState\(\{ ned: 42, utlopt: false, tilbudType: 'stablet' \}\); \}/);
if (n) { rep(n, "nesteTilbud: () => { this.setState({ ned: 42, utlopt: false, tilbudType: 'stablet' }); }", "nesteTilbud: () => { this.setState({ ned: 40, ned0: 40, utlopt: false, tilbudType: 'stablet', redning: 0 }); }"); rep(n, "beholdAuto: () => { this.godta(); this.si('Autopilot-turen er din · kjør til Torgboden'); }", "beholdAuto: () => { this.godta(); }"); }
n = F(/avvikKode: avv \? avv\.kode \+ ' · HTTP ' \+ avv\.http : ''/); if (n) { rep(n, "avvikKode: avv ? avv.kode + ' · HTTP ' + avv.http : ''", "avvikKode: avv ? (avv.visKode || avv.kode) + ' · HTTP ' + avv.http : ''"); rep(n, "avvikErFeil: !!avv && avv.http === 422", "avvikErFeil: !!avv && (avv.http >= 400 || !!avv.visKode)"); }
n = F(/kundeKansellert: kundeStatusNavn === 'Kansellert'/); if (n) rep(n, "kundeKansellert: kundeStatusNavn === 'Kansellert'", "kundeKansellert: kundeStatusNavn === 'Kansellert' || kundeStatusNavn === 'Avlyst'");
n = F(/\[L\('vaer'\), st\.sisteTur\.linjer\.vaer\]\]/); if (n) rep(n, "[L('vaer'), st.sisteTur.linjer.vaer]]", "[L('vaer'), st.sisteTur.linjer.vaer], ['Redningsbonus', st.sisteTur.linjer.redning]]");
n = F(/h\.linjer\.vaer \? 'vær ' \+ h\.linjer\.vaer : null,/); if (n) { rep(n, "h.linjer.vaer ? 'vær ' + h.linjer.vaer : null,", "h.linjer.vaer ? 'vær ' + h.linjer.vaer : null, h.linjer.redning ? 'redningsbonus ' + h.linjer.redning : null,"); rep(n, "/^stabling|^venting/", "/^stabling|^venting|^redningsbonus/", 2); }
n = F(/^  componentDidUpdate\(pp, ps\) \{ try \{ this\.ankTweak\(\); \} catch \(e\) \{\}/); if (n) rep(n, 'try { this.ankTweak(); } catch (e) {}', 'try { this.ankTweak(); } catch (e) {} try { this.sjekkBfk(); } catch (e) {}');
// arkVals
n = F(/^  arkVals\(T, G, GT, GG, GR, rad\) \{/);
if (n) { rep(n + 2, "arkErUtf: false, arkErMelding: false };", "arkErUtf: false, arkErMelding: false, arkErSpor: false, arkErPaaVei: false, arkHarKryss: true };"); rep(n + 6, "const mork = !(o.arkErProblem || o.arkErMic || o.arkErDor);", "const mork = !(o.arkErProblem || o.arkErMic || o.arkErDor || o.arkErSpor);");
  const pr = finn(/^    if \(st\.problem\) \{\s*$/, n, n + 30);
  if (pr) foer(pr, "    // Bud før kjøkken: arket med spørsmål (det hvite arket, uten tekstfelt og bilde). Tittel og tekst øverst, knappene nederst.\n    if (st.bfkSpor) {\n      const sp = st.bfkSpor, lukk = () => this.setState({ bfkSpor: null }), gi = () => this.bfkGiTilbake(), M = { arkErSpor: true, lukkArk: lukk, visArkCta: true, arkCtaBg: GT, arkCtaSh: this.AE.fjordSh };\n      if (sp.type === 'paavei') { const sek = st.bfkPaaVeiSek || 0; return A({ ...M, arkErPaaVei: true, arkHarKryss: false, lukkArk: () => {}, arkTittel: 'Er du på vei?', arkLinje: 'Trykk for å beholde turen.', bfkPaaVeiSek: sek, bfkRingOff: 94 - Math.round(94 * sek / 60), bfkRingC: sek < 12 ? '#F2C14E' : '#5CE0B8', arkCta: 'Jeg er på vei', arkCtaFn: lukk }); }\n      if (sp.type === 'vaktslutt') return A({ ...M, arkTittel: 'Du har en bestilt tur ' + this.bfkHentKl(st), arkLinje: 'Gi turen tilbake før du går av vakt.', visArkSek: true, arkSek: 'Lukk', arkSekFn: lukk, arkCta: 'Gi tilbake turen', arkCtaFn: gi });\n      return A({ ...M, arkTittel: 'Gi tilbake turen', arkLinje: 'Vil du gi tilbake turen? Den går videre til et annet bud. Påvirker ikke tilbudene dine.', visArkSek: true, arkSek: 'Behold turen', arkSekFn: lukk, arkCta: 'Gi tilbake', arkCtaFn: gi });\n    }"); }
n = F(/^    if \(ty === 'problem'\) \{/); if (n) rep(n, "arkRader: S.problemer.map(p => ({ ...rad(p.navn, p.konsekvens, '', () => this.problemStart(p.id)), tur: 'pr-' + p.id })),", "arkRader: (st.modus === 'live' && st.stage <= 2 && !st.turOvAktiv ? [{ ...rad('Gi tilbake turen', 'Turen går videre til et annet bud. Påvirker ikke tilbudene dine.', '', () => this.bfkGiApne()), tur: 'pr-gi' }] : []).concat(S.problemer.map(p => ({ ...rad(p.navn, p.konsekvens, '', () => this.problemStart(p.id)), tur: 'pr-' + p.id }))),");
n = F(/\['vaer', h\.linjer\.vaer\]\]\.filter\(l => l\[1\]\)\.map\(l => \(\{ navn: this\.L\(l\[0\]\), kr: l\[1\] \+ ' kr' \}\)\)/); if (n) rep(n, "['vaer', h.linjer.vaer]].filter(l => l[1]).map(l => ({ navn: this.L(l[0]), kr: l[1] + ' kr' }))", "['vaer', h.linjer.vaer]].filter(l => l[1]).map(l => ({ navn: this.L(l[0]), kr: l[1] + ' kr' })).concat(h.linjer.redning ? [{ navn: 'Redningsbonus', kr: h.linjer.redning + ' kr' }] : [])");
n = F(/\['Vær', st\.regn \? bet\.vaer : 0, 'Regn eller vind i kveld'\]\]/); if (n) rep(n, "['Vær', st.regn ? bet.vaer : 0, 'Regn eller vind i kveld']]", "['Vær', st.regn ? bet.vaer : 0, 'Regn eller vind i kveld'], ['Redningsbonus', bet.redning || 0, 'Turen manglet bud']]");
const AP = "Autopilot godtar tilbud innenfor grensene dine. Du kan slippe hver tur innen 20 s.";
let apN = 0; for (let i = KL; i <= L.length; i++) if (L[i - 1].indexOf(AP + "'") >= 0) { L[i - 1] = L[i - 1].split(AP + "'").join(AP + " Med Autopilot får du neste tur uten å trykke mens du er på vei.'"); apN++; } if (apN < 1) feil.push('Autopilot-arket');
// de nye metodene, rett før ankVals
n = F(/^  ankVals\(v\) \{/); if (n) foer(n, NY);

// ================= KONTROLL =================
const ut = L.join('\n'), UL = ut.split('\n'), ci = UL.findIndex(l => /class Component extends DCLogic/.test(l));
const e1 = tell(UL.slice(0, ci).join('\n'));
let src = UL.slice(ci).join('\n'); src = src.slice(src.indexOf('class Component extends DCLogic'), src.lastIndexOf('</script>'));
let syn = 'ok'; try { new Function('DCLogic', 'React', src + '\nreturn Component;'); } catch (e) { syn = String(e); }
const forbudt = ['først til mølla', 'poolen', 'Et annet bud tok dette', 'Kunden avbestilte', 'teller ikke mot deg', 'ned: 42', '/ 42)', 'Kansellert · refunderes', 'Tilbudet er tatt»'].filter(s => ut.indexOf(s) >= 0);
log('feil: ' + JSON.stringify(feil)); log('sc-if før ' + for0 + ' etter ' + e1 + ' · syntaks ' + syn + ' · linjer ' + UL.length + ' · tegn ' + t.length + ' → ' + ut.length); log('står igjen: ' + JSON.stringify(forbudt));
if (!feil.length && syn === 'ok' && e1[0] - for0[0] === e1[1] - for0[1]) { await saveFile('_tmp/bud-bfk.dc.html', ut); log('lagret _tmp/bud-bfk.dc.html'); return ut; }
return null;
