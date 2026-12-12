/* Driver — active task flow. Linear state machine:
   Offer → Accept → Nav to pickup → Confirm pickup → [ Nav to drop-off →
   Confirm delivery ] × N stops → Done. One step = one screen = one action.
   Orders are data-driven: a single-stop order is just stops.length === 1,
   a flerstopp (multi-stop) order batches several deliveries after one pickup. */

const DR_ORDER_SINGLE = {
  id: "AE-2207", multi: false, store: "Forstandsby Store", storeShort: "Forstandsby",
  storeAddr: "Dag Hammarskjolds v. 7, 5144 Fyllingsdalen", pickupEta: "8 min", pickupKm: "2,1 km",
  pay: "58 kr", totalKm: "3,4 km", totalMin: "22 min",
  stops: [
    {
      customer: "Didrik H.", area: "Bergen sentrum", addr: "Vestre Strømkaien 7, 5012 Bergen",
      eta: "12 min", km: "3,4 km", contactless: true,
      note: "«Ring på ringeklokke merket 'H. Nesse'. Sett posen på matten hvis jeg ikke åpner.»",
      base: 33, dist: 9, tip: 16,
      items: [{ q: 2, nm: "Margherita pizza" }, { q: 1, nm: "Cæsarsalat", cold: true }, { q: 2, nm: "Brus 0,5 l", cold: true }, { q: 1, nm: "Hvitløksbrød" }],
    },
  ],
};
window.DR_ORDER_SINGLE = DR_ORDER_SINGLE;

const DR_ORDER_MULTI = {
  id: "AE-2210", multi: true, store: "Forstandsby Store", storeShort: "Forstandsby",
  storeAddr: "Dag Hammarskjolds v. 7, 5144 Fyllingsdalen", pickupEta: "8 min", pickupKm: "2,1 km",
  pay: "98 kr", totalKm: "5,2 km", totalMin: "34 min",
  stops: [
    {
      customer: "Didrik H.", area: "Bergen sentrum", addr: "Vestre Strømkaien 7, 5012 Bergen",
      eta: "12 min", km: "3,4 km", contactless: true,
      note: "«Sett posen på matten hvis jeg ikke åpner.»",
      base: 30, dist: 8, tip: 12,
      items: [{ q: 1, nm: "Margherita pizza" }, { q: 1, nm: "Brus 0,5 l", cold: true }],
    },
    {
      customer: "Ingrid S.", area: "Møhlenpris", addr: "Konsul Børs gate 4, 5006 Bergen",
      eta: "9 min", km: "1,8 km", contactless: false,
      note: "«Kom opp til 3. etasje og ring på.»",
      base: 28, dist: 6, tip: 14,
      items: [{ q: 2, nm: "Sushi 12 stk", cold: true }, { q: 1, nm: "Edamame", cold: true }],
    },
  ],
};
window.DR_ORDER_MULTI = DR_ORDER_MULTI;

const drStopTotal = (s) => s.base + s.dist + s.tip;

/* Short attention cue when an offer arrives — sound + haptic (Wolt's #1
   courier complaint is silent alerts, so it's built in from the start). */
function playOfferAlert() {
  try {
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ac = new Ctx();
    [0, 0.18].forEach((t, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = i ? 1180 : 880;
      o.connect(g); g.connect(ac.destination);
      const s = ac.currentTime + t;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.14, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.15);
      o.start(s); o.stop(s + 0.16);
    });
    setTimeout(() => ac.close && ac.close(), 600);
  } catch (e) { /* audio blocked before user gesture — fine */ }
}
window.playOfferAlert = playOfferAlert;

/* ============ SCREEN 2 — Tilbud (nytt oppdrag) ============ */
function DriverOrderSheet({ order, onAccept, onClose, onDecline }) {
  const o = order || DR_ORDER_SINGLE;
  const [muted, setMuted] = React.useState(false);
  const [expired, setExpired] = React.useState(false);
  const [prep, setPrep] = React.useState(window.AePrep ? window.AePrep.latest() : null);
  React.useEffect(() => { if (window.AePrep) return window.AePrep.subscribe(setPrep); }, []);
  React.useEffect(() => { if (!muted) playOfferAlert(); }, []); // eslint-disable-line
  React.useEffect(() => {
    const t = setTimeout(() => { setExpired(true); (onDecline || onClose)(); }, 20000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line
  return (
    <div className="dr-sheet-overlay">
      <div className="dr-sheet">
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head">
          <h2>Nytt oppdrag</h2>
          {o.multi && <span className="dr-offer-badge"><Icon name="navigation" size={12} />Flerstopp</span>}
          <button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>

        <div className="dr-offer-alert">
          <span className="bell"><Icon name="bell" size={16} /></span>
          {muted ? "Varsel dempet" : "Nytt oppdrag · lyd og vibrasjon på"}
          <button className="mut" onClick={() => setMuted((m) => !m)} aria-label="Demp varsel"><Icon name={muted ? "bell" : "check"} size={14} /></button>
        </div>

        <div className="dr-offer-timer"><div className={"fill run" + (expired ? " warn" : "")}></div></div>

        <div className="dr-offer-pay">
          <div className="l">Anslått betaling</div>
          <div className="v">{o.pay}</div>
          <div className="tip">Tips beholder du i sin helhet</div>
        </div>

        <div className="dr-offer-meta">
          <div className="c"><Icon name="bag" size={18} /><div className="k">Stopp</div><div className="val">{o.multi ? o.stops.length + " leveringer" : "1 levering"}</div></div>
          <div className="c"><Icon name="navigation" size={18} /><div className="k">Distanse</div><div className="val">{o.totalKm}</div></div>
          <div className="c"><Icon name="clock" size={18} /><div className="k">Est. tid</div><div className="val">{o.totalMin}</div></div>
        </div>

        <div className="dr-pay-route" style={{ margin: "2px 0 4px" }}>
          <div className="stop from">
            <div className="mk"><div className="ring"></div><div className="line"></div></div>
            <div><div className="lbl">Hent hos · {o.store}</div><div className="addr">{o.storeAddr}</div>{prep && prep.changed && <div style={{ marginTop: 4, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-100)", borderRadius: 999, padding: "3px 10px" }}><Icon name="clock" size={12} />Butikken: klar om {prep.min} min</div>}</div>
          </div>
          {o.stops.map((s, i) => (
            <div className="stop" key={i} style={i < o.stops.length - 1 ? { paddingBottom: 8 } : null}>
              <div className="mk">
                {o.multi ? <div className="pin num">{i + 1}</div> : <div className="pin"><Icon name="pin" size={18} /></div>}
                {i < o.stops.length - 1 && <div className="line" style={{ flex: 1, width: 2, borderLeft: "2px dotted var(--ae-gray-300)", margin: "4px 0", minHeight: 18 }}></div>}
              </div>
              <div><div className="lbl">{o.multi ? "Levering " + (i + 1) + " · " + s.customer : "Leveringsområde · " + s.area}</div><div className="addr">{s.addr}</div></div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
          <button className="dr-btn dr-btn--ghost" onClick={onDecline || onClose} style={{ color: "var(--ae-error)", boxShadow: "inset 0 0 0 1.5px rgba(220,64,64,0.35)" }}><Icon name="x" size={17} />Avslå</button>
          <SwipeToAccept onComplete={onAccept} label="Sveip for å akseptere" />
        </div>
      </div>
    </div>
  );
}
window.DriverOrderSheet = DriverOrderSheet;

/* Small "Levering X av Y" leg pill for multi-stop nav/confirm headers */
function LegPill({ order, stopIdx }) {
  if (!order || !order.multi) return null;
  return <div className="dr-legpill"><Icon name="navigation" size={12} />Levering {stopIdx + 1} av {order.stops.length}</div>;
}
window.LegPill = LegPill;

/* ============ SCREENS 3 & 5 — Naviger til henting / levering ============
   The navigation screen (DriverNav) lives in Navigation.jsx: a live Leaflet
   map with the Ærend turn-by-turn layer on top. LegPill (above) is shared. */

/* ============ Bekreft levering med kode (OTP) — beholdt ============ */
function DriverOTP({ order, stopIdx = 0, onConfirm, onBack }) {
  const o = order || DR_ORDER_SINGLE;
  const who = (o.stops[stopIdx] || o.stops[0]).customer;
  const [code, setCode] = React.useState(["2", "5", "7", ""]);
  const active = code.findIndex((c) => c === "");
  const press = (n) => setCode((c) => {
    const i = c.findIndex((x) => x === "");
    if (i === -1) return c;
    const nc = [...c]; nc[i] = String(n); return nc;
  });
  const del = () => setCode((c) => {
    let i = c.findIndex((x) => x === ""); i = i === -1 ? c.length - 1 : i - 1;
    if (i < 0) return c; const nc = [...c]; nc[i] = ""; return nc;
  });
  const full = code.every((x) => x !== "");
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head">
        <button className="icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Bekreft med kode</h1>
        <span style={{ width: 36 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "8px 20px 20px" }}>
        <p className="dr-otp-sub">Be <b style={{ color: "var(--ae-midnight)" }}>{who}</b> om den 4-sifrede koden som vises i appen for å bekrefte overlevering.</p>
        <div className="dr-otp-cells">
          {code.map((c, i) => (
            <div key={i} className={"cell" + (c ? " filled" : "") + (i === active ? " active" : "")}>{c}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: "auto" }}>
          {[1,2,3,4,5,6,7,8,9].map((n) => (
            <button key={n} className="ae-btn ae-btn--secondary" style={{ height: 56, fontSize: 22, fontWeight: 800 }} onClick={() => press(n)}>{n}</button>
          ))}
          <span></span>
          <button className="ae-btn ae-btn--secondary" style={{ height: 56, fontSize: 22, fontWeight: 800 }} onClick={() => press(0)}>0</button>
          <button className="ae-btn ae-btn--secondary" style={{ height: 56 }} onClick={del}><Icon name="x" size={20} /></button>
        </div>
        <button className="dr-btn dr-btn--primary" disabled={!full} onClick={onConfirm} style={{ marginTop: 16, width: "100%", opacity: full ? 1 : 0.5 }}><Icon name="check" size={18} />Bekreft levering</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverOTP = DriverOTP;

/* ============ SCREEN 7 — Fullført (payout) ============ */
function DriverPayout({ order, onDone }) {
  const o = order || DR_ORDER_SINGLE;
  const total = o.stops.reduce((n, s) => n + drStopTotal(s), 0);
  const tips = o.stops.reduce((n, s) => n + s.tip, 0);
  return (
    <div className="dr-pay-screen" style={{ display: "contents" }}>
      <StatusBar />
      <div className="ae-body" style={{ background: "#fff", padding: 0 }}>
        <div className="dr-pay-head"><div className="ttl">Oppdrag fullført 🎉</div></div>
        <div style={{ display: "grid", placeItems: "center", padding: "8px 0 0" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(34,167,105,0.12)", color: "var(--ae-success)", display: "grid", placeItems: "center" }}><Icon name="checkCircle" size={38} /></div>
        </div>
        <div className="dr-pay-amount"><div className="l">Du tjente</div><div className="v">{total} kr</div></div>
        <div className="dr-pay-booking"><div className="bk">Ordre #{o.id}{o.multi ? " · " + o.stops.length + " leveringer" : ""}</div><div className="dt">I dag · 13:58 · {o.totalKm} · {o.totalMin}</div></div>
        <div className="dr-pay-block">
          <div className="dr-pay-route">
            <div className="stop from"><div className="mk"><div className="ring"></div><div className="line"></div></div><div><div className="lbl">Hentet</div><div className="addr">{o.store}, Fyllingsdalen</div></div></div>
            {o.stops.map((s, i) => (
              <div className="stop" key={i} style={i < o.stops.length - 1 ? { paddingBottom: 8 } : null}>
                <div className="mk">
                  {o.multi ? <div className="pin num sm">{i + 1}</div> : <div className="pin"><Icon name="pin" size={18} /></div>}
                  {i < o.stops.length - 1 && <div className="line" style={{ flex: 1, width: 2, borderLeft: "2px dotted var(--ae-gray-300)", margin: "4px 0", minHeight: 16 }}></div>}
                </div>
                <div><div className="lbl">Levert {o.multi ? "til " + s.customer : "til"}</div><div className="addr">{s.addr}</div></div>
              </div>
            ))}
          </div>
        </div>
        {o.multi ? (
          <React.Fragment>
            {o.stops.map((s, i) => (
              <div className="dr-pay-type" key={i} style={i ? { paddingTop: 0 } : null}><span className="k">Levering {i + 1} · {s.customer}</span><span className="v">{drStopTotal(s)} kr</span></div>
            ))}
            <div className="dr-pay-type" style={{ paddingTop: 0 }}><span className="k">Herav tips <small style={{ fontWeight: 700, color: "var(--ae-gray-500)" }}>(100 % til deg)</small></span><span className="v" style={{ color: "var(--ae-success)" }}>{tips} kr</span></div>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <div className="dr-pay-type"><span className="k">Grunnpris</span><span className="v">{o.stops[0].base} kr</span></div>
            <div className="dr-pay-type" style={{ paddingTop: 0 }}><span className="k">Distansetillegg · {o.stops[0].km}</span><span className="v">{o.stops[0].dist} kr</span></div>
            <div className="dr-pay-type" style={{ paddingTop: 0 }}><span className="k">Tips <small style={{ fontWeight: 700, color: "var(--ae-gray-500)" }}>(100 % til deg)</small></span><span className="v" style={{ color: "var(--ae-success)" }}>{o.stops[0].tip} kr</span></div>
          </React.Fragment>
        )}
        <div style={{ padding: "4px 20px 8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(34,167,105,0.10)", borderRadius: 14, padding: "12px 13px" }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: "var(--ae-success)", color: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="wallet" size={17} /></span>
            <div><div style={{ fontSize: 13, fontWeight: 800, color: "var(--ae-midnight)" }}>Lagt til i lommeboken</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", fontWeight: 600, marginTop: 1 }}>Utbetales fredag 6. juni</div></div>
          </div>
        </div>
      </div>
      <div className="dr-pay-foot"><button className="btn" onClick={onDone}><Icon name="check" size={19} />Tilbake til oppdrag</button></div>
      <div className="ae-home-indicator"></div>
    </div>
  );
}
window.DriverPayout = DriverPayout;
