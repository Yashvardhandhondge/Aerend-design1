/* Driver — shared stylized map */
function DriverMap({ phase }) {
  // phase: 'idle' | 'pickup' | 'dropoff'
  return (
    <div className="dr-map-bg">
      <div className="water" style={{ width: 150, height: 220, left: 150, top: 250 }}></div>
      <div className="park" style={{ width: 90, height: 70, left: 30, top: 360 }}></div>
      <div className="park" style={{ width: 70, height: 60, right: 24, top: 180 }}></div>
      <div className="road" style={{ width: 320, left: -10, top: 200, rotate: "8deg" }}></div>
      <div className="road" style={{ width: 280, left: 40, top: 420, rotate: "-12deg" }}></div>
      <div className="road" style={{ width: 8, height: 360, left: 250, top: 120, borderRadius: 8 }}></div>
      {phase !== "idle" && (
        <React.Fragment>
          <svg className="dr-route" viewBox="0 0 375 520" preserveAspectRatio="none">
            <path d={phase === "pickup" ? "M60 130 C 90 230, 60 320, 150 360 S 250 420, 300 470" : "M300 120 C 250 200, 280 300, 180 350 S 90 430, 70 480"} />
          </svg>
          <div className={"dr-pin start"} style={phase === "pickup" ? { left: 60, top: 130 } : { left: 300, top: 120 }}><Icon name="store" size={15} /></div>
          <div className={"dr-pin end"} style={phase === "pickup" ? { left: 300, top: 470 } : { left: 70, top: 480 }}><Icon name="pin" size={15} /></div>
          <div className="dr-car" style={{ left: 180, top: 300 }}><Icon name="navigation" size={14} fill /></div>
        </React.Fragment>
      )}
      <button className="dr-recenter"><Icon name="navigation" size={18} /></button>
    </div>
  );
}
window.DriverMap = DriverMap;

/* Demand-forecast bar graph (offline dashboard) */
const DR_DEMAND = [
  { h: "09", v: 30, lv: "lo" }, { h: "10", v: 42, lv: "md" }, { h: "11", v: 58, lv: "md" },
  { h: "12", v: 88, lv: "hi" }, { h: "13", v: 72, lv: "hi" }, { h: "14", v: 46, lv: "md" },
  { h: "15", v: 38, lv: "lo" }, { h: "16", v: 64, lv: "md" }, { h: "17", v: 92, lv: "hi" },
  { h: "18", v: 100, lv: "hi" }, { h: "19", v: 70, lv: "hi" }, { h: "20", v: 40, lv: "md" },
];
const DR_NOW = 6; // 15:00
function DemandGraph() {
  return (
    <div className="dr-demand">
      <div className="hd">
        <span className="t">Forventet etterspørsel</span>
        <span className="now">Nå · 15:00</span>
      </div>
      <div className="dr-demand-bars">
        {DR_DEMAND.map((d, i) => (
          <div key={d.h} className={"col" + (i === DR_NOW ? " now" : "")}>
            <div className={"bar " + d.lv} style={{ height: d.v + "%" }}></div>
            <div className="h">{d.h}</div>
          </div>
        ))}
      </div>
      <div className="dr-demand-legend">
        <span className="lg"><span className="sw" style={{ background: "var(--ae-purple-100)" }}></span>Lav</span>
        <span className="lg"><span className="sw" style={{ background: "var(--ae-purple-500)" }}></span>Middels</span>
        <span className="lg"><span className="sw" style={{ background: "var(--ae-purple-600)" }}></span>Høy</span>
      </div>
    </div>
  );
}
window.DemandGraph = DemandGraph;

/* Driver — Home. Offline = dashboard (status + slide-to-online + demand +
   week earnings). Online = live map waiting for orders. */
function DriverHome({ onMenu, onOrder, onMode, onNav, declined }) {
  const [online, setOnline] = React.useState(false);
  const [vehId, setVehId] = React.useState("bike");
  const [vehSheet, setVehSheet] = React.useState(false);
  const armed = React.useRef(false);
  const curVeh = ONB_VEHICLES.find((v) => v.id === vehId) || ONB_VEHICLES[0];

  // Auto-arrive one offer shortly after going online (prototype demo).
  React.useEffect(() => {
    if (!online || declined || armed.current) return;
    armed.current = true;
    const t = setTimeout(() => onOrder && onOrder(), 1500);
    return () => clearTimeout(t);
  }, [online, declined]);

  const VerifiedBadge = () => (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(34,167,105,0.12)", color: "var(--ae-success)", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>
      <Icon name="shield" size={12} />Verifisert med BankID
    </div>
  );

  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--chip">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Ærend Bud</h1>
        <ModeChip onClick={onMode} />
      </div>

      {!online ? (
        /* ---------- OFFLINE DASHBOARD ---------- */
        <div className="dr-dash">
          <div className="dr-status off">
            <div className="beam"></div>
            <div className="eyebrow">Mayank C. · Bergen</div>
            <h1>Du er frakoblet</h1>
            <p>Gå på nett for å begynne å motta oppdrag i området ditt.</p>
            <span className="statusdot"><span className="d"></span>Frakoblet</span>
          </div>

          <SwipeToAccept variant="purple" label="Sveip for å gå på nett" doneLabel="På nett" icon="navigation" onComplete={() => setOnline(true)} />

          <div className="dsub-label">Denne uken</div>
          <button className="dr-weekcard" onClick={() => onNav && onNav("earnings")}>
            <div>
              <div className="l">Din inntjening denne uken</div>
              <div className="v">2 640 <span style={{ fontSize: 16 }}>kr</span></div>
              <div className="sub"><Icon name="arrowUpRight" size={12} />34 leveringer · +180 kr i tips</div>
            </div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>

          <div className="dsub-label">Når lønner det seg</div>
          <DemandGraph />

          <div className="dsub-label">Din profil</div>
          <div className="dsub-card" style={{ marginBottom: 0 }}>
            <div className="dsub-row" style={{ gap: 13 }}>
              <span className="ic"><VehGlyph kind={curVeh.g} size={20} /></span>
              <div className="body"><div className="t">{curVeh.nm}</div><div className="s">Aktivt kjøretøy</div></div>
              <button className="veh-edit" onClick={() => setVehSheet(true)} style={{ marginLeft: "auto" }}><Icon name="edit" size={10} />Endre</button>
            </div>
            <div className="dsub-row"><span className="ic"><Icon name="shield" size={18} /></span><div className="body"><div className="t">Identitet bekreftet</div><div className="s">Verifisert med BankID</div></div><Icon name="checkCircle" size={18} style={{ color: "var(--ae-success)" }} /></div>
          </div>
        </div>
      ) : (
        /* ---------- ONLINE — LIVE MAP ---------- */
        <div className="ae-body" style={{ padding: 0, position: "relative" }}>
          <DriverMap phase="idle" />
          <div className="dr-waiting">
            <span className="chip"><span className="pulse"></span>Pålogget · venter på oppdrag</span>
          </div>
          {declined && (
            <div className="dg-empty" key="empty">
              <span className="ic"><Icon name="bell" size={28} /><span className="ping"></span></span>
              <div className="t">Ingen bestillinger for øyeblikket</div>
              <div className="s">Du er på nett. Vi varsler deg så snart et nytt oppdrag kommer inn.</div>
            </div>
          )}
          <div className="dr-dock">
            <div className="top">
              <div className="av"><Icon name="user" size={26} /></div>
              <div className="nm"><div className="n">Mayank C.</div><div className="role">Bud · Bergen</div></div>
              <div className="online" data-on={online}>
                <span className="lbl">På nett</span>
                <span className="dr-toggle" data-on={online} onClick={() => { armed.current = false; setOnline(false); }}></span>
              </div>
            </div>
            <div style={{ marginTop: 11 }}><VerifiedBadge /></div>
            <div className="row2">
              <div className="modes"><b>Klar for oppdrag</b>Butikk- og budlevering</div>
              <button className={"order-btn" + (!declined ? " dg-attn" : "") + (declined ? " waiting" : "")} onClick={onOrder}>{declined ? <><Icon name="clock" size={15} />Nytt oppdrag kommer snart</> : <><Icon name="bag" size={15} />Ny ordre</>}</button>
              <div className="veh">
                <button className="box" onClick={() => setVehSheet(true)} aria-label="Endre kjøretøy"><VehGlyph kind={curVeh.g} size={26} /></button>
                <div className="lbl">{curVeh.nm}</div>
                <button className="veh-edit" onClick={() => setVehSheet(true)}><Icon name="edit" size={10} />Endre</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {vehSheet && <VehicleSheet current={vehId} onPick={(id) => { setVehId(id); setVehSheet(false); }} onClose={() => setVehSheet(false)} />}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverHome = DriverHome;
