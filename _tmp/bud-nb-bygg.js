// Neste tur · modul (des. 2026): brikken «Neste» i turen blir en modul som kan utvides og kollapses. Kilde: _tmp/bud-nb0.txt. Resultat: _tmp/bud-nb.dc.html.
// Kjøres etter bud-ad-bygg.js ved ny bygging (henter ruten og tidsflisene fra kortet for neste tur).
const { readFile, saveFile, log } = h;
const t = await readFile(h.inn || '_tmp/bud-nb0.txt'), L = t.split('\n'), feil = [];
const KL = L.findIndex(l => /class Component extends DCLogic/.test(l)) + 1;
const finn = (re, a, b) => { for (let i = (a || 1); i <= (b || L.length); i++) if (re.test(L[i - 1])) return i; feil.push('fant ikke ' + re); return 0; };
const rep = (n, a, b) => { if (!n) return; const l = L[n - 1], c = l.split(a).length - 1; if (c !== 1) { feil.push('linje ' + n + ': ' + c + ' treff for «' + a.slice(0, 70) + '»'); return; } L[n - 1] = l.split(a).join(b); };
const tell = (s) => [(s.match(/<sc-if\b/g) || []).length, (s.match(/<\/sc-if>/g) || []).length], for0 = tell(L.slice(0, KL - 1).join('\n'));
const ind = (n) => L[n - 1].match(/^\s*/)[0];
// Ruten og tidsflisene fra kortet for neste tur, så modulen viser det samme
const nk = finn(/data-nt-kort="1"/, 1, KL), kort = nk ? L[nk - 1] : '';
const r0 = kort.indexOf('<div style="position:relative;margin-top:10px;padding:0 2px;" data-screen-label="Neste tur · rute">'), r1 = kort.indexOf('<div style="display:grid;grid-template-columns:minmax(0,.86fr)'), r2 = kort.indexOf('<div style="margin-top:10px;"><div onPointerDown="{{ sv_nt.ned }}"');
if (r0 < 0 || r1 < r0 || r2 < r1) feil.push('ruten/flisene i kortet');
const RUTE = kort.slice(r0, r1).replace('data-screen-label="Neste tur · rute"', 'data-screen-label="Neste tur · modul · rute"'), TIDER = kort.slice(r1, r2).replace('data-screen-label="Neste tur · tider"', 'data-screen-label="Neste tur · modul · tider"');
const PIN = '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"></path><circle cx="12" cy="10" r="2.3"></circle>';
const MODUL = '<sc-if value="{{ bfkNesteLiveVis }}" hint-placeholder-val="{{ false }}"><div style="margin-top:8px;border-radius:16px;overflow:hidden;animation:budEtikett .5s .05s cubic-bezier(.3,1.3,.5,1) both;" data-screen-label="Neste tur · modul" class="mk29">'
  + '<div onClick="{{ bfkNbBytt }}" role="button" aria-expanded="{{ bfkNbApen }}" aria-label="{{ bfkNbAria }}" style-active="opacity:.9;" style="cursor:pointer;display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 8px 8px 10px;box-sizing:border-box;">'
  + '<span style="position:relative;flex:none;width:36px;height:36px;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(92,224,184,.3);display:flex;align-items:center;justify-content:center;" class="mk2l"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7FF0CB" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" class="mka">' + PIN + '</svg><span style="position:absolute;right:-2px;top:-2px;width:9px;height:9px;border-radius:50%;background:#5CE0B8;box-shadow:0 0 0 2px rgba(15,42,51,.35),0 0 8px #5CE0B8;animation:budPuls 1.6s ease-in-out infinite;"></span></span>'
  + '<div style="flex:1;min-width:0;"><div style="display:flex;align-items:center;gap:6px;font-size:10px;font-weight:800;letter-spacing:.08em;white-space:nowrap;"><span class="mk5">NESTE TUR</span><span class="mk9">· BESTILT</span></div><div style="font-size:14px;font-weight:800;line-height:1.25;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" class="mkc">{{ bfkNbTittel }}</div><div style="font-size:11.5px;font-weight:700;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;" class="mk9">{{ bfkNbUnder }}</div></div>'
  + '<span style="flex:none;border-radius:999px;padding:5px 10px;font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;" class="mk21">112 kr</span>'
  + '<span style="flex:none;width:36px;height:36px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),inset 0 1.5px 0 rgba(255,255,255,.24);display:flex;align-items:center;justify-content:center;" class="mk2i"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DCE9EC" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:{{ bfkNbRot }};transition:transform .42s cubic-bezier(.3,1.3,.5,1);" class="mk2j"><path d="M6 9l6 6 6-6"></path></svg></span>'
  + '</div>'
  + '<div style="display:grid;grid-template-rows:{{ bfkNbRader }};transition:grid-template-rows .45s cubic-bezier(.32,.72,0,1);"><div style="min-height:0;overflow:hidden;"><div style="padding:0 10px 10px;opacity:{{ bfkNbOp }};transform:translate3d(0,{{ bfkNbY }}px,0);transition:opacity .28s ease,transform .45s cubic-bezier(.32,.72,0,1);" data-screen-label="Neste tur · detaljer">'
  + '<div style="height:0;margin:0 2px;" class="mk2n"></div>' + RUTE + TIDER
  + '<div style="display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 11px;font-size:12px;font-weight:700;line-height:1.35;" class="mk2e"><span style="flex:none;width:6px;height:6px;border-radius:50%;background:#5CE0B8;box-shadow:0 0 6px #5CE0B8;" class="mk2f"></span><span style="min-width:0;text-wrap:pretty;">{{ bfkNbStart }}</span></div>'
  + '</div></div></div></div></sc-if>';
const nb = finn(/^\s*<sc-if value="\{\{ bfkNesteLiveVis \}\}"/, 1, KL);
if (nb) L[nb - 1] = ind(nb) + MODUL;
// Logikken
let n = finn(/if \(nt === 'godtatt' && \(live \|\| m === 'summary'\)\) \{/, KL);
if (n) L[n - 1] = "    { const ap = !!st.bfkNbApen; Object.assign(ut, { bfkNbApen: ap, bfkNbBytt: () => this.setState(s => ({ bfkNbApen: !s.bfkNbApen })), bfkNbAria: ap ? 'Skjul detaljer om neste tur' : 'Vis detaljer om neste tur', bfkNbRot: ap ? 'rotate(180deg)' : 'rotate(0deg)', bfkNbRader: ap ? '1fr' : '0fr', bfkNbOp: ap ? 1 : 0, bfkNbY: ap ? 0 : -8, bfkNbTittel: S.tur.butikk + ' · ' + (S.tur.butikkAdr || 'Bryggen 7'), bfkNbUnder: 'Dra 18:19 · hent 18:35', bfkNbStart: 'Starter når du har levert denne turen. Du trenger ikke trykke noe.' }); }\n" + L[n - 1];
n = finn(/^  bfkNull\(\) \{/, KL); rep(n, "bfkSpor: null, redning: 0 };", "bfkSpor: null, redning: 0, bfkNbApen: false };");
const ut = L.join('\n'), UL = ut.split('\n'), ci = UL.findIndex(l => /class Component extends DCLogic/.test(l)), e1 = tell(UL.slice(0, ci).join('\n'));
let src = UL.slice(ci).join('\n'); src = src.slice(src.indexOf('class Component extends DCLogic'), src.lastIndexOf('</script>'));
let syn = 'ok'; try { new Function('DCLogic', 'React', src + '\nreturn Component;'); } catch (e) { syn = String(e); }
log('feil: ' + JSON.stringify(feil) + ' · sc-if ' + for0 + ' → ' + e1 + ' · syntaks ' + syn + ' · tegn ' + t.length + ' → ' + ut.length);
if (!feil.length && syn === 'ok' && e1[0] - for0[0] === e1[1] - for0[1]) { await saveFile(h.ut || '_tmp/bud-nb.dc.html', ut); log('lagret'); return ut; }
return null;
