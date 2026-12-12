// Fire rettelser i Ærend Bud etter «bud før kjøkken» (des. 2026). Kilde: _tmp/bud-r4.txt (Bud med bud før kjøkken). Resultat: _tmp/bud-r4.dc.html.
// Kjøres i run_script: await (new Function('h', 'return (async () => {' + await readFile('_tmp/bud-r4-bygg.js') + '})()'))({ readFile, saveFile, log });
// Etter en ny bygging med _tmp/bud-bfk-bygg.js må dette skriptet kjøres på resultatet (h.inn = '_tmp/bud-bfk.dc.html').
const { readFile, saveFile, log } = h;
const t = await readFile(h.inn || '_tmp/bud-r4.txt'), L = t.split('\n'), feil = [];
const finn = (re, a, b) => { for (let i = (a || 1); i <= (b || L.length); i++) if (re.test(L[i - 1])) return i; feil.push('fant ikke ' + re); return 0; };
const rep = (n, a, b) => { if (!n) return; const l = L[n - 1], c = l.split(a).length - 1; if (c !== 1) { feil.push('linje ' + n + ': ' + c + ' treff for «' + a.slice(0, 70) + '»'); return; } L[n - 1] = l.split(a).join(b); };
const KL = L.findIndex(l => /class Component extends DCLogic/.test(l)) + 1;
const tell = (s) => [(s.match(/<sc-if\b/g) || []).length, (s.match(/<\/sc-if>/g) || []).length], for0 = tell(L.slice(0, KL - 1).join('\n'));
let n;
// 2. Merkene på tilbudet i Lys: samme mørke bakgrunn som kodebrikken. Mørk og natt er som før.
n = finn(/\{\{ tilbudKoder \}\}<\/span><sc-if value="\{\{ turOvVis \}\}"/, 1, KL);
[['color:#F5F3EF;">Øving</span>', 'Øving'], ['color:#FFD98A;">STABLET · 2 STOPP</span>', 'STABLET · 2 STOPP'], ['letter-spacing:.05em;">BESTILT TUR</span>', 'BESTILT TUR'], ['letter-spacing:.05em;">AUTOPILOT</span>', 'AUTOPILOT'], ['color:#5CE0B8;">FRA ÆREND AI</span>', 'FRA ÆREND AI']].forEach(x => rep(n, x[0], x[0].replace('">' + x[1], '" class="mkbfk1">' + x[1])));
const s0 = finn(/<style data-modus-vars/, 1, KL); let s1 = s0; if (s0) { while (s1 < KL && !/<\/style>/.test(L[s1 - 1])) s1++; if (L[s1 - 1].trim() !== '</style>') feil.push('stilblokken'); else L[s1 - 1] = ':root[data-ae-modus="lys"] .mkbfk1{background:rgba(15,31,43,.72) !important}\n' + L[s1 - 1]; }
// 3. Brikken «Neste» står på egen rad under rutebrikkene, i full bredde
n = finn(/^\s*<sc-if value="\{\{ visRute \}\}"/, 1, KL);
if (n) { const br = (L[n - 1].match(/<sc-for list="\{\{ rute \}\}" as="r" hint-placeholder-count="2">([\s\S]*?)<\/sc-for>/) || [])[1]; if (!br) feil.push('rutebrikken'); else L[n - 1] += '\n' + L[n - 1].match(/^\s*/)[0] + '<sc-if value="{{ bfkNesteLiveVis }}" hint-placeholder-val="{{ false }}"><div style="display:flex;gap:6px;margin-top:8px;" data-screen-label="Neste tur · brikke"><sc-for list="{{ bfkNesteBrikke }}" as="r" hint-placeholder-count="1">' + br + '</sc-for></div></sc-if>'; }
n = finn(/^    if \(nt === 'godtatt' && \(live \|\| m === 'summary'\)\) \{/, KL);
rep(n, "Object.assign(ut, { visRute: true, rute: (v.rute || []).concat([b]), bfkNesteBrikkeVis: m === 'summary', bfkNesteBrikke: [b] }); }", "Object.assign(ut, { bfkNesteLiveVis: live, bfkNesteBrikkeVis: m === 'summary', bfkNesteBrikke: [b] }); }");
rep(n ? n + 1 : 0, "else Object.assign(ut, { bfkNesteBrikkeVis: false, bfkNesteBrikke: [] });", "else Object.assign(ut, { bfkNesteLiveVis: false, bfkNesteBrikkeVis: false, bfkNesteBrikke: [] });");
// 1. Kortet for neste tur er varselet: ingen kort melding når det kommer, og en kort melding legger seg over kortet, ikke over knappene
n = finn(/^  bfkNtApne\(\) \{/, KL); rep(n ? n + 2 : 0, " this.si('Nytt tilbud · lyd og vibrasjon');", '');
n = finn(/bfkNtNeiTx: auto \? 'Slipp' : 'Avslå'.*bfkNtJa: \(\) => this\.bfkNtJa\(\) \}\);\s*$/, KL);
if (n) L[n - 1] += "\n    if (ut.bfkNtVis) { const el = document.querySelector('[data-screen-label=\"Neste tur · tilbud\"]'); ut.toastBunn = (v.toastBunn || 150) + (el && el.offsetHeight ? el.offsetHeight + 10 : (st.storvaer ? 214 : 198)); }";
// 4. Øvingsturen viser det samme som en vanlig tur i flisen «BUTIKKEN SER» og i meldingen ved ankomst
n = finn(/^    if \(live && !ov\) \{\s*$/, KL); rep(n, 'if (live && !ov) {', 'if (live) {');
rep(n ? n + 1 : 0, "const sk = st.bfkSkift || 0, vent = !!st.bfkVent && e === 0,", "const sk = ov ? 0 : (st.bfkSkift || 0), vent = !ov && !!st.bfkVent && e === 0,");
n = finn(/st\.turOvAktiv \? 'Bud er her' : S\.bud\.navn \+ ' · er her'/, KL); rep(n, "(st.turOvAktiv ? 'Bud er her' : S.bud.navn + ' · er her')", "S.bud.navn + ' · er her'");
// kontroll
const ut = L.join('\n'), UL = ut.split('\n'), ci = UL.findIndex(l => /class Component extends DCLogic/.test(l)), e1 = tell(UL.slice(0, ci).join('\n'));
let src = UL.slice(ci).join('\n'); src = src.slice(src.indexOf('class Component extends DCLogic'), src.lastIndexOf('</script>'));
let syn = 'ok'; try { new Function('DCLogic', 'React', src + '\nreturn Component;'); } catch (e) { syn = String(e); }
log('feil: ' + JSON.stringify(feil) + ' · sc-if ' + for0 + ' → ' + e1 + ' · syntaks ' + syn + ' · tegn ' + t.length + ' → ' + ut.length);
if (!feil.length && syn === 'ok' && e1[0] - for0[0] === e1[1] - for0[1]) { await saveFile(h.ut || '_tmp/bud-r4.dc.html', ut); log('lagret'); return ut; }
return null;
