// Generator for Ærend Lys Fargevarianter. Bruk: const G = new Function(src)();
const hex2rgb = h => { h = h.replace('#',''); return [0,2,4].map(i => parseInt(h.substr(i,2),16)); };
const lum = rgb => { const a = rgb.map(v => { v/=255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }); return .2126*a[0]+.7152*a[1]+.0722*a[2]; };
const cr = (a,b) => { const l1 = lum(hex2rgb(a)), l2 = lum(hex2rgb(b)); return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05); };
const f = x => x.toFixed(1).replace('.', ',') + ' : 1';
const lin = v => { v/=255; return v <= .04045 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); };
const gam = v => { v = Math.max(0, Math.min(1, v)); return v <= .0031308 ? 12.92*v : 1.055*Math.pow(v, 1/2.4) - .055; };
const tilOklch = hex => { const [r,g,b] = hex2rgb(hex).map(lin);
  const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const L = .2104542553*l+.7936177850*m-.0040720468*s, A = 1.9779984951*l-2.4285922050*m+.4505937099*s, B = .0259040371*l+.7827717662*m-.8086757660*s;
  let h = Math.atan2(B, A)*180/Math.PI; if (h < 0) h += 360; return [L, Math.hypot(A,B), h]; };
const rgbFra = (L, C, h) => { const a = C*Math.cos(h*Math.PI/180), b = C*Math.sin(h*Math.PI/180);
  const l = (L+.3963377774*a+.2158037573*b)**3, m = (L-.1055613458*a-.0638541728*b)**3, s = (L-.0894841775*a-1.2914855480*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.7076147010*s].map(v => Math.round(gam(v)*255)); };
const o = (L, C, h) => '#' + rgbFra(L, C, h).map(v => v.toString(16).padStart(2,'0')).join('').toUpperCase();
const oa = (L, C, h, a) => `rgba(${rgbFra(L, C, h).join(',')},${a})`;
const tekst = (L, C, h, bgs, min = 4.6) => { let x = o(L, C, h); while (bgs.some(b => cr(x, b) < min) && L > .08) { L -= .01; x = o(L, C, h); } return x; };

const JS = "'Plus Jakarta Sans',sans-serif", IN = 'Inter,sans-serif';
const ic = (d, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  sok:'<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path>',
  pose:'<path d="M5 8h14l-1 12H6L5 8z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path>',
  hjem:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"></path>',
  utforsk:'<circle cx="12" cy="12" r="9"></circle><path d="M15.5 8.5l-2 5-5 2 2-5z"></path>',
  ordrer:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"></path><path d="M9 8h6M9 12h6"></path>',
  meg:'<circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path>',
  ned:'<path d="M6 9l6 6 6-6"></path>', hoyre:'<path d="M9 6l6 6-6 6"></path>',
  pluss:'<path d="M12 5v14M5 12h14"></path>', minus:'<path d="M5 12h14"></path>',
  hake:'<path d="M5 12.5l4.5 4.5L19 7.5"></path>', lukk:'<path d="M6 6l12 12M18 6L6 18"></path>',
  melding:'<path d="M4 5h16v11H9l-5 4z"></path>', igjen:'<path d="M20 12a8 8 0 1 1-2.3-5.6"></path><path d="M20 4v5h-5"></path>',
};
const base = {
  cta: 'linear-gradient(180deg,#F9A273,#F26D3D 56%,#DD5A25)',
  ctaSkygge: 'inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(150,50,10,.28),0 12px 22px -10px rgba(221,90,37,.75)',
  ctaR: 18, ctaTekst: '#FFFFFF', ctaKant: 'none', hakeBg: '#5CE0B8', hakeFarge: '#0F3A47', glass: 'none', bandKant: 'none', valgtKant: 'transparent',
  r: 22, rs: 999, rf: 16, oySkygge: 'inset 0 1px 0 rgba(255,255,255,.12),0 14px 30px -16px rgba(15,46,56,.6)',
};
const ferdig = p => { p = {...base, ...p}; if (!p.kortKant) p.kortKant = '1px solid ' + p.kantFarge; return p; };

const kortS = p => `background:${p.kort};border:${p.kortKant};border-radius:${p.r}px;box-shadow:${p.skygge};backdrop-filter:${p.glass}`;
const pill = (bg, c, t) => `<span style="display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;background:${bg};color:${c};font:600 12px/1 ${IN};white-space:nowrap">${t}</span>`;
const chip = (p, t, v) => v
  ? `<span style="flex:none;display:flex;align-items:center;height:38px;padding:0 16px;border-radius:${p.rs}px;background:${p.valgt};border:1px solid ${p.valgtKant};color:${p.valgtTekst};font:700 14px/1 ${IN}">${t}</span>`
  : `<span style="flex:none;display:flex;align-items:center;height:38px;padding:0 16px;border-radius:${p.rs}px;background:${p.chip};border:${p.kortKant};backdrop-filter:${p.glass};color:${p.tittel};font:600 14px/1 ${IN}">${t}</span>`;
const status = c => `<div style="height:50px;flex:none;display:flex;align-items:flex-end;justify-content:space-between;padding:0 30px 6px 36px;color:${c};position:relative;z-index:4"><span style="font:600 15px/1 ${IN};letter-spacing:-.01em">9:41</span><span style="display:flex;align-items:center;gap:6px"><span style="display:flex;align-items:flex-end;gap:2px;height:11px"><span style="width:3px;height:4px;border-radius:1px;background:currentColor"></span><span style="width:3px;height:6px;border-radius:1px;background:currentColor"></span><span style="width:3px;height:8px;border-radius:1px;background:currentColor"></span><span style="width:3px;height:11px;border-radius:1px;background:currentColor"></span></span><span style="width:25px;height:12px;border-radius:4px;border:1.5px solid currentColor;padding:1.5px;display:flex;box-sizing:border-box;opacity:.9"><span style="flex:1;border-radius:1.5px;background:currentColor"></span></span></span></div>`;
const nav = (p, aktiv) => {
  const tabs = [['hjem','Hjem'],['utforsk','Utforsk'],['ordrer','Ordrer'],['pose','Kurv'],['meg','Meg']];
  return `<div style="position:absolute;left:0;right:0;bottom:0;height:86px;background:${p.nav};backdrop-filter:blur(22px) saturate(1.4);border-top:1px solid ${p.strek};display:flex;justify-content:space-around;padding:8px 8px 0;box-sizing:border-box;z-index:3">` +
    tabs.map(([k,l]) => { const a = k === aktiv; return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:64px;color:${a ? p.tittel : p.dempet}"><span style="position:relative;width:56px;height:32px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:${a ? p.aktivFane : 'transparent'}">${ic(I[k], 22, a ? 2.2 : 1.8)}${k === 'pose' ? `<span style="position:absolute;top:0;right:8px;min-width:18px;height:18px;border-radius:9px;background:#E95C2C;color:#FFFFFF;font:700 10px/18px ${IN};text-align:center;box-shadow:0 0 0 2px ${p.kortSolid}">2</span>` : ''}</span><span style="font:${a ? 700 : 600} 11px/1 ${IN}">${l}</span></div>`; }).join('') + `</div>`;
};
const frame = (p, label, inner) => `<div style="display:flex;flex-direction:column;gap:16px;flex:none">
<span style="font:600 13px/1 ${IN};color:#57534B;padding-left:8px">${label}</span>
<div style="width:390px;height:844px;border-radius:52px;overflow:hidden;position:relative;background:${p.bg};box-shadow:0 0 0 9px #11181B,0 0 0 10px #3A454A,0 44px 70px -30px rgba(15,31,43,.55);display:flex;flex-direction:column;font-family:${IN};color:${p.brod};isolation:isolate">
<span style="position:absolute;top:11px;left:50%;width:120px;height:34px;margin-left:-60px;border-radius:20px;background:#0A0F11;z-index:6"></span>
${inner}
<span style="position:absolute;bottom:8px;left:50%;width:134px;height:5px;margin-left:-67px;border-radius:3px;background:${p.tittel};opacity:.8;z-index:7"></span>
</div>
</div>`;
const aegAvatar = (p, s = 38) => `<span style="position:relative;flex:none;width:${s}px;height:${s}px;border-radius:50%;background:${p.kortSolid};border:${p.kortKant};overflow:hidden"><img src="assets/aegil/front.png" alt="" style="position:absolute;width:${Math.round(s*2.9)}px;height:${Math.round(s*2.9)}px;max-width:none;left:${Math.round(s/2 - s*1.45)}px;top:${Math.round(s/2 - s*2.9*.29)}px"></span>`;
const prodKort = (p, q) => `<div style="flex:none;width:200px;display:flex;flex-direction:column;overflow:hidden;${kortS(p)}">
<div style="position:relative;height:112px;background:${p.tile};display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="${q.img}" alt="" style="width:${q.fit === 'contain' ? '86%' : '100%'};height:100%;object-fit:${q.fit}">${q.merke ? `<span style="position:absolute;top:10px;left:10px">${pill(p.glodDis, p.glodTekst, q.merke)}</span>` : ''}</div>
<div style="padding:12px 12px 12px 14px;display:flex;flex-direction:column;gap:3px">
<span style="font:700 15px/1.25 ${JS};color:${p.tittel}">${q.navn}</span>
<span style="font:500 12.5px/1.3 ${IN};color:${p.sek}">${q.but}</span>
<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px"><span style="display:flex;align-items:baseline;gap:6px"><span style="font:700 15px/1 ${IN};color:${p.brod}">${q.pris}</span>${q.foer ? `<span style="font:500 12.5px/1 ${IN};color:${p.dempet};text-decoration:line-through">${q.foer}</span>` : ''}</span><span style="width:34px;height:34px;border-radius:50%;background:${p.valgt};border:1px solid ${p.valgtKant};color:${p.valgtTekst};display:flex;align-items:center;justify-content:center">${ic(I.pluss, 18, 2.4)}</span></div>
</div>
</div>`;
const rad = (p, q) => `<div style="display:flex;align-items:center;gap:12px;padding:12px;${kortS(p)}">
<span style="width:58px;height:58px;flex:none;border-radius:${Math.max(p.r - 8, 10)}px;background:${p.tile};overflow:hidden;display:flex;align-items:center;justify-content:center"><img src="${q.logo}" alt="" style="width:${q.fit === 'contain' ? '74%' : '100%'};height:${q.fit === 'contain' ? '74%' : '100%'};object-fit:${q.fit}"></span>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px"><span style="font:700 16px/1.2 ${JS};color:${p.tittel}">${q.navn}</span><span style="font:500 13px/1.2 ${IN};color:${p.sek}">${q.info}</span><span style="display:flex;gap:6px;margin-top:3px;flex-wrap:wrap">${q.chips.map(([t,k]) => k === 'mint' ? pill(p.mintDis, p.mintTekst, t) : pill(p.glodDis, p.glodTekst, t)).join('')}</span></div>
<span style="color:${p.dempet};flex:none;display:flex">${ic(I.hoyre, 20, 2)}</span>
</div>`;
const h2 = (p, t, hoyre) => `<div style="display:flex;align-items:center;justify-content:space-between"><span style="font:700 17px/1.2 ${JS};color:${p.tittel}">${t}</span>${hoyre ? `<span style="font:600 14px/1 ${IN};color:${p.tittel};text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px">${hoyre}</span>` : ''}</div>`;

const skjermA = p => frame(p, 'Restaurant · S1 bånd · S2 fjord-øy', `${status(p.tittel)}
<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:18px;padding-top:10px">
<div style="flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 20px">
<div style="display:flex;flex-direction:column;gap:4px"><span style="font:600 11px/1 ${IN};letter-spacing:.08em;text-transform:uppercase;color:${p.sek}">Levering til</span><span style="display:flex;align-items:center;gap:4px;font:700 16px/1.2 ${JS};color:${p.tittel}">Nygårdsgaten 5 ${ic(I.ned, 18, 2.4)}</span></div>
<span style="width:44px;height:44px;border-radius:50%;background:${p.mintDis};color:${p.mintTekst};display:flex;align-items:center;justify-content:center;font:800 17px/1 ${JS};border:${p.kortKant};box-sizing:border-box">D</span>
</div>
<div style="flex:none;display:flex;flex-direction:column;gap:14px;padding:0 20px">
<h1 style="margin:0;font:800 32px/1.05 ${JS};letter-spacing:-.025em;color:${p.tittel}">Restaurant</h1>
<div style="height:50px;display:flex;align-items:center;gap:10px;padding:0 16px;border-radius:${p.rf}px;background:${p.felt};border:${p.kortKant};backdrop-filter:${p.glass};color:${p.sek}">${ic(I.sok, 20, 2)}<span style="font:500 15px/1 ${IN};color:${p.dempet}">Søk etter mat eller butikk</span></div>
</div>
<div style="flex:none;display:flex;gap:8px;padding:0 20px 4px;overflow:hidden">${['Alle','Burger','Pizza','Sunt','Under 30 min'].map((t,i) => chip(p, t, i === 0)).join('')}</div>
<div style="flex:none;background:${p.band};border-top:${p.bandKant};border-bottom:${p.bandKant};backdrop-filter:${p.glass};padding:16px 0 18px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;justify-content:space-between;padding:0 20px"><div style="display:flex;align-items:center;gap:10px">${aegAvatar(p)}<span style="display:flex;flex-direction:column;gap:2px"><span style="font:700 17px/1.2 ${JS};color:${p.tittel}">Ægil anbefaler</span><span style="font:500 13px/1.3 ${IN};color:${p.sek}">Torsdag er burgerdag for deg</span></span></div><span style="font:600 14px/1 ${IN};color:${p.tittel};text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px">Se alle</span></div>
<div style="display:flex;gap:12px;padding:0 20px 4px;overflow:hidden">
${prodKort(p, {img:'assets/butikk/bk-whopper.png', fit:'contain', navn:'Whopper-meny', but:'Burger King · 15 min', pris:'129 kr', foer:'159 kr', merke:'−20 %'})}
${prodKort(p, {img:'assets/butikk/real-gyrosbowl.png', fit:'cover', navn:'Gyrosbowl', but:'Torgboden · 20 min', pris:'149 kr'})}
</div>
</div>
<div style="flex:none;margin:0 20px;border-radius:${p.r}px;background:${p.oy};padding:14px 12px 14px 18px;display:flex;align-items:center;gap:12px;box-shadow:${p.oySkygge};overflow:hidden">
<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0"><span style="font:700 11px/1 ${IN};letter-spacing:.08em;text-transform:uppercase;color:#5CE0B8">Gratis frakt</span><span style="font:700 16px/1.25 ${JS};color:#FFFFFF">124 kr igjen hos Burger King</span><span style="height:6px;border-radius:3px;background:rgba(255,255,255,.16);display:flex;overflow:hidden"><span style="width:59%;background:linear-gradient(90deg,#3FC79E,#5CE0B8);border-radius:3px"></span></span></div>
<img src="assets/aegil-s/bike.png" alt="" style="width:76px;height:76px;object-fit:contain;flex:none;margin:-12px 0 -14px">
</div>
<div style="flex:none;display:flex;flex-direction:column;gap:10px;padding:0 20px 100px">
${h2(p, 'I nærheten')}
${rad(p, {logo:'assets/butikk/bk-logo.png', fit:'contain', navn:'Burger King', info:'4,6 ★ · 15–25 min · 1,2 km', chips:[['Gratis frakt over 300 kr','mint']]})}
${rad(p, {logo:'assets/butikk/real-falafelpita.png', fit:'cover', navn:'Torgboden', info:'4,8 ★ · 20–30 min · 0,8 km', chips:[['−15 % i dag','glod'],['Ny','mint']]})}
</div>
</div>
${nav(p, 'hjem')}`);

const boksRad = (p, navn, pris, paa, sist) => `<div style="display:flex;align-items:center;gap:12px;padding:13px 14px;${sist ? '' : `border-bottom:1px solid ${p.strek}`}">
${paa ? `<span style="width:24px;height:24px;flex:none;border-radius:8px;background:${p.hakeBg};color:${p.hakeFarge};display:flex;align-items:center;justify-content:center">${ic(I.hake, 16, 3)}</span>` : `<span style="width:24px;height:24px;flex:none;border-radius:8px;box-sizing:border-box;border:2px solid ${p.boks};background:${p.kortSolid}"></span>`}
<span style="flex:1;font:${paa ? 600 : 500} 15px/1.2 ${IN};color:${p.brod}">${navn}</span><span style="font:500 14px/1 ${IN};color:${p.sek};font-variant-numeric:tabular-nums">${pris}</span></div>`;
const cta = p => `<sc-if value="{{ cta3d }}" hint-placeholder-val="{{ true }}"><div style="flex:1;height:56px;box-sizing:border-box;border-radius:${p.ctaR}px;background:${p.cta};border:${p.ctaKant};box-shadow:${p.ctaSkygge};display:flex;align-items:center;justify-content:center;gap:8px;color:${p.ctaTekst};font:700 17px/1 ${JS}">Legg i kurven<span style="font-weight:600;opacity:.92">· 144 kr</span></div></sc-if><sc-if value="{{ ctaFlat }}" hint-placeholder-val="{{ false }}"><div style="flex:1;height:56px;box-sizing:border-box;border-radius:${p.ctaR}px;background:#E95C2C;border:${p.ctaKant};box-shadow:0 8px 18px -12px rgba(233,92,44,.7);display:flex;align-items:center;justify-content:center;gap:8px;color:${p.ctaTekst};font:700 17px/1 ${JS}">Legg i kurven<span style="font-weight:600;opacity:.92">· 144 kr</span></div></sc-if>`;

const skjermB = p => frame(p, 'Produktark · S3 Ægil-notis', `<img src="assets/butikk/bk-banner.png" alt="" style="position:absolute;top:0;left:0;width:100%;height:170px;object-fit:cover">
<span style="position:absolute;top:0;left:0;right:0;height:170px;background:rgba(10,24,30,.52)"></span>
${status('#FFFFFF')}
<div style="position:absolute;top:66px;left:0;right:0;bottom:0;background:${p.ark};backdrop-filter:${p.glass};border-radius:30px 30px 0 0;box-shadow:0 -24px 50px -20px rgba(15,31,43,.35);display:flex;flex-direction:column;z-index:2">
<div style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:16px;padding:10px 20px 0">
<span style="flex:none;align-self:center;width:40px;height:5px;border-radius:3px;background:${p.haandtak}"></span>
<div style="position:relative;height:172px;flex:none;border-radius:${p.r}px;background:${p.tile};border:${p.kortKant};display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="assets/butikk/bk-whopper.png" alt="" style="width:74%;height:100%;object-fit:contain"><span style="position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;background:${p.kortSolid};border:${p.kortKant};color:${p.tittel};display:flex;align-items:center;justify-content:center">${ic(I.lukk, 18, 2.4)}</span><span style="position:absolute;left:12px;bottom:12px">${pill(p.glodDis, p.glodTekst, 'Mest bestilt')}</span></div>
<div style="flex:none;display:flex;flex-direction:column;gap:8px">
<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><span style="display:flex;flex-direction:column;gap:4px"><span style="font:800 24px/1.15 ${JS};letter-spacing:-.02em;color:${p.tittel}">Whopper-meny</span><span style="font:500 13.5px/1.2 ${IN};color:${p.sek}">Burger King · 1 040 kcal</span></span><span style="font:700 20px/1.2 ${IN};color:${p.brod}">129 kr</span></div>
<p style="margin:0;font:500 15px/1.5 ${IN};color:${p.sek};text-wrap:pretty">Flammegrillet biff med tomat, salat, løk og majones. Med pommes og valgfri drikke.</p>
</div>
<div style="flex:none;display:flex;flex-direction:column;gap:10px">
<div style="display:flex;align-items:center;justify-content:space-between"><span style="font:700 15px/1 ${JS};color:${p.tittel}">Størrelse</span>${pill(p.segSpor, p.sek, 'Påkrevd')}</div>
<div style="display:flex;gap:4px;padding:4px;border-radius:${p.rf}px;background:${p.segSpor}"><span style="flex:1;height:42px;box-sizing:border-box;border-radius:${Math.max(p.rf - 4, 8)}px;background:${p.valgt};border:1px solid ${p.valgtKant};color:${p.valgtTekst};display:flex;align-items:center;justify-content:center;font:700 14px/1 ${IN}">Vanlig</span><span style="flex:1;height:42px;display:flex;align-items:center;justify-content:center;color:${p.tittel};font:600 14px/1 ${IN}">Stor · +25 kr</span></div>
</div>
<div style="flex:none;display:flex;flex-direction:column;gap:10px">
<div style="display:flex;align-items:baseline;justify-content:space-between"><span style="font:700 15px/1 ${JS};color:${p.tittel}">Ekstra</span><span style="font:500 13px/1 ${IN};color:${p.sek}">Velg flere</span></div>
<div style="display:flex;flex-direction:column;overflow:hidden;${kortS(p)}">${boksRad(p, 'Ekstra ost', '+15 kr', true)}${boksRad(p, 'Bacon', '+19 kr', false)}${boksRad(p, 'Jalapeños', '+10 kr', false, true)}</div>
</div>
<div style="flex:none;display:flex;align-items:flex-end;gap:8px">${aegAvatar(p, 44)}<span style="flex:1;padding:11px 14px;border-radius:18px 18px 18px 6px;background:${p.mintDis};border:1px solid ${p.strek};font:500 14px/1.4 ${IN};color:${p.brod}">Én meny til, så er <strong style="font-weight:700;color:${p.mintTekst}">frakten gratis</strong>.</span></div>
</div>
<div style="flex:none;display:flex;align-items:center;gap:12px;padding:12px 20px 30px;border-top:1px solid ${p.strek};background:${p.ark}">
<span style="flex:none;height:56px;box-sizing:border-box;display:flex;align-items:center;border-radius:${p.rs === 999 ? 28 : p.ctaR}px;background:${p.kortSolid};border:${p.kortKant.includes('transparent') ? '1px solid ' + p.strekSterk : p.kortKant};color:${p.tittel}"><span style="width:44px;display:flex;justify-content:center">${ic(I.minus, 18, 2.4)}</span><span style="width:16px;text-align:center;font:700 17px/1 ${IN}">1</span><span style="width:44px;display:flex;justify-content:center">${ic(I.pluss, 18, 2.4)}</span></span>
${cta(p)}
</div>
</div>`);

const node = (p, t) => t === 'ferdig'
  ? `<span style="width:26px;height:26px;flex:none;border-radius:50%;background:${p.hakeBg};color:${p.hakeFarge};display:flex;align-items:center;justify-content:center">${ic(I.hake, 14, 3.2)}</span>`
  : t === 'aktiv'
  ? `<span style="width:26px;height:26px;flex:none;border-radius:50%;background:linear-gradient(180deg,#F9A273,#F26D3D 56%,#DD5A25);box-shadow:0 0 0 5px rgba(242,109,61,.18),inset 0 1px 0 rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center"><span style="width:8px;height:8px;border-radius:50%;background:#FFFFFF"></span></span>`
  : `<span style="width:26px;height:26px;flex:none;border-radius:50%;box-sizing:border-box;background:${p.kortSolid};border:2px solid ${p.strekSterk}"></span>`;
const linje = c => `<span style="flex:1;height:3px;border-radius:2px;background:${c};margin:0 4px"></span>`;

const skjermC = p => frame(p, 'Ordrer · S4 kvittering · S5 stegviser', `${status(p.tittel)}
<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding-top:12px">
<div style="flex:none;display:flex;flex-direction:column;gap:6px;padding:0 20px"><h1 style="margin:0;font:800 32px/1.05 ${JS};letter-spacing:-.025em;color:${p.tittel}">Ordrer</h1></div>
<div style="flex:none;margin:0 20px;display:flex;gap:4px;padding:4px;border-radius:${p.rf}px;background:${p.segSpor}">
<span style="flex:1;height:38px;border-radius:${Math.max(p.rf - 4, 8)}px;background:${p.kortSolid};box-shadow:0 1px 2px rgba(15,31,43,.08),0 4px 10px -6px rgba(15,31,43,.25);color:${p.tittel};display:flex;align-items:center;justify-content:center;font:700 14px/1 ${IN}">Aktive</span>
<span style="flex:1;height:38px;display:flex;align-items:center;justify-content:center;color:${p.sek};font:600 14px/1 ${IN}">Tidligere</span>
<span style="flex:1;height:38px;display:flex;align-items:center;justify-content:center;color:${p.sek};font:600 14px/1 ${IN}">Favoritter</span>
</div>
<div style="flex:none;margin:0 20px;padding:16px;display:flex;flex-direction:column;gap:14px;${kortS(p)}">
<div style="display:flex;align-items:center;gap:12px"><span style="width:44px;height:44px;flex:none;border-radius:12px;background:${p.tile};display:flex;align-items:center;justify-content:center"><img src="assets/butikk/bk-logo.png" alt="" style="width:76%;height:76%;object-fit:contain"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font:700 16px/1.2 ${JS};color:${p.tittel}">Burger King</span><span style="font:500 13px/1.2 ${IN};color:${p.sek}">Æ-42K · 2 varer · 297 kr</span></span>${pill(p.glodDis, p.glodTekst, 'På vei')}</div>
<div style="display:flex;flex-direction:column;gap:4px"><span style="font:600 11px/1 ${IN};letter-spacing:.08em;text-transform:uppercase;color:${p.sek}">Forventet levert</span><span style="font:800 30px/1.1 ${JS};letter-spacing:-.02em;color:${p.tittel};font-variant-numeric:tabular-nums">18:12–18:22</span></div>
<div style="display:flex;flex-direction:column;gap:8px">
<div style="display:flex;align-items:center">${node(p,'ferdig')}${linje(p.hakeBg)}${node(p,'ferdig')}${linje('linear-gradient(90deg,#5CE0B8,#F26D3D)')}${node(p,'aktiv')}${linje(p.strekSterk)}${node(p,'')}</div>
<div style="position:relative;height:14px;font:500 12px/14px ${IN};color:${p.sek}"><span style="position:absolute;left:0">Bekreftet</span><span style="position:absolute;left:33.3%;transform:translateX(-50%)">Tilberedes</span><span style="position:absolute;left:66.6%;transform:translateX(-50%);font-weight:700;color:${p.tittel}">På vei</span><span style="position:absolute;right:0">Levert</span></div>
</div>
<div style="display:flex;gap:10px"><span style="flex:1;height:48px;box-sizing:border-box;border-radius:${p.rf}px;background:${p.valgt};border:1px solid ${p.valgtKant};color:${p.valgtTekst};display:flex;align-items:center;justify-content:center;font:700 15px/1 ${JS}">Følg ordren</span><span style="height:48px;box-sizing:border-box;padding:0 16px;border-radius:${p.rf}px;background:${p.chip};border:${p.kortKant.includes('transparent') ? '1px solid ' + p.strekSterk : p.kortKant};color:${p.tittel};display:flex;align-items:center;gap:8px;font:600 15px/1 ${IN}">${ic(I.melding, 18, 2)}Melding</span></div>
</div>
<div style="flex:none;padding:0 20px">${h2(p, 'Nylig levert', 'Se alle')}</div>
<div style="margin:0 20px;position:relative;overflow:hidden;flex:none;${kortS(p)}">
<div style="padding:16px 16px 12px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:flex-start;justify-content:space-between"><span style="display:flex;flex-direction:column;gap:3px"><span style="font:700 16px/1.2 ${JS};color:${p.tittel}">Sandviken Bakeri</span><span style="font:500 13px/1.2 ${IN};color:${p.sek}">Tor. 3. okt · levert 08:14</span></span><span style="font:600 12px/1 ${IN};letter-spacing:.04em;color:${p.sek}">Æ-39G</span></div>
<div style="display:flex;flex-direction:column;gap:7px;font:500 14px/1.2 ${IN};color:${p.brod};font-variant-numeric:tabular-nums"><div style="display:flex;justify-content:space-between"><span>2 × Skillingsbolle</span><span>78 kr</span></div><div style="display:flex;justify-content:space-between"><span>1 × Grovbrød</span><span>59 kr</span></div><div style="display:flex;justify-content:space-between;color:${p.sek}"><span>Frakt</span><span>39 kr</span></div></div>
</div>
<div style="position:relative;height:22px;display:flex;align-items:center"><span style="position:absolute;left:-11px;top:0;width:22px;height:22px;border-radius:50%;background:${p.bgSolid};box-shadow:inset 0 0 0 1px ${p.kantFarge}"></span><span style="flex:1;margin:0 20px;border-top:2px dashed ${p.strekSterk}"></span><span style="position:absolute;right:-11px;top:0;width:22px;height:22px;border-radius:50%;background:${p.bgSolid};box-shadow:inset 0 0 0 1px ${p.kantFarge}"></span></div>
<div style="padding:8px 16px 16px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:700 16px/1 ${JS};color:${p.tittel}">Totalt</span><span style="font:800 18px/1 ${JS};color:${p.tittel};font-variant-numeric:tabular-nums">176 kr</span></div>
<div style="display:flex;justify-content:space-between;align-items:center">${pill(p.mintDis, p.mintTekst, '+18 poeng')}<span style="height:40px;box-sizing:border-box;padding:0 14px;border-radius:${p.rs}px;background:${p.chip};border:${p.kortKant.includes('transparent') ? '1px solid ' + p.strekSterk : p.kortKant};color:${p.tittel};display:flex;align-items:center;gap:6px;font:600 14px/1 ${IN}">${ic(I.igjen, 16, 2.2)}Bestill igjen</span></div>
</div>
</div>
</div>
${nav(p, 'ordrer')}`);

const SUB = '#57534B';
const sw = (navn, fyll, hex, aa, ratio) => `<div style="display:flex;flex-direction:column;gap:6px;width:76px">
<span style="height:54px;border-radius:14px;background:${fyll};border:1px solid rgba(23,32,29,.1);display:flex;align-items:center;justify-content:center;font:800 19px/1 ${JS};color:${aa || 'transparent'}">${aa ? 'Aa' : ''}</span>
<span style="font:700 12px/1.2 ${IN};color:#23201D">${navn}</span>
<span style="font:500 11px/1.2 ${IN};color:${SUB};font-variant-numeric:tabular-nums">${hex}</span>
${ratio ? `<sc-if value="{{ visKontrast }}" hint-placeholder-val="{{ true }}"><span style="font:600 11px/1.2 ${IN};color:#0B6B57;font-variant-numeric:tabular-nums">${ratio}</span></sc-if>` : ''}
</div>`;
const swBg = p => p.kort.includes('padding-box') ? '#FFFFFF' : p.kort;
const opsjon = p => `<div id="${p.id}" style="width:1298px;box-sizing:border-box;padding:32px 32px 44px;border-radius:32px;background:rgba(255,255,255,.55);border:1px solid rgba(23,62,72,.08);display:flex;flex-direction:column;gap:32px">
<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:28px;flex-wrap:wrap">
<div style="display:flex;flex-direction:column;gap:10px;max-width:400px">
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="padding:5px 9px;border-radius:8px;background:#173E48;color:#FFFFFF;font:700 13px/1 ${IN}">${p.id}</span><span style="font:600 12px/1 ${IN};letter-spacing:.06em;text-transform:uppercase;color:${SUB}">${p.tag}</span>${p.anbefalt ? `<span style="padding:5px 9px;border-radius:999px;background:#E3F7EF;color:#0B6B57;font:700 12px/1 ${IN}">Min anbefaling</span>` : ''}</div>
<h2 style="margin:0;font:800 36px/1.05 ${JS};letter-spacing:-.025em;color:#173E48">${p.navn}</h2>
<p style="margin:0;font:500 15px/1.5 ${IN};color:${SUB};text-wrap:pretty">${p.besk}</p>
</div>
<div style="display:flex;flex-wrap:wrap;gap:10px">
${sw('Flate', p.bg, p.bgNavn || p.bgSolid)}
${sw('Bånd', p.band, p.bandSolid)}
${sw('Kort', swBg(p), p.kortSolid)}
${sw('Tittel', p.kortSolid, p.tittel, p.tittel, f(cr(p.tittel, p.kortSolid)))}
${sw('Sekundær', p.bgSolid, p.sek, p.sek, f(Math.min(cr(p.sek, p.bgSolid), cr(p.sek, p.bandSolid))))}
${sw('Valgt', p.valgt, p.valgtSolid, p.valgtTekst, f(cr(p.valgtTekst, p.valgtSolid)))}
${sw('Mint', p.mintDis, p.mintTekst, p.mintTekst, f(cr(p.mintTekst, p.mintDis)))}
${sw('Glød', p.glodDis, p.glodTekst, p.glodTekst, f(cr(p.glodTekst, p.glodDis)))}
${sw('Handling', p.cta, '#F26D3D', p.ctaTekst, p.ctaTekst !== '#FFFFFF' ? f(cr(p.ctaTekst, '#F26D3D')) : '')}
</div>
</div>
<div style="display:flex;gap:32px;padding:0 10px">
${skjermA(p)}
${skjermB(p)}
${skjermC(p)}
</div>
</div>`;
const hopp = p => `<a href="#${p.id}" style="display:flex;align-items:center;gap:10px;padding:7px 14px 7px 8px;border-radius:999px;background:#FFFFFF;border:1px solid rgba(23,62,72,.1);text-decoration:none;color:#173E48;font:600 14px/1 ${IN}"><span style="display:flex"><span style="width:18px;height:18px;border-radius:50%;background:${p.bgSolid};border:1px solid rgba(0,0,0,.12)"></span><span style="width:18px;height:18px;border-radius:50%;background:${p.valgtSolid};margin-left:-6px;border:1px solid rgba(0,0,0,.12)"></span><span style="width:18px;height:18px;border-radius:50%;background:${p.mintDis};margin-left:-6px;border:1px solid rgba(0,0,0,.12)"></span></span>${p.id} ${p.navn}</a>`;

return { cr, f, o, oa, tilOklch, tekst, ferdig, opsjon, hopp, IN, JS };
