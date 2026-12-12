/* Partner — "Aktive ordrer" kontrollsenter (Wolt-Merchant-inspirert).
   Kanban: Ny → Klargjøring → Klar → Under levering → Tidligere. Hvert kort
   har én tydelig primærhandling. Venue-status med pause, innkommende ordre
   med godta-nedtelling + klargjøringstid, avvis med begrunnelse, lyd/haptikk. */

function playPartnerAlert() {
  try {
    if (navigator.vibrate) navigator.vibrate([50, 70, 50]);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ac = new Ctx();
    [0, 0.16, 0.32].forEach((t, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = [880, 1120, 1320][i];
      o.connect(g); g.connect(ac.destination);
      const s = ac.currentTime + t;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.16, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.14);
      o.start(s); o.stop(s + 0.15);
    });
    setTimeout(() => ac.close && ac.close(), 900);
  } catch (e) { /* blocked before gesture — fine */ }
}
window.playPartnerAlert = playPartnerAlert;

const PREP_OPTS = [10, 15, 20, 30];
const REJECT_REASONS = [
  { id: "sold", t: "Utsolgt vare", s: "En eller flere varer er tomt" },
  { id: "busy", t: "For travelt", s: "Vi rekker ikke flere ordrer nå" },
  { id: "closing", t: "Stenger snart", s: "Vi rekker ikke å klargjøre i tide" },
  { id: "other", t: "Annet", s: "Skriv en kort begrunnelse" },
];

/* ---- Pause / åpne butikk ---- */
function PauseSheet({ paused, onClose, onPause, onReopen }) {
  const opts = [
    { id: "30", t: "Pause i 30 minutter", s: "Åpner automatisk kl. 14:28" },
    { id: "60", t: "Pause i 1 time", s: "Åpner automatisk kl. 14:58" },
    { id: "next", t: "Stengt til neste åpningstid", s: "Åpner i morgen kl. 10:00" },
  ];
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head"><h2>{paused ? "Butikk på pause" : "Ta en pause"}</h2><button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        {paused ? (
          <button className="pc-pause reopen" onClick={onReopen}><span className="g"><Icon name="power" size={20} /></span><div><div className="t">Åpne butikken igjen</div><div className="s">Begynn å ta imot ordrer nå</div></div><span className="chev"><Icon name="chevRight" size={16} /></span></button>
        ) : (
          <React.Fragment>
            <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 500, lineHeight: 1.45 }}>Kunder kan ikke bestille mens butikken er på pause. Den åpner automatisk igjen etter valgt tid.</p>
            {opts.map((o) => (
              <button className="pc-pause" key={o.id} onClick={() => onPause(o)}><span className="g"><Icon name="clock" size={20} /></span><div><div className="t">{o.t}</div><div className="s">{o.s}</div></div><span className="chev"><Icon name="chevRight" size={16} /></span></button>
            ))}
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

/* ---- Avvis ordre — begrunnelse (deles med kunde) ---- */
function RejectSheet({ order, onClose, onConfirm }) {
  const [reason, setReason] = React.useState(null);
  const [txt, setTxt] = React.useState("");
  const ready = reason && (reason !== "other" || txt.trim());
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head"><h2>Avvis ordre</h2><button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 500, lineHeight: 1.45 }}>Velg en årsak. Kunden får beskjed og pengene refunderes automatisk.</p>
        {REJECT_REASONS.map((r) => (
          <button className={"pc-reason" + (reason === r.id ? " on" : "")} key={r.id} onClick={() => setReason(r.id)}>
            <span className="r"></span>
            <span><span className="t">{r.t}</span><span className="s">{r.s}</span></span>
          </button>
        ))}
        {reason === "other" && <textarea className="pc-fritext" rows={3} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Skriv en kort begrunnelse til kunden…"></textarea>}
        <button className="dr-btn dr-btn--primary" disabled={!ready} onClick={() => onConfirm(reason)} style={{ marginTop: 8, width: "100%", background: "var(--ae-error)", opacity: ready ? 1 : 0.5 }}><Icon name="x" size={18} />Avvis ordre</button>
      </div>
    </div>
  );
}

/* ---- Innkommende ordre — godta-nedtelling + klargjøringstid ---- */
function NewOrderSheet({ order, onClose, onAccept, onReject }) {
  const [seen, setSeen] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [prep, setPrep] = React.useState(15);
  React.useEffect(() => { if (!muted) playPartnerAlert(); }, []); // eslint-disable-line
  React.useEffect(() => {
    if (seen) return;
    const t = setTimeout(() => onReject("timeout"), 30000);
    return () => clearTimeout(t);
  }, [seen]); // eslint-disable-line
  const isLev = order.type === "lev";
  return (
    <div className="dr-sheet-overlay" onClick={() => setSeen(true)}>
      <div className="dr-sheet" onClick={(e) => { e.stopPropagation(); setSeen(true); }}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head">
          <h2>Ny ordre</h2>
          <span className={"pc-type " + (isLev ? "lev" : "hent")}><Icon name={isLev ? "truck" : "bag"} size={12} />{isLev ? "Levering" : "Henting"}</span>
          <button className="dr-sheet-icon" style={{ marginLeft: "auto" }} onClick={(e) => { e.stopPropagation(); onClose(); }}><Icon name="x" size={18} /></button>
        </div>

        {!seen ? (
          <React.Fragment>
            <div className="pc-alert"><span className="bell"><Icon name="bell" size={16} /></span>{muted ? "Varsel dempet" : "Ny ordre · lyd og vibrasjon på"}<button className="mut" onClick={(e) => { e.stopPropagation(); setMuted((m) => !m); }}><Icon name={muted ? "bell" : "check"} size={14} /></button></div>
            <div className="pc-count"><div className="fill"></div></div>
            <div className="pc-seen">Trykk hvor som helst for å bekrefte at du har sett ordren</div>
          </React.Fragment>
        ) : (
          <div className="pc-alert" style={{ background: "rgba(34,167,105,.12)", color: "var(--ae-success)" }}><Icon name="checkCircle" size={16} />Kunden er varslet · du har god tid til å vurdere</div>
        )}

        <div className="pc-card" style={{ cursor: "default", padding: "14px 16px" }}>
          <div className="top"><span className="num">#{order.id}</span><span className="meta" style={{ marginLeft: "auto", fontSize: 13, fontWeight: 800, color: "var(--ae-midnight)" }}>{order.amount}</span></div>
          <div className="who">{order.who}</div>
          <div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600, marginTop: 3 }}>{isLev ? "Levering · " + order.addr : "Henting · " + order.addr}</div>
        </div>

        <div className="pc-items">
          {order.items.map((it, i) => (
            <div className="it" key={i}><span className="q">{it.q}×</span><span className="nm">{it.nm}{it.sub && <small>{it.sub}</small>}</span><span></span></div>
          ))}
        </div>

        <React.Fragment>
            <div className="pc-preprow"><span>Klargjøringstid</span><span style={{ color: "var(--ae-purple-700)" }}>{prep} min</span></div>
            <div className="pc-chips">
              {PREP_OPTS.map((m) => <button key={m} className={"pc-chip" + (prep === m ? " on" : "")} onClick={() => setPrep(m)}>{m}<small>min</small></button>)}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "8px 2px 0" }}>
              <span style={{ fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Egendefinert tid</span>
              <div style={{ position: "relative", width: 116 }}>
                <input inputMode="numeric" value={prep} onChange={(e) => { const n = parseInt(String(e.target.value).replace(/\D/g, ""), 10); setPrep(isNaN(n) ? 0 : Math.min(240, n)); }} style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 12, padding: "9px 42px 9px 12px", fontSize: 15, fontWeight: 700, fontFamily: "inherit", outline: "none", boxSizing: "border-box", color: "var(--ae-midnight)" }} />
                <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 700 }}>min</span>
              </div>
            </div>
            <p style={{ margin: "4px 2px 10px", fontSize: 11.5, color: "var(--ae-gray-500)", fontWeight: 500 }}>Kunden ser når maten er klar.</p>
          </React.Fragment>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
          <button className="dr-btn dr-btn--primary" onClick={(e) => { e.stopPropagation(); onAccept(prep); }} style={{ width: "100%" }}><Icon name="check" size={18} />Godta · {prep} min</button>
          <button className="dr-btn dr-btn--ghost" onClick={(e) => { e.stopPropagation(); onReject(); }} style={{ color: "var(--ae-error)", boxShadow: "inset 0 0 0 1.5px rgba(220,64,64,0.35)" }}><Icon name="x" size={17} />Avvis</button>
        </div>
      </div>
    </div>
  );
}

/* ---- Endre klargjøringstid (Klargjøring-kort) ---- */
function PrepSheet({ order, onClose, onSet }) {
  const [prep, setPrep] = React.useState(order.prep || 15);
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head"><h2>Endre klargjøringstid</h2><button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <div className="pc-chips" style={{ marginTop: 6 }}>
          {PREP_OPTS.map((m) => <button key={m} className={"pc-chip" + (prep === m ? " on" : "")} onClick={() => setPrep(m)}>{m}<small>min</small></button>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <span style={{ fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Egendefinert tid</span>
          <div style={{ position: "relative", width: 116 }}>
            <input inputMode="numeric" value={prep} onChange={(e) => { const n = parseInt(String(e.target.value).replace(/\D/g, ""), 10); setPrep(isNaN(n) ? 0 : Math.min(240, n)); }} style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 12, padding: "9px 42px 9px 12px", fontSize: 15, fontWeight: 700, fontFamily: "inherit", outline: "none", boxSizing: "border-box", color: "var(--ae-midnight)" }} />
            <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 700 }}>min</span>
          </div>
        </div>
        <button className="dr-btn dr-btn--primary" onClick={() => onSet(prep)} style={{ marginTop: 14, width: "100%" }}><Icon name="check" size={18} />Oppdater tid</button>
      </div>
    </div>
  );
}

/* ---- "…" ordremeny ---- */
function OrderMenuSheet({ order, onClose, onReject, onDetail, toast }) {
  const row = (ic, t, fn) => <button className="pc-pause" style={{ marginBottom: 8 }} onClick={fn}><span className="g" style={{ background: "var(--ae-purple-100)", color: "var(--ae-purple-700)" }}><Icon name={ic} size={18} /></span><div><div className="t">{t}</div></div><span className="chev"><Icon name="chevRight" size={16} /></span></button>;
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head"><h2>Ordre #{order.id}</h2><button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        {row("camera", "Varebilder", () => { onClose(); toast && toast("Åpner varebilder — kommer snart"); })}
        {row("receipt", "Skriv ut ordre", () => { onClose(); toast && toast("Sender til skriver…"); })}
        {row("info", "Ordredetaljer", () => { onClose(); onDetail && onDetail(); })}
        {order.stage === "ny" && <button className="pc-pause" onClick={() => { onClose(); onReject(); }}><span className="g"><Icon name="x" size={18} /></span><div><div className="t" style={{ color: "var(--ae-error)" }}>Avvis ordre</div><div className="s">Velg årsak</div></div><span className="chev"><Icon name="chevRight" size={16} /></span></button>}
      </div>
    </div>
  );
}

/* ---- Enkelt-ordre — detaljskjerm ---- */
function OrderDetail({ order, onBack, onMenu, onAccept, onReady, onDispatch, onComplete, onReject, onEditPrep, toast }) {
  const isLev = order.type === "lev";
  const total = order.items.reduce((s, it) => s + it.pr * it.q, 0);
  const stageIdx = { ny: 0, prep: 1, ready: 2, deliv: 3, past: 4 }[order.stage];
  const banners = {
    ny: ["bell", "Ny ordre · venter på at du godtar"],
    prep: ["clock", "Klargjøres · klar om " + order.prep + " min"],
    ready: [isLev ? "checkCircle" : "bag", isLev ? "Klar · venter på bud" : "Klar for henting"],
    deliv: ["truck", "Under levering · bud på vei"],
    past: ["checkCircle", isLev ? "Levert" : "Hentet"],
  };
  const b = banners[order.stage];
  const steps = [["Ny", 0], ["Klargjøring", 1], ["Klar", 2], [isLev ? "Under levering" : "Henting", 3], ["Fullført", 4]];
  const done = (idx) => idx < stageIdx || order.stage === "past";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Ordre #{order.id}</h1>
        <button className="act" onClick={onMenu} style={{ width: 38, display: "grid", placeItems: "center", background: "transparent", border: 0, cursor: "pointer", color: "var(--ae-midnight)" }}><Icon name="dots" size={18} /></button>
      </div>
      <div className="pc-detail-body">
        <div className={"pc-d-banner " + order.stage}><Icon name={b[0]} size={18} />{b[1]}</div>

        <div className="pc-d-card">
          <div className="pc-d-cust">
            <span className="av"><Icon name="user" size={22} /></span>
            <div style={{ minWidth: 0 }}>
              <div className="nm">{order.who}</div>
              <div className="ad"><Icon name={isLev ? "pin" : "bag"} size={13} />{isLev ? "Levering · " + order.addr : "Henting · " + order.addr}</div>
            </div>
            <span className="num">#{order.id}</span>
          </div>
          <div className="pc-d-contact">
            <button onClick={() => toast && toast("Ringer " + order.who + "…")}><Icon name="phone" size={16} />Ring</button>
            <button onClick={() => toast && toast("Åpner chat med " + order.who + "…")}><Icon name="message" size={16} />Chat</button>
          </div>
        </div>

        {order.note && <div className="pc-d-note"><Icon name="info" size={16} /><span><b>Melding fra kunde:</b> {order.note}</span></div>}

        <div className="pc-d-label">Ordre · {order.items.reduce((s, it) => s + it.q, 0)} varer</div>
        <div className="pc-d-card pc-receipt">
          {order.items.map((it, i) => (
            <div className="it" key={i}><span className="q">{it.q}×</span><span className="nm">{it.nm}{it.sub && <small>{it.sub}</small>}</span><span className="pr">{it.pr * it.q} kr</span></div>
          ))}
          <div className="sum tot"><span>Totalt</span><span>{total} kr</span></div>
        </div>

        <div className="pc-d-label">Detaljer</div>
        <div className="pc-d-card" style={{ padding: "2px 15px" }}>
          {order.stage === "prep"
            ? <div className="pc-d-row"><span className="ic"><Icon name="clock" size={17} /></span><div><div className="t">Klargjøringstid</div><div className="s">Klar om {order.prep} min</div></div><button className="edit" onClick={onEditPrep}>Endre</button></div>
            : <div className="pc-d-row"><span className="ic"><Icon name="clock" size={17} /></span><div><div className="t">Klargjøringstid</div><div className="s">{order.prep} min</div></div></div>}
          <div className="pc-d-row"><span className="ic"><Icon name="wallet" size={17} /></span><div><div className="t">Betaling</div><div className="s">Betalt på forhånd</div></div><span className="val">{order.pay}</span></div>
          {isLev && (order.stage === "deliv" || order.stage === "ready") && <div className="pc-d-row"><span className="ic"><Icon name="truck" size={17} /></span><div><div className="t">Bud</div><div className="s">{order.courier || "Tildeles automatisk"}</div></div></div>}
        </div>

        <div className="pc-d-label">Status</div>
        <div className="pc-d-card">
          <div className="pc-timeline">
            {steps.map(([lbl, idx]) => (
              <div className={"pc-tl " + (done(idx) ? "done" : idx === stageIdx ? "cur" : "")} key={lbl}>
                <span className="node">{done(idx) ? <Icon name="check" size={13} /> : <span style={{ width: 7, height: 7, borderRadius: "50%", background: "currentColor" }}></span>}</span>
                <span className="lbl">{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pc-d-footer">
        {order.stage === "ny" && <React.Fragment>
          <button className="dr-btn dr-btn--primary" onClick={() => onAccept(order.prep)} style={{ width: "100%" }}><Icon name="check" size={18} />Godta · {order.prep} min</button>
          <button className="dr-btn dr-btn--ghost" onClick={onReject} style={{ color: "var(--ae-error)", boxShadow: "inset 0 0 0 1.5px rgba(220,64,64,0.35)" }}><Icon name="x" size={17} />Avvis</button>
        </React.Fragment>}
        {order.stage === "prep" && <button className="dr-btn dr-btn--primary" onClick={onReady} style={{ width: "100%", background: "var(--ae-success)" }}><Icon name="bag" size={18} />Marker klar</button>}
        {order.stage === "ready" && (isLev
          ? <button className="dr-btn dr-btn--primary" onClick={onDispatch} style={{ width: "100%" }}><Icon name="truck" size={18} />Bud har hentet</button>
          : <button className="dr-btn dr-btn--primary" onClick={onComplete} style={{ width: "100%", background: "var(--ae-success)" }}><Icon name="check" size={18} />Hentet av kunde</button>)}
        {order.stage === "deliv" && <button className="dr-btn dr-btn--primary" onClick={onComplete} style={{ width: "100%" }}><Icon name="checkCircle" size={18} />Fullfør ordre</button>}
        {order.stage === "past" && <div className="pc-d-done"><Icon name="checkCircle" size={18} />Ordre fullført</div>}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerOrderDetail = OrderDetail;

const PT_COLS = [
  { key: "ny", cls: "ny", t: "Ny", icon: "bell", et: "Ingen nye ordrer", es: "Nye ordrer dukker opp her med lyd og varsel." },
  { key: "prep", cls: "prep", t: "Klargjøring", icon: "clock", et: "Ingenting under klargjøring", es: "Godtatte ordrer flyttes hit mens du gjør dem klare." },
  { key: "ready", cls: "ready", t: "Klar", icon: "check", et: "Ingen klare ordrer", es: "Ferdige ordrer venter her på henting eller sjåfør." },
  { key: "deliv", cls: "deliv", t: "Under levering", icon: "truck", et: "Ingen leveringer akkurat nå", es: "Ordrer på vei til kunden vises her." },
  { key: "past", cls: "past", t: "Tidligere", icon: "receipt", et: "Ingen fullførte ordrer ennå", es: "Dagens fullførte og avviste ordrer samles her." },
];

let PT_SEQ = 2211;
function PartnerLiveOrders({ onMenu, toast, onMode }) {
  const [paused, setPaused] = React.useState(false);
  const [tab, setTab] = React.useState("ny");
  const [orders, setOrders] = React.useState([
    { id: "2207", who: "Didrik H.", type: "lev", addr: "Vestre Strømkaien 7", amount: "189 kr", pay: "Vipps", prep: 15, stage: "ny", note: "Ring på — leilighet i 3. etasje", items: [{ q: 1, nm: "Laksenigiri-sett", sub: "for 2", pr: 149 }, { q: 2, nm: "Misosuppe", pr: 20 }] },
    { id: "2206", who: "Ingrid V.", type: "hent", addr: "Hentes kl. 14:20", amount: "96 kr", pay: "Kort", prep: 10, stage: "ny", items: [{ q: 1, nm: "Trøffel-smashburger", pr: 69 }, { q: 1, nm: "Pommes frites", sub: "stor", pr: 27 }] },
    { id: "2204", who: "Magnus L.", type: "lev", addr: "Bryggen 4", amount: "142 kr", pay: "Vipps", prep: 20, stage: "prep", note: "Uten koriander, takk 🙏", items: [{ q: 1, nm: "Poke bowl verde", pr: 129 }, { q: 1, nm: "Sprudlevann", pr: 13 }] },
    { id: "2202", who: "Sofie R.", type: "hent", addr: "Hentes nå", amount: "78 kr", pay: "Kort", prep: 10, stage: "ready", items: [{ q: 2, nm: "Kanelbolle", pr: 29 }, { q: 1, nm: "Flat white", pr: 20 }] },
    { id: "2201", who: "Jonas K.", type: "lev", addr: "Nygårdsgaten 21", amount: "210 kr", pay: "Vipps", prep: 20, stage: "deliv", courier: "Jonas · 1,4 km unna · ~7 min", items: [{ q: 3, nm: "Margherita Forno", pr: 70 }] },
    { id: "2198", who: "Live M.", type: "lev", addr: "Levert 13:40", amount: "134 kr", pay: "Kort", prep: 15, stage: "past", items: [{ q: 1, nm: "Vårruller", pr: 134 }] },
  ]);
  const [pauseSheet, setPauseSheet] = React.useState(false);
  const [incoming, setIncoming] = React.useState(null);
  const [reject, setReject] = React.useState(null);
  const [prepEdit, setPrepEdit] = React.useState(null);
  const [menu, setMenu] = React.useState(null);
  const [detail, setDetail] = React.useState(null);
  const kanban = React.useRef(null);
  const armed = React.useRef(false);

  // A fresh order arrives shortly after load — with sound + haptic alert.
  React.useEffect(() => {
    if (armed.current) return; armed.current = true;
    const t = setTimeout(() => {
      if (paused) return;
      const fresh = { id: String(++PT_SEQ), who: "Henrik B.", type: "lev", addr: "Nøstegaten 12", amount: "168 kr", pay: "Vipps", prep: 15, stage: "ny", isNew: true, note: "Sett gjerne posen ved døra", items: [{ q: 2, nm: "Kylling katsu", pr: 69 }, { q: 1, nm: "Edamame", pr: 20 }, { q: 1, nm: "Grønn te", pr: 10 }] };
      setOrders((o) => [fresh, ...o]);
      setIncoming(fresh);
    }, 2600);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line

  const move = (id, stage, extra) => setOrders((os) => os.map((o) => o.id === id ? { ...o, stage, isNew: false, ...(extra || {}) } : o));
  const drop = (id) => setOrders((os) => os.filter((o) => o.id !== id));
  const scrollTo = (i) => setTab(PT_COLS[i].key);

  const accept = (o, prep) => { if (window.AePrep) window.AePrep.set(o.id, prep, "Forstandsby Store"); move(o.id, "prep", { prep, since: "nå" }); setIncoming(null); toast && toast("Godtatt · klargjøringstid " + prep + " min"); scrollTo(1); };
  const doReject = (o, reason) => { drop(o.id); setIncoming(null); setReject(null); toast && toast(reason === "timeout" ? "Ordre utløp og ble avvist" : "Ordre avvist — kunden er varslet"); };
  const markReady = (o) => { move(o.id, "ready"); toast && toast("Merket klar · " + (o.type === "lev" ? "bud varslet" : "kunden varslet")); scrollTo(2); };
  const dispatch = (o) => { move(o.id, "deliv", { addr: "Bud på vei · 1,2 km unna" }); toast && toast("Hentet av bud"); scrollTo(3); };
  const complete = (o) => { move(o.id, "past", { addr: o.type === "lev" ? "Levert " + timeNow() : "Hentet " + timeNow() }); toast && toast("Ordre fullført 🎉"); scrollTo(4); };

  function timeNow() { const d = new Date(); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }

  const Card = ({ o }) => {
    const isLev = o.type === "lev";
    const shown = o.items.slice(0, 2);
    const more = o.items.length - shown.length;
    return (
      <div className={"pc-card" + (o.isNew ? " attn" : "")} onClick={() => setDetail(o)}>
        <div className="top">
          <span className="num">#{o.id}</span>
          <span className={"pc-type " + (isLev ? "lev" : "hent")}><Icon name={isLev ? "truck" : "bag"} size={12} />{isLev ? "Levering" : "Henting"}</span>
          <button className="dots" onClick={(e) => { e.stopPropagation(); setMenu(o); }}><Icon name="dots" size={16} /></button>
        </div>
        <div className="who">{o.who}</div>
        <div className="lines">
          {shown.map((it, i) => <div className="it" key={i}><b>{it.q}×</b>{it.nm}{it.sub ? " · " + it.sub : ""}</div>)}
          {more > 0 && <div className="more">+{more} vare{more > 1 ? "r" : ""} til</div>}
        </div>
        <div className="meta">
          {o.stage === "prep" && <span className="timer warn" onClick={(e) => { e.stopPropagation(); setPrepEdit(o); }} style={{ cursor: "pointer" }}><Icon name="clock" size={13} />Klar om {o.prep} min · endre</span>}
          {o.stage === "ready" && <span className="timer"><Icon name="checkCircle" size={13} />{isLev ? "Venter på bud" : "Klar for henting"}</span>}
          {o.stage === "deliv" && <span className="timer"><Icon name="truck" size={13} />{o.addr}</span>}
          {o.stage === "ny" && <span className="timer"><Icon name="clock" size={13} />{isLev ? "Levering" : o.addr}</span>}
          {o.stage !== "deliv" && <span className="amt">{o.amount}</span>}
        </div>

        {o.stage === "ny" && <button className="cta pc-cta-accept" onClick={(e) => { e.stopPropagation(); setIncoming(o); }}><Icon name="check" size={16} />Se ordre & godta</button>}
        {o.stage === "prep" && <button className="cta pc-cta-ready" onClick={(e) => { e.stopPropagation(); markReady(o); }}><Icon name="bag" size={16} />Klar</button>}
        {o.stage === "ready" && (isLev
          ? <button className="cta pc-cta-ghost" onClick={(e) => { e.stopPropagation(); dispatch(o); }}><Icon name="truck" size={16} />Bud har hentet</button>
          : <button className="cta pc-cta-ready" onClick={(e) => { e.stopPropagation(); complete(o); }}><Icon name="check" size={16} />Hentet av kunde</button>)}
        {o.stage === "deliv" && <button className="cta pc-cta-ghost" onClick={(e) => { e.stopPropagation(); complete(o); }}><Icon name="checkCircle" size={16} />Fullfør</button>}
        {o.stage === "past" && <div className="doneline"><Icon name="checkCircle" size={15} />{o.addr}</div>}
      </div>
    );
  };

  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--chip">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Aktive ordrer</h1>
        <span style={{ width: 38 }}></span>
      </div>

      <div className={"pc-venue " + (paused ? "paused" : "open")}>
        <span className="thumb"><Icon name="store" size={20} /></span>
        <div>
          <div className="nm">Forstandsby Store</div>
          <div className="st"><span className="d"></span>{paused ? "Stengt · tar ikke imot ordrer" : "Åpen · tar imot ordrer"}</div>
        </div>
        <span className="pc-venue-sw" role="switch" aria-checked={!paused} data-on={!paused} style={{ background: paused ? "var(--ae-gray-300)" : "var(--ae-success)" }} onClick={() => { const willPause = !paused; setPaused(willPause); toast && toast(willPause ? "Butikken er stengt for bestillinger" : "Butikken er åpen igjen"); }}><span className="knob" style={{ transform: paused ? "translateX(0)" : "translateX(18px)" }}></span></span>
      </div>

      <div className="pc-tabs">
        {PT_COLS.map((c) => {
          const n = orders.filter((o) => o.stage === c.key).length;
          return (
            <button key={c.key} className={"pc-tab " + c.cls + (tab === c.key ? " on" : "")} onClick={() => setTab(c.key)}>
              <span className="dot"></span><span className="t">{c.t}</span><span className="c">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="pc-list">
        {(() => {
          const list = orders.filter((o) => o.stage === tab);
          if (list.length) return list.map((o) => <Card key={o.id} o={o} />);
          const col = PT_COLS.find((c) => c.key === tab) || {};
          return (
            <div className={"pc-empty pc-empty--" + (col.cls || "")}>
              <span className="pc-empty-ic"><Icon name={col.icon || "receipt"} size={26} /></span>
              <div className="pc-empty-t">{col.et || "Ingen ordrer her"}</div>
              <div className="pc-empty-s">{col.es || ""}</div>
            </div>
          );
        })()}
      </div>

      {pauseSheet && <PauseSheet paused={paused} onClose={() => setPauseSheet(false)} onPause={(o) => { setPaused(true); setPauseSheet(false); toast && toast("Butikk på pause · " + o.t.toLowerCase()); }} onReopen={() => { setPaused(false); setPauseSheet(false); toast && toast("Butikken er åpen igjen"); }} />}
      {incoming && <NewOrderSheet order={incoming} onClose={() => setIncoming(null)} onAccept={(prep) => accept(incoming, prep)} onReject={(r) => { if (r === "timeout") doReject(incoming, "timeout"); else { setReject(incoming); setIncoming(null); } }} />}
      {reject && <RejectSheet order={reject} onClose={() => setReject(null)} onConfirm={(reason) => doReject(reject, reason)} />}
      {prepEdit && <PrepSheet order={prepEdit} onClose={() => setPrepEdit(null)} onSet={(p) => { if (window.AePrep) window.AePrep.set(prepEdit.id, p, "Forstandsby Store"); move(prepEdit.id, "prep", { prep: p }); setPrepEdit(null); toast && toast("Klargjøringstid oppdatert"); }} />}
      {menu && <OrderMenuSheet order={menu} onClose={() => setMenu(null)} onReject={() => { setReject(menu); setMenu(null); }} onDetail={() => { setDetail(menu); setMenu(null); }} toast={toast} />}
      {detail && (
        <div className="pc-detail-screen" style={{ position: "absolute", inset: 0, zIndex: 25, background: "var(--ae-lavender)", display: "flex", flexDirection: "column" }}>
          <OrderDetail order={orders.find((o) => o.id === detail.id) || detail}
            onBack={() => setDetail(null)}
            onMenu={() => setMenu(detail)}
            onAccept={(p) => { accept(detail, p); setDetail(null); }}
            onReady={() => { markReady(detail); setDetail(null); }}
            onDispatch={() => { dispatch(detail); setDetail(null); }}
            onComplete={() => { complete(detail); setDetail(null); }}
            onReject={() => { setReject(detail); setDetail(null); }}
            onEditPrep={() => setPrepEdit(detail)}
            toast={toast} />
        </div>
      )}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerLiveOrders = PartnerLiveOrders;
