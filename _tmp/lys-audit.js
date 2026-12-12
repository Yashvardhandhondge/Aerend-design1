// Hjelpere for kontroll av «Ærend Kunde Lys» (brukes bare under arbeid, lastes ikke av appen)
(function(){
  const A = () => window.__aeKBLive;
  window.__setup = () => { const a=A(); a.vkPaa=()=>false; a.gKan=()=>false; try{a.rtStopp();a.cmLukk();}catch(e){} a.setState({onbFerdig:true,splash:false,vkDialog:false}); setTimeout(window.__fit,500); };
  window.__fit = (z) => { z=z||0.6; const T=document.querySelector('[data-tlf]'); document.body.style.zoom=String(z); const r=T.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top*z - 6); };
  window.__sk = (n) => { const T=document.querySelector('[data-tlf]'); const s=[...T.querySelectorAll('*')].filter(d=>{const c=getComputedStyle(d);return (c.overflowY==='auto'||c.overflowY==='scroll')&&d.scrollHeight>d.clientHeight+40&&d.getClientRects().length;}); s.forEach(x=>{ [...x.children].forEach(c=>{ c.style.translate = n? ('0 -'+n+'px') : ''; }); }); return s.length; };
  const parse = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if(!m) return null; const p = m[1].split(/[, \/]+/).filter(Boolean).map(parseFloat); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; };
  const lum = c => { const f=v=>{v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4);}; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const over = (top, bot) => ({ r: top.r*top.a + bot.r*(1-top.a), g: top.g*top.a + bot.g*(1-top.a), b: top.b*top.a + bot.b*(1-top.a), a: 1 });
  const hex = c => '#'+[c.r,c.g,c.b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  function bgOf(el, T){ const layers=[]; let media=false; let e=el;
    while(e && e!==document.body){ const cs=getComputedStyle(e); const bi=cs.backgroundImage; let done=null;
      if(bi && bi!=='none'){ if(/url\(/.test(bi)) { media=true; break; } let dd=0,cur='',lay=[]; for(const ch of bi){ if(ch==='(')dd++; if(ch===')')dd--; if(ch===','&&dd===0){lay.push(cur);cur='';} else cur+=ch; } lay.push(cur); const last=lay[lay.length-1]; const cols=(last.match(/rgba?\([^)]+\)/g)||[]).map(parse).filter(Boolean); if(cols.length){ const lin=/linear-gradient/.test(last); const use=lin?cols:cols.filter(c=>c.a>.5); if(use.length){ const avg={r:0,g:0,b:0,a:0}; use.forEach(c=>{avg.r+=c.r;avg.g+=c.g;avg.b+=c.b;avg.a+=c.a;}); avg.r/=use.length;avg.g/=use.length;avg.b/=use.length;avg.a/=use.length; if(avg.a>=.9) done=avg; else if(avg.a>.02) layers.push(avg); } } }
      if(!done){ const c=parse(cs.backgroundColor); if(c&&c.a>0){ if(c.a>=.9) done=c; else layers.push(c); } }
      if(done){ let b=done; b.a=1; for(let i=layers.length-1;i>=0;i--) b=over(layers[i],b); return {c:b, el:e}; }
      if(e===T) break; e=e.parentElement; }
    if(media) return {media:true};
    let b={r:19,g:38,b:51,a:1}; for(let i=layers.length-1;i>=0;i--) b=over(layers[i],b); return {c:b, el:T}; }
  const opac = el => { let o=1, e=el; while(e&&e!==document.body){ const cs=getComputedStyle(e); o*=parseFloat(cs.opacity); if(cs.visibility==='hidden'||cs.display==='none') return 0; e=e.parentElement; } return o; };
  const hint = el => { let e=el, h=[]; while(e&&e!==document.body&&h.length<2){ const a=e.getAttribute&&(e.getAttribute('data-screen-label')||e.getAttribute('data-arkmork')!==null&&'arkmork'||e.getAttribute('data-arklys')!==null&&'arklys'); if(a) h.push(a); e=e.parentElement; } return h.join('<'); };
  window.__audit = (label, opt) => { opt=opt||{}; const T=document.querySelector('[data-tlf]'); const out=[], seen=new Set(); const tr=T.getBoundingClientRect();
    const w=document.createTreeWalker(T, NodeFilter.SHOW_TEXT); let n;
    while((n=w.nextNode())){ const tx=n.nodeValue.trim(); if(!tx) continue; const el=n.parentElement; if(!el||!el.getClientRects().length) continue; if(el.closest('svg,script,style')) continue;
      const r=el.getBoundingClientRect(); if(r.width<2||r.height<2) continue; if(r.right<tr.left||r.left>tr.right) continue; if(opac(el)<.2) continue;
      const cs=getComputedStyle(el); const c=parse(cs.color); if(!c) continue; const bg=bgOf(el,T); if(bg.media) continue;
      const fg=over({r:c.r,g:c.g,b:c.b,a:c.a},bg.c); const L1=lum(fg), L2=lum(bg.c); const ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
      const lightBg=L2>.5; const bad = lightBg && (ratio<(opt.min||2.7) || lum(c)>.45);
      if(bad){ const k=tx.slice(0,18)+hex(fg)+hex(bg.c); if(seen.has(k)) continue; seen.add(k); out.push('“'+tx.slice(0,26)+'” c='+hex(c)+(c.a<1?'/'+c.a:'')+' bg='+hex(bg.c)+' '+ratio.toFixed(1)+' ['+hint(el)+']'); } }
    // ikoner
    T.querySelectorAll('svg').forEach(s=>{ const r=s.getBoundingClientRect(); if(!r.width||r.width/ (parseFloat(document.body.style.zoom)||1) >36||r.right<tr.left||r.left>tr.right||opac(s)<.2) return; const p=s.querySelector('path,circle,rect,line,polyline,use')||s; const cs=getComputedStyle(p); let col=parse(cs.stroke); if(!col||col.a===0) col=parse(cs.fill); if(!col||col.a===0) return; const bg=bgOf(s.parentElement,T); if(bg.media) return; const fg=over(col,bg.c); const L1=lum(fg), L2=lum(bg.c); const ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
      if(L2>.5&&(ratio<1.7||lum(col)>.45)){ const k='svg'+hex(fg)+hex(bg.c)+hint(s); if(seen.has(k)) return; seen.add(k); out.push('IKON c='+hex(col)+' bg='+hex(bg.c)+' '+ratio.toFixed(1)+' nær “'+((s.parentElement.textContent||'').trim().slice(0,22))+'” ['+hint(s)+']'); } });
    // glass rett på lyst
    T.querySelectorAll('*').forEach(e=>{ if(!e.getClientRects().length||e.closest('svg')) return; const cs=getComputedStyle(e); let g=null; const c=parse(cs.backgroundColor); if(c&&c.a>.03&&c.a<=.42&&c.r>235&&c.g>235&&c.b>235) g=c; const bi=cs.backgroundImage; if(!g&&bi&&/^linear-gradient/.test(bi)){ const cols=(bi.match(/rgba?\([^)]+\)/g)||[]).map(parse).filter(Boolean); if(cols.length&&cols.every(x=>x.r>235&&x.g>235&&x.b>235&&x.a>.03&&x.a<=.42)) g=cols[0]; }
      if(!g) return; const r=e.getBoundingClientRect(); if(r.width<14||r.height<14||r.right<tr.left||r.left>tr.right||opac(e)<.2) return; const bg=bgOf(e.parentElement,T); if(bg.media) return; if(lum(bg.c)>.6){ const k='gl'+Math.round(r.width)+hint(e)+(e.textContent||'').trim().slice(0,12); if(seen.has(k)) return; seen.add(k); out.push('GLASS på lyst '+Math.round(r.width/(parseFloat(document.body.style.zoom)||1))+'px bg='+hex(bg.c)+' “'+((e.textContent||'').trim().slice(0,22))+'” ['+hint(e)+']'); } });
    console.log('[AUDIT '+label+'] '+out.length+' funn'); out.slice(0,opt.max||40).forEach(x=>console.log('  · '+x)); return out.length; };
})();
