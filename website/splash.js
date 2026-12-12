/* Ærend nettside — load-in splash (samme animasjon som app-prototypen, med dugnad-slagord).
   Glatt: entré-animasjonen GATES til React har rendret (#root har barn) så Babel-transpilering
   ikke hakker animasjonen. Kan spilles på nytt via window.aeSplash() — brukes både ved sidelast
   og når man går inn på en klubbs landingsside. */
(function () {
  var css = [
    '.aesp{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;',
      'background:linear-gradient(165deg,#1B3A5C 0%,#16304F 52%,#0F1E2E 100%);animation:aesp-fade 280ms ease both}',
    '.aesp.out{animation:aesp-out 420ms ease forwards;pointer-events:none}',
    '@keyframes aesp-fade{from{opacity:0}to{opacity:1}}',
    '@keyframes aesp-out{to{opacity:0;visibility:hidden}}',
    '.aesp-mark{position:relative;width:232px;height:72px;display:grid;place-items:center;overflow:visible}',
    '.aesp-mark img{width:232px;height:72px;display:block;object-fit:contain;filter:none;position:relative;z-index:2}',
    '.aesp-mark .lift,.aesp-mark .glow{position:absolute;left:50%;top:50%;width:232px;height:72px;margin:-36px 0 0 -116px;pointer-events:none;',
      'background:url(website/assets/reen-logo-white.svg) center/contain no-repeat}',
    '.aesp-mark .lift{z-index:1;filter:brightness(0) blur(13px);opacity:.6;transform:translateY(16px) scale(1.02)}',
    '.aesp-mark .glow{z-index:0;filter:blur(22px) saturate(1.3);opacity:.3;transform:translateY(6px) scale(1.08)}',
    /* base = skjult; animeres bare når .play er satt (etter at React er klar) */
    '.aesp-mark .badge{transform:scale(.62);opacity:0}',
    '.aesp-mark .shinebox{position:absolute;inset:0;overflow:hidden;z-index:3;pointer-events:none}',
    '.aesp-mark .shine{position:absolute;top:0;bottom:0;left:0;width:58%;pointer-events:none;opacity:0;',
      'background:linear-gradient(100deg,transparent 18%,rgba(255,255,255,.72) 50%,transparent 82%);transform:translateX(-190%) skewX(-14deg)}',
    '.aesp-word{display:flex;flex-direction:column;align-items:center;gap:7px;opacity:0;transform:translateY(12px)}',
    /* Slagordet er merkets stemme og settes i logoens vekt — samme optiske bredde
       som ordmerket over, med klubbkassen i korall som i markedsføringspakken. */
    '.aesp-slogan{margin:0;text-align:center;font-size:29px;font-weight:800;line-height:1.16;letter-spacing:-.025em;color:#fff;text-wrap:balance;max-width:280px}',
    '.aesp-slogan em{font-style:normal;color:#F0866F}',
    /* Linjene avdekkes fra venstre, som skriving — fit-content og sentrert, så
       avdekkingen følger bokstavene og ikke boksen. */
    '.aesp-slogan .ln{display:block;width:fit-content;margin:0 auto;clip-path:inset(0 100% 0 0)}',
    '.aesp.play .aesp-slogan .ln{animation:aesp-type .42s cubic-bezier(.33,1,.68,1) both}',
    '.aesp.play .aesp-slogan .ln:nth-child(1){animation-delay:.64s}',
    '.aesp.play .aesp-slogan .ln:nth-child(2){animation-delay:.92s}',
    '@keyframes aesp-type{to{clip-path:inset(0 -2px 0 0)}}',
    '.aesp-by{display:flex;align-items:center;gap:7px;opacity:0;transform:translateY(10px)}',
    '.aesp-by svg{width:19px;height:19px;display:block;border-radius:5px;flex-shrink:0}',
    '.aesp-by .t{font-size:12.5px;font-weight:700;letter-spacing:.01em;color:rgba(255,255,255,.66)}',
    '.aesp-by .t b{font-weight:800;color:#b69ee8}',
    '.aesp-dots{position:absolute;bottom:70px;display:flex;gap:7px;opacity:0}',
    '.aesp-dots span{width:7px;height:7px;border-radius:50%;background:#E86657;box-shadow:0 0 12px rgba(232,102,87,.6)}',
    '.aesp-mark .pulse{display:none}',
    /* play */
    '.aesp.play .badge{animation:aesp-pop 680ms cubic-bezier(.34,1.56,.64,1) both}',
    '.aesp.play .shine{animation:aesp-shine 1150ms cubic-bezier(.4,0,.2,1) .52s both}',
    '.aesp.play .aesp-word{animation:aesp-rise 540ms cubic-bezier(.22,1,.36,1) .58s both}',
    '.aesp.play .aesp-by{animation:aesp-rise 500ms cubic-bezier(.22,1,.36,1) .92s both}',
    '.aesp.play .aesp-dots{animation:aesp-rise 400ms ease 1.25s both}',
    '.aesp.play .aesp-dots span{animation:aesp-bounce 1s ease-in-out infinite}',
    '.aesp.play .aesp-dots span:nth-child(2){animation-delay:.15s}.aesp.play .aesp-dots span:nth-child(3){animation-delay:.3s}',
    '.aesp.play .pulse{animation:aesp-pulse 1.6s ease-out .75s infinite}',
    '.aesp-word .wm{font-size:31px;font-weight:800;letter-spacing:-0.035em;color:#fff;text-shadow:0 2px 10px rgba(8,20,36,.5)}',
    '.aesp-word .tag{font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#E86657}',
    '@keyframes aesp-pop{from{transform:scale(.62);opacity:0}to{transform:scale(1);opacity:1}}',
    '@keyframes aesp-shine{from{opacity:1;transform:translateX(-190%) skewX(-14deg)}to{opacity:1;transform:translateX(230%) skewX(-14deg)}}',
    '@keyframes aesp-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}',
    '@keyframes aesp-bounce{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-5px);opacity:1}}',
    '@keyframes aesp-pulse{0%{transform:scale(1);opacity:.45}100%{transform:scale(1.5);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){',
      '.aesp,.aesp .badge,.aesp .shine,.aesp-word,.aesp-by,.aesp-dots,.aesp .pulse{animation:none!important;opacity:1!important;transform:none!important}',
      '.aesp-slogan .ln{animation:none!important;clip-path:none!important}',
      '.aesp .shine{opacity:0!important}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var MARKUP =
    '<div class="aesp-mark">' +
      '<div class="glow"></div>' +
      '<div class="lift"></div>' +
      '<div class="pulse"></div>' +
      '<img class="badge" src="website/assets/reen-logo-white.svg" alt="">' +
      '<div class="shinebox"><div class="shine"></div></div>' +
    '</div>' +
    '<div class="aesp-word"><p class="aesp-slogan"><span class="ln">Fra handlekurv</span><span class="ln">til <em>klubbkasse</em>.</span></p></div>' +
    '<div class="aesp-by">' +
      '<svg viewBox="0 0 176 176" fill="none">' +
        '<defs><linearGradient id="aesp-by-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0" stop-color="#b69ee8"></stop><stop offset="0.55" stop-color="#7f5fc4"></stop><stop offset="1" stop-color="#6b4fa8"></stop>' +
        '</linearGradient></defs>' +
        '<path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#aesp-by-sq)"></path>' +
        '<path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" stroke-width="12.5709" stroke-linecap="round" stroke-linejoin="round"></path>' +
        '<path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" stroke-width="12.5709" stroke-linecap="round" stroke-linejoin="round"></path>' +
        '<path d="M55.2402 91.7812H138.325" stroke="#fff" stroke-width="12.5709" stroke-linecap="round" stroke-linejoin="round"></path>' +
        '<path d="M108.006 45.2375H138.325" stroke="#fff" stroke-width="12.5709" stroke-linecap="round" stroke-linejoin="round"></path>' +
        '<path d="M108.006 130.625H138.325" stroke="#fff" stroke-width="12.5709" stroke-linecap="round" stroke-linejoin="round"></path>' +
      '</svg>' +
      '<span class="t">utviklet av <b>Ærend</b></span>' +
    '</div>' +
    '<div class="aesp-dots"><span></span><span></span><span></span></div>';

  var busy = false;

  function play(opts) {
    if (busy || !document.body) return;
    busy = true;
    opts = opts || {};
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var splash = document.createElement('div');
    splash.className = 'aesp';
    splash.setAttribute('aria-hidden', 'true');
    splash.innerHTML = MARKUP;
    document.body.appendChild(splash);

    var left = false;
    function leave() {
      if (left) return; left = true;
      splash.classList.add('out');
      setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); busy = false; }, 440);
    }
    splash.addEventListener('click', leave);

    function start() {
      // tving en style-flush så base-tilstanden (opacity:0, scale) registreres før .play —
      // ellers starter aldri animasjonene ved replay og alt blir stående usynlig
      void splash.offsetWidth;
      // avslutningen MÅ ligge utenfor rAF: rAF fyrer ikke i skjult fane, og da ville
      // overlegget blitt liggende og svelge alle klikk på siden
      setTimeout(leave, reduce ? 600 : 2500);
      requestAnimationFrame(function () { splash.classList.add('play'); });
    }

    if (reduce) { start(); return; }

    if (opts.waitRoot) {
      // vent til React har rendret (Babel ferdig) → animasjonen blir glatt
      var tries = 0;
      (function poll() {
        var root = document.getElementById('root');
        if ((root && root.children.length > 0) || tries > 90) { setTimeout(start, 90); }
        else { tries++; setTimeout(poll, 45); }
      })();
    } else {
      setTimeout(start, 70);
    }
  }

  window.aeSplash = function (opts) { play(opts); };

  function init() { play({ waitRoot: true }); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
