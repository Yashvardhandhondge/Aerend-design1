/* Driver — Støtte / chat (screen 9). Quick-exception buttons catch the
   common cases without free text; each posts into the support chat with an
   auto-reply. Plain chat input below for anything else. */
const DR_EXC = [
  { id: "nocust", cls: "warn", ic: "user", t: "Finner ikke kunde", s: "Ingen svar på døren", msg: "Jeg finner ikke kunden på leveringsadressen.", reply: "Vi prøver å ringe kunden nå. Vent 5 minutter ved adressen — vi gir deg beskjed straks." },
  { id: "notready", cls: "warn", ic: "store", t: "Butikk ikke klar", s: "Ordren er forsinket", msg: "Butikken er ikke ferdig med ordren ennå.", reply: "Takk for beskjed. Ventetid registrert — du kompenseres for ventetiden. Gi oss beskjed når du henter." },
  { id: "cancel", cls: "danger", ic: "x", t: "Avbryt oppdrag", s: "Jeg må kansellere", msg: "Jeg må dessverre avbryte dette oppdraget.", reply: "Oppdraget kan omfordeles. En rådgiver bekrefter kanselleringen med deg her." },
  { id: "issue", cls: "info", ic: "info", t: "Meld problem", s: "Noe annet skjedde", msg: "Jeg vil melde fra om et problem med oppdraget.", reply: "Beskriv gjerne kort hva som skjedde, så hjelper vi deg videre." },
];

function DriverSupport({ onBack, toast }) {
  const COURIER_ID = "K-101"; // denne budsjåføren (Jonas Kvam) — delt tråd med admin
  const [text, setText] = React.useState("");
  const [msgs, setMsgs] = React.useState(() => (window.AeChat ? window.AeChat.getThread(COURIER_ID) : []));
  const bodyRef = React.useRef(null);
  React.useEffect(() => { if (window.AeChat) return window.AeChat.subscribe(COURIER_ID, setMsgs); }, []);
  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs]);

  const pushExc = (e) => {
    if (!window.AeChat) return;
    window.AeChat.send(COURIER_ID, "courier", e.msg);
    setTimeout(() => window.AeChat.send(COURIER_ID, "admin", e.reply), 650);
  };
  const send = () => {
    const t = text.trim(); if (!t || !window.AeChat) return;
    setText("");
    window.AeChat.send(COURIER_ID, "courier", t);
    setTimeout(() => window.AeChat.send(COURIER_ID, "admin", "Takk! En rådgiver ser på dette og svarer deg her."), 700);
  };

  return (
    <React.Fragment>
      <StatusBar />
      <div className="dsub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Støtte</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div style={{ padding: "0 18px 8px", flexShrink: 0 }}>
        <div className="dsub-label">Vanlige situasjoner</div>
        <div className="dr-quick-grid">
          {DR_EXC.map((e) => (
            <button key={e.id} className={"dr-quick " + e.cls} onClick={() => pushExc(e)}>
              <span className="g"><Icon name={e.ic} size={20} /></span>
              <div><div className="t">{e.t}</div><div className="s">{e.s}</div></div>
            </button>
          ))}
        </div>
        <div className="dsub-label" style={{ marginBottom: 0 }}>Chat med support</div>
      </div>
      <div className="dg-chat-body" ref={bodyRef} style={{ background: "var(--ae-lavender)" }}>
        {msgs.map((m, i) => <div key={i} className={"dg-bub" + (m.from === "courier" ? " me" : "")}>{m.text}</div>)}
      </div>
      <div className="dg-chat-input">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Skriv en melding…" />
        <button onClick={send} aria-label="Send"><Icon name="navigation" size={18} /></button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverSupport = DriverSupport;
