
let t = await readFile('_tmp/ep.txt');
const rep = (find, ny) => { const n = t.split(find).length - 1; if (n !== 1) throw new Error(n + ' treff: ' + find.slice(0, 90)); t = t.split(find).join(ny); };
const repAlle = (find, ny, ventet) => { const n = t.split(find).length - 1; if (n !== ventet) throw new Error(n + ' treff (ventet ' + ventet + '): ' + find.slice(0, 90)); t = t.split(find).join(ny); };

// ===== MAL =====
{ // 7d · kortet «ÆREND AI FORESLÅR» (WhatsApp-forslaget) fjernes
  const L = t.split('\n'), i = L.findIndex(l => l.trim() === '<sc-if value="{{ visForslag }}" hint-placeholder-val="{{ false }}">');
  if (i < 0 || L[i + 2].indexOf('ÆREND AI FORESLÅR') < 0 || L[i + 16].trim() !== '</sc-if>' || L[i + 15].trim() !== '</div>') throw new Error('forslagskortet');
  L.splice(i, 17); t = L.join('\n'); }
// 7b · mellomrommet foran navnet
rep('Skyv → Hentet av {{ h.bud }}</div>', '{{ h.skyvTx }}</div>');
// 3 · valgkortene brukes av både «Hvem leverer …?» og «Vi finner ikke bud akkurat nå»
rep('<sc-if value="{{ arkErLevValg }}" hint-placeholder-val="{{ false }}">', '<sc-if value="{{ arkErValgkort }}" hint-placeholder-val="{{ false }}">');
{ const m = t.match(/<div style="font-size:15px;font-weight:800;">(Send til Ærend.bud)<\/div>/); if (!m || t.split(m[0]).length !== 2) throw new Error('Send til Ærend-bud');
  t = t.split(m[0]).join('<div style="font-size:15px;font-weight:800;"><sc-if value="{{ arkErLevValg }}" hint-placeholder-val="{{ true }}">' + m[1] + '</sc-if><sc-if value="{{ arkErBpSelv }}" hint-placeholder-val="{{ false }}">Vent på bud</sc-if></div>'); }
rep('transition:color .25s ease;">Vi begynner å finne bud med en gang</div>', 'transition:color .25s ease;"><sc-if value="{{ arkErLevValg }}" hint-placeholder-val="{{ true }}">Vi begynner å finne bud med en gang</sc-if><sc-if value="{{ arkErBpSelv }}" hint-placeholder-val="{{ false }}">Vi leter videre</sc-if></div>');
// 7a · «Aksepter · klar 18:05» på Telefon: hele teksten, uten pil
rep('<span style="position:relative;overflow:hidden;text-overflow:ellipsis;">{{ o.primTx }}</span><svg style="position:relative;flex:none;animation:{{ o.nyPilAnim }};" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"></path></svg></span>',
    '<sc-if value="{{ o.primVanlig }}" hint-placeholder-val="{{ true }}"><span style="position:relative;overflow:hidden;text-overflow:ellipsis;">{{ o.primTx }}</span><svg style="position:relative;flex:none;animation:{{ o.nyPilAnim }};" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"></path></svg></sc-if><sc-if value="{{ o.primKompakt }}" hint-placeholder-val="{{ false }}"><span style="position:relative;flex:none;font-size:15px;">{{ o.primTx }}</span></sc-if></span>');

// ===== LOGIKK =====
// 1 · øvingsbestillingene har Noor som bud fra de kommer
rep("turOvSett(liste) { const S = this.S;", "// Øvingsbestillingene har Noor som bud fra de kommer. courier_progress (o.cp) står på bestillingen selv, så Noor i S.bud og Æ-34N ikke endres av omvisningen.\n  turOvSett(liste) { const S = this.S;");
rep("kunde: 'Kari (øving)', type: 'LEV'", "kunde: 'Tuva (øving)', type: 'LEV'");
rep("ekstra: 0, bud: null, delivery_actor: 'aerend_courier', levValgt: true, hylle: null };", "ekstra: 0, bud: 'noor', cp: 'assigned', budVenterMin: 0, delivery_actor: 'aerend_courier', levValgt: true, hylle: null };");
rep("th.patch(OV, { bud: 'noor' }); ovArk('utlevertBud', { qr: true });", "th.patch(OV, { bud: 'noor', cp: 'at_pickup', budVenterMin: 1 }); ovArk('utlevertBud', { qr: true });");
rep("inn: () => { th.turOvOrdre('prep', { sett: true, logg:", "inn: () => { th.turOvOrdre('prep', { sett: true, cp: 'at_pickup', budVenterMin: 1, logg:");
rep("inn: () => th.setState({ modus: 'drift', bSkjerm: null, trengerArk: false, turTrenger: false, ark: null }) },", "inn: () => { if (th.O(OV)) th.patch(OV, { cp: 'assigned', budVenterMin: 0 }); th.setState({ modus: 'drift', bSkjerm: null, trengerArk: false, turTrenger: false, ark: null }); } },");
rep("th.turOvSett([{ stadium: 'klar', sett: true, hylle: 'A', bud: 'noor', samle: 'Æ-ØV2' }, { stadium: 'klar', sett: true, hylle: 'A', bud: 'noor', samle: OV, kunde: 'Jonas (øving)' }]);", "th.turOvSett([{ stadium: 'klar', sett: true, hylle: 'A', bud: 'noor', cp: 'at_pickup', budVenterMin: 1, samle: 'Æ-ØV2' }, { stadium: 'klar', sett: true, hylle: 'A', bud: 'noor', cp: 'at_pickup', budVenterMin: 1, samle: OV, kunde: 'Jonas (øving)' }]);");
// «Trenger deg» har sin egen øvingsrad (turTrenger): øvingsbestillingen skal ikke stå der to ganger
rep("st.ordrer.filter(o => o.stadium === 'klar' && o.budVenterMin && o.bud && this.bpCp(o) === 'at_pickup').forEach(", "st.ordrer.filter(o => !o.ov && o.stadium === 'klar' && o.budVenterMin && o.bud && this.bpCp(o) === 'at_pickup').forEach(");
rep("st.ordrer.filter(o => o.stadium === 'prep' && o.budVenterMin && this.bpCp(o) === 'at_pickup').forEach(", "st.ordrer.filter(o => !o.ov && o.stadium === 'prep' && o.budVenterMin && this.bpCp(o) === 'at_pickup').forEach(");

// 2 · ordrearket for en bestilling uten bud: verken «Melding til budet» eller «Utlevert til bud»
rep("if (o.type !== 'LEV' || o.delivery_actor === 'partner' || ['ny', 'avvist', 'levert', 'utlevert'].indexOf(o.stadium) >= 0) return [];", "if (o.type !== 'LEV' || o.delivery_actor === 'partner' || ['ny', 'avvist', 'levert', 'utlevert'].indexOf(o.stadium) >= 0 || this.bpCp(o) === 'none') return [];");
rep("sd === 'klar' && o.type === 'LEV' && o.delivery_actor !== 'partner' ? [h('pose', 'Utlevert til bud'", "sd === 'klar' && o.type === 'LEV' && o.delivery_actor !== 'partner' && this.bpCp(o) !== 'none' ? [h('pose', 'Utlevert til bud'");
rep("o.stadium === 'klar' && o.type === 'LEV' && o.delivery_actor !== 'partner' ? [rad('Utlevert til bud'", "o.stadium === 'klar' && o.type === 'LEV' && o.delivery_actor !== 'partner' && this.bpCp(o) !== 'none' ? [rad('Utlevert til bud'");

rep("  budNavnFor(o) { const L = (((this.state.budChat || {})[o.kode] || {})['bud-butikk']) || [], b = [...L].reverse().find(m => m.fra === 'bud'); return b ? b.navn : (o.bud && this.S.bud[o.bud] ? this.S.bud[o.bud].navn : 'Budet'); }", "  // Navnet følger budet som har turen nå. Navnet fra meldingene brukes bare når bestillingen ikke har et bud.\n  budNavnFor(o) { if (o.bud && this.S.bud[o.bud]) return this.S.bud[o.bud].navn; const L = (((this.state.budChat || {})[o.kode] || {})['bud-butikk']) || [], b = [...L].reverse().find(m => m.fra === 'bud'); return b ? b.navn : 'Budet'; }");
// 3 · arket «Vi finner ikke bud akkurat nå» bruker valgkortene fra «Hvem leverer …?»
{ const re = /\.\.\.\(\(\) => \{ const k = \(p, on\) => \((\{.*?\})\); return \{ \.\.\.k\('levVs', v === 'partner'\), \.\.\.k\('levVb', v === 'aerend_courier'\) \}; \}\)\(\)/, m = t.match(re); if (!m) throw new Error('valgkort-stilen');
  t = t.replace(re, () => "...this.levKortStil('levVs', v === 'partner'), ...this.levKortStil('levVb', v === 'aerend_courier')");
  rep("  // Arket «Vil dere levere selv?» etter 10 minutter uten bud: to valg og «Bekreft». «Vent på bud» er valgt når arket åpnes.", "  // Valgkortene i arkene «Hvem leverer …?» og «Vi finner ikke bud akkurat nå»: farger for valgt og ikke valgt kort.\n  levKortStil(p, on) { return (" + m[1] + "); }\n  // Arket «Vi finner ikke bud akkurat nå» etter 10 minutter uten bud: de samme to valgkortene og «Bekreft». «Vent på bud» er valgt når arket åpnes.");
}
rep("return { ...base, arkErLevValg: true, arkTittel: 'Hvem leverer '", "return { ...base, arkErValgkort: true, arkErLevValg: true, arkTittel: 'Hvem leverer '");
{ const a = t.indexOf("    if (A === 'bpSelv' && o) {"), b = t.indexOf('\n', a); if (a < 0 || t.slice(a, b).indexOf("rad('Vent på bud', 'Vi leter videre'") < 0) throw new Error('bpSelv');
  t = t.slice(0, a) + "    if (A === 'bpSelv' && o) { const ko = o.kode, vg = st.levValg === 'partner' ? 'partner' : 'aerend_courier'; return { ...base, arkErValgkort: true, arkErBpSelv: true, arkTittel: 'Vi finner ikke bud akkurat nå', arkLinje: 'Vil dere levere denne selv?', arkRader: [], levValgSelv: vg === 'partner', levValgBud: vg === 'aerend_courier', ...this.levKortStil('levVs', vg === 'partner'), ...this.levKortStil('levVb', vg === 'aerend_courier'), levVelgSelv: () => this.setState({ levValg: 'partner' }), levVelgBud: () => this.setState({ levValg: 'aerend_courier' }), visArkCta: true, arkCta: 'Bekreft', arkCtaFn: () => this.bpSelvBekreft(ko) }; }" + t.slice(b); }

// 4 · «Merk som klar» mens budet står i butikken
rep("bump(kode) { const o = this.O(kode); this.flytt(kode, 'klar', kode + ' er klar' + (o.type === 'LEV' ? ' · budet varsles' : ' · kunden varsles'), true); }", "bump(kode) { const o = this.O(kode), her = this.bpCp(o) === 'at_pickup'; this.flytt(kode, 'klar', kode + ' er klar' + (her ? ' · gi posen til ' + this.bpNavn(o) : (o.type === 'LEV' ? ' · budet varsles' : ' · kunden varsles')), true); }");
rep("    if (o.stadium === 'klar') return (this.bpCp(o) === 'none' ?", "    if (o.stadium === 'klar' && this.bpCp(o) === 'at_pickup') return this.bpNavn(o) + ' står i butikken. Gi posen til ' + this.bpNavn(o) + '.';\n    if (o.stadium === 'klar') return (this.bpCp(o) === 'none' ?");

// 5 · to korte meldinger
rep("this.si(o.kode + ' avslått · ' + a.grunn + ' · Kunden får beskjed. Kunden får beskjed og belastes ikke.');", "this.si(o.kode + ' avslått · ' + a.grunn + ' · Kunden får beskjed og belastes ikke.');");
rep("const pf = this.kort({ ...o, delivery_actor: v, levValgt: true }).primFn; pf && pf(); if (v === 'partner') this.si(o.kode + ' akseptert · dere leverer selv'); } }; }", "const pf = this.kort({ ...o, delivery_actor: v, levValgt: true, valgTx: o.kode + ' akseptert · ' + (v === 'partner' ? 'dere leverer selv' : 'vi finner bud') }).primFn; pf && pf(); } }; }");
// o.valgTx: bestillingen kommer rett fra arket «Hvem leverer …?». Da vises den ene meldingen derfra, ikke meldingen knappen ellers gir.
rep("this.si(o.kode + ' godtatt · kunden ser ' + this.lovet(o), () => { this.patch(o.kode, { stadium: 'ny' }); this.si('Godta angret'); }); };", "this.si(o.valgTx || (o.kode + ' godtatt · kunden ser ' + this.lovet(o)), () => { this.patch(o.kode, { stadium: 'ny' }); this.si('Godta angret'); }); };");
rep("this.si('Tiden er bekreftet · modellen lærer av det'); }; sekTx = 'Endre tid';", "this.si(o.valgTx || 'Tiden er bekreftet · modellen lærer av det'); }; sekTx = 'Endre tid';");
rep("this.patch(o.kode, { stadium: 'prep' }); this.si(o.kode + ' sett · lyden stopper'); }; }", "this.patch(o.kode, { stadium: 'prep' }); this.si(o.valgTx || (o.kode + ' sett · lyden stopper')); }; }");
rep("    let primTx = '', primFn = null, primBg = GT, sekTx = '', sekFn = null;", "    // o.valgTx settes bare når bestillingen kommer rett fra arket «Hvem leverer …?»: da vises den ene meldingen derfra.\n    let primTx = '', primFn = null, primBg = GT, sekTx = '', sekFn = null;");

// 6 · utviklervisningen: én logg i den rekkefølgen ting skjedde, med klokken appen viser
rep("  fellesServer(handling) {\n    const r = this.M.server.handle(handling);", "  // Alt butikken sender til serveren går gjennom bpSrv, som fører svaret i samme logg som det budet gjør (bpLogg).\n  bpSrv(handling) { const n0 = this.M.server.logg().length, r = this.M.server.handle(handling), L = this.M.server.logg(); if (L.length > n0) this.bpLoggfor(L[L.length - 1].hva); return r; }\n  fellesServer(handling) {\n    const r = this.bpSrv(handling);");
rep("const srv = (h) => { const r = this.M.server.handle(h); this.setState({ ordreStatus: r.status }); return r; };", "const srv = (h) => { const r = this.bpSrv(h); this.setState({ ordreStatus: r.status }); return r; };");
// loggen begynner alltid med at budet ble booket, også før «Start flyten på nytt» er brukt
rep("bpLoggfor(hva) { this.setState(s => ({ bpLogg: (s.bpLogg || []).concat([{ kl: this.S.NOW.klokke, hva }]) })); }", "bpLoggfor(hva) { this.setState(s => ({ bpLogg: (s.bpLogg || [{ kl: this.S.NOW.klokke, hva: 'hendelse COURIER_BOOKED' }]).concat([{ kl: this.S.NOW.klokke, hva }]) })); }");
rep("    const logg = (st.bpLogg || [{ kl: this.S.NOW.klokke, hva: 'hendelse COURIER_BOOKED' }]).concat(O ? O.server.logg() : []).slice(-4).map(l => l.kl + ' ' + l.hva).join(' · ');", "    const logg = (st.bpLogg || [{ kl: this.S.NOW.klokke, hva: 'hendelse COURIER_BOOKED' }]).slice(-4).map(l => l.kl + ' ' + l.hva).join(' · ');");
// kolonnen ÆREND KUNDE BERGEN viser det «KUNDEN SER» viser på kortet, også når butikken leverer selv
rep("kbU = fo && (forU || fo.stadium === 'hentet') ? this.kundeblikk(fo).split(' · ') : null, selvU = !!fo && fo.delivery_actor === 'partner',", "selvU = !!fo && fo.delivery_actor === 'partner', kbU = fo && (forU || selvU || fo.stadium === 'hentet') ? this.kundeblikk(fo).split(' · ') : null,");

// 7c · en bestilling kunden avbestilte, er «Avlyst», ikke «Avvist»
rep("(o.stadium === 'utlevert' ? 'Utlevert' : 'Avvist')), ferdigBg:", "(o.stadium === 'utlevert' ? 'Utlevert' : (o.avvistGrunn === 'Avlyst' ? 'Avlyst' : 'Avvist'))), ferdigBg:");
rep("(o.stadium === 'ny' ? 'Ny · sett' : P[0] + (o.stadium === 'avvist' ? ' · ' + o.avvistGrunn : '')), pilleBg: P[1]", "(o.stadium === 'ny' ? 'Ny · sett' : (o.avvistGrunn === 'Avlyst' ? 'Avlyst' : P[0] + (o.stadium === 'avvist' ? ' · ' + o.avvistGrunn : ''))), pilleBg: P[1]");
rep("ovStadTx: (this.STAD[sd] || [sd])[0],", "ovStadTx: sd === 'avvist' && o.avvistGrunn === 'Avlyst' ? 'Avlyst' : (this.STAD[sd] || [sd])[0],");
rep("L.push({ m: p + 2, tx: 'Avvist · kunden er ikke belastet', tone: 'varsel' });", "L.push({ m: p + 2, tx: (o.avvistGrunn === 'Avlyst' ? 'Avlyst' : 'Avvist') + ' · kunden er ikke belastet', tone: 'varsel' });");

// 7a · Telefon: «Aksepter · klar 18:05» vises hel, uten pil
rep("    const tidAapen = st.tidAapen === o.kode;\n    return {\n      visNyBand:", "    const tidAapen = st.tidAapen === o.kode;\n    // På Telefon er «Aksepter · klar 18:05» for lang for knappen med pil: der vises hele teksten uten pil, i 15 px (knappen er 180 px bred, teksten 151 px).\n    const kompakt = manuellNy && !!o.felles && (this.props.layout || 'Telefon') !== 'Nettbrett';\n    return {\n      visNyBand:");
rep("      visPrim: !!primTx, primTx, primFn,", "      visPrim: !!primTx, primTx, primFn, primKompakt: kompakt, primVanlig: !kompakt,");
// 7b
rep("erBud: o.type === 'LEV' && o.stadium === 'klar', bud: o.bud ? S.bud[o.bud].navn : 'bud',", "erBud: o.type === 'LEV' && o.stadium === 'klar', bud: o.bud ? S.bud[o.bud].navn : 'bud', skyvTx: 'Skyv → Hentet av ' + (o.bud ? S.bud[o.bud].navn : 'bud'),");

// 7d · koden til WhatsApp-forslaget fjernes
{ const a = t.indexOf('  agentSvar(svar) {'), b = t.indexOf('  demoHandling(id) {'); if (a < 0 || b < a || b - a > 2200 || t.slice(a, b).indexOf('agentEndre()') < 0) throw new Error('agentSvar'); t = t.slice(0, a) + t.slice(b); }
rep("    if (a.kode === 'NO_COURIER_FOUND') { this.setState({ avvik: null, fane: 'aktiv' }); return; }\n", "");
rep("finnerBud: false, forslag: null, avvik: null, fane: 'ny', modus: 'drift' });", "finnerBud: false, avvik: null, fane: 'ny', modus: 'drift' });");
rep("trengerN: (trenger.length + (st.forslag && st.forslag.status !== 'godkjent' && st.forslag.status !== 'avvist' ? 1 : 0)) + ' punkter',", "trengerN: trenger.length + ' punkter',");
rep("visTrengerPill: trenger.length > 0 || !!st.forslag, trengerAntall: trenger.length + (st.forslag && st.forslag.status !== 'godkjent' && st.forslag.status !== 'avvist' ? 1 : 0),", "visTrengerPill: trenger.length > 0, trengerAntall: trenger.length,");
rep("tdTom: !L.length && !st.forslag };", "tdTom: !L.length };");
rep("const st = this.state, O = this.M, a = st.avvik, f = st.forslag;", "const st = this.state, O = this.M, a = st.avvik;");
{ const a = t.indexOf("      visForslag: false, forslagKl:"), b = t.indexOf("      visUtvEgen:", a); if (a < 0 || b < a || t.slice(a, b).split('\n').length !== 3) throw new Error('forslag-verdiene'); t = t.slice(0, a) + t.slice(b); }

const klasse = t.slice(t.indexOf('class Component extends DCLogic'), t.indexOf('</script>', t.indexOf('class Component extends DCLogic')));
for (const w of [/whatsapp/i, /NO_COURIER_FOUND/, /agentSvar|agentEndre/, /st\.forslag\b|state\.forslag\b/, /visForslag|forslagGodkjenn|forslagHist/, /Kari \(øving\)/]) { if (w.test(t)) throw new Error('står igjen: ' + w); }
new Function('DCLogic', 'React', klasse + '\nreturn Component;');
globalThis.__EP = { t, klasse };
if (!TORR) { await saveFile('_tmp/ep-r7.dc.html', t); log('lagret', t.length); }
