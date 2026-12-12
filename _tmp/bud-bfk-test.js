// Hodeløs prøve av Ærend Bud: bygger klassen fra _tmp/bud-bfk.dc.html med en enkel DCLogic, ekte seed og ordre-mock.
// Bruk i run_script: const T = await (new Function('h', 'return (async () => {' + await readFile('_tmp/bud-bfk-test.js') + '})()'))({ readFile, log });
const { readFile, log } = h;
const ut = await readFile(h.fil || '_tmp/bud-bfk.dc.html');
const modul = async (p) => { let s = await readFile(p); s = s.replace(/^export const (\w+)/gm, 'const $1').replace(/^export function (\w+)/gm, 'function $1'); const navn = [...s.matchAll(/^(?:const|function|let) (\w+)/gm)].map(m => m[1]).filter((x, i, A) => A.indexOf(x) === i && !/^_/.test(x)); return new Function(s + '\nreturn {' + navn.join(',') + '};')(); };
const MOD = { './bud-seed.js': await modul('bud-seed.js'), './aerend-ordre.js': await modul('aerend-ordre.js') };
const UL = ut.split('\n'), ci = UL.findIndex(l => /class Component extends DCLogic/.test(l)); let src = UL.slice(ci).join('\n'); src = src.slice(src.indexOf('class Component extends DCLogic'), src.lastIndexOf('</script>'));
const P = {};
class DCLogic { constructor() { this.props = P; } setState(p, cb) { const s = typeof p === 'function' ? p(this.state) : p; this.state = Object.assign({}, this.state, s); if (cb) cb(); try { this.componentDidUpdate && this.componentDidUpdate(this.props, this.state); } catch (e) {} } forceUpdate() {} }
const C = new Function('DCLogic', 'React', src + '\nreturn Component;')(DCLogic, { createElement: () => ({}) });
const k = new C(); k.props = P; k.mod = async (p) => { if (MOD[p]) return MOD[p]; throw new Error('ingen ' + p); }; k.turInit = () => {};
await k.componentDidMount(); clearInterval(k._t); clearTimeout(k._sp);
const V = () => { const v = k.renderVals0(); Object.assign(v, k.bfkVals(v)); try { Object.assign(v, k.ankVals(v)); } catch (e) {} return v; };
const vis = (navn, nk) => { let v; try { v = V(); } catch (e) { log(navn, 'FEIL', String(e), (e.stack || '').split('\n').slice(1, 3).join(' | ')); return null; } const o = {}; nk.forEach(x => { const y = v[x]; o[x] = Array.isArray(y) ? y.map(r => r.tx || r.navn || r).join(' | ') : y; }); log('— ' + navn + (k.state.toast ? '  [melding: ' + k.state.toast + ']' : '') + '\n   ' + JSON.stringify(o)); return v; };
const tikk = (n) => { for (let i = 0; i < n; i++) k.bfkTikk(); };
return { k, P, V, vis, tikk, MOD };
