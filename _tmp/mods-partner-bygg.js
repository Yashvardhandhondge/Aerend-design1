
const filer = ['partner-seed.js', 'aerend-ordre.js', 'geo-mock.js', 'support-mock.js', 'samtale-mock.js'];
let ut = '// Generert av _tmp/mods-partner-bygg.js: innebygde moduler for frittstående utgave (import() fungerer ikke i én fil). Kilde: ' + filer.join(', ') + '\n\nwindow.__AE_MOD = window.__AE_MOD || {};\n';
for (const f of filer) {
  let s = await readFile(f);
  if (f === 'aerend-ordre.js') {
    // Partner har ikke WhatsApp-forslaget. Linjene tas ut av Partners kopi; Ærend Bud bruker dem fortsatt fra fellesfilen.
    const ant = s.split('\n').length;
    s = s.split('\n').filter(l => !/^\s*NO_COURIER_FOUND:/.test(l) && !/kode === 'NO_COURIER_FOUND'/.test(l) && !/id: 'no_courier_found'/.test(l) && !/id: 'courier_comms'/.test(l) && !/FORSLAG_EKSEMPEL/.test(l) && !/^\/\/ Eksempel på et forslag med historikk/.test(l)).join('\n');
    s = s.split(', whatsapp (via agent, utenfor appene)').join('');
    if (ant - s.split('\n').length !== 6) throw new Error('ventet 6 linjer ut av aerend-ordre.js, fikk ' + (ant - s.split('\n').length));
    if (/whatsapp|NO_COURIER_FOUND/i.test(s)) throw new Error('WhatsApp står igjen i Partners kopi');
  }
  const navn = [];
  s = s.replace(/^\s*import\s[^\n]*\n/gm, '');
  s = s.replace(/export\s+default\s+/g, 'const __default = ');
  s = s.replace(/export\s+(const|let|var|function\*?|async\s+function|class)\s+([A-Za-z_$][\w$]*)/g, (m, k, n) => { navn.push(n); return k + ' ' + n; });
  s = s.replace(/export\s*\{([^}]*)\};?/g, (m, l) => { l.split(',').map(x => x.trim()).filter(Boolean).forEach(x => { const p = x.split(/\s+as\s+/); navn.push(p.length > 1 ? p[1] + ': ' + p[0] : p[0]); }); return ''; });
  ut += "\nwindow.__AE_MOD['./" + f + "'] = (() => {\n" + s + '\nreturn { ' + navn.join(', ') + (/const __default = /.test(s) ? ', default: __default' : '') + ' };\n})();\n';
}
const W = {}; new Function('window', ut)(W);
log(Object.keys(W.__AE_MOD).map(k => k + ':' + Object.keys(W.__AE_MOD[k]).length).join(' '));
await saveFile('aerend-mods-partner.js', ut);
return W.__AE_MOD;
