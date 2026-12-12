/* Partner — Oversikt (lett innsikt) + Støtte (hurtigknapper + chat).
   Tung analyse / oppgjør ligger i Ærend admin-panel; denne holdes lett. */

function PartnerOverview({ onBack, toast }) {
  const pop = [
    ["Laksenigiri-sett", "24 solgt"],
    ["Poke bowl verde", "19 solgt"],
    ["Margherita Forno", "16 solgt"],
    ["Trøffel-smashburger", "12 solgt"],
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Oversikt</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="pc-ov-hero">
          <div className="l">Omsetning i dag</div>
          <div className="v">4 280 kr</div>
          <div className="sub"><Icon name="arrowUpRight" size={12} />+12 % mot i går</div>
        </div>
        <div className="pt-stat-grid" style={{ marginBottom: 16 }}>
          <div className="tile"><div className="h"><span className="ic"><Icon name="receipt" size={14} /></span>Ordrer i dag</div><div className="v">32</div></div>
          <div className="tile"><div className="h"><span className="ic"><Icon name="coins" size={14} /></span>Snittordre</div><div className="v">134 kr</div></div>
        </div>
        <div className="psub-label">Populære varer</div>
        <div className="psub-card">
          {pop.map(([nm, n], i) => (
            <div className="pc-pop-row" key={nm}><span className="rank">{i + 1}</span><span className="nm">{nm}</span><span className="n">{n}</span></div>
          ))}
        </div>
        <div className="pc-ov-note" style={{ marginTop: 16 }}>
          <Icon name="info" size={18} />
          <span>Fullstendig analyse, provisjon og oppgjør finner du i Ærend admin-panel.</span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerOverview = PartnerOverview;

/* ---- Salgsanalyse ---- */
function PartnerAnalytics({ onBack, toast }) {
  const [period, setPeriod] = React.useState("week");
  const A = window.AeAnalytics || { week: { bars: [], kpis: [] }, month: { bars: [], kpis: [] }, top: [], hours: [] };
  const bars = A[period].bars;
  const max = Math.max.apply(null, bars.map((b) => b[1]).concat([1]));
  const total = bars.reduce((s, b) => s + b[1], 0);
  const kpis = A[period].kpis;
  const top = A.top;
  const topMax = (top[0] && top[0][1]) || 1;
  const hours = A.hours;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Salgsanalyse</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div style={{ display: "flex", gap: 6, marginBottom: 16, background: "var(--ae-gray-100,#efecf6)", borderRadius: 12, padding: 4 }}>
          {[["week", "Uke"], ["month", "Måned"]].map(([k, l]) => (
            <button key={k} onClick={() => setPeriod(k)} style={{ flex: 1, border: "none", borderRadius: 9, padding: "10px 4px", fontSize: 13.5, fontWeight: 700, cursor: "pointer", background: period === k ? "#fff" : "transparent", color: period === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: period === k ? "0 1px 3px rgba(20,16,40,.12)" : "none" }}>{l}</button>
          ))}
        </div>

        <div className="pt-stat-grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 16 }}>
          {kpis.map(([lbl, val, ic]) => (
            <div className="tile" key={lbl}><div className="h"><span className="ic"><Icon name={ic} size={14} /></span>{lbl}</div><div className="v">{val}</div></div>
          ))}
        </div>

        <div className="psub-label">Omsetning</div>
        <div className="psub-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 130 }}>
            {bars.map(([lbl, v]) => (
              <div key={lbl} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ width: "100%", maxWidth: 26, height: Math.round((v / max) * 96) + "px", borderRadius: 7, background: v === max ? "var(--ae-purple-600)" : "var(--ae-purple-200,#d9cdf3)" }}></div>
                <span style={{ fontSize: 10.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>{lbl}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--ae-gray-100,#efecf6)", display: "flex", justifyContent: "space-between", fontSize: 13 }}><span style={{ color: "var(--ae-gray-500)", fontWeight: 600 }}>Totalt {period === "week" ? "denne uken" : "denne måneden"}</span><span style={{ fontWeight: 800, color: "var(--ae-midnight)" }}>{total.toLocaleString("nb-NO")} kr</span></div>
        </div>

        <div className="psub-label">Bestselgere</div>
        <div className="psub-card" style={{ padding: "6px 16px", marginBottom: 16 }}>
          {top.map(([nm, n, rev], i) => (
            <div key={nm} style={{ padding: "12px 0", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--ae-midnight)" }}>{nm}</span><span style={{ fontSize: 13, fontWeight: 800, color: "var(--ae-purple-700)" }}>{rev}</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, height: 6, borderRadius: 999, background: "var(--ae-gray-100,#efecf6)", overflow: "hidden" }}><div style={{ width: Math.round((n / topMax) * 100) + "%", height: "100%", background: "var(--ae-purple-600)" }}></div></div>
                <span style={{ fontSize: 11.5, color: "var(--ae-gray-500)", fontWeight: 600, minWidth: 48, textAlign: "right" }}>{n} solgt</span>
              </div>
            </div>
          ))}
        </div>

        <div className="psub-label">Travleste tider</div>
        <div className="psub-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
            {hours.map(([h, f]) => (
              <div key={h} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ width: "100%", maxWidth: 20, height: Math.round(f * 58) + "px", borderRadius: 5, background: f === 1 ? "var(--ae-success,#22a769)" : "var(--ae-purple-200,#d9cdf3)" }}></div>
                <span style={{ fontSize: 9.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>{h}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: "var(--ae-gray-500)", textAlign: "center" }}>Travlest kl. 18 — planlegg bemanning deretter</div>
        </div>

        <div className="pc-ov-note">
          <Icon name="info" size={18} />
          <span>Full provisjons- og oppgjørsrapport finner du i Ærend admin-panel.</span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerAnalytics = PartnerAnalytics;

const PT_SUPPORT_QUICK = [
  { id: "order", cls: "warn", ic: "receipt", t: "Problem med ordre", s: "Feil, mangler e.l.", msg: "Jeg har et problem med en aktiv ordre.", reply: "Oppgi gjerne ordrenummeret, så ser vi på det med en gang." },
  { id: "driver", cls: "info", ic: "truck", t: "Kontakt bud", s: "Snakk med budet", msg: "Jeg trenger å komme i kontakt med budet på en ordre.", reply: "Vi kobler deg til budet nå — hold linjen åpen her." },
  { id: "more", cls: "info", ic: "user", t: "Trenger flere bud", s: "Høyt trykk nå", msg: "Vi har høyt trykk og trenger flere bud til området.", reply: "Notert! Vi prioriterer bud til ditt område. Det tar vanligvis 5–10 min." },
  { id: "issue", cls: "warn", ic: "info", t: "Meld problem", s: "Noe annet", msg: "Jeg vil melde fra om et problem.", reply: "Beskriv kort hva som skjedde, så hjelper vi deg videre." },
];

function PartnerSupport({ onBack, toast }) {
  const [text, setText] = React.useState("");
  const [msgs, setMsgs] = React.useState([{ me: false, t: "Hei 👋 Dette er Ærend Partner-support. Hva kan vi hjelpe deg med?" }]);
  const bodyRef = React.useRef(null);
  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs]);
  const pushQ = (q) => { setMsgs((m) => [...m, { me: true, t: q.msg }]); setTimeout(() => setMsgs((m) => [...m, { me: false, t: q.reply }]), 650); };
  const send = () => { if (!text.trim()) return; const t = text; setText(""); setMsgs((m) => [...m, { me: true, t }]); setTimeout(() => setMsgs((m) => [...m, { me: false, t: "Takk! En rådgiver ser på dette og svarer deg her." }]), 700); };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Støtte</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div style={{ padding: "0 18px 8px", flexShrink: 0 }}>
        <div className="psub-label">Vanlige situasjoner</div>
        <div className="pc-quick-grid">
          {PT_SUPPORT_QUICK.map((q) => (
            <button key={q.id} className={"pc-quick " + q.cls} onClick={() => pushQ(q)}>
              <span className="g"><Icon name={q.ic} size={20} /></span>
              <div><div className="t">{q.t}</div><div className="s">{q.s}</div></div>
            </button>
          ))}
        </div>
        <div className="psub-label" style={{ marginBottom: 0 }}>Chat med support</div>
      </div>
      <div className="dg-chat-body" ref={bodyRef} style={{ background: "var(--ae-lavender)" }}>
        {msgs.map((m, i) => <div key={i} className={"dg-bub" + (m.me ? " me" : "")}>{m.t}</div>)}
      </div>
      <div className="dg-chat-input">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Skriv en melding…" />
        <button onClick={send} aria-label="Send"><Icon name="navigation" size={18} /></button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerSupport = PartnerSupport;
