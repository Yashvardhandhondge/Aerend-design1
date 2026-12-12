/* Customer — Order placed confirmation + live order tracking
   Faithful to Aerend-Customer trackOrder flow (10-state machine; home delivery path).
   Statuses: 1 pending → 2 accepted-by-store → 5 processing → 6 driver-assigned
             → 7 arriving(to store) → 8 picked-up(on the way) → 9 delivered */

function CustomerOrderPlaced({ orderNo, onTrack, onHome }) {
  return (
    <div className="op">
      <StatusBar />
      <div className="tk-head"><button className="ae-back" onClick={onHome}><Icon name="x" size={18} /></button><h1 style={{ flex: 1 }}></h1></div>
      <div className="op-body">
        <div className="op-ripple">
          <span className="ring"></span><span className="ring"></span><span className="ring"></span>
          <div className="op-badge"><img src="../../assets/aerend-mark-coral.svg" alt="" /></div>
        </div>
        <h1>Takk skal du ha!</h1>
        <p>Din bestilling er lagt inn og vil bli levert snart.</p>
        <div className="op-orderno">ORDRE #{orderNo}</div>
      </div>
      <div className="op-foot">
        <button className="ae-btn ae-btn--primary" onClick={onTrack}><Icon name="navigation" size={18} />Spor bestilling</button>
        <button className="ae-btn ae-btn--ghost" onClick={onHome}>Tilbake til hjem</button>
      </div>
    </div>
  );
}

/* status index → { stepIdx, title, msg, showDriver, driverPos } */
const TK_FLOW = [
  { status: 1, step: 0, title: "Ordre lagt inn", msg: "Bestillingen din venter på godkjenning fra butikken." },
  { status: 2, step: 0, title: "Godkjent av butikk", msg: "Forstandsby Store bekreftet bestillingen din." },
  { status: 5, step: 1, title: "Tilberedes", msg: "Bestillingen din er under behandling." },
  { status: 6, step: 1, title: "Sjåfør tildelt", msg: "Bestillingen din ble akseptert av Mayank C." },
  { status: 7, step: 2, title: "Sjåføren ankommer butikken", msg: "Mayank C. er på vei for å hente bestillingen." },
  { status: 8, step: 2, title: "På vei til deg", msg: "Mayank C. har hentet bestillingen og er på vei." },
  { status: 9, step: 3, title: "Levert", msg: "Bestillingen din er levert. God appetitt!" },
];

const TK_STEPS = [
  { t: "Bekreftet", ic: "checkCircle" },
  { t: "Tilberedes", ic: "store" },
  { t: "På vei", ic: "truck" },
  { t: "Levert", ic: "check" },
];

function TrackMap({ phase }) {
  // driver moves from store(left) toward dest(right) when phase>=8
  const driverPos = phase >= 8 ? { left: "62%", top: "58%" } : phase >= 6 ? { left: "30%", top: "42%" } : { left: "22%", top: "38%" };
  return (
    <div className="tk-map">
      <div className="dr-map-bg">
        <div className="water" style={{ width: 130, height: 120, right: -20, top: 90 }}></div>
        <div className="park" style={{ width: 80, height: 60, left: 24, top: 130 }}></div>
        <div className="road" style={{ width: 360, left: -20, top: 96, rotate: "6deg" }}></div>
        <div className="road" style={{ width: 300, left: 30, top: 170, rotate: "-10deg" }}></div>
        <div className="road" style={{ width: 7, height: 220, left: 250, top: 20, borderRadius: 7 }}></div>
      </div>
      <svg className="tk-route" viewBox="0 0 375 230" preserveAspectRatio="none">
        <path className="road2" d="M70 95 C 130 130, 180 110, 240 150" />
      </svg>
      <div className="tk-pin store" style={{ left: 70, top: 95 }}><Icon name="store" size={14} /></div>
      <div className="tk-pin dest" style={{ left: 250, top: 158 }}><Icon name="pin" size={14} /></div>
      {phase >= 6 && (
        <div className="tk-driver" style={driverPos}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="17" r="3.2"/><circle cx="18" cy="17" r="3.2"/><path d="M6 17 10 8h4l3 5"/><path d="M10 8h5"/></svg>
        </div>
      )}
    </div>
  );
}

/* Live-aktivitet: låseskjerm-/dynamisk-øy-stil oppsummering over kartet.
   Fire noder på en tykk skinne: butikk → pakket → på vei → hjemme. */
const LA_NODES = ["store", "box", "truck", "home"];

function LiveActivity({ step, title, sub, name, onCall, onChat }) {
  const pos = (i) => "calc(" + (i / 3) * 100 + "% - " + (i / 3) * 42 + "px)";
  const fillW = "calc(" + (step / 3) * 100 + "% - " + (step / 3) * 42 + "px + 42px)";
  return (
    <div className="la-wrap">
      <div className="la">
        <h2>{title}</h2>
        <p className="sub">{sub}</p>
        <div className="la-rail">
          <div className="bg"></div>
          <div className="fill" style={{ width: fillW }}></div>
          {LA_NODES.map((ic, i) => (
            <div key={ic} className={"la-node" + (i < step ? " on" : i === step ? " cur" : "")} style={{ left: pos(i) }}>
              <Icon name={ic} size={19} strokeWidth={2.2} />
            </div>
          ))}
        </div>
        <div className="la-person">
          <div className="av"><Icon name="user" size={22} /></div>
          <div className="nm">{name}</div>
          <div className="la-acts">
            <button onClick={onCall}><Icon name="phone" size={19} /></button>
            <button onClick={onChat}><Icon name="message" size={19} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerTrack({ orderNo, onClose, onChat, toast, liveActivity }) {
  const [idx, setIdx] = React.useState(0);
  const [prep, setPrep] = React.useState(window.AePrep ? window.AePrep.latest() : null);
  const prevPrep = React.useRef(prep ? prep.min : null);
  React.useEffect(() => {
    if (!window.AePrep) return;
    return window.AePrep.subscribe((p) => {
      setPrep(p);
      if (p && p.min != null && prevPrep.current != null && p.min !== prevPrep.current && toast) {
        toast(p.min > prevPrep.current ? "Butikken trenger litt mer tid — klar om " + p.min + " min" : "Gode nyheter! Maten er klar allerede om " + p.min + " min");
      }
      if (p) prevPrep.current = p.min;
    });
  }, []);
  const cur = TK_FLOW[idx];
  const times = React.useRef(["13:58", "13:59", "14:03", "14:06", "14:11", "14:18", "14:34"]);

  // auto-advance through the flow to simulate a live order
  React.useEffect(() => {
    if (idx >= TK_FLOW.length - 1) return;
    const t = setTimeout(() => setIdx((i) => Math.min(i + 1, TK_FLOW.length - 1)), idx === 0 ? 3200 : 4200);
    return () => clearTimeout(t);
  }, [idx]);

  const delivered = cur.status === 9;
  const driverAssigned = cur.status >= 6;
  const showOtp = cur.status >= 7 && cur.status < 9;
  const etaMin = [22, 21, 18, 16, 12, 7, 0][idx];

  return (
    <div className="tk">
      <StatusBar />
      <div className="tk-head">
        <button className="ae-back" onClick={onClose}><Icon name="chevLeft" size={18} /></button>
        <h1>Spor bestilling</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <TrackMap phase={cur.status} />
      {liveActivity && (
        <LiveActivity
          step={cur.step}
          title={cur.title}
          sub={delivered ? "Levert 14:34" : "Beregnet ankomst 14:34"}
          name={driverAssigned ? "Mayank C." : "Forstandsby Store"}
          onCall={() => toast && toast(driverAssigned ? "Ringer sjåføren…" : "Ringer butikken…")}
          onChat={onChat}
        />
      )}
      <div className="tk-card">
        <div className="tk-card-scroll">
          <div className={"tk-status-head" + (delivered ? " done" : "")}>
            <div className="pulse-dot"><span className="ic"><Icon name={delivered ? "checkCircle" : "navigation"} size={20} /></span></div>
            <div className="txt"><h2>{cur.title}</h2><p>{cur.msg}</p>{prep && prep.changed && cur.status < 7 && <p style={{ marginTop: 4, color: "var(--ae-purple-700)", fontWeight: 700 }}>Butikken oppdaterte tilberedningstiden — klar om {prep.min} min.</p>}</div>
            {!delivered && <div className="tk-eta"><div className="v">{etaMin}</div><div className="l">min igjen</div></div>}
          </div>

          <div className="tk-steps">
            {TK_STEPS.map((s, i) => {
              const state = i < cur.step ? "done" : i === cur.step ? (delivered && i === 3 ? "done" : "active") : "";
              return (
                <div className={"tk-step " + state} key={s.t}>
                  <div className="rail">
                    <div className="node">{state === "done" ? <Icon name="check" size={14} strokeWidth={2.6} /> : <Icon name={s.ic} size={14} />}</div>
                    {i < TK_STEPS.length - 1 && <div className="line"></div>}
                  </div>
                  <div className="body">
                    <div className="t">{s.t}</div>
                    {state === "done" && <div className="time">{times.current[Math.min(i, idx)]}</div>}
                    {state === "active" && <div className="time">{times.current[idx]}</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {showOtp && (
            <div className="tk-otp">
              <div className="body"><div className="l">Bekreftelseskode</div><div className="s">Oppgi denne til sjåføren ved levering</div></div>
              <div className="code"><span>2</span><span>5</span><span>7</span><span>9</span></div>
            </div>
          )}

          {driverAssigned ? (
            <div className="tk-person">
              <div className="av" style={{ background: "linear-gradient(135deg,#d9a589,#97633f)" }}><Icon name="user" size={24} /></div>
              <div className="body"><div className="nm">Mayank C.</div><div className="role"><span className="star">★ 4,9</span> · Bud · Sykkel</div></div>
              <div className="acts">
                <button className="call" onClick={() => toast && toast("Ringer sjåføren…")}><Icon name="phone" size={17} /></button>
                <button className="chat" onClick={onChat}><Icon name="message" size={17} /></button>
              </div>
            </div>
          ) : (
            <div className="tk-person">
              <div className="av" style={{ background: "var(--ae-purple-600)" }}><Icon name="store" size={24} /></div>
              <div className="body"><div className="nm">Forstandsby Store</div><div className="role"><span className="star">★ 4,9</span> · Vestre Strømkaien 7</div></div>
              <div className="acts">
                <button className="call" onClick={() => toast && toast("Ringer butikken…")}><Icon name="phone" size={17} /></button>
                <button className="chat" onClick={onChat}><Icon name="message" size={17} /></button>
              </div>
            </div>
          )}

          <div className="tk-addr">
            <span className="ic"><Icon name="store" size={16} /></span>
            <div><div className="k">Hentes fra</div><div className="v">Forstandsby Store · Vestre Strømkaien 7</div></div>
          </div>
          <div className="tk-addr">
            <span className="ic"><Icon name="pin" size={16} /></span>
            <div><div className="k">Leveres til</div><div className="v">Hjemme · Vestre Strømkaien 7, 5012 Bergen</div></div>
          </div>
          <div style={{ height: 6 }}></div>
        </div>
        <div className="tk-foot">
          {delivered ? (
            <button className="ae-btn ae-btn--primary tk-delivered-cta" onClick={onClose}><Icon name="check" size={18} />Ferdig</button>
          ) : cur.status <= 2 ? (
            <button className="tk-cancel" onClick={() => toast && toast("Bestillingen er kansellert")}>Avbryt bestillingen</button>
          ) : (
            <button className="ae-btn ae-btn--secondary" onClick={() => toast && toast("Hjelp er på vei — kommer snart")} style={{ height: 48 }}><Icon name="info" size={16} />Trenger du hjelp?</button>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CustomerOrderPlaced, CustomerTrack, LiveActivity });
