/* Customer — Forundringsposer: oppdagelse (kart/liste), posedetalj, kjøp,
   kvittering til henting, og «Mine poser». Ren kommersiell funksjon. */

const SP = () => window.AE_SURPRISE;

function spBags() {
  return SP().BAGS.map((b) => ({ ...b, st: SP().store(b.store), ct: SP().category(b.cat) }));
}

/* ---- Inngang på hjem ---- */
function SurpriseEntry({ onOpen }) {
  const n = spBags().filter((b) => b.left > 0).length;
  return (
    <button className="sp-entry" onClick={onOpen}>
      <span className="ic"><Icon name="gift" size={22} /></span>
      <span style={{ minWidth: 0 }}>
        <span className="t" style={{ display: "block" }}>Forundringsposer</span>
        <span className="s" style={{ display: "block" }}>Overskuddsmat til redusert pris. Hent i butikk.</span>
      </span>
      <span className="n">{n} i nærheten</span>
    </button>
  );
}

/* ---- Felles posekort ---- */
function SpBagCard({ b, onOpen }) {
  const sold = b.left === 0;
  const low = b.left > 0 && b.left <= 2;
  return (
    <button className="sp-card" onClick={() => onOpen(b)} disabled={sold}>
      <div className={"ph " + b.st.img}>
        {!sold && <span className={"left" + (low ? " low" : "")}><Icon name="box" size={12} />{b.left} igjen</span>}
        <span className="cat">{b.ct.label}</span>
        {sold && <span className="sold">Utsolgt i dag</span>}
      </div>
      <div className="info">
        <div className="who">
          <span className="sp-logo" style={{ background: b.st.logo.bg }}>{b.st.logo.t}</span>
          <span style={{ minWidth: 0 }}>
            <span className="nm" style={{ display: "block" }}>{b.st.nm}</span>
            <span className="loc"><Icon name="pin" size={11} />{b.st.area} · {String(b.st.dist).replace(".", ",")} km</span>
          </span>
        </div>
        <div className="foot">
          <span className="sp-price">{b.price} kr</span>
          <span className="sp-was">verdi ~{b.value} kr</span>
          <span className="sp-when"><Icon name="clock" size={12} />{b.from}–{b.to}</span>
        </div>
      </div>
    </button>
  );
}

/* ---- A) Oppdagelse ---- */
function SurpriseDiscovery({ onBack, onOpen, onMine }) {
  const [view, setView] = React.useState("list");
  const [cat, setCat] = React.useState("all");
  const [sort, setSort] = React.useState("dist");
  const [sel, setSel] = React.useState(null);
  const all = spBags();
  let list = all.filter((b) => cat === "all" || b.cat === cat);
  list = list.slice().sort((a, b) => (sort === "price" ? a.price - b.price : a.st.dist - b.st.dist));
  const pins = [
    { id: "b1", x: 30, y: 34 }, { id: "b2", x: 66, y: 26 }, { id: "b3", x: 76, y: 62 },
    { id: "b4", x: 22, y: 76 }, { id: "b5", x: 52, y: 46 },
  ];
  const selBag = sel ? all.find((b) => b.id === sel) : null;

  return (
    <React.Fragment>
      <div className="sp-top">
        <StatusBar light />
        <div className="sp-topbar">
          <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
          <button className="sp-iconbtn sp-spacer" onClick={onMine} aria-label="Mine poser"><Icon name="receipt" size={17} /></button>
        </div>
        <h1>Forundringsposer</h1>
        <p>Overskuddsmat fra utsalgssteder i nærheten. Du vet kategorien, ikke innholdet.</p>
        <div className="sp-seg">
          <button data-on={view === "list"} onClick={() => setView("list")}><Icon name="list" size={14} />Liste</button>
          <button data-on={view === "map"} onClick={() => setView("map")}><Icon name="pin" size={14} />Kart</button>
        </div>
      </div>
      <div className="ae-body sp-body">
        <div className="sp-filters">
          <button className="sp-chip" data-on={cat === "all"} onClick={() => setCat("all")}>Alle</button>
          {SP().CATEGORIES.map((c) => (
            <button key={c.id} className="sp-chip" data-on={cat === c.id} onClick={() => setCat(c.id)}><Icon name={c.icon} size={14} />{c.label}</button>
          ))}
          <button className="sp-chip" data-on={sort === "price"} onClick={() => setSort(sort === "price" ? "dist" : "price")}>
            <Icon name="filter" size={14} />{sort === "price" ? "Laveste pris" : "Nærmest"}
          </button>
        </div>

        {view === "map" ? (
          <React.Fragment>
            <div className="sp-map">
              <div className="streets"></div>
              <span className="sp-mapme"></span>
              {pins.map((p) => {
                const b = all.find((x) => x.id === p.id);
                if (!b || (cat !== "all" && b.cat !== cat)) return null;
                return (
                  <button key={p.id} className="sp-pin" style={{ left: p.x + "%", top: p.y + "%" }}
                    data-on={sel === p.id} data-sold={b.left === 0} onClick={() => setSel(p.id)}>
                    {b.left === 0 ? "Utsolgt" : b.price + " kr"}
                  </button>
                );
              })}
            </div>
            {selBag ? <SpBagCard b={selBag} onOpen={onOpen} />
              : <div className="sp-count" style={{ textAlign: "center" }}>Trykk en pris på kartet for å se posen.</div>}
          </React.Fragment>
        ) : (
          <React.Fragment>
            <div className="sp-count">{list.filter((b) => b.left > 0).length} poser tilgjengelig nå</div>
            {list.map((b) => <SpBagCard key={b.id} b={b} onOpen={onOpen} />)}
          </React.Fragment>
        )}
      </div>
    </React.Fragment>
  );
}

/* ---- B) Posedetalj ---- */
function SurpriseDetail({ bag, onBack, onBuy }) {
  const b = { ...bag, st: SP().store(bag.store), ct: SP().category(bag.cat) };
  const low = b.left > 0 && b.left <= 2;
  const saved = b.value - b.price;
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 4 }}><StatusBar light /></div>
      <div className={"sp-hero " + b.st.img}>
        <div className="scrim"></div>
        <button className="back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <span className={"badge" + (low ? " low" : "")}><Icon name="box" size={12} />{b.left > 0 ? b.left + " poser igjen" : "Utsolgt i dag"}</span>
      </div>
      <div className="ae-body sp-dbody" style={{ padding: "16px 18px 130px" }}>
        <div className="sp-dhead">
          <span className="sp-logo" style={{ background: b.st.logo.bg, width: 44, height: 44, borderRadius: 14, fontSize: 14 }}>{b.st.logo.t}</span>
          <div style={{ minWidth: 0 }}>
            <h1>{b.title}</h1>
            <p className="s">{b.st.nm} · {b.st.area}</p>
          </div>
        </div>
        <span className="sp-cat"><Icon name={b.ct.icon} size={13} />{b.ct.label}</span>
        <p className="sp-desc">{b.desc}</p>

        <div className="sp-panel">
          <div className="sp-row">
            <span className="ic"><Icon name="wallet" size={17} /></span>
            <div><div className="k">Du betaler</div><div className="v">{b.price} kr</div></div>
            <div className="r"><div className="k">Ca. ordinær verdi</div><div className="v"><span className="sp-was">{b.value} kr</span></div></div>
          </div>
          <div className="sp-row">
            <span className="ic"><Icon name="clock" size={17} /></span>
            <div><div className="k">Hentevindu i dag</div><div className="v">{b.from}–{b.to}</div></div>
          </div>
          <div className="sp-row">
            <span className="ic"><Icon name="pin" size={17} /></span>
            <div><div className="k">Hentes hos</div><div className="v">{b.st.nm}</div></div>
            <div className="r"><div className="k">Avstand</div><div className="v">{String(b.st.dist).replace(".", ",")} km</div></div>
          </div>
        </div>

        <div className="sp-save">
          <span className="ic"><Icon name="checkCircle" size={16} /></span>
          <p>Du redder mat som ellers ville blitt kastet, og sparer omtrent {saved} kr.</p>
        </div>
      </div>
      <div className="sp-cta">
        <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 52 }} disabled={b.left === 0} onClick={() => onBuy(b)}>
          {b.left === 0 ? "Utsolgt i dag" : "Bestill og betal · " + b.price + " kr"}
        </button>
        <div className="note">Innholdet varierer. Hent innen hentevinduet.</div>
      </div>
    </React.Fragment>
  );
}

/* ---- C) Bekreftelse ---- */
function SurpriseConfirm({ order, onReceipt, onMine, onHome }) {
  const b = SP().bag(order.bag), st = SP().store(order.store);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="sp-ok">
          <span className="glyph"><Icon name="checkCircle" size={34} /></span>
          <h1>Posen er din</h1>
          <p>Betalt {order.price} kr. Vis kvitteringen i butikken når du henter.</p>
        </div>
        <div style={{ padding: "0 18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="sp-panel">
            <div className="sp-row">
              <span className="ic"><Icon name="clock" size={17} /></span>
              <div><div className="k">Hent mellom</div><div className="v">{order.window}</div></div>
            </div>
            <div className="sp-row">
              <span className="ic"><Icon name="store" size={17} /></span>
              <div><div className="k">Hentested</div><div className="v">{st.nm}</div><div className="k" style={{ marginTop: 2 }}>{st.area}</div></div>
            </div>
            <div className="sp-row">
              <span className="ic"><Icon name="receipt" size={17} /></span>
              <div><div className="k">Ordrenummer</div><div className="v">{order.id}</div></div>
            </div>
          </div>

          <SpNotiPreview bag={b} store={st} window={order.window} />

          <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 52 }} onClick={onReceipt}><Icon name="receipt" size={17} />Vis kvittering</button>
          <button className="ae-btn ae-btn--secondary" style={{ width: "100%", height: 48 }} onClick={onMine}>Mine poser</button>
          <button className="ae-btn ae-btn--ghost" style={{ width: "100%", height: 44 }} onClick={onHome}>Til hjem</button>
        </div>
      </div>
    </React.Fragment>
  );
}

/* Varsel før hentevinduet — vist som forhåndsvisning slik brukeren vil se det. */
function SpNotiPreview({ bag, store, window: win }) {
  return (
    <div className="sp-noti">
      <div className="lbl">Slik ser påminnelsen ut</div>
      <div className="card">
        <span className="ic"><Icon name="gift" size={17} /></span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="t">Hent posen din snart</div>
          <div className="b">{store.nm} har posen klar. Hentevindu {win}.</div>
        </div>
        <span className="tm">nå</span>
      </div>
      <div className="lbl" style={{ fontSize: 10.5, letterSpacing: ".04em", textTransform: "none", fontWeight: 600 }}>Sendes 30 minutter før hentevinduet åpner.</div>
    </div>
  );
}

/* ---- C2) Kvittering brukeren viser i butikk ---- */
function SurpriseReceipt({ order, onBack, toast }) {
  const st = SP().store(order.store), b = SP().bag(order.bag);
  const bars = [3, 6, 2, 8, 3, 4, 7, 2, 5, 3, 8, 2, 6, 4, 3, 7, 2, 8, 3, 5, 2, 6, 4, 8, 3, 2, 7, 4];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head" style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 12px" }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "var(--ae-midnight)" }}>Kvittering</h1>
      </div>
      <div className="ae-body" style={{ padding: "4px 18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="sp-ticket">
          <div className="th">
            <span className="sp-logo" style={{ background: st.logo.bg }}>{st.logo.t}</span>
            <div><div className="nm">{st.nm}</div><div className="s">{b.title} · {SP().category(b.cat).label}</div></div>
          </div>
          <div className="code">
            <div className="l">Vis denne koden i butikk</div>
            <div className="n">{order.code}</div>
            <div className="bars">{bars.map((h, i) => <i key={i} style={{ height: h * 4 + 6 }}></i>)}</div>
          </div>
          <div className="meta">
            <div><div className="k">Hentevindu</div><div className="v">{order.window}</div></div>
            <div><div className="k">Betalt</div><div className="v">{order.price} kr</div></div>
            <div><div className="k">Ordre</div><div className="v" style={{ fontSize: 12.5 }}>{order.id.replace("FP-", "")}</div></div>
          </div>
        </div>
        <div className="sp-save">
          <span className="ic"><Icon name="info" size={16} /></span>
          <p>Kvitteringen ligger under Mine poser til du har hentet. Butikken markerer den som hentet.</p>
        </div>
        <button className="ae-btn ae-btn--secondary" style={{ width: "100%", height: 48 }} onClick={() => toast && toast("Lagt til i Apple Wallet")}><Icon name="wallet" size={17} />Legg i Wallet</button>
      </div>
    </React.Fragment>
  );
}

/* ---- D) Mine poser ---- */
function SurpriseMine({ onBack, onReceipt, onDiscover }) {
  const [tab, setTab] = React.useState("active");
  const [orders, setOrders] = React.useState(() => SP().getOrders());
  React.useEffect(() => SP().onChange(() => setOrders(SP().getOrders())), []);
  const mine = orders.filter((o) => o.mine || o.customer === "Ida Nordvik");
  const active = mine.filter((o) => o.status === "reservert");
  const past = mine.filter((o) => o.status !== "reservert");
  const list = tab === "active" ? active : past;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head" style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 12px" }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "var(--ae-midnight)" }}>Mine poser</h1>
      </div>
      <div className="ae-body" style={{ padding: "4px 18px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="sp-tabs">
          <button data-on={tab === "active"} onClick={() => setTab("active")}>Kommende ({active.length})</button>
          <button data-on={tab === "past"} onClick={() => setTab("past")}>Historikk ({past.length})</button>
        </div>
        {list.length === 0 && (
          <div style={{ textAlign: "center", padding: "34px 10px", display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <span style={{ width: 56, height: 56, borderRadius: 18, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name="gift" size={24} /></span>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ae-gray-500)" }}>{tab === "active" ? "Ingen kommende hentinger." : "Ingen historikk ennå."}</div>
            <button className="ae-btn ae-btn--secondary" style={{ height: 44 }} onClick={onDiscover}>Se forundringsposer</button>
          </div>
        )}
        {list.map((o) => {
          const st = SP().store(o.store), b = SP().bag(o.bag);
          return (
            <button className="sp-mrow" key={o.id} onClick={() => onReceipt(o)}>
              <span className="sp-logo" style={{ background: st.logo.bg, width: 40, height: 40, borderRadius: 13 }}>{st.logo.t}</span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span className="nm" style={{ display: "block" }}>{st.nm}</span>
                <span className="s" style={{ display: "block" }}>{b ? b.title : "Forundringspose"} · {o.date} {o.window}</span>
              </span>
              <span className={"sp-tag " + o.status}>{o.status === "reservert" ? "Klar til henting" : o.status === "hentet" ? "Hentet" : "Ikke hentet"}</span>
            </button>
          );
        })}
      </div>
    </React.Fragment>
  );
}

Object.assign(window, { SurpriseEntry, SurpriseDiscovery, SurpriseDetail, SurpriseConfirm, SurpriseReceipt, SurpriseMine, SpBagCard, SpNotiPreview });
