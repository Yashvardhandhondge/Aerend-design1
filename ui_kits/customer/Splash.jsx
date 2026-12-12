/* Customer — animated splash (Æ mark draws in, then → login).
   markSrc/word/tag/by lar white-label-apper (Reen Dugnad) bruke sitt eget merke
   uten å endre standard-Ærend-splashen som de andre prototypene deler. */
function CustomerSplash({ onDone, markSrc, wide, word, tag, by }) {
  const [out, setOut] = React.useState(false);
  React.useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 700 : 2300;
    const t1 = setTimeout(() => setOut(true), hold);
    const t2 = setTimeout(onDone, hold + 420);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return (
    <div className={"sp" + (out ? " out" : "")} onClick={() => { setOut(true); setTimeout(onDone, 380); }}>
      <div className="sp-stage">
      <div className={"sp-mark" + (wide ? " sp-mark--wide" : "")}>
        <div className="pulse"></div>
        {markSrc ? <img className="sp-mark-img" src={markSrc} alt="" /> : (
        <svg viewBox="0 0 176 176" fill="none">
          <defs>
            <linearGradient id="aesp-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#b69ee8" />
              <stop offset="0.55" stopColor="#7f5fc4" />
              <stop offset="1" stopColor="#6b4fa8" />
            </linearGradient>
            <linearGradient id="aesp-gloss" x1="88" y1="0" x2="88" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="sq" d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#aesp-sq)" />
          <path className="gloss" d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V92H176V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#aesp-gloss)" />
          <path className="stroke s1" d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
          <path className="stroke s2" d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
          <path className="stroke s3" d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
          <path className="stroke s4" d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
          <path className="stroke s5" d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        )}
      </div>
      <div className="sp-word">
        {word !== null && <span className="wm">{word || "ærend"}</span>}
        <span className="tag">{tag || "Hver bestilling støtter laget"}</span>
        {by && (
        <div className="sp-by">
          <svg viewBox="0 0 176 176" fill="none" aria-hidden="true">
            <defs><linearGradient id="sp-by-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#b69ee8" /><stop offset="0.55" stopColor="#7f5fc4" /><stop offset="1" stopColor="#6b4fa8" />
            </linearGradient></defs>
            <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#sp-by-sq)" />
            <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>et konsept av <strong>Ærend</strong></span>
        </div>
        )}
      </div>
      </div>
      <div className="sp-dots"><span></span><span></span><span></span></div>
    </div>
  );
}
window.CustomerSplash = CustomerSplash;
