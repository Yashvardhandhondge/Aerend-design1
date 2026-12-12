// Lys-motor: oversetter mørke fjord-flater til paletten «Lys» innenfor linjeområder. Bare fargeverdier.
const P = { ull:'var(--lys-ull)', hvit:'var(--lys-hvit)', dis:'var(--lys-dis)', disUll:'var(--lys-dis-ull)', mintdis:'var(--lys-mint-dis)', gloddis:'var(--lys-glod-dis)', gulldis:'var(--lys-gull-dis)',
  tittel:'var(--lys-tittel)', brod:'var(--lys-brod)', sek:'var(--lys-sekundar)', dempet:'var(--lys-dempet)', fjord:'var(--lys-fjord)', minttekst:'var(--lys-mint-tekst)', glodtekst:'var(--lys-glod-tekst)', gulltekst:'var(--lys-gull-tekst)',
  kantF:'var(--lys-kant-farge)', skille:'var(--lys-skille)', kort:'var(--lys-kortskygge)', ark:'var(--lys-arkskygge)' };
const LIGHT = new Set(['ull','hvit','dis','mintdis','gloddis','gulldis']);
const VOID = new Set(['img','input','br','hr','meta','link','source','wbr','area','col','embed','track']);
const TRANSP = new Set(['sc-if','sc-for']);
const MEDIA = new Set(['img','image-slot','video','canvas','dc-import','x-import']);
const COLRE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
function parseC(tok){ tok=tok.trim(); let m;
  if(tok[0]==='#'){ let h=tok.slice(1); if(h.length===3||h.length===4) h=h.split('').map(x=>x+x).join(''); if(h.length!==6&&h.length!==8) return null;
    return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:h.length===8?parseInt(h.slice(6,8),16)/255:1}; }
  if((m=tok.match(/^rgba?\(([^)]*)\)$/))){ const p=m[1].split(/[,\/\s]+/).filter(Boolean).map(Number); if(p.length<3||p.some(isNaN)) return null; return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  if(/^white$/i.test(tok)) return {r:255,g:255,b:255,a:1};
  return null; }
function kind(c){ const mx=Math.max(c.r,c.g,c.b), mn=Math.min(c.r,c.g,c.b);
  if(mn>=215&&mx-mn<=45) return 'white';
  if(mx<=45) return 'dark';
  if(c.r<=75&&c.r<c.g&&c.g<=c.b+6&&c.b-c.r>=22&&mx<=165) return 'fjord';
  if(mx<=62&&mx-mn<=32) return 'dark';
  if(c.g>=200&&c.g-c.r>=35&&c.b>=140&&c.b<c.g+10) return 'mint';
  if(c.r>=200&&c.g>=70&&c.g<=175&&c.b<=125&&c.r-c.g>=60) return 'orange';
  if(c.r>=215&&c.g>=165&&c.b<=150&&c.r-c.g<=60&&c.g-c.b>=50) return 'gold';
  if((0.2126*c.r+0.7152*c.g+0.0722*c.b)/255>=.8) return 'light';
  return 'other'; }
function decls(st){ let d=0,cur='',o=[]; for(const ch of st){ if(ch==='(')d++; else if(ch===')')d--; if(ch===';'&&d===0){o.push(cur);cur='';} else cur+=ch; } if(cur.trim())o.push(cur);
  return o.map(x=>{const i=x.indexOf(':'); return i<0?[x,null]:[x.slice(0,i).trim(),x.slice(i+1).trim()];}); }
function bgKind(v){ if(/\{\{/.test(v)) return 'hole'; if(/url\(/.test(v)) return 'media';
  const toks=(v.match(COLRE)||[]).map(parseC).filter(Boolean); if(!toks.length) return /\bwhite\b/i.test(v)?'lys':null;
  const op=toks.filter(t=>t.a>=.9), hasZero=toks.some(t=>t.a<=.02);
  if(op.length){ const k=op.map(kind);
    if(k.every(x=>x==='fjord'||x==='dark')&&k.some(x=>x==='fjord')) return hasZero&&toks.every(t=>{const kk=kind(t);return kk==='fjord'||kk==='dark';})?(/^\s*linear-gradient/.test(v)?'fjordfade':'glow'):'fjord';
    if(k.some(x=>x==='orange')&&!k.some(x=>x==='fjord')) return 'glod';
    if(k.every(x=>x==='white'||x==='light')) return 'lys';
    if(k.some(x=>x==='gold')) return 'gull';
    return 'annet'; }
  const k=toks.map(kind), maxA=Math.max(...toks.map(t=>t.a));
  if(k.every(x=>x==='white')){ if(hasZero) return 'glow'; return maxA<=.42?'glass':'lysalfa'; }
  if(k.every(x=>x==='fjord')){ if(hasZero) return /^\s*linear-gradient/.test(v)?'fjordfade':'glow'; return maxA<=.3?'fjordtint':'morkglass'; }
  if(k.every(x=>x==='dark'||x==='fjord')){ if(hasZero) return 'fade'; return 'morkglass'; }
  if(k.every(x=>x==='mint'||x==='white')&&k.some(x=>x==='mint')){ if(hasZero) return 'glow'; return maxA<=.45?'mintglass':'annet'; }
  if(k.every(x=>x==='orange')){ if(hasZero) return 'glow'; return maxA<=.4?'glodglass':'annet'; }
  if(k.every(x=>x==='gold')){ if(hasZero) return 'glow'; return maxA<=.4?'gullglass':'annet'; }
  return 'annet'; }
function mapText(v,bold){ if(/\{\{/.test(v)) return null; const c=parseC(v); if(!c) return null; const mx=Math.max(c.r,c.g,c.b), mn=Math.min(c.r,c.g,c.b);
  if(mn>=185&&mx-mn<=50){ if(mn>=228){ if(c.a>=.91) return bold?P.tittel:P.brod; return c.a>=.615?P.sek:P.dempet; }
    if(c.r>=188&&c.a>=.615) return P.sek; return P.dempet; }
  if(mn>=150&&c.b>=c.r+20&&mx-mn<=50) return P.dempet;
  const k=kind(c); if(k==='mint') return P.minttekst; if(k==='gold') return P.gulltekst; if(k==='orange') return P.glodtekst;
  if(c.r>=235&&c.g>=120&&c.g<=232&&c.b>=60&&c.r-c.b>=40) return P.glodtekst;
  return null; }
function mapSvg(v){ if(!v||/\{\{|none|url\(|currentColor/.test(v)) return null; const c=parseC(v); if(!c) return null; const mx=Math.max(c.r,c.g,c.b), mn=Math.min(c.r,c.g,c.b);
  if(mn>=185&&mx-mn<=50) return c.a>=.95?'#1E4F5C':'rgba(30,79,92,'+(Math.round(Math.max(c.a,.35)*100)/100)+')';
  if(mn>=150&&c.b>=c.r+20&&mx-mn<=70&&c.g>=c.r) return '#1E4F5C';
  if(kind(c)==='gold'||(c.r>=240&&c.g>=200&&c.b>=100&&c.b<=190&&c.r-c.b>=70)) return '#4A300A';
  const k=kind(c); if(k==='mint') return c.a>=.95?'#0B6B57':'rgba(11,107,87,'+(Math.round(Math.max(c.a,.4)*100)/100)+')';
  if(c.r>=235&&c.g>=120&&c.g<=232&&c.b>=60&&c.r-c.b>=40&&k!=='gold') return '#A63A12';
  return null; }
function px(v){ if(!v) return null; const m=String(v).match(/^(-?[\d.]+)px$/); return m?parseFloat(m[1]):(/^\d+(\.\d+)?$/.test(v)?parseFloat(v):null); }
function mapBorder(p,v){ if(/\{\{/.test(v)) return null; let ch=false; const side=/^border-(top|bottom|left|right)$/.test(p);
  const nv=v.replace(COLRE,tok=>{ const c=parseC(tok); if(!c) return tok; const k=kind(c); if((k==='white'&&c.a<.62)||(k==='dark'&&c.a<.9)){ ch=true; return side?P.skille:P.kantF; } return tok; });
  return ch?nv:null; }
function mapFade(v){ return v.replace(COLRE,tok=>{ const c=parseC(tok); if(!c) return tok; const k=kind(c); if(k==='fjord'||k==='dark') return c.a>=.98?P.ull:'rgba(245,243,239,'+c.a+')'; return tok; }); }

function lys(L, ranges, opts){ opts=opts||{}; const log=[], stats={}; const st=(k)=>{stats[k]=(stats[k]||0)+1;};
  const holeSurf=opts.holeSurf||{};
  for(const R of ranges){ const a=R.from,b=R.to, keeps=R.keep||[]; const inKeep=n=>keeps.some(k=>n>=k[0]&&n<=k[1]);
    const base={surf:R.surf||'ull',colOrig:R.baseColor||'#FFFFFF',colEff:R.baseColor||'#FFFFFF',bold:false,svg:null,media:false,depth:0,real:false};
    const stack=[base];
    for(let ln=a;ln<=b;ln++){ const line=L[ln-1];
      const out=line.replace(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>/g,(full,close,tag,at)=>{
        const par=stack[stack.length-1];
        if(close){ if(VOID.has(tag)) return full; for(let i=stack.length-1;i>0;i--){ if(stack[i].tag===tag){ stack.length=i; break; } } return full; }
        const isVoid=VOID.has(tag)||/\/\s*$/.test(at);
        const fr={tag,surf:par.surf,colOrig:par.colOrig,colEff:par.colEff,bold:par.bold,svg:par.svg,media:false,depth:par.depth+(TRANSP.has(tag)?0:1),real:!TRANSP.has(tag)};
        const push=()=>{ if(!isVoid) stack.push(fr); };
        if(TRANSP.has(tag)){ push(); return full; }
        if(MEDIA.has(tag)){ par.media=true; for(let i=stack.length-1;i>0&&!stack[i].real;i--) stack[i-1].media=true; }
        const sm=at.match(/(\s)style="([^"]*)"/); const ds=sm?decls(sm[2]):[]; const get=p=>{ const d=ds.find(x=>x[0]===p); return d?d[1]:null; };
        const setD=(p,v)=>{ const d=ds.find(x=>x[0]===p); if(d) d[1]=v; else ds.push([p,v]); };
        const rebuild=()=>{ const s=ds.map(d=>d[1]===null?d[0]:d[0]+':'+d[1]).join(';')+';'; if(sm) return at.replace(sm[0],sm[1]+'style="'+s+'"'); return at+' style="'+s+'"'; };
        const ownCol=get('color');
        const keepHere=inKeep(ln)||par.surf==='keep'||MEDIA.has(tag);
        if(par.svg){ // inne i svg
          if(par.svg==='icon'&&LIGHT.has(par.surf)&&!inKeep(ln)){ let na=at.replace(/\s(stroke|fill)="([^"]*)"/g,(f,p,v)=>{ const n=mapSvg(v); if(n){ st('svgattr'); return ' '+p+'="'+n+'"'; } return f; });
            if(tag==='use'){ const h=at.match(/href="([^"]*)"/); if(h) log.push(ln+' USE '+h[1]); }
            push(); return '<'+tag+na+'>'; }
          push(); return full; }
        if(tag==='svg'){ const w=px((at.match(/\swidth="([^"]*)"/)||[])[1])??px(get('width')), h=px((at.match(/\sheight="([^"]*)"/)||[])[1])??px(get('height'));
          const icon=(w!==null&&h!==null&&w<=34&&h<=34); fr.svg=icon?'icon':'ill';
          if(keepHere||!LIGHT.has(par.surf)){ fr.surf=par.surf==='keep'||inKeep(ln)?'keep':par.surf; push(); return full; }
          let na=at; if(icon){ na=at.replace(/\s(stroke|fill)="([^"]*)"/g,(f,p,v)=>{ const n=mapSvg(v); if(n){ st('svgattr'); return ' '+p+'="'+n+'"'; } return f; }); }
          else if(/\sstroke="(#FFFFFF|#FFF|#F5F3EF)"/i.test(at)) log.push(ln+' SVG-STOR hvit strek w='+w+' h='+h);
          push(); return '<'+tag+na+'>'; }
        if(keepHere){ fr.surf='keep';
          if(LIGHT.has(par.surf)&&!ownCol&&par.colOrig!==par.colEff&&!MEDIA.has(tag)){ setD('color',par.colOrig); st('farge-tilbake'); fr.colEff=par.colOrig; push(); return '<'+tag+rebuild()+'>'; }
          if(ownCol){ fr.colOrig=ownCol; fr.colEff=ownCol; } else fr.colEff=fr.colOrig; push(); return full; }
        const fw=get('font-weight'); if(fw){ const n=parseInt(fw,10); if(!isNaN(n)) fr.bold=n>=700; else if(/bold/.test(fw)) fr.bold=true; }
        if(!LIGHT.has(par.surf)){ // mørk/ukjent sone: bare hull-flater kan åpne lys sone
          const bg0=get('background')||get('background-color'); if(bg0&&/\{\{/.test(bg0)){ const nm=(bg0.match(/\{\{\s*([^}]*?)\s*\}\}/)||[])[1]; if(holeSurf[nm]){ fr.surf=holeSurf[nm]; } }
          if(!LIGHT.has(fr.surf)){ if(ownCol){ fr.colOrig=ownCol; fr.colEff=ownCol; } push(); return full; } }
        const bgP=get('background')!==null?'background':(get('background-color')!==null?'background-color':(get('background-image')!==null?'background-image':null));
        const bgV=bgP?get(bgP):null; const k=bgV?bgKind(bgV):null;
        const w=px(get('width')), h=px(get('height')), pos=get('position'), inset=get('inset'), rad=get('border-radius')||'';
        const hasBorder=ds.some(d=>d[0]==='border'&&d[1]&&!/^(0|none)/.test(d[1])), hasSh=get('box-shadow')!==null;
        const pad=get('padding'); let padV=null; if(pad){ const pp=pad.split(/\s+/).map(px); if(pp[0]!==null) padV=pp[0]; }
        const small=(w!==null&&h!==null&&w<=72&&h<=72)||(h!==null&&h<=44&&(w===null||w<=140))||/999px|50%/.test(rad)||(padV!==null&&padV<=6&&(w===null||w<200));
        const abs=pos==='absolute'||pos==='fixed'; const screenLike=(abs&&(inset==='0'||inset==='0px'||(get('left')==='0'&&get('right')==='0')||(get('left')==='0px'&&get('right')==='0px')))||(w!==null&&w>=300)||(h!==null&&h>=300)||get('width')==='100%';
        const mediaAbs=abs&&par.media&&!screenLike;
        const ring='0 0 0 1px '+P.kantF; let bgNew=null, shNew; let surf=fr.surf; const P0=par.surf;
        if(k){ st('bg:'+k);
          if(k==='glass'){ if(mediaAbs){ surf='keep'; log.push(ln+' MEDIA-KEEP glass'); } else if(P0==='ull'){ bgNew=P.hvit; surf='hvit'; shNew=small?(hasBorder?'none':ring):(hasBorder?P.kort:ring+','+P.kort); } else if(P0==='dis'){ bgNew=P.hvit; surf='hvit'; shNew=ring; } else { bgNew=P.dis; surf='dis'; shNew='none'; } }
          else if(k==='morkglass'){ if(mediaAbs){ surf='keep'; log.push(ln+' MEDIA-KEEP mørkglass'); } else if(abs&&screenLike){ log.push(ln+' SCRIM latt stå: '+bgV.slice(0,60)); } else { bgNew=P0==='ull'?P.disUll:P.dis; surf='dis'; shNew='none'; } }
          else if(k==='mintglass'){ bgNew=P.mintdis; surf='mintdis'; shNew='none'; }
          else if(k==='glodglass'){ bgNew=P.gloddis; surf='gloddis'; shNew='none'; }
          else if(k==='gullglass'){ bgNew=P.gulldis; surf='gulldis'; shNew='none'; }
          else if(k==='fjord'){ const circ=/50%/.test(rad)&&w!==null&&w<=30;
            if(screenLike&&!(h!==null&&h<=64)){ bgNew=P.ull; surf='ull'; if(hasSh) shNew=P.ark; log.push(ln+' FJORD→ull '+(w||'')+'x'+(h||'')); }
            else if(!circ&&w!==null&&h!==null&&w<=64&&h<=64){ if(P0==='ull'){ bgNew=P.hvit; shNew=ring; } else { bgNew=P.dis; shNew='none'; } surf='dis'; st('fjordflis'); }
            else { surf='keep'; log.push(ln+' FJORD-KEEP '+(w||'')+'x'+(h||'')+' '+bgV.slice(0,50)); } }
          else if(k==='fjordfade'){ bgNew=mapFade(bgV); log.push(ln+' FJORDFADE→ull'); }
          else if(k==='glod'||k==='gull'||k==='annet'||k==='media'||k==='fade'){ surf='keep'; if(k==='fade'&&!(w!==null&&h!==null)) log.push(ln+' FADE-KEEP '+bgV.slice(0,60)); if(k==='annet'&&!(w!==null&&w<=24)) log.push(ln+' ANNET-KEEP '+(w||'')+'x'+(h||'')+' '+bgV.slice(0,60)); }
          else if(k==='lys'||k==='lysalfa'){ surf='hvit'; }
          else if(k==='hole'){ const nm=(bgV.match(/\{\{\s*([^}]*?)\s*\}\}/)||[])[1]; surf=holeSurf[nm]||'hvit'; log.push(ln+' HULL bg {{'+nm+'}} → '+surf+(ownCol?' c:'+ownCol:'')); }
        }
        fr.surf=surf;
        if(surf==='keep'){ if(!ownCol&&par.colOrig!==par.colEff&&(k==='glod'||k==='gull'||k==='fjord'||k==='hole'||k==='glass'||k==='morkglass')){ setD('color',par.colOrig); st('farge-tilbake'); fr.colEff=par.colOrig; push(); return '<'+tag+rebuild()+'>'; }
          if(ownCol){ fr.colOrig=ownCol; fr.colEff=ownCol; } else fr.colEff=fr.colOrig; push(); return full; }
        let ch=false;
        if(bgNew){ setD(bgP,bgNew); ch=true; }
        if(shNew!==undefined){ if(hasSh){ const sv=get('box-shadow'); if(/\{\{/.test(sv)) log.push(ln+' HULL skygge '+sv.slice(0,60)); else { setD('box-shadow',shNew); ch=true; } } else if(shNew!=='none'){ setD('box-shadow',shNew); ch=true; } }
        if(ownCol){ fr.colOrig=ownCol; const n=mapText(ownCol,fr.bold); if(n){ setD('color',n); fr.colEff=n; ch=true; st('tekst'); } else { fr.colEff=ownCol; if(/\{\{/.test(ownCol)) log.push(ln+' HULL farge '+ownCol); } }
        else if(par===base||(par.depth===0)){ const c=parseC(par.colEff); if(c&&kind(c)==='white'){ setD('color',P.brod); fr.colEff=P.brod; ch=true; st('grunnfarge'); } }
        if(get('text-shadow')!==null&&fr.colEff!==fr.colOrig&&!/none/.test(get('text-shadow'))){ setD('text-shadow','none'); ch=true; st('tekstskygge'); }
        for(const d of ds){ const p=d[0], v=d[1]; if(v===null) continue;
          if(/^(border|border-top|border-bottom|border-left|border-right|border-color|outline)$/.test(p)){ const n=mapBorder(p,v); if(n){ d[1]=n; ch=true; st('kant'); } else if(/\{\{/.test(v)) log.push(ln+' HULL '+p+' '+v.slice(0,50)); }
          else if(p==='-webkit-text-fill-color'||p==='caret-color'){ const n=mapText(v,fr.bold); if(n){ d[1]=n; ch=true; } }
          else if(p==='stroke'||p==='fill'){ const n=mapSvg(v); if(n){ d[1]=n; ch=true; } } }
        let na=ch?rebuild():at;
        na=na.replace(/\sstyle-(hover|active|focus|before|after)="([^"]*)"/g,(f,ps,sv)=>{ log.push(ln+' PSEUDO '+ps+': '+sv.slice(0,80)); return f; });
        push(); return '<'+tag+na+'>'; });
      L[ln-1]=out; }
  }
  return {log,stats}; }

function outline(L,a,b,maxLen){ const out=[]; maxLen=maxLen||520;
  for(let i=a-1;i<b;i++){ const l=L[i]; const ind=l.match(/^\s*/)[0].length; let s='';
    const re=/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>|([^<]+)/g; let m;
    while((m=re.exec(l))){ if(m[4]!==undefined){ const tx=m[4].trim(); if(tx) s+=' “'+tx.slice(0,24)+'”'; continue; } if(m[1]) continue;
      const tag=m[2], at=m[3]; if(/^(path|rect|circle|ellipse|line|polyline|polygon|g|stop|linearGradient|radialGradient|defs|animate|animateTransform|clipPath|mask|filter|feGaussianBlur|tspan|text)$/.test(tag)) continue;
      let info=''; const sm=at.match(/\sstyle="([^"]*)"/);
      if(tag==='sc-if'||tag==='sc-for'){ const v=at.match(/(?:value|list)="\{\{\s*([^}]*?)\s*\}\}"/); s+=' <'+tag+' '+(v?v[1]:'')+'>'; continue; }
      if(tag==='use'){ const h=at.match(/href="([^"]*)"/); s+=' <use '+(h?h[1]:'')+'>'; continue; }
      let tiny=false;
      if(sm){ const ds=decls(sm[1]); const keep=[]; let w=null,h=null; for(const [p,v] of ds){ if(v===null) continue; if(/^(background|background-color|color|border|border-top|border-bottom|box-shadow)$/.test(p)) keep.push((p==='background'?'bg':p==='box-shadow'?'sh':p==='color'?'c':p==='border'?'bd':p)+':'+v.slice(0,p==='box-shadow'?34:64)); else if(p==='position'&&v!=='relative') keep.push(v.slice(0,3)); else if(p==='inset') keep.push('in:'+v); else if(p==='width'){ w=px(v); keep.push('w:'+v.slice(0,12)); } else if(p==='height'){ h=px(v); keep.push('h:'+v.slice(0,12)); } }
        if(w!==null&&h!==null&&w<=12&&h<=12) tiny=true; info=keep.join('; '); }
      const sl=at.match(/data-screen-label="([^"]*)"/); if(sl) info='['+sl[1]+'] '+info;
      const dd=at.match(/\s(data-[a-z]+)(?:="[^"]*")?/); if(dd&&!sl&&dd[1]!=='data-screen-label') info=dd[1]+' '+info;
      const st2=at.match(/stroke="(#[0-9A-Fa-f]{3,8})"/); if(tag==='svg'&&st2) info+=' stroke='+st2[1];
      if(tiny) continue;
      if(info||tag==='img'||tag==='svg'||tag==='dc-import'||tag==='image-slot') s+=' <'+tag+(info?' '+info:'')+'>'; }
    if(s) out.push((i+1)+' '+'·'.repeat(Math.min(ind/2|0,10))+s.slice(0,maxLen)); }
  return out.join('\n'); }

// Logikk-oversetter: fargeliteraler i JS-linjer, styrt av nøkkelnavn. Rapporterer alt.
function logikk(L, ranges, opts){ opts=opts||{}; const log=[]; const hvit=opts.hvit||'tittel';
  const nm=(v)=>{ const m=String(v).match(/--lys-([a-z-]+)/); return m?m[1]:null; };
  const COLLIT=/^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|(?:repeating-)?(?:linear|radial|conic)-gradient\(.*\)|\d[^']*px[^']*(?:#|rgba?\()[^']*|inset [^']*|\d(?:\.\d+)?px (?:solid|dashed) [^']*)$/;
  const catOf=(key)=>{ const k=key.split('.').pop();
    if(/(Fill|fill|ikC|IkC|strek|Strek|hjStroke)$/.test(k)) return 'svg';
    if(/(^|[a-z])(sh|Sh|glow|Glow|glod|Glod|skygge|Skygge)$/.test(k)) return 'sh';
    if(/(bd|Bd|kant|Kant|ring|Ring|skille|Skille)$/.test(k)) return 'bd';
    if(/(bg|Bg|tile|Tile|fyll|Fyll|spor|Spor)$/.test(k)) return 'bg';
    if(/^(c|fg|ink|tc|farge)$|[a-z](C|Fg|Farge|Tc)$/.test(k)) return 'tx';
    return null; };
  for(const R of ranges){ const skip=R.skip||[]; for(let ln=R.from;ln<=R.to;ln++){ if(skip.some(s=>ln>=s[0]&&ln<=s[1])) continue; const line=L[ln-1]; let out='', last=0; const re=/'((?:[^'\\]|\\.)*)'/g; let m;
    while((m=re.exec(line))){ const s=m[1]; if(!COLLIT.test(s)||/var\(--lys/.test(s)) continue; const st=m.index, en=st+m[0].length;
      const after=line.slice(en,en+12), before=line.slice(Math.max(0,st-6),st); if(/^\s*(===|!==|==|\.test|\.indexOf|\])/.test(after)||/(===|!==|==)\s*$/.test(before)) continue;
      let d=0,i=st-1; for(;i>=0;i--){ const ch=line[i]; if(ch===')'||ch===']'&&0) d++; else if(ch==='('){ if(d===0) break; d--; } else if(d===0&&(ch===','||ch==='{'||ch==='['||ch===';')) break; }
      const seg=line.slice(i+1,st); const km=seg.match(/^\s*(?:\.\.\.\(?)?(?:const |let |var )?([\w$.]+)\s*(?::|=(?!=))/); const key=km?km[1]:''; const cat=opts.cat&&opts.cat[key]!==undefined?opts.cat[key]:(key?catOf(key):null);
      let rep=null;
      if(cat==='tx'||cat==='svg'){ let n=null; if(cat==='svg'){ const v=mapSvg(s); if(v) n=v==='#1E4F5C'||/^rgba\(30,79,92/.test(v)?'fjord':v==='#0B6B57'||/^rgba\(11,107,87/.test(v)?'mint-tekst':v==='#A63A12'?'glod-tekst':null; if(!n){ const t=mapText(s,true); if(t&&/gull/.test(t)) n='gull-tekst'; } }
        else { const t=mapText(s,true); n=t?nm(t):null; if(n==='tittel') n=hvit; }
        if(n) rep="this.lys('"+n+"')"; }
      else if(cat==='bd'){ let ch=false; const v=s.replace(COLRE,tok=>{ const c=parseC(tok); if(!c) return tok; const k=kind(c); if(k==='white'&&c.a<.62){ ch=true; return /solid|dashed/.test(s)&&/skille|Skille/.test(key)?P.skille:P.kantF; } if(c.a<.95){ if(k==='mint'){ ch=true; return 'rgba(11,107,87,'+(c.a>=.6?.4:.25)+')'; } if(k==='orange'||(c.r>=235&&c.g>=120&&c.b>=60&&c.r-c.b>=40&&k!=='gold')){ ch=true; return 'rgba(166,58,18,.25)'; } if(k==='gold'){ ch=true; return 'rgba(74,48,10,.2)'; } } return tok; }); if(ch) rep="'"+v+"'"; }
      else if(cat==='bg'){ const k=bgKind(s); const kort=/(^|\.)bg$|kortBg|radBg|KortBg/.test(key)||(opts.kort||[]).includes(key); const v=k==='glass'?(kort?P.hvit:P.dis):k==='mintglass'?P.mintdis:k==='glodglass'?P.gloddis:k==='gullglass'?P.gulldis:k==='morkglass'?P.dis:k==='fjordtint'?P.disUll:null; if(v) rep="'"+v+"'"; }
      else if(cat==='sh'){ const dark=(s.match(COLRE)||[]).map(parseC).filter(Boolean).some(c=>{const k=kind(c);return (k==='dark'||k==='fjord')&&c.a>.3;}); const wh=/inset[^,]*rgba\(255,255,255/.test(s); if(dark||wh){ const drop=s.split(/,(?![^(]*\))/).some(p=>!/inset/.test(p)&&/rgba\((?:0|3|4|6|8|15),/.test(p)&&/\s(1[2-9]|[2-9]\d)px\s/.test(' '+p+' ')); rep=drop?"'"+P.kort+"'":"'none'"; } }
      else { log.push(ln+' ? '+(key||'(ingen nøkkel)')+': '+s.slice(0,60)); continue; }
      if(rep){ out+=line.slice(last,st)+rep; last=en; log.push(ln+' '+key+': '+s.slice(0,44)+' → '+rep.replace(/var\(--lys-|this\.lys\(/g,'').slice(0,34)); } }
    if(last){ L[ln-1]=out+line.slice(last); } } }
  return log; }
function metoder(L, re){ const o=[]; for(let i=11320;i<L.length;i++){ const m=L[i].match(/^  ([A-Za-z_$][\w$]*)\(([^)]*)\) \{/); if(m&&(!re||re.test(m[1]))) o.push([m[1],i+1]); } return o; }
return {lys,outline,P,bgKind,mapText,parseC,kind,decls,logikk,metoder};
