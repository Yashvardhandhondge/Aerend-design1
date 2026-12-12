/* Ærend Dugnad — Budapp screens.
   Built from the existing driver kit (.dr-*, .dsub-*) + the .dg-* layer.
   Mayank C. is a Fana IL member; earnings track toward the 10 000 kr
   tax-free club limit. */

const DG_TEAM = { name: "Fana Fotball", init: "F", crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png" };

function DCrest({ size = 26, fontSize, bg }) {
  if (DG_TEAM.logo && !bg) return <span className="mk-logo" style={{ width: size, height: size, backgroundImage: `url(${DG_TEAM.logo})` }}></span>;
  return <span className="dg-crest" style={{ width: size, height: size, background: bg || DG_TEAM.crest, fontSize: fontSize || Math.round(size * 0.42), boxShadow: "none" }}>{DG_TEAM.init}</span>;
}

/* shared map (from driver kit) */
function DGMap({ phase }) {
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
          <svg className="dr-route" viewBox="0 0 375 520" preserveAspectRatio="none"><path d="M60 130 C 90 230, 60 320, 150 360 S 250 420, 300 470" /></svg>
          <div className="dr-pin start" style={{ left: 60, top: 130 }}><Icon name="store" size={15} /></div>
          <div className="dr-pin end" style={{ left: 300, top: 470 }}><Icon name="pin" size={15} /></div>
          <div className="dr-car" style={{ left: 170, top: 300 }}><Icon name="navigation" size={14} fill /></div>
        </React.Fragment>
      )}
      <button className="dr-recenter"><Icon name="navigation" size={18} /></button>
    </div>
  );
}

/* ============ SCREEN 1 — Hjem / på nett ============ */
/* Bottom sheet to change delivery vehicle ("modus") from the home dock. */
function VehicleSheet({ current, onPick, onClose }) {
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head">
          <h2>Endre kjøretøy</h2>
          <button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="dg-onb-grid">
          {ONB_VEHICLES.map((v) => (
            <button key={v.id} className={"dg-onb-opt veh" + (current === v.id ? " on" : "")} onClick={() => onPick(v.id)}>
              <span className="g"><VehGlyph kind={v.g} size={28} /></span>
              <span className="nm">{v.nm}</span>
              <span className="s">{v.s}</span>
              <span className="rad">{current === v.id && <Icon name="check" size={13} strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DDrHome({ onMenu, onOrder, onMode, declined }) {
  const [online, setOnline] = React.useState(true);
  const [vehId, setVehId] = React.useState("bike");
  const [vehSheet, setVehSheet] = React.useState(false);
  const curVeh = ONB_VEHICLES.find((v) => v.id === vehId) || ONB_VEHICLES[0];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--chip">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Ærend Bud</h1>
        <ModeChip onClick={onMode} />
      </div>
      <div className="ae-body" style={{ padding: 0, position: "relative" }}>
        <DGMap phase="idle" />
        <div className="dr-home-stats">
          <div className="st"><span className="ic"><Icon name="bag" size={18} /></span><div><div className="l">Dagens leveringer</div><div className="v">6 fullført</div></div></div>
          <div className="st"><span className="ic"><Icon name="coins" size={18} /></span><div><div className="l">Tjent i dag</div><div className="v">428 NOK</div></div></div>
        </div>
        <div style={{ position: "absolute", top: 96, left: 16, right: 16, zIndex: 4, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", borderRadius: 999, padding: "7px 14px", boxShadow: "var(--ae-shadow-card)", fontSize: 12.5, fontWeight: 800, color: "var(--ae-midnight)", whiteSpace: "nowrap" }}>
            <DCrest size={20} fontSize={10} /><span>Kjører for {DG_TEAM.name}</span>
          </div>
        </div>
        {declined && (
          <div className="dg-empty" key="empty">
            <span className="ic"><Icon name="bell" size={28} /><span className="ping"></span></span>
            <div className="t">Ingen bestillinger for øyeblikket</div>
            <div className="s">Du er på nett. Vi varsler deg så snart en ny ordre kommer inn.</div>
          </div>
        )}
        <div className="dr-dock">
          <div className="top">
            <div className="av"><Icon name="user" size={26} /></div>
            <div className="nm">
              <div className="n">Mayank C.</div>
              <div className="role">{DG_TEAM.name}-medlem · Bergen</div>
            </div>
            <div className="online" data-on={online}>
              <span className="lbl">{online ? "På nett" : "Frakoblet"}</span>
              <span className="dr-toggle" data-on={online} onClick={() => setOnline((v) => !v)}></span>
            </div>
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 11, background: "rgba(34,167,105,0.12)", color: "var(--ae-success)", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>
            <Icon name="shield" size={12} />Verifisert med BankID
          </div>
          <div className="row2">
            <div className="modes"><b>{online ? "Klar for ordre" : "Frakoblet"}</b>Butikk- og budlevering</div>
            <button className={"order-btn" + (online && !declined ? " dg-attn" : "") + (declined ? " waiting" : "")} onClick={online ? onOrder : undefined} style={online ? {} : { opacity: 0.5 }}>{declined ? <><Icon name="clock" size={15} />Ny bestilling kommer snart</> : <><Icon name="bag" size={15} />Ny ordre</>}</button>
            <div className="veh">
              <button className="box" onClick={() => setVehSheet(true)} aria-label="Endre kjøretøy"><VehGlyph kind={curVeh.g} size={26} /></button>
              <div className="lbl">{curVeh.nm}</div>
              <button className="veh-edit" onClick={() => setVehSheet(true)}><Icon name="edit" size={10} />Endre</button>
            </div>
          </div>
        </div>
      </div>
      {vehSheet && <VehicleSheet current={vehId} onPick={(id) => { setVehId(id); setVehSheet(false); }} onClose={() => setVehSheet(false)} />}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* progress ring */
function Ring({ pct, color, value, unit, of }) {
  const r = 70, c = 2 * Math.PI * r, dash = c * pct;
  return (
    <div className="dg-ring">
      <svg width="168" height="168" viewBox="0 0 168 168">
        <circle cx="84" cy="84" r={r} fill="none" stroke="var(--ae-gray-100)" strokeWidth="14" />
        <circle cx="84" cy="84" r={r} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - dash} />
      </svg>
      <div className="center"><div className="v">{value}{unit && <span className="u">{unit}</span>}</div><div className="of">{of}</div></div>
    </div>
  );
}

const DG_MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
function MonthBars({ data, upto, green }) {
  return (
    <div className="dg-bars">
      {data.map((h, i) => (
        <div key={i} className={"col" + (green ? " green" : (i === upto ? " on" : ""))}>
          <div className="bar" style={{ height: Math.max(6, h) + "%" }}></div>
          <div className="m">{DG_MONTHS[i]}</div>
        </div>
      ))}
    </div>
  );
}

/* ============ SCREEN 2 — Min opptjening (skattefri-tracker) ============ */
function DDrEarnings({ onBack, nearLimit }) {
  const earned = nearLimit ? 9100 : 6400;
  const pct = earned / 10000;
  const remaining = 10000 - earned;
  const bars = [22, 35, 30, 48, 55, 62, 70, 58, 75, 80, nearLimit ? 92 : 66, 40];
  const color = nearLimit ? "var(--ae-warning)" : "var(--ae-purple-600)";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dsub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Min opptjening</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="dsub-body">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
          <div className="dg-via" style={{ fontSize: 12 }}><DCrest size={16} fontSize={9} />Opptjening gjennom {DG_TEAM.name}</div>
        </div>
        <Ring pct={pct} color={color} value={earned.toLocaleString("nb-NO")} unit="kr" of={"av 10 000 kr"} />
        <p style={{ textAlign: "center", fontSize: 13.5, fontWeight: 700, color: nearLimit ? "var(--ae-warning)" : "var(--ae-midnight)", margin: "14px 0 16px", letterSpacing: "-0.01em" }}>
          {nearLimit ? "Bare " : "Du har "}{remaining.toLocaleString("nb-NO")} kr igjen før skattegrensen
        </p>

        <div className="dg-info" style={{ marginBottom: 16 }}>
          <span className="ic"><Icon name="info" size={18} /></span>
          <p>Som medlem av {DG_TEAM.name} kan du tjene inntil 10 000 kr skattefritt i år gjennom klubben.</p>
        </div>

        <div className="dsub-stat-grid">
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="user" size={14} /></span>Til deg i år</div><div className="v">{earned.toLocaleString("nb-NO")} kr</div></div>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="heart" size={14} /></span>Til {DG_TEAM.name} i år</div><div className="v" style={{ color: "var(--ae-success)" }}>4 100 kr</div></div>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="bag" size={14} /></span>Leveringer i år</div><div className="v">142</div></div>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="star" size={14} /></span>Vurdering</div><div className="v">4,9</div></div>
        </div>

        <div className="dg-label" style={{ margin: "18px 2px 10px" }}>Opptjening per måned</div>
        <div className="dsub-tile" style={{ padding: "14px 14px 10px" }}>
          <MonthBars data={bars} upto={10} />
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 3 — Aktiv ordre ============ */
function DDrActive({ onBack, onDone, toast, onChat }) {
  const [picked, setPicked] = React.useState(false);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dsub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Aktiv ordre</h1>
        <span className="dg-via"><DCrest size={15} fontSize={8} />via {DG_TEAM.name}</span>
      </div>
      <div className="ae-body" style={{ padding: 0, position: "relative" }}>
        <div className="dr-map" style={{ position: "absolute", inset: 0 }}><DGMap phase="pickup" /></div>
        <div style={{ position: "absolute", left: 14, right: 14, top: 12, zIndex: 4 }}>
          <div className="dr-pickup-card">
            <div className="store">
              <div className="ph"><Icon name="fork" size={25} /></div>
              <div className="nm">Pizzabakeren</div>
            </div>
            <div className="info">
              <div className="lbl">Hent hos · sponsor</div>
              <div className="addr">Pizzabakeren · Nesttunvegen 94</div>
              <span className="dg-srow-tag" style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6, fontSize: 10, fontWeight: 800, color: "var(--ae-success)", background: "rgba(34,167,105,0.12)", padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap" }}><Icon name="heart" size={10} fill />Sponsor av {DG_TEAM.name}</span>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 14, right: 14, bottom: 16, zIndex: 6, display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="dr-dock" style={{ position: "static", background: "var(--ae-lavender)" }}>
            <div className="dr-pickup-card" style={{ boxShadow: "none", padding: 0 }}>
              <div className="store"><div className="ph" style={{ background: "var(--ae-shiny)" }}><Icon name="pin" size={24} /></div><div className="nm">Lever til</div></div>
              <div className="info"><div className="lbl">Leveringssted</div><div className="addr">Didrik H. · Fanavegen 12, 5244 Fana</div></div>
            </div>
            <div className="dg-split" style={{ marginTop: 14 }}>
              <div className="cell you"><div className="k"><span className="dot"></span>Til deg</div><div className="v">45 kr</div></div>
              <div className="cell club"><div className="k"><span className="dot"></span>Til {DG_TEAM.name}</div><div className="v">20 kr</div></div>
            </div>
            <div className="dr-contact-row">
              <div className="who"><Icon name={picked ? "user" : "store"} size={16} />{picked ? "Didrik H. · kunde" : "Pizzabakeren · butikk"}</div>
              <div className="acts">
                <button aria-label="Ring" onClick={() => toast && toast("Ringer " + (picked ? "Didrik H." : "Pizzabakeren") + "…")}><Icon name="phone" size={16} /></button>
                <button aria-label="Chat" onClick={() => onChat && onChat(picked ? "Didrik H." : "Pizzabakeren")}><Icon name="message" size={16} /></button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
              <button className="dr-btn dr-btn--ghost" onClick={() => toast && toast("Åpner navigasjon…")}><Icon name="navigation" size={18} />Naviger</button>
              {picked
                ? <button className="dr-btn dr-btn--primary" onClick={onDone}><Icon name="check" size={18} />Levert</button>
                : <button className="dr-btn dr-btn--primary" onClick={() => { setPicked(true); toast && toast("Hentet hos Pizzabakeren"); }}><Icon name="bag" size={18} />Hentet</button>}
            </div>
          </div>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 4 — Dugnad-økter / modus ============ */
function DDrSessions({ onBack, toast }) {
  const [mode, setMode] = React.useState("club");
  const [joined, setJoined] = React.useState({ 1: true });
  const sessions = [
    { id: 0, t: "Fana Fotball helgedugnad", s: "14.–15. juni · hele helgen" },
    { id: 1, t: "Cup-helg Nesttun Arena", s: "28. juni · 09–16" },
    { id: 2, t: "Sommeravslutning", s: "5. juli · 12–18" },
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dsub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Dugnad</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="dsub-body">
        <div className="dg-label">Min modus</div>
        <div className="dg-modeseg" style={{ marginBottom: 10 }}>
          <button aria-selected={mode === "dugnad"} onClick={() => setMode("dugnad")}>Dugnad</button>
          <button aria-selected={mode === "club"} onClick={() => setMode("club")}>Klubb-bud</button>
        </div>
        <div className="dg-info" style={{ marginBottom: 18 }}>
          <span className="ic"><Icon name={mode === "dugnad" ? "heart" : "coins"} size={18} /></span>
          <p>{mode === "dugnad"
            ? "Dugnad-modus: hele opptjeningen fra hver levering går rett til klubbkassen til Fana Fotball."
            : "Klubb-bud: du tjener selv (skattefritt inntil 10 000 kr), og klubben får en fast andel per levering."}</p>
        </div>

        <div className="dg-label">Kommende dugnad</div>
        <div>
          {sessions.map((x) => (
            <div className="dg-session" key={x.id}>
              <span className="ic"><Icon name="flag" size={20} /></span>
              <div><div className="t">{x.t}</div><div className="s">{x.s}</div></div>
              <button className={"join" + (joined[x.id] ? " done" : "")} onClick={() => { setJoined((j) => ({ ...j, [x.id]: !j[x.id] })); toast && toast(joined[x.id] ? "Meldt av" : "Påmeldt " + x.t); }}>{joined[x.id] ? "Påmeldt ✓" : "Meld deg på"}</button>
            </div>
          ))}
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ Side drawer (prototype navigation) ============ */
function DugnadDriverDrawer({ open, onClose, onNav, online = true }) {
  if (!open) return null;
  const nav = [
    ["Hjem", "home", "home"],
    ["Min opptjening", "coins", "earnings"],
    ["Aktiv ordre", "navigation", "active"],
    ["Dugnad-økter", "flag", "sessions"],
  ];
  const more = [
    ["Ordrehistorikk", "receipt", "history"],
    ["Min lommebok", "wallet", "wallet"],
    ["Preferanse", "settings", "pref"],
    ["Brukerstøtte", "info", "support"],
  ];
  return (
    <div className="dr-drawer-screen" style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex" }}>
      <div className="dr-drawer-bg" onClick={onClose}></div>
      <div className="dr-drawer">
        <div className="dr-drawer-hero">
          <div className="row">
            <div className="dr-avatar" data-size="lg" style={{ width: 56, height: 56 }}><Icon name="user" size={28} /></div>
            <div>
              <div className="name">Mayank C.</div>
              <div className="role"><span className="dot" style={{ background: online ? "var(--ae-success)" : "var(--ae-gray-300)" }}></span>{online ? "På nett" : "Frakoblet"} · {DG_TEAM.name}-medlem</div>
            </div>
          </div>
          <div className="dr-drawer-stats">
            <div className="it"><div className="v">6</div><div className="l">I dag</div></div>
            <div className="it"><div className="v">4,9</div><div className="l">Vurdering</div></div>
            <div className="it"><div className="v">6 400</div><div className="l">kr i år</div></div>
          </div>
        </div>
        <div className="dr-drawer-section">
          <div className="dr-section-label">Dugnad</div>
          {nav.map(([label, ic, key]) => (
            <button key={label} className="dr-drawer-row" onClick={() => onNav(key)}>
              <span className="ic"><Icon name={ic} size={18} /></span>
              <span className="label">{label}</span>
              <Icon name="chevRight" size={15} style={{ color: "var(--ae-gray-300)" }} />
            </button>
          ))}
        </div>
        <div className="dr-drawer-section">
          <div className="dr-section-label">Konto</div>
          {more.map(([label, ic, key]) => (
            <button key={label} className="dr-drawer-row" onClick={() => onNav(key)}>
              <span className="ic"><Icon name={ic} size={18} /></span>
              <span className="label">{label}</span>
            </button>
          ))}
        </div>
        <div className="dr-drawer-footer">Ærend Bud · Dugnad<span className="v">v2.4.0</span></div>
        <button className="dr-drawer-logout" onClick={onClose} style={{ margin: "0 16px 18px" }}><Icon name="logout" size={16} />Logg ut</button>
      </div>
    </div>
  );
}

/* ============ Onboarding — BankID, kjøretøy, idrettslag ============ */
const ONB_TEAMS = [
  { name: "Fana Fotball", init: "F", crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png", area: "Nesttun / Fana" },
  { name: "SK Brann", init: "B", crest: "var(--ae-error)", area: "Møhlenpris" },
  { name: "Fyllingsdalen IL", init: "FY", crest: "var(--ae-success)", area: "Fyllingsdalen" },
  { name: "IL Gneist", init: "G", crest: "var(--ae-warning)", area: "Søreide" },
  { name: "Nordnes UIL", init: "N", crest: "var(--ae-midnight)", area: "Nordnes" },
  { name: "Bjarg IL", init: "BJ", crest: "var(--ae-purple-700)", area: "Loddefjord" },
];
function VehGlyph({ kind, size = 30 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "bike") return <svg {...p}><circle cx="6" cy="17" r="3.2" /><circle cx="18" cy="17" r="3.2" /><path d="M6 17 10 8h4l3 5" /><path d="M10 8h5" /></svg>;
  if (kind === "ebike") return <svg {...p}><circle cx="6" cy="17" r="3.2" /><circle cx="18" cy="17" r="3.2" /><path d="M6 17 10 8h4l3 5" /><path d="M10 8h5" /><path d="M13 3l-2 3h2.5L11.5 9" /></svg>;
  if (kind === "car") return <svg {...p}><path d="M5 17h14M4 12l1.5-4.5A2 2 0 0 1 7.4 6h9.2a2 2 0 0 1 1.9 1.5L20 12M4 12h16v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><circle cx="7.5" cy="17" r="1.4" fill="currentColor" /><circle cx="16.5" cy="17" r="1.4" fill="currentColor" /></svg>;
  return <svg {...p}><circle cx="13" cy="4.5" r="1.6" fill="currentColor" /><path d="M13 8l-3 3 1 4M13 8l3 2M10 11l-2 6M11 15l3 1 1 4" /></svg>;
}
const ONB_VEHICLES = [
  { id: "bike", nm: "Sykkel", s: "Miljøvennlig · kortere ruter", g: "bike" },
  { id: "ebike", nm: "El-sykkel", s: "Raskere · mindre slit", g: "ebike" },
  { id: "car", nm: "Bil", s: "Lengre ruter · større ordrer", g: "car" },
  { id: "foot", nm: "Til fots", s: "Sentrum · korte avstander", g: "foot" },
];

function DriverOnboarding({ onDone }) {
  const [step, setStep] = React.useState(0); // 0 bankid · 1 vehicle · 2 team
  const [pnr, setPnr] = React.useState("11069012345");
  const [verifying, setVerifying] = React.useState(false);
  const [veh, setVeh] = React.useState(null);
  const [team, setTeam] = React.useState(null);

  const verify = () => { setVerifying(true); setTimeout(() => { setVerifying(false); setStep(1); }, 1500); };

  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-onb">
        <div className="dg-onb-steps">
          {[0, 1, 2].map((i) => <span key={i} className={"dot" + (i === step ? " on" : i < step ? " done" : "")}></span>)}
        </div>

        {step === 0 && (
          <div className="dg-onb-body" key="b">
            <div className="dg-onb-head">
              <div className="dg-bankid-badge">Bank<span>ID</span></div>
              <h1>Verifiser deg med BankID</h1>
              <p>For å levere med Ærend må vi bekrefte hvem du er. Det tar under ett minutt.</p>
            </div>
            <div className="ae-field" style={{ marginTop: 6 }}>
              <label className="ae-flabel">Fødselsnummer (11 siffer)</label>
              <input className="ae-input" inputMode="numeric" maxLength={11} value={pnr} onChange={(e) => setPnr(e.target.value.replace(/\D/g, ""))} placeholder="11 06 90 •••••" />
            </div>
            <div className="dg-onb-trust">
              <div className="r"><Icon name="shield" size={16} /><span>Kryptert og sikker — vi lagrer aldri BankID-koden din</span></div>
              <div className="r"><Icon name="checkCircle" size={16} /><span>Bekrefter alder, navn og at du kan jobbe lovlig</span></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="dg-onb-body" key="v">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><VehGlyph kind="bike" size={26} /></div>
              <h1>Hvordan vil du levere?</h1>
              <p>Velg kjøretøyet ditt. Du kan endre dette senere i profilen.</p>
            </div>
            <div className="dg-onb-grid">
              {ONB_VEHICLES.map((v) => (
                <button key={v.id} className={"dg-onb-opt veh" + (veh === v.id ? " on" : "")} onClick={() => setVeh(v.id)}>
                  <span className="g"><VehGlyph kind={v.g} size={28} /></span>
                  <span className="nm">{v.nm}</span>
                  <span className="s">{v.s}</span>
                  <span className="rad">{veh === v.id && <Icon name="check" size={13} strokeWidth={3} />}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="dg-onb-body" key="t">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="heart" size={24} fill /></div>
              <h1>Hvilket lag kjører du for?</h1>
              <p>Opptjeningen din støtter klubben du velger. Du kan bytte lag når som helst.</p>
            </div>
            <div className="dg-onb-teams">
              {ONB_TEAMS.map((t) => (
                <button key={t.name} className={"dg-onb-team" + (team === t.name ? " on" : "")} onClick={() => setTeam(t.name)}>
                  {t.logo
                    ? <span className="mk-logo" style={{ width: 42, height: 42, backgroundImage: `url(${t.logo})` }}></span>
                    : <span className="dg-crest" style={{ width: 42, height: 42, background: t.crest, fontSize: 16, boxShadow: "none" }}>{t.init}</span>}
                  <span className="tx"><span className="nm">{t.name}</span><span className="ar">{t.area}</span></span>
                  <span className="rad">{team === t.name && <Icon name="check" size={14} strokeWidth={3} />}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="dg-onb-footbar">
        {step === 0 && <button className="dr-btn dr-btn--primary" disabled={pnr.length < 11 || verifying} onClick={verify} style={{ width: "100%", opacity: pnr.length < 11 ? 0.5 : 1 }}>{verifying ? <React.Fragment><span className="dg-spin"></span>Verifiserer…</React.Fragment> : <React.Fragment><Icon name="shield" size={18} />Identifiser deg</React.Fragment>}</button>}
        {step === 1 && <button className="dr-btn dr-btn--primary" disabled={!veh} onClick={() => setStep(2)} style={{ width: "100%", opacity: veh ? 1 : 0.5 }}>Fortsett<Icon name="chevRight" size={18} /></button>}
        {step === 2 && <button className="dr-btn dr-btn--primary" disabled={!team} onClick={() => onDone && onDone({ veh, team })} style={{ width: "100%", opacity: team ? 1 : 0.5 }}><Icon name="check" size={18} />Fullfør og kom i gang</button>}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ Bekreft levering — OTP-kode fra kunden ============ */
function DDrOtp({ onConfirm, onBack }) {
  const [code, setCode] = React.useState(["2", "5", "7", ""]);
  const active = code.findIndex((c) => c === "");
  const press = (n) => setCode((c) => { const i = c.findIndex((x) => x === ""); if (i === -1) return c; const nc = [...c]; nc[i] = String(n); return nc; });
  const del = () => setCode((c) => { let i = c.findIndex((x) => x === ""); i = i === -1 ? c.length - 1 : i - 1; if (i < 0) return c; const nc = [...c]; nc[i] = ""; return nc; });
  const full = code.every((x) => x !== "");
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head">
        <button className="icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Bekreft levering</h1>
        <span style={{ width: 36 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "8px 20px 20px", display: "flex", flexDirection: "column", background: "var(--ae-lavender)" }}>
        <p className="dr-otp-sub">Be <b style={{ color: "var(--ae-midnight)" }}>Didrik H.</b> om den 4-sifrede koden som vises i kundeappen for å bekrefte overlevering.</p>
        <div className="dr-otp-cells">
          {code.map((c, i) => <div key={i} className={"cell" + (c ? " filled" : "") + (i === active ? " active" : "")}>{c}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: "auto" }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} className="ae-btn ae-btn--secondary" style={{ height: 56, fontSize: 22, fontWeight: 800 }} onClick={() => press(n)}>{n}</button>)}
          <span></span>
          <button className="ae-btn ae-btn--secondary" style={{ height: 56, fontSize: 22, fontWeight: 800 }} onClick={() => press(0)}>0</button>
          <button className="ae-btn ae-btn--secondary" style={{ height: 56 }} onClick={del} aria-label="Slett"><Icon name="x" size={20} /></button>
        </div>
        <button className="dr-btn dr-btn--primary" disabled={!full} onClick={onConfirm} style={{ marginTop: 16, width: "100%", opacity: full ? 1 : 0.5 }}><Icon name="check" size={18} />Bekreft levering</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ Levering fullført — payout-sammendrag ============ */
function DDrPayout({ onDone }) {
  return (
    <div className="dr-pay-screen" style={{ display: "contents" }}>
      <StatusBar />
      <div className="ae-body" style={{ background: "#fff", padding: 0 }}>
        <div className="dr-pay-head"><div className="ttl">Levering fullført</div></div>
        <div style={{ display: "grid", placeItems: "center", padding: "8px 0 0" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(34,167,105,0.12)", color: "var(--ae-success)", display: "grid", placeItems: "center" }}><Icon name="checkCircle" size={38} /></div>
        </div>
        <div className="dr-pay-amount"><div className="l">Du tjente</div><div className="v">45 kr</div></div>
        <div className="dr-pay-booking"><div className="bk">Ordre #AE-2207 · via {DG_TEAM.name}</div><div className="dt">I dag · 13:58 · 3,4 km · 22 min</div></div>
        <div className="dr-pay-block">
          <div className="dr-pay-route">
            <div className="stop from"><div className="mk"><div className="ring"></div><div className="line"></div></div><div><div className="lbl">Hentet</div><div className="addr">Pizzabakeren · Nesttunvegen 94</div></div></div>
            <div className="stop"><div className="mk"><div className="pin"><Icon name="pin" size={18} /></div></div><div><div className="lbl">Levert til</div><div className="addr">Didrik H. · Fanavegen 12, Fana</div></div></div>
          </div>
        </div>
        <div className="dr-pay-type"><span className="k">Til deg</span><span className="v">45 kr</span></div>
        <div className="dr-pay-type" style={{ paddingTop: 0 }}><span className="k">Til {DG_TEAM.name}</span><span className="v" style={{ color: "var(--ae-success)" }}>20 kr</span></div>
        <div style={{ padding: "6px 18px 0" }}>
          <div className="dg-green-banner" style={{ padding: "12px 13px" }}>
            <span className="ic"><DCrest size={30} fontSize={13} /></span>
            <div><div className="t">20 kr gikk til {DG_TEAM.name} 💜</div><div className="s">Takk for at du kjører for laget!</div></div>
          </div>
        </div>
      </div>
      <div className="dr-pay-foot"><button className="btn" onClick={onDone}><Icon name="check" size={19} />Tilbake til ordre</button></div>
      <div className="ae-home-indicator"></div>
    </div>
  );
}

/* ============ Konto sub-screens (drawer destinations) ============
   Ordrehistorikk · Min lommebok · Preferanse · Brukerstøtte — all
   club-flavoured (Fana IL split shown where money moves). */
function DDrSub({ kind, onBack, toast }) {
  const Head = ({ title, act, onAct }) => (
    <div className="dsub-head">
      <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
      <h1>{title}</h1>
      {act ? <button className="act" onClick={onAct}>{act}</button> : <span style={{ width: 38 }}></span>}
    </div>
  );

  if (kind === "history") {
    const orders = [
      { id: "AE-2207", store: "Pizzabakeren", when: "I dag · 13:58", you: 45, club: 20 },
      { id: "AE-2201", store: "Sushi no Midori", when: "I dag · 12:14", you: 52, club: 22 },
      { id: "AE-2192", store: "Joker Nesttun", when: "I dag · 11:02", you: 38, club: 16 },
      { id: "AE-2180", store: "Kaffemisjonen", when: "I går · 16:40", you: 41, club: 18 },
      { id: "AE-2176", store: "Bunnpris Fana", when: "I går · 14:11", you: 0, club: 0, cancelled: true },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Ordrehistorikk" act="I dag" onAct={() => toast && toast("Filtrer — kommer snart")} />
        <div className="dsub-body">
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
            <div className="dg-via" style={{ fontSize: 12 }}><DCrest size={16} fontSize={9} />Leveringer for {DG_TEAM.name}</div>
          </div>
          <div className="dsub-stat-grid">
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="user" size={14} /></span>Til deg i dag</div><div className="v">176 kr</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="heart" size={14} /></span>Til {DG_TEAM.name} i dag</div><div className="v" style={{ color: "var(--ae-success)" }}>76 kr</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="bag" size={14} /></span>Fullførte</div><div className="v">6</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="x" size={14} /></span>Kansellert</div><div className="v">1</div></div>
          </div>
          <div className="dsub-label">Nylige leveringer</div>
          <div className="dsub-card">
            {orders.map((o) => (
              <div className="dsub-row" key={o.id} onClick={() => toast && toast("Turdetaljer — kommer snart")} style={{ cursor: "pointer" }}>
                <span className="ic"><Icon name="receipt" size={18} /></span>
                <div className="body">
                  <div className="t">{o.store}</div>
                  <div className="s" style={{ fontFamily: "var(--ae-font-mono)" }}>#{o.id} · {o.when}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  {o.cancelled
                    ? <div className="tag" style={{ color: "var(--ae-error)" }}>Kansellert</div>
                    : <React.Fragment>
                        <div style={{ fontWeight: 800, fontSize: 14, color: "var(--ae-midnight)" }}>{o.you} kr</div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ae-success)", marginTop: 1 }}>+{o.club} kr til klubb</div>
                      </React.Fragment>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "wallet") {
    const txns = [
      { t: "Levering #AE-2207", s: "I dag · 13:58", amt: "+45", dir: "in" },
      { t: "Tips fra Didrik H.", s: "I dag · 13:58", amt: "+16", dir: "in" },
      { t: "Uttak til bank", s: "I går · 09:00", amt: "−400", dir: "out" },
      { t: "Levering #AE-2180", s: "I går · 16:40", amt: "+41", dir: "in" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Min lommebok" />
        <div className="dsub-body">
          <div className="dsub-hero">
            <div className="bal-l">Din saldo</div>
            <div className="bal-v">940 NOK</div>
            <div className="bal-sub">Neste utbetaling: fredag 6. juni</div>
          </div>
          <div className="dg-split" style={{ marginBottom: 16 }}>
            <div className="cell you"><div className="k"><span className="dot"></span>Til deg i år</div><div className="v">6 400 kr</div></div>
            <div className="cell club"><div className="k"><span className="dot"></span>Til {DG_TEAM.name} i år</div><div className="v">4 100 kr</div></div>
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Utbetaling startet")} style={{ marginBottom: 16, height: 50 }}><Icon name="arrowUpRight" size={17} />Ta ut til bank</button>
          <div className="dsub-label">Transaksjoner</div>
          <div className="dsub-card">
            {txns.map((x, i) => (
              <div className="dsub-txn" key={i}>
                <span className={"ic " + x.dir}><Icon name={x.dir === "in" ? "arrowUpRight" : "wallet"} size={17} /></span>
                <div><div style={{ fontSize: 14, fontWeight: 700, color: "var(--ae-midnight)" }}>{x.t}</div><div style={{ fontSize: 11.5, color: "var(--ae-gray-500)", marginTop: 2 }}>{x.s}</div></div>
                <span className="amt" style={{ color: x.dir === "in" ? "var(--ae-success)" : "var(--ae-error)" }}>{x.amt} NOK</span>
              </div>
            ))}
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "pref") {
    const [on, setOn] = React.useState({ orders: true, payout: true, club: true, news: false });
    const rows = [
      ["orders", "Nye ordrevarsler", "Få beskjed når en ordre er i nærheten"],
      ["payout", "Utbetalingsvarsler", "Bekreftelser på utbetalinger"],
      ["club", "Klubbnyheter", "Dugnad-økter og beskjeder fra " + DG_TEAM.name],
      ["news", "Nyheter fra Ærend", "Produktnyheter og tips"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Preferanse" />
        <div className="dsub-body">
          <div className="dsub-label">Varsler</div>
          <div className="dsub-card">
            {rows.map(([k, t, s]) => (
              <div className="dsub-toggle" key={k}>
                <div className="body"><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{t}</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{s}</div></div>
                <span className="dsub-sw" data-on={on[k]} onClick={() => setOn((v) => ({ ...v, [k]: !v[k] }))}></span>
              </div>
            ))}
          </div>
          <div className="dsub-label">Generelt</div>
          <div className="dsub-card">
            <div className="dsub-row" onClick={() => toast && toast("Lag: " + DG_TEAM.name)}><span className="ic"><Icon name="heart" size={18} /></span><div className="body"><div className="t">Mitt lag</div></div><span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-purple-700)" }}>{DG_TEAM.name}</span></div>
            <div className="dsub-row" onClick={() => toast && toast("Norsk")}><span className="ic"><Icon name="info" size={18} /></span><div className="body"><div className="t">Språk</div></div><span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-purple-700)" }}>Norsk</span></div>
            <div className="dsub-row" onClick={() => toast && toast("NOK")}><span className="ic"><Icon name="coins" size={18} /></span><div className="body"><div className="t">Valuta</div></div><span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-purple-700)" }}>NOK</span></div>
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "support") {
    const faqs = [
      ["Hvordan fungerer den skattefrie grensen?", "info"],
      ["Når får jeg utbetaling?", "coins"],
      ["Bytte lag eller modus", "heart"],
      ["Problemer med en levering", "navigation"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Brukerstøtte" />
        <div className="dsub-body">
          <div className="dg-info" style={{ marginBottom: 16 }}>
            <span className="ic"><Icon name="info" size={18} /></span>
            <p>Spørsmål om dugnad eller opptjening? {DG_TEAM.name} sin lagkoordinator hjelper deg, eller chat med Ærend.</p>
          </div>
          <div className="dsub-label">Vanlige spørsmål</div>
          <div className="dsub-card" style={{ marginBottom: 16 }}>
            {faqs.map(([t, ic]) => (
              <div className="dsub-row" key={t} onClick={() => toast && toast("Åpner hjelpeartikkel — kommer snart")} style={{ cursor: "pointer" }}>
                <span className="ic"><Icon name={ic} size={18} /></span>
                <div className="body"><div className="t">{t}</div></div>
                <Icon name="chevRight" size={16} style={{ color: "var(--ae-gray-500)" }} />
              </div>
            ))}
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Starter chat med Ærend-admin…")} style={{ height: 52, marginBottom: 10 }}><Icon name="message" size={17} />Chat med administrator</button>
          <button className="ae-btn ae-btn--secondary" onClick={() => toast && toast("Ringer lagkoordinator i " + DG_TEAM.name + "…")} style={{ height: 52 }}><Icon name="phone" size={16} />Kontakt lagkoordinator</button>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  return null;
}

Object.assign(window, { DDrHome, DDrEarnings, DDrActive, DDrOtp, DDrPayout, DDrSessions, DDrSub, DugnadDriverDrawer, DriverOnboarding });
