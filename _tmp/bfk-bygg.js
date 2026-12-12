
const src = await readFile('_tmp/kb-now.txt'), D = JSON.parse(await readFile('_tmp/bfk-deler.json'));
let L = src.split('\n');
const idx = (pre, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.startsWith(pre)); if (i < 0) throw new Error('fant ikke: ' + pre); return i; };
const inkl = (s, fra = 0) => { const i = L.findIndex((l, k) => k >= fra && l.includes(s)); if (i < 0) throw new Error('fant ikke (inkl): ' + s.slice(0, 80)); return i; };
const ant = (s) => L.reduce((n, l) => n + (l.split(s).length - 1), 0);
const rep1 = (find, ny) => { let n = 0, at = -1; L.forEach((l, i) => { const c = l.split(find).length - 1; if (c) { n += c; at = i; } }); if (n !== 1) throw new Error('rep ' + n + ' treff: ' + find.slice(0, 90)); L[at] = L[at].split(find).join(ny); };
const repI = (i, find, ny) => { if (L[i].split(find).length - 1 !== 1) throw new Error('repI: ' + find.slice(0, 90)); L[i] = L[i].split(find).join(ny); };
const pakk = (i, navn, hint) => { const m = L[i].match(/^(\s*)(.*)$/); L[i] = m[1] + '<sc-if value="{{ ' + navn + ' }}" hint-placeholder-val="{{ ' + hint + ' }}">' + m[2] + '</sc-if>'; };
const SI = L.findIndex(l => /data-dc-script/.test(l));

// ---------- mal: Sporing
{ const i = inkl('{{ spStadieNavn }}') - 1; if (!/>LIVE<\/span>$/.test(L[i])) throw new Error('LIVE'); pakk(i, 'spLiveVis', 'true'); }
{ const i = inkl('data-speta="1"'); let j = i + 1; while (L[j].trim() !== '</div>') j++; if (j - i > 6) throw new Error('speta'); L.splice(j + 1, 0, '        </sc-if>'); L.splice(i, 0, '        <sc-if value="{{ spEtaVis }}" hint-placeholder-val="{{ true }}">'); }
{ const i = inkl('{{ spMinTx }}'); if (i > SI || !/<\/sc-if>$/.test(L[i])) throw new Error('spMinTx'); L[i] += D.chip; }
rep1('På komfyren · 6 min igjen</span></sc-if>', '{{ spKomfyrTx }}</span></sc-if>');
{ let n = 0; const A = 'animation:klistre .6s 5.5s cubic-bezier(.3,1.2,.5,1) both;'; for (let i = 0; i < SI; i++) if (L[i].includes('>MOTTATT</div>') && L[i].includes(A)) { L[i] = L[i].split(A).join('animation:{{ spMottattAnim }};'); pakk(i, 'spMottattVis', 'true'); n++; } if (n !== 2) throw new Error('MOTTATT ' + n); }
{ const i = inkl('{{ spNesteHint }}'); if (i > SI) throw new Error('hint'); pakk(i, 'spHintVis', 'true'); }
{ const i = inkl('onClick="{{ spApneSammendrag }}"') - 1; if (L[i].trim() !== '<div style="display:flex;gap:11px;margin-top:18px;">') throw new Error('sammendrag'); L.splice(i, 0, D.avbryt); }
{ const i = inkl('data-sp-ark="1"'); L.splice(i + 1, 0, ...D.kort.split('\n')); }
rep1('</svg>Betalt</div></div></div>', '</svg>{{ spBetaltTx }}</div></div></div>');
// ---------- mal: kassen, tidsarket, butikksiden
rep1('class="mk33">Betales ved bestilling</div>', 'class="mk33">Reserveres nå · trekkes når maten hentes</div>');
{ const i = inkl('class="mk33">{{ levSub }}</div>'); L.splice(i + 1, 0, D.senereRad); }
rep1('class="mk1p">{{ levSubTx }}</div></div>', 'class="mk1p">{{ levSubTx }}</div>' + D.senereArk + '</div>');
{ if (ant('onClick="{{ setTid0 }}" role="radio"') !== 1) throw new Error('setTid0'); pakk(inkl('onClick="{{ setTid0 }}" role="radio"'), 'tid0Vis', 'true'); }
{ const c = L.map((l, i) => l.includes('onClick="{{ bekreftLev }}"') && l.includes('{{ levCtaTx }}') ? i : -1).filter(i => i >= 0); if (c.length !== 1) throw new Error('bekreftLev ' + c.length); repI(c[0], 'style="cursor:pointer;margin-top:16px;height:56px;', 'style="opacity:{{ levCtaOp }};cursor:pointer;margin-top:16px;height:56px;'); }
repI(inkl('data-betspor="1"'), 'style="position:relative;cursor:grab;touch-action:pan-y;', 'style="opacity:{{ betSporOp }};transition:opacity .25s ease;position:relative;cursor:grab;touch-action:pan-y;');
{ const a = '45–60 min<span style="width:3px;height:3px;border-radius:50%;" class="mk7"></span><span class="mk8">Gratis levering</span>'; rep1('class="mk6">' + a, 'class="mk6"><sc-if value="{{ bfkLevApen }}" hint-placeholder-val="{{ true }}">' + a + '</sc-if><sc-if value="{{ bfkBareHent }}" hint-placeholder-val="{{ false }}">Bare henting nå</sc-if>'); }
rep1('avbestill med full refusjon. Ingenting skjer før du velger.', 'avbestill. Du er ikke belastet. Ingenting skjer før du velger.');

// ---------- logikk
{ const i = idx('  startSporing(fra) {'), j = idx('  settStadie(n) {', i); if (j - i > 20) throw new Error('startSporing'); L.splice(i, j - i + 1, ...D.metoder.split('\n')); }
rep1("this.gaa('sporing'); } finally { this._ovAv = false; } this.kjopSekvens(); };", "this._bfkSaldo0 = { v: this.state.saldo }; this.startSporing(); } finally { this._ovAv = false; } this.kjopSekvens(); };");
{ const i = idx('  kjopSekvens() {'), j = idx('  }', i); let n = 0; for (let k = i + 1; k < j; k++) if (L[k].includes('setTimeout(() => this.setState(')) { L[k] = L[k].split('setTimeout(() => this.setState(').join('setTimeout(() => this._kjopTok === tok && this.setState('); n++; } if (n !== 5) throw new Error('kjopSekvens ' + n); L[i] += '\n    const tok = this._kjopTok = (this._kjopTok || 0) + 1;'; }
rep1("betalNed: (e) => { const r = e.currentTarget.getBoundingClientRect();", "betalNed: (e) => { if (this.bfkStengtKasse()) return; const r = e.currentTarget.getBoundingClientRect();");
rep1("else this.betOvergang(); }", "else if (!this.bfkVedBetaling()) this.betOvergang(); }");
rep1("betalTekst: klar ? 'Slipp for å betale' : 'Dra for å betale',", "betalTekst: this.bfkStengtKasse() ? 'Ingen ledige bud akkurat nå' : klar ? 'Slipp for å betale' : 'Dra for å betale', betSporOp: this.bfkStengtKasse() ? .45 : 1,");
rep1("betKnappAnim: st.betDrar || st.betFerdig ? 'none'", "betKnappAnim: st.betDrar || st.betFerdig || this.bfkStengtKasse() ? 'none'");
rep1("tid0Under: hent ? 'Klar ca. 18:20' : 'Innen 18:15 · 25–35 min',", "tid0Under: hent ? 'Klar ca. 18:20' : (this.bfkPaa(st) ? 'Hos deg ' + this.bfkVindu(st) : 'Innen 18:15 · 25–35 min'),");
rep1("levSubTx: hent ? 'Du henter selv hos butikken. Ingen leveringskostnad.' : 'Budet leverer på døra.',", "levSubTx: hent ? 'Du henter selv hos butikken. Ingen leveringskostnad.' : (this.bfkStengtLev(st) ? 'Ingen ledige bud akkurat nå.' : 'Budet leverer på døra.'),");
rep1("levCtaTx: 'Bekreft ' + (hent ? 'henting' : 'levering') + ' · ' + ['snarest', '18:30', '19:30'][lt] }; })(),", "levCtaTx: this.bfkStengt(st) ? 'Bekreft levering' : 'Bekreft ' + (hent ? 'henting' : 'levering') + ' · ' + ['snarest', '18:30', '19:30'][lt], levCtaOp: this.bfkStengt(st) ? .45 : 1, tid0Vis: !this.bfkStengtLev(st), bfkSenereVis: this.bfkSenere(st) }; })(),");
rep1("bekreftLev: lukk(hent ?", "bekreftLev: this.bfkStengt(st) ? () => {} : lukk(hent ?");
rep1("levTidNavn: (hent ? 'Henting · ' : '') + TID[st.levTid], levSub: TIDS[st.levTid],", "levTidNavn: this.bfkStengt(st) ? 'Ingen ledige bud akkurat nå' : (hent ? 'Henting · ' : '') + TID[st.levTid], levSub: this.bfkStengt(st) ? 'Velg et senere tidspunkt, eller hent selv.' : (this.bfkPaa(st) && (st.levTid || 0) === 0 ? 'Hos deg ' + this.bfkVindu(st) : TIDS[st.levTid]),");
{ const i = idx("    if (t === 'nivaa4') return {"); L.splice(i, 0, ...D.ark.split('\n')); }
{ const i = idx('    const d = (i) => s > i ?'), j = idx('    const c = (i) =>', i); if (j - i > 8) throw new Error('prikker'); for (let k = i; k <= j; k++) L[k] = L[k].split('s > i').join('sv > i').split('s === i').join('sv === i'); L.splice(i, 0, "    const sv = (!hent && !partner && (st.bfkFase === 'finner' || st.bfkFase === 'ikke')) ? -1 : s;"); }
rep1('...this.lkVals(st, this.sporingVals(st)),', '...this.bfkSpVals(st, this.lkVals(st, this.sporingVals(st))),');
{ if (L.filter(l => l === '  renderVals() {').length !== 1) throw new Error('renderVals'); const i = idx('  renderVals() {'); L[i] = '  renderVals() { const v = this.renderVals0(); return this.bfkBareHent() ? this.bfkEtaUt(v) : v; }\n  renderVals0() {'; }
rep1('lsVarsel: varsel,', 'lsVarsel: this.bfkVarsel(st) || varsel,');
rep1("eller avbestill med full refusjon.', handling: 'Velg'", "eller avbestill. Du er ikke belastet.', handling: 'Velg'");
repI(inkl("fleks: { pose: 'nod'"), "(st.ekstraSum || 0) > 0 }", "(st.ekstraSum || 0) > 0 && this.bfkFleks(st) }");
rep1('this.sjekkScenario(); this.sjekkLop();', 'this.sjekkScenario(); this.sjekkLop(); this.sjekkBfk();');

// ---------- tweaks: ny seksjon «Bud før kjøkken» rett etter Fjordløpet
{ const i = L.findIndex(l => /data-dc-script/.test(l)), m = L[i].match(/data-props="([^"]*)"/); const un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), es = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const P = JSON.parse(un(m[1])), sec = 'Bud før kjøkken', E = (o) => ({ editor: 'enum', options: o, default: o[0], tsType: 'string', section: sec });
  const NY = { bfkLevering: E(['Åpen', 'Senere', 'Stengt']), bfkVedBetaling: E(['Går gjennom', 'Budet ble opptatt', 'Tiden er oppdatert']), bfkEtterBetaling: E(['Bud funnet', 'Finner bud', 'Fant ikke bud']), bfkBudet: E(['Klart til å hente', 'På vei til butikken', 'Venter i butikken', 'Falt fra']), bfkIngenBud: E(['Av', 'Kortet', 'Kortet lukket', 'Henter selv']) };
  for (const k in NY) if (k in P) throw new Error('prop finnes: ' + k);
  const keys = Object.keys(P); let sist = -1; keys.forEach((k, n) => { if (P[k] && P[k].section === 'Fjordløpet') sist = n; }); if (sist < 0) throw new Error('Fjordløpet-seksjon');
  const Q = {}; keys.forEach((k, n) => { Q[k] = P[k]; if (n === sist) Object.assign(Q, NY); });
  L[i] = L[i].replace(m[0], () => 'data-props="' + es(JSON.stringify(Q)) + '"'); }
const ut = L.join('\n');

// ---------- syntaks og prøve uten skjerm
const a = ut.indexOf('class Component extends DCLogic'), b = ut.indexOf('</script>', a);
const Comp = new Function('DCLogic', 'React', ut.slice(a, b) + '\nreturn Component;')(class {}, { createRef: () => ({ current: null }), createElement: () => null });
const Pr = Comp.prototype, ny = (props, st) => { const o = Object.create(Pr); o.props = props; o.state = st; return o; };
const v0 = { spErGave: false, spVisMin: true, spLinje: 'x', spEta: '18:12–18:22', spStadieNavn: 'Bekreftet', spNesteHint: 'Neste: Tilberedes · +8 poeng', spMinTx: 'om ca. 13 min' };
const T = (navn, props, st, f) => { const o = ny(props, st), r = o.bfkSpVals(st, v0); log(navn + ': ' + f(r, o)); };
T('finner', {}, { levModus: 'levering', bfkFase: 'finner', spStadie: 0 }, r => [r.spStadieNavn, r.spLinje, r.spNesteHint, r.spMottattVis, r.spAvbrytVis].join(' | '));
T('bekreftet', {}, { levModus: 'levering', spStadie: 0 }, r => [r.spStadieNavn, r.spLinje, r.spMottattVis, r.spAvbrytVis, r.spBetaltTx].join(' | '));
T('ikke', {}, { levModus: 'levering', bfkFase: 'ikke', spStadie: 0 }, r => [r.spStadieNavn, r.spLiveVis, r.spEtaVis, r.spVisMin, r.spHintVis, r.bfkKortTittel, r.bfkKortV, r.bfkKortH, r.bfkKortLenke].join(' | '));
T('holdes', { bfkLevering: 'Senere' }, { levModus: 'levering', bfkFase: 'holdes', spStadie: 0, levTid: 0 }, r => [r.spEta, r.spMinTx, r.spLinje, r.spMottattVis, r.spAvbrytVis].join(' | '));
T('tilberedes 2 s', {}, { levModus: 'levering', spStadie: 1, spT0: Date.now() - 2000 }, r => r.spLinje);
T('tilberedes 7 s', {}, { levModus: 'levering', spStadie: 1, spT0: Date.now() - 7000 }, r => r.spLinje);
T('falt fra 12 s', { bfkBudet: 'Falt fra' }, { levModus: 'levering', spStadie: 1, spT0: Date.now() - 12000 }, (r, o) => [r.spLinje, r.spKomfyrTx, 'hold ' + o.bfkHold()].join(' | '));
T('kortet', { bfkIngenBud: 'Kortet' }, { levModus: 'levering', spStadie: 1, spT0: Date.now() }, (r, o) => [r.spEta, r.bfkNyTidVis, r.spLinje, r.bfkKortTittel, r.bfkKortTx, r.bfkKortV, r.bfkKortH, r.bfkKortLenke, o.bfkVarsel(o.state)].join(' | '));
T('henter selv', {}, { levModus: 'henting', bfkSelv: true, spStadie: 1 }, r => [r.spLinje, r.bfkKortVis, r.spBetaltTx].join(' | '));
T('butikken leverer', { leveringAktor: 'Butikken leverer' }, { levModus: 'levering', spStadie: 0, bfkFase: null }, r => [r.spLinje, r.spAvbrytVis].join(' | '));
{ const o = ny({ bfkLevering: 'Stengt' }, { levModus: 'levering', levTid: 0, skjerm: 'kurv' }); log('stengt:', o.bfkStengt(), o.bfkStengtKasse(), o.bfkBareHent(), JSON.stringify(o.bfkEtaUt({ a: [{ eta: '18–25 min', n: 1 }], b: [{ rader: [{ eta: '45–60 min' }] }], c: 'x' }))); o.state.levTid = 1; log('stengt + 18:30:', o.bfkStengt()); }
if (!TORR) { await saveFile('_tmp/kb-bfk.dc.html', ut); log('lagret', ut.length, 'linjer', ut.split('\n').length); }
