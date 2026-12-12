/* Customer — Ærend AI (recommendations + ask) */
function CustomerAI({ onBack, onOpenStore }) {
  const stores = [
    { nm: "Forstandsby Store", rating: "4,9" },
    { nm: "Sushi no Midori", rating: "4,8" },
    { nm: "Shakaraku Joy", rating: "4,8" },
    { nm: "Pizza Forno", rating: "4,7" },
  ];
  const qs = [
    "Hvor kan jeg kjøpe de billigste solbrillene?",
    "Hvor lenge har restauranter i Bergen åpent?",
    "Finn vegansk lunsj under 150 kr i nærheten",
  ];
  const answers = {
    "Hvor kan jeg kjøpe de billigste solbrillene?": "Bergen Optikk på Torgallmenningen har solbriller fra 149 kr, og de leverer med Ærend i dag.",
    "Hvor lenge har restauranter i Bergen åpent?": "De fleste restauranter i sentrum har åpent til kl. 22 i kveld. Sushi no Midori og Pizza Forno tar imot bestillinger til 21:30.",
    "Finn vegansk lunsj under 150 kr i nærheten": "Mola Udon har en vegansk poke bowl til 129 kr, og Le St Andre Cafe har en falafelwrap til 119 kr — begge leveres på 20–30 min.",
  };
  const [chat, setChat] = React.useState([]);
  const [draft, setDraft] = React.useState("");
  const scrollRef = React.useRef(null);
  const ask = (q) => {
    const question = (q || draft).trim();
    if (!question) return;
    setDraft("");
    setChat((c) => [...c, { me: true, t: question }]);
    setTimeout(() => {
      setChat((c) => [...c, { me: false, t: answers[question] || "Jeg fant noen gode treff i nærheten — sjekk anbefalingene over, så finner vi det rette for deg." }]);
    }, 600);
  };
  React.useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [chat]);
  const started = chat.length > 0;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ai-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Ærend AI</h1>
        <span></span>
      </div>
      <div className="ae-body ai-body" ref={scrollRef}>
        {!started ? (
          <React.Fragment>
            <div className="ai-orb">
              <svg viewBox="0 0 176 176" fill="none">
                <defs>
                  <linearGradient id="ai-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#b69ee8" />
                    <stop offset="0.55" stopColor="#7f5fc4" />
                    <stop offset="1" stopColor="#6b4fa8" />
                  </linearGradient>
                  <linearGradient id="ai-gloss" x1="88" y1="0" x2="88" y2="92" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#ai-sq)" />
                <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V92H176V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#ai-gloss)" />
                <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="ai-greet">Jeg anbefaler å sjekke ut disse butikkene i dag</h2>
            <div className="ai-grid">
              {stores.map((s) => (
                <div className="ai-store" key={s.nm} onClick={() => onOpenStore(s)}>
                  <div className="logo"><Icon name="store" size={20} /></div>
                  <div className="nm">{s.nm}</div>
                  <div className="meta"><span className="star">★ {s.rating}</span> (12K vurderinger)</div>
                </div>
              ))}
            </div>
            <div className="ai-ask-head"><Icon name="sparkle" size={18} fill />Spør med AI</div>
            <div className="ai-suggest">
              {qs.map((q) => (
                <div className="q" key={q} onClick={() => ask(q)}>{q}<Icon name="chevRight" size={16} /></div>
              ))}
            </div>
          </React.Fragment>
        ) : (
          <div className="ai-thread">
            {chat.map((m, i) => (
              <div className={"ai-msg " + (m.me ? "me" : "ai")} key={i}>
                {!m.me && <span className="ai-msg-orb"><img src="../../assets/aerend-mark-coral.svg" alt="" /></span>}
                <div className="bub">{m.t}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="ai-input">
        <div className="box">
          <Icon name="paperclip" size={18} style={{ color: "var(--ae-purple-600)" }} />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} placeholder="Spør Ærend om hva som helst…" style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14, color: "var(--ae-ink)" }} />
        </div>
        <button className="send" onClick={() => ask()}><Icon name="send" size={18} /></button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.CustomerAI = CustomerAI;
