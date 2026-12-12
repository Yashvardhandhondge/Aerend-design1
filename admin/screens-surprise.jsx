/* Admin — Forundringsposer. Ny kommersiell modul, uavhengig av gamification.
   Gebyret satt her mater butikkens marginhjelper i partner-appen. */

function SpFeeTab({ toast }) {
  const A = window.AE_SURPRISE;
  const [cfg, setCfg] = React.useState(() => A.getCfg());
  const [dirty, setDirty] = React.useState(false);
  const set = (k) => (e) => { setCfg({ ...cfg, [k]: e.target.value.replace(/[^\d]/g, "") }); setDirty(true); };
  const save = () => {
    A.setCfg({ feePct: Number(cfg.feePct) || 0, feeFixed: Number(cfg.feeFixed) || 0 });
    setDirty(false); toast("Gebyret er lagret — butikkenes marginhjelper er oppdatert");
  };
  const ex = [
    { value: 150, price: 49 }, { value: 250, price: 99 }, { value: 300, price: 119 },
  ].map((r) => ({ ...r, p: A.payout(r.price, { feePct: Number(cfg.feePct) || 0, feeFixed: Number(cfg.feeFixed) || 0 }) }));

  return (
    <React.Fragment>
      <div className="adm-banner info" style={{ marginBottom: 18 }}>
        <div className="ic"><Icon name="alertTriangle" size={16} /></div>
        <div>Gebyrmodellen er <b>ikke besluttet</b>. Verdien her er den eneste kilden for «du sitter igjen med»-visningen i partner-appen — endrer du den, endres tallet butikkene ser med én gang.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, alignItems: "start" }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Ærends gebyr per forundringspose</h3>
          <div className="adm-form-grid">
            <Field label="Andel av posens pris" hint="Prosent av det kunden betaler.">
              <div className="adm-inputwrap"><input className="adm-input" value={cfg.feePct} onChange={set("feePct")} inputMode="numeric" /><span>%</span></div>
            </Field>
            <Field label="Fast beløp i tillegg" hint="Sett 0 hvis modellen kun er prosentbasert.">
              <div className="adm-inputwrap"><input className="adm-input" value={cfg.feeFixed} onChange={set("feeFixed")} inputMode="numeric" /><span>kr</span></div>
            </Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="adm-btn adm-btn--primary" disabled={!dirty} onClick={save}><Icon name="check" size={16} />Lagre gebyr</button>
            <button className="adm-btn adm-btn--ghost" onClick={() => { setCfg(A.DEFAULTS); setDirty(true); }}>Tilbakestill</button>
          </div>
        </div>

        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Slik ser butikken det</h3>
          <p className="adm-hint" style={{ marginBottom: 14 }}>Samme kalkyle som marginhjelperen i partner-appen, med satsen til venstre.</p>
          <div className="adm-tablewrap">
            <table className="adm-table adm-table--dense">
              <thead><tr><th>Ca. verdi</th><th>Kunde betaler</th><th>Ærends gebyr</th><th>Butikken får</th></tr></thead>
              <tbody>
                {ex.map((r) => (
                  <tr key={r.price}>
                    <td className="t-num">~{r.value} kr</td>
                    <td className="t-num">{r.price} kr</td>
                    <td className="t-num">−{r.p.fee} kr</td>
                    <td className="t-money">~{r.p.net} kr</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="adm-hint" style={{ marginTop: 12 }}>Gjeldende sats: <b>{A.feeLabel({ feePct: Number(cfg.feePct) || 0, feeFixed: Number(cfg.feeFixed) || 0 })}</b>{dirty ? " (ikke lagret)" : ""}</p>
        </div>
      </div>
    </React.Fragment>
  );
}

function SpAccessTab({ toast }) {
  const A = window.AE_SURPRISE;
  const [on, setOn] = React.useState(() => {
    const m = {}; A.STORES.forEach((s) => { m[s.id] = s.eligible; }); return m;
  });
  const toggle = (s) => {
    setOn((v) => { const n = { ...v, [s.id]: !v[s.id] }; toast(s.nm + (n[s.id] ? " kan nå legge ut forundringsposer" : " kan ikke legge ut forundringsposer")); return n; });
  };
  const count = Object.values(on).filter(Boolean).length;
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
        <Kpi icon="store" label="Utsalgssteder med tilgang" value={count} />
        <Kpi icon="lock" label="Uten tilgang" value={A.STORES.length - count} />
        <Kpi icon="gift" label="Poser lagt ut i dag" value={A.BAGS.reduce((s, b) => s + b.qty, 0)} />
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop"><span style={{ fontSize: 13, fontWeight: 700 }}>Hvem kan legge ut forundringsposer</span></div>
        <table className="adm-table">
          <thead><tr><th>Utsalgssted</th><th>Område</th><th>Poser i dag</th><th>Status</th><th style={{ textAlign: "right" }}>Tilgang</th></tr></thead>
          <tbody>
            {A.STORES.map((s) => {
              const bags = A.BAGS.filter((b) => b.store === s.id);
              return (
                <tr key={s.id}>
                  <td><div className="adm-cellflex"><span className="adm-storeic" style={{ background: s.logo.bg, color: "#fff" }}>{s.logo.t}</span><span className="t-strong">{s.nm}</span></div></td>
                  <td className="t-sub">{s.area}</td>
                  <td className="t-num">{bags.reduce((n, b) => n + b.qty, 0)}</td>
                  <td>{on[s.id] ? <Badge status="active" /> : <Badge status="inactive" />}</td>
                  <td style={{ textAlign: "right" }}><Toggle on={on[s.id]} onClick={() => toggle(s)} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="adm-hint" style={{ marginTop: 12 }}>Uten tilgang ser ikke utsalgsstedet forundringspose-seksjonen i partner-appen.</p>
    </React.Fragment>
  );
}

const SP_STATUS = { reservert: { c: "purple", t: "Reservert" }, hentet: { c: "green", t: "Hentet" }, noshow: { c: "red", t: "Ikke hentet" } };

function SpOverviewTab({ toast }) {
  const A = window.AE_SURPRISE;
  const [orders, setOrders] = React.useState(() => A.getOrders());
  const [store, setStore] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [date, setDate] = React.useState("all");
  React.useEffect(() => A.onChange(() => setOrders(A.getOrders())), []);
  const rows = orders.filter((o) =>
    (store === "all" || o.store === store) &&
    (status === "all" || o.status === status) &&
    (date === "all" || o.date === date));
  const kpis = {
    active: A.BAGS.filter((b) => b.left > 0).length,
    orders: orders.length,
    picked: orders.filter((o) => o.status === "hentet").length,
    noshow: orders.filter((o) => o.status === "noshow").length,
  };
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="gift" label="Aktive poser" value={kpis.active} />
        <Kpi icon="receipt" label="Ordrer" value={kpis.orders} />
        <Kpi icon="checkCircle" label="Hentet" value={kpis.picked} />
        <Kpi icon="alertTriangle" label="Ikke hentet" value={kpis.noshow} variant={kpis.noshow ? "warn" : null} />
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select className="adm-select" style={{ width: 210 }} value={store} onChange={(e) => setStore(e.target.value)}>
            <option value="all">Alle utsalgssteder</option>
            {A.STORES.map((s) => <option key={s.id} value={s.id}>{s.nm}</option>)}
          </select>
          <select className="adm-select" style={{ width: 170 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Alle statuser</option>
            <option value="reservert">Reservert</option>
            <option value="hentet">Hentet</option>
            <option value="noshow">Ikke hentet</option>
          </select>
          <select className="adm-select" style={{ width: 150 }} value={date} onChange={(e) => setDate(e.target.value)}>
            <option value="all">Alle datoer</option>
            <option value="I dag">I dag</option>
            <option value="I går">I går</option>
          </select>
          <span className="adm-top-spacer" style={{ flex: 1 }}></span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-gray-500)" }}>{rows.length} ordrer</span>
        </div>
        <table className="adm-table">
          <thead><tr><th>Ordre</th><th>Utsalgssted</th><th>Kunde</th><th>Hentevindu</th><th>Beløp</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((o) => {
              const s = A.store(o.store), m = SP_STATUS[o.status] || SP_STATUS.reservert;
              return (
                <tr key={o.id}>
                  <td><div className="t-strong">{o.id}</div><div className="t-sub t-mono">kode {o.code}</div></td>
                  <td><div className="adm-cellflex"><span className="adm-storeic" style={{ background: s.logo.bg, color: "#fff" }}>{s.logo.t}</span><span style={{ fontSize: 13 }}>{s.nm}</span></div></td>
                  <td className="t-sub">{o.customer}</td>
                  <td className="t-sub">{o.date} {o.window}</td>
                  <td className="t-money">{o.price} kr</td>
                  <td><Badge color={m.c} label={m.t} /></td>
                  <td style={{ textAlign: "right" }}>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Åpner sak for " + o.id + " — support og tvist")}>Åpne sak</button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={7} style={{ textAlign: "center", padding: 30, color: "var(--ae-gray-500)", fontWeight: 600 }}>Ingen ordrer matcher filtrene.</td></tr>}
          </tbody>
        </table>
      </div>

      <h3 className="adm-section-title" style={{ margin: "24px 0 12px" }}>Aktive poser på tvers av utsalgssteder</h3>
      <div className="adm-tablewrap">
        <table className="adm-table adm-table--dense">
          <thead><tr><th>Pose</th><th>Utsalgssted</th><th>Kategori</th><th>Hentevindu</th><th>Pris</th><th>Igjen</th></tr></thead>
          <tbody>
            {A.BAGS.map((b) => {
              const s = A.store(b.store);
              return (
                <tr key={b.id}>
                  <td className="t-strong">{b.title}</td>
                  <td className="t-sub">{s.nm}</td>
                  <td className="t-sub">{A.category(b.cat).label}</td>
                  <td className="t-sub">{b.from}–{b.to}</td>
                  <td className="t-num">{b.price} kr</td>
                  <td>{b.left === 0 ? <Badge status="soldout" /> : <span className="t-num">{b.left} av {b.qty}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </React.Fragment>
  );
}

function SpPayoutTab({ toast }) {
  const A = window.AE_SURPRISE;
  const [cfg, setCfg] = React.useState(() => A.getCfg());
  const orders = A.getOrders().filter((o) => o.status === "hentet");
  const byStore = {};
  orders.forEach((o) => {
    const p = A.payout(o.price, cfg);
    if (!byStore[o.store]) byStore[o.store] = { n: 0, gross: 0, fee: 0, net: 0 };
    const r = byStore[o.store]; r.n++; r.gross += p.price; r.fee += p.fee; r.net += p.net;
  });
  const setFreq = (f) => { setCfg(A.setCfg({ payoutFreq: f })); toast("Utbetalingsfrekvens satt"); };
  const FREQ = [["weekly", "Ukentlig"], ["biweekly", "Hver 14. dag"], ["monthly", "Månedlig"]];
  return (
    <React.Fragment>
      <div className="adm-banner info" style={{ marginBottom: 18 }}>
        <div className="ic"><Icon name="alertTriangle" size={16} /></div>
        <div><b>Åpent punkt:</b> oppgjørsmodellen er ikke endelig. Månedlig utbetaling er lagt inn som utgangspunkt, men frekvens, utbetalingsdag og hvem som bærer transaksjonskostnaden må avklares.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, alignItems: "start", marginBottom: 22 }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Utbetaling til utsalgssteder</h3>
          <div className="adm-seg" style={{ marginBottom: 16 }}>
            {FREQ.map(([k, l]) => (
              <button key={k} className={"adm-seg-btn" + (cfg.payoutFreq === k ? " on" : "")} data-on={cfg.payoutFreq === k} onClick={() => setFreq(k)}
                style={{ flex: 1, border: 0, cursor: "pointer", font: "inherit", fontSize: 13, fontWeight: 700, padding: "9px 6px", borderRadius: 8, background: cfg.payoutFreq === k ? "#fff" : "transparent", color: cfg.payoutFreq === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: cfg.payoutFreq === k ? "0 1px 3px rgba(20,16,40,.14)" : "none" }}>{l}</button>
            ))}
          </div>
          <Field label="Utbetalingsdag i måneden" hint="Gjelder kun ved månedlig oppgjør.">
            <input className="adm-input" value={cfg.payoutDay} onChange={(e) => setCfg(A.setCfg({ payoutDay: Number(e.target.value.replace(/[^\d]/g, "")) || 1 }))} inputMode="numeric" />
          </Field>
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Grunnlag</h3>
          <p className="adm-hint">Kun hentede poser går til oppgjør. Ikke-hentede poser står utenfor til modellen er avklart.</p>
          <div style={{ display: "flex", gap: 22, marginTop: 16 }}>
            <div><div className="adm-eyebrow">Til utbetaling</div><div style={{ fontSize: 26, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-.02em" }}>{Object.values(byStore).reduce((s, r) => s + r.net, 0)} kr</div></div>
            <div><div className="adm-eyebrow">Ærends andel</div><div style={{ fontSize: 26, fontWeight: 800, color: "var(--ae-purple-700)", letterSpacing: "-.02em" }}>{Object.values(byStore).reduce((s, r) => s + r.fee, 0)} kr</div></div>
          </div>
        </div>
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop"><span style={{ fontSize: 13, fontWeight: 700 }}>Oppgjør per utsalgssted · gebyr {A.feeLabel(cfg)}</span></div>
        <table className="adm-table">
          <thead><tr><th>Utsalgssted</th><th>Hentede poser</th><th>Brutto</th><th>Ærends gebyr</th><th>Til utbetaling</th><th></th></tr></thead>
          <tbody>
            {Object.keys(byStore).map((id) => {
              const s = A.store(id), r = byStore[id];
              return (
                <tr key={id}>
                  <td><div className="adm-cellflex"><span className="adm-storeic" style={{ background: s.logo.bg, color: "#fff" }}>{s.logo.t}</span><span className="t-strong">{s.nm}</span></div></td>
                  <td className="t-num">{r.n}</td>
                  <td className="t-num">{r.gross} kr</td>
                  <td className="t-num">−{r.fee} kr</td>
                  <td className="t-money">{r.net} kr</td>
                  <td style={{ textAlign: "right" }}><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Utbetaling til " + s.nm + " lagt i kø")}>Legg i kø</button></td>
                </tr>
              );
            })}
            {Object.keys(byStore).length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: 30, color: "var(--ae-gray-500)", fontWeight: 600 }}>Ingen hentede poser ennå.</td></tr>}
          </tbody>
        </table>
      </div>
    </React.Fragment>
  );
}

function SpCategoryTab({ toast }) {
  const A = window.AE_SURPRISE;
  const cats = A.CATEGORIES;
  return (
    <React.Fragment>
      <p className="adm-hint" style={{ marginBottom: 14 }}>Kategorilisten forbrukeren filtrerer på og butikken velger mellom. Standardisert på tvers av alle utsalgssteder.</p>
      <div className="adm-tablewrap">
        <div className="adm-tabletop" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Kategorier for forundringsposer</span>
          <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => toast("Ny kategori — krever at listen ikke er låst")}><Icon name="plus" size={14} />Ny kategori</button>
        </div>
        <table className="adm-table">
          <thead><tr><th>Kategori</th><th>Nøkkel</th><th>Poser i dag</th><th>Utsalgssteder</th><th></th></tr></thead>
          <tbody>
            {cats.map((c) => {
              const bags = A.BAGS.filter((b) => b.cat === c.id);
              const stores = [...new Set(bags.map((b) => b.store))].length;
              return (
                <tr key={c.id}>
                  <td><div className="adm-cellflex"><span className="adm-head-ic" style={{ width: 30, height: 30, borderRadius: 9, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)" }}><Icon name={c.icon} size={15} /></span><span className="t-strong">{c.label}</span></div></td>
                  <td className="t-sub t-mono">{c.id}</td>
                  <td className="t-num">{bags.reduce((n, b) => n + b.qty, 0)}</td>
                  <td className="t-num">{stores}</td>
                  <td style={{ textAlign: "right" }}><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Rediger " + c.label)}>Rediger</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="adm-banner info" style={{ marginTop: 18 }}>
        <div className="ic"><Icon name="info" size={16} /></div>
        <div>Endres nøkkelen på en kategori, mister eksisterende poser koblingen. Legg til nye kategorier framfor å endre de tre standardene.</div>
      </div>
    </React.Fragment>
  );
}

function SurpriseAdmin({ nav, toast }) {
  const [tab, setTab] = React.useState("fee");
  const tabs = [
    { id: "fee", label: "Gebyr" },
    { id: "access", label: "Tilgang" },
    { id: "overview", label: "Oversikt" },
    { id: "payout", label: "Oppgjør" },
    { id: "categories", label: "Kategorier" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Forundringsposer" }]} />
      <PageHead icon="gift" title="Forundringsposer" sub="Overskuddsmat solgt som poser med kategori men uten eksakt innhold. Ren kommersiell modul." />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <div style={{ marginTop: 18 }}>
        {tab === "fee" && <SpFeeTab toast={toast} />}
        {tab === "access" && <SpAccessTab toast={toast} />}
        {tab === "overview" && <SpOverviewTab toast={toast} />}
        {tab === "payout" && <SpPayoutTab toast={toast} />}
        {tab === "categories" && <SpCategoryTab toast={toast} />}
      </div>
    </div>
  );
}

Object.assign(window, { SurpriseAdmin, SpFeeTab, SpAccessTab, SpOverviewTab, SpPayoutTab, SpCategoryTab });
