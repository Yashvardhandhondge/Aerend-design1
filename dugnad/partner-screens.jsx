/* Ærend Dugnad — Partnerapp (sponsor) screens.
   Built from the existing partner kit (.pt-*, .psub-*) + the .dg-* layer.
   The partner is a SPONSOR of one or more clubs; orders arrive *through* a
   club, and the sponsor sees how much turnover the club has generated. */

const PG_TEAM = { name: "Fana Fotball", init: "F", crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png" };
function PCrest({ size = 26, fontSize, bg, init }) {
  if (PG_TEAM.logo && !bg) return <span className="mk-logo" style={{ width: size, height: size, backgroundImage: `url(${PG_TEAM.logo})` }}></span>;
  return <span className="dg-crest" style={{ width: size, height: size, background: bg || PG_TEAM.crest, fontSize: fontSize || Math.round(size * 0.42), boxShadow: "none" }}>{init || PG_TEAM.init}</span>;
}

const PG_MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
function PBars({ data, upto }) {
  return (
    <div className="dg-bars">
      {data.map((h, i) => (
        <div key={i} className={"col" + (i === upto ? " on" : "")}>
          <div className="bar" style={{ height: Math.max(6, h) + "%" }}></div>
          <div className="m">{PG_MONTHS[i]}</div>
        </div>
      ))}
    </div>
  );
}

/* Full order detail sheet (opened from "Se detaljer") */
function POrderDetail({ o, onClose }) {
  if (!o) return null;
  const amt = parseInt(String(o.amount).replace(/\D/g, "")) || 0;
  const club = Math.round(amt * 0.08);
  const nItems = o.items.reduce((s, it) => s + (parseInt(it[0]) || 0), 0);
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet pt-detail-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head">
          <h2>Ordredetaljer</h2>
          <button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="pt-dt-scroll">
          <div className="pt-order pt-dt-card">
            <div className="o-head">
              <div className="who"><div className="av"><Icon name="user" size={18} /></div><div><div className="nm">{o.who}</div><div className="since">{o.since}</div></div></div>
              <div className="amount">{o.amount}</div>
            </div>
            <div className="pt-dt-meta">
              <span className="k">Ordre</span><span className="v-mono">#{o.id}</span>
              <span className="pay-pill">{o.pay}</span>
              <span className="dg-via" style={{ marginLeft: "auto" }}><PCrest size={14} fontSize={8} />via {PG_TEAM.name}</span>
            </div>
          </div>

          <div className="pt-order pt-dt-card">
            <div className="pt-dt-label">{nItems} {nItems === 1 ? "vare" : "varer"}</div>
            <div className="items">
              {o.items.map(([q, nm, sub], i) => (
                <div className="it" key={i}><span className="q dg-q">{q}<i>×</i></span><span className="nm">{nm}{sub && <small>{sub}</small>}</span><span className="pr"></span></div>
              ))}
            </div>
            <div className="fulfil" style={{ marginTop: 12 }}><Icon name="truck" size={16} />{o.fulfil}</div>
          </div>

          <div className="pt-dt-label" style={{ padding: "2px 2px 9px" }}>Oppgjør for denne ordren</div>
          <div className="dg-split">
            <div className="cell you"><div className="k"><span className="dot"></span>Til butikken</div><div className="v">{amt - club} kr</div></div>
            <div className="cell club"><div className="k"><span className="dot"></span>Til {PG_TEAM.name}</div><div className="v">{club} kr</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ SCREEN 1 — Live bestillinger (stateful) ============ */
const PG_ORDERS0 = [
  { id: "AE-2207", who: "Didrik H.", since: "2 min siden", amount: "189 NOK", pay: "Vipps", fulfil: "Levering · Vestre Strømkaien 7", state: "new", items: [["1", "Laksenigiri-sett", "for 2"], ["2", "Misosuppe", ""]] },
  { id: "AE-2206", who: "Ingrid V.", since: "5 min siden", amount: "96 NOK", pay: "Kort", fulfil: "Levering · Nordnesbakken 6", state: "new", items: [["1", "Trøffel-smashburger", ""], ["1", "Pommes frites", "stor"]] },
  { id: "AE-2204", who: "Sondre M.", since: "12 min siden", amount: "242 NOK", pay: "Vipps", fulfil: "Levering · Fjøsangerveien 30", state: "processing", items: [["2", "Familiepizza", ""], ["1", "Hvitløksbrød", ""]] },
  { id: "AE-2201", who: "Marte L.", since: "21 min siden", amount: "318 NOK", pay: "Kort", fulfil: "Bud tildelt · Mayank C.", state: "dispatch", items: [["1", "Sushi-fat 24 stk", ""], ["2", "Edamame", ""]] },
];
function PLiveOrders({ onMenu, online = true, onToggle, toast, onMode }) {
  const [tab, setTab] = React.useState("new");
  const [orders, setOrders] = React.useState(PG_ORDERS0);
  const [detail, setDetail] = React.useState(null);
  const count = (s) => orders.filter((o) => o.state === s).length;
  const move = (id, from, to, msg) => { setOrders((os) => os.map((o) => o.id === id ? { ...o, state: to } : o)); toast && toast(msg); };
  const tabs = [["new", "Ny"], ["processing", "Behandling"], ["dispatch", "Utsendelse"]];
  const shown = orders.filter((o) => o.state === tab);

  const Ticket = ({ o }) => (
    <div className="pt-order">
      <div className="o-head">
        <div className="who">
          <div className="av"><Icon name="user" size={18} /></div>
          <div>
            <div className="nm">{o.who}</div>
            <div className={"since" + (o.state === "new" ? " new" : "")}>{o.state === "new" && <span className="pulse"></span>}{o.since}</div>
          </div>
        </div>
        <div className="amount">{o.amount}</div>
      </div>
      <div className="o-info">
        <div className="line">
          <span className="k">Ordre</span><span className="v-mono">#{o.id}</span>
          <span className="pay-pill">{o.pay}</span>
          <span className="dg-via" style={{ marginLeft: "auto" }}><PCrest size={14} fontSize={8} />via {PG_TEAM.name}</span>
        </div>
      </div>
      <div className="items">
        {o.items.map(([q, nm, sub], i) => (
          <div className="it" key={i}><span className="q dg-q">{q}<i>×</i></span><span className="nm">{nm}{sub && <small>{sub}</small>}</span><span className="pr"></span></div>
        ))}
      </div>
      <div className="fulfil"><Icon name="truck" size={16} />{o.fulfil}</div>
      <button className="pt-detail-link" onClick={() => setDetail(o)}><Icon name="receipt" size={15} />Se detaljer<Icon name="chevRight" size={15} /></button>
      <div className="acts">
        {o.state === "new" && (
          <div className="pair">
            <button className="pt-ob pt-ob--reject" onClick={() => move(o.id, "new", "rejected", "Ordre #" + o.id + " avvist")}><Icon name="x" size={16} />Avvis</button>
            <button className="pt-ob pt-ob--accept dg-accept-green" onClick={() => move(o.id, "new", "processing", "Ordre #" + o.id + " akseptert")}><Icon name="check" size={16} />Aksepter</button>
          </div>
        )}
        {o.state === "processing" && (
          <button className="pt-ob pt-ob--accept" style={{ width: "100%" }} onClick={() => move(o.id, "processing", "dispatch", "Klar — sendt til utsendelse")}><Icon name="truck" size={16} />Klar for utsendelse</button>
        )}
        {o.state === "dispatch" && (
          <button className="pt-ob pt-ob--accept dg-accept-green" style={{ width: "100%" }} onClick={() => move(o.id, "dispatch", "done", "Ordre #" + o.id + " fullført 🎉")}><Icon name="check" size={16} />Marker som hentet av bud</button>
        )}
      </div>
    </div>
  );
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--chip">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Live bestillinger</h1>
        <ModeChip onClick={onMode} />
      </div>
      <div className="pt-tabs">
        {tabs.map(([k, label]) => (
          <button key={k} className="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {label} {count(k) > 0 && <span className="count">{count(k)}</span>}
          </button>
        ))}
      </div>
      <div className="ae-body" style={{ paddingTop: 14 }}>
        {shown.length ? shown.map((o) => <Ticket key={o.id} o={o} />) : (
          <div className="dg-info" style={{ marginTop: 6 }}>
            <span className="ic"><Icon name="checkCircle" size={18} /></span>
            <p>Ingen bestillinger i «{tabs.find((t) => t[0] === tab)[1]}» akkurat nå.</p>
          </div>
        )}
      </div>
      <div className="pt-store-dock">
        <div className="thumb"><Icon name="store" size={22} /></div>
        <div>
          <div className="name">Forstandsby Store</div>
          <div className="state" data-on={online}><span className="dot"></span>{online ? "Åpen · tar imot bestillinger" : "Stengt · ingen nye bestillinger"}</div>
        </div>
        <div className="toggle-wrap">
          <span className="toggle-lbl">{online ? "På nett" : "Av"}</span>
          <span className="dr-toggle" data-on={online} onClick={onToggle}></span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
      {detail && <POrderDetail o={detail} onClose={() => setDetail(null)} />}
    </React.Fragment>
  );
}

/* ============ Side drawer (prototype navigation) ============ */
function PartnerDrawer({ open, onClose, onNav }) {
  if (!open) return null;
  const nav = [
    ["Live bestillinger", "receipt", "orders"],
    ["Min sponsoravtale", "heart", "sponsor"],
    ["Mine lag", "layers", "teams"],
  ];
  const more = [
    ["Meny & varer", "bag", "menu"],
    ["Oppgjør", "wallet", "payout"],
    ["Innstillinger", "settings", "settings"],
    ["Brukerstøtte", "info", "support"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex" }}>
      <div className="dr-drawer-bg" onClick={onClose}></div>
      <div className="dr-drawer">
        <div className="dr-drawer-hero">
          <div className="row">
            <div className="dr-avatar" style={{ width: 56, height: 56 }}><Icon name="store" size={26} /></div>
            <div>
              <div className="name">Forstandsby Store</div>
              <div className="role"><span className="dot" style={{ background: "var(--ae-success)" }}></span>Sponsor · Bergen</div>
            </div>
          </div>
          <div className="dr-drawer-stats">
            <div className="it"><div className="v">2</div><div className="l">Lag</div></div>
            <div className="it"><div className="v">4,7</div><div className="l">Vurdering</div></div>
            <div className="it"><div className="v">180k</div><div className="l">kr i år</div></div>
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
          <div className="dr-section-label">Butikk</div>
          {more.map(([label, ic, key]) => (
            <button key={label} className="dr-drawer-row" onClick={() => onNav(key)}>
              <span className="ic"><Icon name={ic} size={18} /></span>
              <span className="label">{label}</span>
            </button>
          ))}
        </div>
        <div className="dr-drawer-footer">Ærend Partner · Dugnad<span className="v">v2.4.0</span></div>
        <button className="dr-drawer-logout" onClick={onClose} style={{ margin: "0 16px 18px" }}><Icon name="logout" size={16} />Logg ut</button>
      </div>
    </div>
  );
}

/* ============ SCREEN 2 — Sponsoroversikt (Min sponsoravtale) ============ */
function PSponsor({ onBack }) {
  const bars = [40, 48, 52, 60, 58, 67, 72, 64, 78, 83, 88, 50];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Min sponsoravtale</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="dg-hero">
          <div className="lbl"><PCrest size={20} fontSize={10} bg="rgba(255,255,255,0.25)" />Omsetning gjennom {PG_TEAM.name} i år</div>
          <div className="big">142 350 kr</div>
          <div className="bar"><span style={{ width: "71%" }}></span></div>
          <div className="barcap"><span>71 % av sponsoravtale</span><span>mål: 200 000 kr</span></div>
        </div>

        <div className="dsub-stat-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 18, marginBottom: 16 }}>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="receipt" size={14} /></span>Bestillinger</div><div className="v">1 247</div></div>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="user" size={14} /></span>Fana Fotball-medlemmer</div><div className="v">312</div></div>
        </div>

        <div className="dg-label">Omsetning per måned</div>
        <div className="psub-card" style={{ padding: "14px 14px 10px", marginBottom: 16 }}>
          <PBars data={bars} upto={10} />
        </div>

        <div className="dg-info">
          <span className="ic"><Icon name="info" size={18} /></span>
          <p>Dette tallet dokumenterer den reelle verdien av sponsoravtalen din med {PG_TEAM.name}.</p>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 3 — Mine lag ============ */
function PMyTeams({ onBack }) {
  const teams = [
    { name: "Fana Fotball", init: "F", crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png", amt: "142 350 kr i år", pct: 71 },
    { name: "Fyllingsdalen IL", init: "FY", crest: "var(--ae-success)", amt: "38 200 kr i år", pct: 52 },
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Mine lag</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="dg-label">Du er sponsor for:</div>
        {teams.map((t) => (
          <div className="dg-myteam" key={t.name}>
            {t.logo
              ? <span className="mk-logo" style={{ width: 46, height: 46, backgroundImage: `url(${t.logo})`, boxShadow: "0 4px 12px -4px rgba(45,27,91,.5)" }}></span>
              : <span className="dg-crest" style={{ width: 46, height: 46, background: t.crest, fontSize: 19, boxShadow: "0 4px 12px -4px rgba(45,27,91,.5)" }}>{t.init}</span>}
            <div>
              <div className="nm">{t.name}</div>
              <div className="amt">{t.amt}</div>
            </div>
            <div className="full">
              <div className="cap"><span>{t.pct} % av avtale</span><span>{t.pct >= 70 ? "På god vei" : "Underveis"}</span></div>
              <div className={"dg-prog" + (t.pct >= 70 ? "" : " purple")}><span style={{ width: t.pct + "%" }}></span></div>
            </div>
          </div>
        ))}

        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18, height: 52 }}><Icon name="plus" size={18} strokeWidth={2.4} />Koble til nytt lag</button>

        <div className="dg-info" style={{ marginTop: 16 }}>
          <span className="ic"><Icon name="heart" size={18} fill /></span>
          <p>Å sponse flere lag øker rekkevidden din — hver klubb sender egne medlemmer til butikken din.</p>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { PLiveOrders, PSponsor, PMyTeams, PartnerDrawer });
