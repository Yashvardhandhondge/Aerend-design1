// Bygger «bud før kjøkken» inn i Ærend Partner. Kilde: _tmp/pt-bfk0.txt. Deler: _tmp/pt-bfk-1.js, -2.js, … Resultat: _tmp/pt-bfk.dc.html.
// Kjøres i run_script: await (new Function('h', 'return (async () => {' + await readFile('_tmp/pt-bfk-bygg.js') + '})()'))({ readFile, saveFile, log, deler: [1, 2, 3] });
const { readFile, saveFile, log } = h;
const t = await readFile('_tmp/pt-bfk0.txt'), L = t.split('\n'), feil = [], DEL = '\u0000DEL';
const KL = L.findIndex(l => /class Component extends DCLogic/.test(l)) + 1;
const finn = (re, a, b) => { for (let i = (a || 1); i <= (b || L.length); i++) if (L[i - 1] !== DEL && re.test(L[i - 1])) return i; feil.push('fant ikke ' + String(re).slice(0, 90)); return 0; };
const F = (re) => finn(re, KL), M = (re) => finn(re, 1, KL);
const rep = (n, a, b, ant) => { if (!n) return; const l = L[n - 1], c = l.split(a).length - 1; if (c !== (ant || 1)) { feil.push('linje ' + n + ': ' + c + ' treff for «' + a.slice(0, 80) + '»'); return; } L[n - 1] = l.split(a).join(b); };
// Bytter en tekst overalt i filen (mal og logikk). min = minste antall treff som ventes.
const alle = (a, b, min) => { let c = 0; for (let i = 0; i < L.length; i++) if (L[i] !== DEL && L[i].indexOf(a) >= 0) { c += L[i].split(a).length - 1; L[i] = L[i].split(a).join(b); } if (c < (min === undefined ? 1 : min)) feil.push('alle: ' + c + ' treff for «' + a.slice(0, 80) + '»'); return c; };
const etter = (n, s) => { if (n) L[n - 1] = L[n - 1] + '\n' + s; }, foer = (n, s) => { if (n) L[n - 1] = s + '\n' + L[n - 1]; };
const ind = (n) => L[n - 1].match(/^\s*/)[0];
const tell = (s) => [(s.match(/<sc-if\b/g) || []).length, (s.match(/<\/sc-if>/g) || []).length], for0 = tell(L.slice(0, KL - 1).join('\n'));
for (const d of (h.deler || [1])) { const kode = await readFile('_tmp/pt-bfk-' + d + '.js'); try { await (new Function('L', 'rep', 'finn', 'F', 'M', 'alle', 'etter', 'foer', 'ind', 'feil', 'DEL', 'KL', 'log', 'return (async () => {' + kode + '})()'))(L, rep, finn, F, M, alle, etter, foer, ind, feil, DEL, KL, log); } catch (e) { feil.push('del ' + d + ': ' + String(e)); } }
const ut = L.filter(l => l !== DEL).join('\n'), UL = ut.split('\n'), ci = UL.findIndex(l => /class Component extends DCLogic/.test(l)), e1 = tell(UL.slice(0, ci).join('\n'));
let src = UL.slice(ci).join('\n'); src = src.slice(src.indexOf('class Component extends DCLogic'), src.lastIndexOf('</script>'));
let syn = 'ok'; try { new Function('DCLogic', 'React', src + '\nreturn Component;'); } catch (e) { syn = String(e); }
const forbudt = (h.forbudt || []).filter(s => ut.indexOf(s) >= 0);
log('feil (' + feil.length + '): ' + JSON.stringify(feil)); log('sc-if ' + for0 + ' → ' + e1 + ' · syntaks ' + syn + ' · tegn ' + t.length + ' → ' + ut.length); if (forbudt.length) log('står igjen: ' + JSON.stringify(forbudt));
if (!feil.length && syn === 'ok' && e1[0] - for0[0] === e1[1] - for0[1]) { await saveFile('_tmp/pt-bfk.dc.html', ut); log('lagret'); return ut; }
return null;
