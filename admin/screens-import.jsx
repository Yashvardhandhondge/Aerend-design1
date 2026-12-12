/* Ærend Kommersiell Admin — produktimport & innhøsting med samtykke.
   Lever i kommersiell modus under Partner-styring. Bruker window.COM (via CX)
   og de globale komponentene fra components.jsx / screens-commercial.jsx. */

/* ---------- små hjelpere (unike navn, ingen re-deklarering av globale) ---------- */
function AuthBadge({ status }) {
  const M = {
    none: ["gray", "Ingen autorisasjon"], active: ["green", "Aktiv"],
    expired: ["amber", "Utløpt"], revoked: ["red", "Trukket"],
  };
  const [c, t] = M[status] || M.none;
  return <span className={"adm-badge adm-badge--" + c}><span className="ix"></span>{t}</span>;
}
function ImpThumb({ color, size = 42, icon = "box" }) {
  return <span className="adm-imp-thumb" style={{ width: size, height: size, background: (color || "#2A6272") + "22", color: color || "#2A6272" }}><Icon name={icon} size={Math.round(size * 0.45)} /></span>;
}
function ScopeChips({ scope }) {
  const map = [["text", "Tekst"], ["images", "Bilder"], ["prices", "Priser"]];
  return <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>{map.map(([k, l]) => <span key={k} className={"adm-scopechip" + (scope && scope[k] ? " on" : "")}>{scope && scope[k] ? <Icon name="check" size={11} /> : <Icon name="x" size={11} />}{l}</span>)}</span>;
}
function SrcMethodBadge({ m }) {
  const scrape = window.COM.scrapeMethod(m);
  return <span className={"adm-badge adm-badge--" + (scrape ? "purple" : "gray")}>{window.COM.METHOD_LABEL[m]}</span>;
}
function SrcStatus({ s, error }) {
  if (s === "running") return <span className="adm-runpill"><span className="adm-spin"></span>Kjører import…</span>;
  if (s === "done") return <span className="adm-badge adm-badge--green"><span className="ix"></span>Fullført</span>;
  if (s === "failed") return <span className="adm-badge adm-badge--red" title={error}><span className="ix"></span>Feilet</span>;
  return <span className="adm-badge adm-badge--gray"><span className="ix"></span>Klar</span>;
}
function KildeMerke({ source }) {
  return source === "import"
    ? <span className="adm-badge adm-badge--purple"><Icon name="link" size={11} />Importert</span>
    : <span className="adm-badge adm-badge--gray"><Icon name="user" size={11} />Manuell</span>;
}

/* ============ PARTNER-ARBEIDSFLATE (Sortiment + Innhold & import) ============ */
function PartnerAnalyticsPanel({ partner }) {
  const [period, setPeriod] = React.useState("week");
  const A = window.AeAnalytics || { week: { bars: [], kpis: [] }, month: { bars: [], kpis: [] }, top: [], hours: [] };
  const bars = A[period].bars;
  const max = Math.max.apply(null, bars.map((b) => b[1]).concat([1]));
  const total = bars.reduce((s, b) => s + b[1], 0);
  const top = A.top;
  const topMax = (top[0] && top[0][1]) || 1;
  const hours = A.hours;
  const kpiIcon = { Omsetning: "coins", Ordrer: "receipt", Snittordre: "tag", Vekst: "arrowUpRight" };
  return (
    <React.Fragment>
      <div className="adm-tabletop" style={{ margin: "0 0 16px", padding: 0, border: "none", background: "transparent" }}>
        <span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Salgstall for {partner.name} — synket med partner-appen.</span>
        <div className="adm-seg" style={{ marginLeft: "auto" }}>
          {[["week", "Uke"], ["month", "Måned"]].map(([k, l]) => <button key={k} className={period === k ? "on" : ""} onClick={() => setPeriod(k)}>{l}</button>)}
        </div>
      </div>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        {A[period].kpis.map(([lbl, val]) => <Kpi key={lbl} icon={kpiIcon[lbl] || "coins"} label={lbl} value={val} />)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-cellflex" style={{ marginBottom: 16 }}><h3 className="adm-section-title" style={{ margin: 0 }}>Omsetning</h3><span style={{ marginLeft: "auto", fontWeight: 800, fontSize: 15, color: "var(--ae-midnight,#1c1533)" }}>{total.toLocaleString("nb-NO")} kr</span></div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 150 }}>
            {bars.map(([lbl, v]) => (
              <div key={lbl} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ width: "100%", maxWidth: 34, height: Math.round((v / max) * 112) + "px", borderRadius: 8, background: v === max ? "var(--ae-purple-600,#2A6272)" : "var(--ae-purple-200,#d9cdf3)" }}></div>
                <span style={{ fontSize: 11, color: "var(--ae-gray-500)", fontWeight: 600 }}>{lbl}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Travleste tider</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100 }}>
            {hours.map(([h, f]) => (
              <div key={h} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ width: "100%", maxWidth: 22, height: Math.round(f * 72) + "px", borderRadius: 6, background: f === 1 ? "var(--ae-success,#22a769)" : "var(--ae-purple-200,#d9cdf3)" }}></div>
                <span style={{ fontSize: 10, color: "var(--ae-gray-500)", fontWeight: 600 }}>{h}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <h3 className="adm-section-title" style={{ margin: "20px 0 12px" }}>Bestselgere</h3>
      <div className="adm-card adm-card--pad">
        {top.map(([nm, n, rev], i) => (
          <div key={nm} style={{ padding: "12px 0", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}><span className="t-strong" style={{ fontSize: 14 }}>{nm}</span><span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--ae-purple-700,#5b3fa0)" }}>{rev}</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1, height: 7, borderRadius: 999, background: "var(--ae-gray-100,#efecf6)", overflow: "hidden" }}><div style={{ width: Math.round((n / topMax) * 100) + "%", height: "100%", background: "var(--ae-purple-600,#2A6272)" }}></div></div>
              <span className="t-sub" style={{ minWidth: 56, textAlign: "right" }}>{n} solgt</span>
            </div>
          </div>
        ))}
      </div>
    </React.Fragment>
  );
}

function InfoRow({ icon, label, value, mono }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
      <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0 }}><Icon name={icon} size={16} /></span>
      <div style={{ minWidth: 0 }}>
        <div className="adm-label" style={{ marginBottom: 2 }}>{label}</div>
        <div style={{ fontWeight: 600, fontSize: 14, color: value ? "var(--ae-midnight, #1c1533)" : "var(--ae-gray-400, #a49fb3)", fontFamily: mono ? "var(--ae-font-mono)" : "inherit", wordBreak: "break-word" }}>{value || "Ikke angitt"}</div>
      </div>
    </div>
  );
}

function PartnerWorkspace({ route, nav, toast }) {
  const c = CX();
  const base = c.partnerById(route.partnerId);
  const [tab, setTab] = React.useState(route.ptab || "overview");
  const [store, setStore] = React.useState(base);
  const [editing, setEditing] = React.useState(false);
  React.useEffect(() => { setStore(base); }, [route.partnerId]);
  const partner = store || base;
  if (!partner) return <div className="adm-screen"><Empty icon="store" title="Fant ikke partner" /></div>;
  const auth = c.AUTH[partner.id] || { status: "none" };
  if (editing) return <PartnerForm partner={partner} zoneOpts={c.ZONES.filter((z) => !z.master)} onBack={() => setEditing(false)} toast={toast} onSave={(row) => { setStore((s) => ({ ...s, ...row })); setEditing(false); toast("Butikkprofil oppdatert"); }} />;
  const orders = c.partnerOrders(partner.id);
  const payouts = c.partnerPayoutHistory(partner.id);
  const docs = c.partnerDocs(partner.id);
  const reviews = c.partnerReviews(partner.id);
  const tickets = c.partnerTickets(partner.id);
  const activity = c.partnerActivity(partner.id);
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Partner-styring", onClick: () => nav.go("c-partners") }, { label: partner.name }]} />
      <div className="adm-wshead">
        <span className="adm-storeic" style={{ width: 60, height: 60, borderRadius: 18 }}><Icon name="store" size={26} /></span>
        <div className="meta">
          <h1>{partner.name}</h1>
          <div className="loc"><span><Icon name="tag" size={13} />{partner.cat}</span><span><Icon name="pin" size={13} />{partner.zones.map(c.zoneName).join(", ")}</span><span>{auth.status === "active" ? "Autorisert innhold" : "Ingen aktiv autorisasjon"}</span></div>
        </div>
        <div className="adm-wshead-act" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Badge status={partner.status === "open" ? "active" : partner.status === "pending" ? "pending" : "inactive"} label={partner.status === "open" ? "Åpen" : partner.status === "pending" ? "Venter" : "Stengt"} />
          <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEditing(true)}><Icon name="edit" size={14} />Rediger butikk</button>
        </div>
      </div>
      <Tabs active={tab} onChange={setTab} tabs={[
        { id: "overview", label: "Oversikt", icon: "grid" },
        { id: "sortiment", label: "Sortiment", icon: "box", count: c.productsOf(partner.id).length },
        { id: "content", label: "Innhold & import", icon: "link" },
        { id: "analytics", label: "Analyse", icon: "coins" },
        { id: "orders", label: "Ordrehistorikk", icon: "receipt", count: orders.length },
        { id: "payouts", label: "Utbetalingshistorikk", icon: "wallet", count: payouts.length },
        { id: "docs", label: "Dokumenter", icon: "shield", count: docs.length },
        { id: "reviews", label: "Vurderinger", icon: "star", count: reviews.length },
        { id: "tickets", label: "Support-saker", icon: "message", count: tickets.length },
        { id: "activity", label: "Aktivitetslogg", icon: "clock" },
        { id: "geo", label: "Plassering", icon: "pin" },
      ]} />

      {tab === "overview" && (
        <React.Fragment>
          <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
            <Kpi icon="coins" label="Omsetning (30 d)" value={c.kr(partner.revenue)} />
            <Kpi icon="receipt" label="Ordrer (totalt)" value={partner.orders.toLocaleString("nb-NO")} />
            <Kpi icon="tag" label="Provisjon" value={partner.commission + " %"} />
            <Kpi icon="minus" label="Avvisningsrate" value={partner.reject + " %"} />
          </div>
          <div className="adm-card adm-card--pad">
            <div className="adm-cellflex" style={{ marginBottom: 16 }}>
              <h3 className="adm-section-title" style={{ margin: 0 }}>Butikkinfo</h3>
              <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setEditing(true)}><Icon name="edit" size={14} />Rediger</button>
            </div>
            {partner.desc && <p className="t-sub" style={{ margin: "0 0 16px", maxWidth: 620 }}>{partner.desc}</p>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "16px 28px" }}>
              <InfoRow icon="user" label="Kontaktperson" value={partner.contact} />
              <InfoRow icon="phone" label="Telefon" value={partner.phone} />
              <InfoRow icon="user" label="E-post" value={partner.email} />
              <InfoRow icon="pin" label="Adresse" value={partner.address} />
              <InfoRow icon="shield" label="Organisasjonsnummer" value={partner.orgnr} mono />
              <InfoRow icon="wallet" label="Kontonummer" value={partner.account} mono />
              <InfoRow icon="clock" label="Åpningstider" value={partner.hours} />
            </div>
          </div>
        </React.Fragment>
      )}

      {tab === "sortiment" && <SortimentPanel partner={partner} nav={nav} toast={toast} />}
      {tab === "content" && <ContentPanel partner={partner} nav={nav} toast={toast} />}

      {tab === "analytics" && <PartnerAnalyticsPanel partner={partner} />}

      {tab === "orders" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Siste ordrer for {partner.name}.</span></div>
          {orders.length === 0 ? <Empty icon="receipt" title="Ingen ordrer enda" body="Ordrer dukker opp her etter hvert som kunder handler fra butikken." /> : (
          <table className="adm-table">
            <thead><tr><th>Ordre</th><th>Kunde</th><th className="num">Varer</th><th className="num">Sum</th><th>Tidspunkt</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="t-strong t-mono">{o.id}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{o.customer}</td>
                  <td className="num t-num">{o.items}</td>
                  <td className="num t-money">{c.kr(o.total)}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{o.when}</td>
                  <td>{o.status === "Levert" ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Levert</span> : o.status === "Refundert" ? <span className="adm-badge adm-badge--red"><span className="ix"></span>Refundert</span> : <span className="adm-badge adm-badge--amber"><span className="ix"></span>{o.status}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === "payouts" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Brutto, provisjon og netto per periode.</span></div>
          {payouts.length === 0 ? <Empty icon="wallet" title="Ingen utbetalinger enda" body="Utbetalinger dukker opp her når butikken har omsetning." /> : (
          <table className="adm-table">
            <thead><tr><th>Periode</th><th>Utbetalt</th><th className="num">Brutto</th><th className="num">Provisjon</th><th className="num">Netto</th><th>Status</th></tr></thead>
            <tbody>
              {payouts.map((p, i) => (
                <tr key={i}>
                  <td className="t-strong">{p.period}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.paid}</td>
                  <td className="num t-money">{c.kr(p.gross)}</td>
                  <td className="num t-money">−{c.kr(p.commission)}</td>
                  <td className="num t-money">{c.kr(p.net)}</td>
                  <td><Badge status={p.status === "paid" ? "active" : "pending"} label={p.status === "paid" ? "Utbetalt" : "Venter"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === "docs" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Firmaattest, bevillinger og forsikringer.</span><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Last opp dokument")}><Icon name="plus" size={14} />Last opp</button></div>
          {docs.length === 0 ? <Empty icon="shield" title="Ingen dokumenter" body="Ingen dokumenter er lastet opp for denne partneren enda." /> : (
          <table className="adm-table">
            <thead><tr><th>Dokument</th><th>Type</th><th>Status</th><th>Oppdatert</th><th>Utløper</th><th></th></tr></thead>
            <tbody>
              {docs.map((d, i) => (
                <tr key={i} className={d.status !== "missing" ? "is-click" : ""} onClick={() => d.status !== "missing" && toast("Åpner " + d.name)}>
                  <td><div className="adm-cellflex"><span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon name="shield" size={15} /></span><span className="t-strong">{d.name}</span></div></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{d.type}</td>
                  <td>{d.status === "valid" ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Gyldig</span> : d.status === "expiring" ? <span className="adm-badge adm-badge--amber"><span className="ix"></span>Utløper snart</span> : <span className="adm-badge adm-badge--red"><span className="ix"></span>Mangler</span>}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{d.updated}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{d.expires}</td>
                  <td><div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>{d.status !== "missing" && <Icon name="chevRight" size={16} className="chev" />}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === "reviews" && (
        reviews.length === 0 ? <Empty icon="star" title="Ingen vurderinger enda" body="Kundevurderinger dukker opp her etter fullførte ordrer." /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
          {reviews.map((r, i) => (
            <div key={i} className="adm-card adm-card--pad">
              <div className="adm-cellflex" style={{ marginBottom: 8 }}>
                <Avatar name={r.customer} size={32} />
                <div><div className="t-strong" style={{ fontSize: 14 }}>{r.customer}</div><div className="t-sub">{r.when}</div></div>
                <span style={{ marginLeft: "auto", display: "inline-flex", gap: 1 }}>{[1,2,3,4,5].map((n) => <Icon key={n} name="star" size={14} style={{ color: n <= r.stars ? "#e6a817" : "var(--ae-gray-200,#e2ddf0)" }} />)}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ae-gray-600,#5a5470)", lineHeight: 1.5 }}>{r.text}</p>
            </div>
          ))}
        </div>
        )
      )}

      {tab === "tickets" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Support-saker knyttet til {partner.name}.</span><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Ny support-sak")}><Icon name="plus" size={14} />Ny sak</button></div>
          {tickets.length === 0 ? <Empty icon="message" title="Ingen support-saker" body="Denne partneren har ingen registrerte support-saker." /> : (
          <table className="adm-table">
            <thead><tr><th>Sak</th><th>Emne</th><th>Opprettet</th><th>Prioritet</th><th>Status</th></tr></thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="t-strong t-mono">{t.id}</td>
                  <td>{t.subject}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{t.when}</td>
                  <td>{t.priority === "high" ? <span className="adm-badge adm-badge--red">Høy</span> : t.priority === "med" ? <span className="adm-badge adm-badge--amber">Middels</span> : <span className="adm-badge adm-badge--gray">Lav</span>}</td>
                  <td>{t.status === "resolved" ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Løst</span> : t.status === "pending" ? <span className="adm-badge adm-badge--amber"><span className="ix"></span>Venter</span> : <span className="adm-badge adm-badge--purple"><span className="ix"></span>Åpen</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === "activity" && (
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Aktivitetslogg</h3>
          {activity.length === 0 ? <Empty icon="clock" title="Ingen aktivitet" body="Aktivitet logges her etter hvert som partneren bruker plattformen." /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {activity.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 13, padding: "12px 0", borderBottom: i < activity.length - 1 ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
                <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0 }}><Icon name={a.icon} size={16} /></span>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 14, color: "var(--ae-midnight,#1c1533)" }}>{a.text}</div></div>
                <span className="t-sub" style={{ whiteSpace: "nowrap" }}>{a.when}</span>
              </div>
            ))}
          </div>
          )}
        </div>
      )}

      {tab === "geo" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
          <HexMap height={400} overlays={{ stores: true, selfdelivery: true }} selectedZone={(window.GEO.storeLoc(partner.id) || {}).zoneId} highlightCells={[(window.GEO.storeLoc(partner.id) || {}).cell]} />
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Plassering</h3>
            <div className="t-sub" style={{ marginBottom: 14 }}>Inngår i porten «Klar for kunder». Plassert automatisk fra org.nr og bekreftet hentested.</div>
            <PartnerPlacement partnerId={partner.id} nav={nav} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- Skjerm 4: Sortiment (full manuell CRUD) ---- */
function SortimentPanel({ partner, nav, toast }) {
  const c = CX();
  const [items, setItems] = React.useState(() => c.productsOf(partner.id));
  const [q, setQ] = React.useState("");
  const [catF, setCatF] = React.useState("all");
  const [srcF, setSrcF] = React.useState("all");
  const [statF, setStatF] = React.useState("all");
  const [sel, setSel] = React.useState([]);
  const [extraCats, setExtraCats] = React.useState([]);
  const [addingCat, setAddingCat] = React.useState(false);
  const [newCatName, setNewCatName] = React.useState("");
  const cats = ["all", ...Array.from(new Set([...items.map((p) => p.cat), ...extraCats].filter(Boolean)))];
  const addCategory = () => {
    const name = newCatName.trim();
    if (!name) { setAddingCat(false); return; }
    if (!cats.includes(name)) { setExtraCats((x) => [...x, name]); toast("Kategori «" + name + "» lagt til"); }
    setCatF(name); setNewCatName(""); setAddingCat(false);
  };
  const rows = items.filter((p) =>
    (catF === "all" || p.cat === catF) &&
    (srcF === "all" || p.source === srcF) &&
    (statF === "all" || (statF === "pub" ? p.published : !p.published)) &&
    (!q || (p.name + " " + p.ean + " " + p.brand).toLowerCase().includes(q.toLowerCase())));
  const toggleSel = (id) => setSel((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const allSel = rows.length > 0 && rows.every((r) => sel.includes(r.id));
  const setAvail = (id) => setItems((xs) => xs.map((p) => p.id === id ? { ...p, available: !p.available } : p));
  const remove = (id) => { setItems((xs) => xs.filter((p) => p.id !== id)); setSel((s) => s.filter((x) => x !== id)); toast("Vare fjernet"); };
  const dup = (p) => { setItems((xs) => [{ ...p, id: p.id + "-k", name: p.name + " (kopi)", source: "manual", published: false }, ...xs]); toast("Vare duplisert som utkast"); };

  if (items.length === 0) return (
    <Empty icon="box" title="Ingen produkter enda" body="Legg til produkter manuelt, eller sett opp en importkilde under «Innhold & import»."
      action={<div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button className="adm-btn adm-btn--primary" onClick={() => nav.openCProduct(partner.id, null)}><Icon name="plus" size={16} />Legg til produkt</button><button className="adm-btn adm-btn--soft" onClick={() => nav.go("c-import")}><Icon name="link" size={16} />Gå til import</button></div>} />
  );

  return (
    <div className="adm-tablewrap">
      {/* Kategori-navigasjon — organiser butikkens sortiment etter kategori */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "16px 20px 4px" }}>
        {cats.map((k) => {
          const active = catF === k;
          const count = k === "all" ? items.length : items.filter((p) => p.cat === k).length;
          return (
            <button key={k} onClick={() => setCatF(k)} style={{
              display: "inline-flex", alignItems: "center", gap: 7, borderRadius: 999, cursor: "pointer",
              padding: "7px 8px 7px 13px", fontSize: 13, fontWeight: 700, fontFamily: "inherit",
              border: active ? "1.5px solid var(--ae-purple-600)" : "1.5px solid var(--ae-gray-200)",
              background: active ? "var(--ae-purple-600)" : "#fff",
              color: active ? "#fff" : "var(--ae-gray-600)", transition: "background .14s, border-color .14s, color .14s" }}>
              {k === "all" ? "Alle kategorier" : k}
              <span style={{ fontSize: 11.5, fontWeight: 800, padding: "1px 7px", borderRadius: 999,
                background: active ? "rgba(255,255,255,.22)" : "var(--ae-gray-100)",
                color: active ? "#fff" : "var(--ae-gray-500)" }}>{count}</span>
            </button>
          );
        })}
        {addingCat ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <input className="adm-input" autoFocus value={newCatName} onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addCategory(); if (e.key === "Escape") { setAddingCat(false); setNewCatName(""); } }}
              placeholder="Ny kategori…" style={{ width: 160, height: 38, borderRadius: 999, padding: "0 15px" }} />
            <button className="adm-iconbtn" title="Legg til" style={{ margin: 0 }} onClick={addCategory}><Icon name="check" size={16} /></button>
            <button className="adm-iconbtn" title="Avbryt" style={{ margin: 0 }} onClick={() => { setAddingCat(false); setNewCatName(""); }}><Icon name="x" size={16} /></button>
          </span>
        ) : (
          <button onClick={() => setAddingCat(true)} title="Legg til kategori" style={{
            display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, cursor: "pointer",
            padding: "7px 14px", fontSize: 13, fontWeight: 700, fontFamily: "inherit",
            border: "1.5px dashed var(--ae-gray-300, #d8d3e4)", background: "#fff", color: "var(--ae-purple-700)" }}>
            <Icon name="plus" size={14} />Ny kategori
          </button>
        )}
      </div>

      <div className="adm-tabletop" style={{ gap: 10 }}>
        <div className="adm-search adm-search--sm" style={{ flex: "1 1 220px" }}><Icon name="search" size={15} /><input placeholder="Søk vare, EAN, merke…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="adm-select" style={{ flex: "0 0 auto", width: "auto", minWidth: 148 }} value={srcF} onChange={(e) => setSrcF(e.target.value)}><option value="all">Alle kilder</option><option value="import">Importert</option><option value="manual">Manuell</option></select>
        <select className="adm-select" style={{ flex: "0 0 auto", width: "auto", minWidth: 148 }} value={statF} onChange={(e) => setStatF(e.target.value)}><option value="all">Alle statuser</option><option value="pub">Publisert</option><option value="draft">Utkast</option></select>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto", flexShrink: 0 }} onClick={() => nav.openCProduct(partner.id, null)}><Icon name="plus" size={15} />Legg til produkt</button>
      </div>

      {sel.length > 0 && (
        <div className="adm-bulkbar">
          <span className="cnt">{sel.length} valgt</span>
          <button onClick={() => toast("Masseredigering av " + sel.length + " varer")}><Icon name="settings" size={14} />Masseredigering</button>
          <button onClick={() => toast("Prisjustering")}><Icon name="tag" size={14} />Prisjustering</button>
          <button onClick={() => { setItems((xs) => xs.map((p) => sel.includes(p.id) ? { ...p, available: false } : p)); toast("Skrudde av " + sel.length + " varer"); }}><Icon name="pause" size={14} />Skru av</button>
          <button onClick={() => toast("Flytt kategori")}><Icon name="box" size={14} />Flytt kategori</button>
          <button className="danger" onClick={() => { setItems((xs) => xs.filter((p) => !sel.includes(p.id))); toast(sel.length + " varer fjernet"); setSel([]); }}><Icon name="x" size={14} />Fjern</button>
        </div>
      )}

      <table className="adm-table">
        <thead><tr>
          <th style={{ width: 34 }}><input type="checkbox" className="adm-check" checked={allSel} onChange={() => setSel(allSel ? [] : rows.map((r) => r.id))} /></th>
          <th>Vare</th><th>EAN</th><th className="num">Pris</th><th>Kategori</th><th>Kilde</th><th>Status</th><th>Tilgjengelig</th><th></th>
        </tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <td><input type="checkbox" className="adm-check" checked={sel.includes(p.id)} onChange={() => toggleSel(p.id)} /></td>
              <td><div className="adm-cellflex"><ImpThumb color={p.img} /><div><div className="t-strong">{p.name}</div><div className="t-sub">{p.brand}</div></div></div></td>
              <td className="t-mono adm-muted" style={{ fontSize: 12.5 }}>{p.ean || "—"}</td>
              <td className="num t-money">{c.kr(p.price)}</td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{p.cat}</td>
              <td><KildeMerke source={p.source} /></td>
              <td>{p.published ? <Badge status="active" label="Publisert" /> : <span className="adm-badge adm-badge--gray"><span className="ix"></span>Utkast</span>}</td>
              <td><Toggle on={p.available} onClick={() => setAvail(p.id)} /></td>
              <td>
                <div className="adm-rowact">
                  <button title="Rediger" onClick={() => nav.openCProduct(partner.id, p.id)}><Icon name="settings" size={15} /></button>
                  <button title="Dupliser" onClick={() => dup(p)}><Icon name="copy" size={15} /></button>
                  <button title="Fjern" className="danger" onClick={() => remove(p.id)}><Icon name="x" size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---- Skjerm 1 + 2: Innhold & import (autorisasjon + kilder) ---- */
function ContentPanel({ partner, nav, toast }) {
  const c = CX();
  const [auth, setAuth] = React.useState(() => c.AUTH[partner.id] || { status: "none" });
  const [sources, setSources] = React.useState(() => (c.SOURCES[partner.id] || []).map((s) => ({ ...s })));
  const [showReg, setShowReg] = React.useState(false);
  const [showAdd, setShowAdd] = React.useState(false);
  const active = auth.status === "active";

  const runImport = (id) => {
    setSources((ss) => ss.map((s) => s.id === id ? { ...s, status: "running" } : s));
    toast("Import startet");
    setTimeout(() => { setSources((ss) => ss.map((s) => s.id === id ? { ...s, status: "done", last: "Akkurat nå" } : s)); toast("Import fullført — se Import & review"); }, 1800);
  };
  const saveAuth = (a) => { setAuth({ ...a, status: "active" }); setShowReg(false); toast("Autorisasjon registrert"); };
  const addSource = (method) => {
    const id = "S-" + Math.random().toString(36).slice(2, 6);
    setSources((ss) => [{ id, method, ref: method === "csv" ? "ny-opplasting.csv" : method === "manual" ? "Manuell registrering" : partner.name.toLowerCase().replace(/\s/g, "") + ".no/…", schedule: "once", autoPrice: false, status: "idle", last: "Aldri", items: 0 }, ...ss]);
    setShowAdd(false); toast("Kilde lagt til");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Autorisasjonskort */}
      <div className="adm-card adm-card--pad adm-authcard">
        <div className="adm-cellflex" style={{ marginBottom: 14 }}>
          <span className="adm-head-ic" style={{ width: 44, height: 44, borderRadius: 14 }}><Icon name="shield" size={20} /></span>
          <div><h3 className="adm-section-title" style={{ margin: 0 }}>Innholds-autorisasjon</h3><div className="t-sub">Partnerens samtykke til å hente tekst, bilder og priser.</div></div>
          <span style={{ marginLeft: "auto" }}><AuthBadge status={auth.status} /></span>
        </div>

        {auth.status === "none" && (
          <div className="adm-authempty">
            <p>Ingen autorisasjon registrert. Import og innhøsting fra partnerens nettside er låst til samtykke er på plass.</p>
            <button className="adm-btn adm-btn--primary" onClick={() => setShowReg(true)}><Icon name="plus" size={16} />Registrer autorisasjon</button>
          </div>
        )}

        {auth.status !== "none" && (
          <React.Fragment>
            {auth.status === "expired" && <ModeNote>Autorisasjonen utløp {auth.expires}. Forny for å kunne hente innhold igjen.</ModeNote>}
            {auth.status === "revoked" && <div className="adm-modenote adm-modenote--red"><span className="ic"><Icon name="info" size={16} /></span><div>Autorisasjonen er trukket tilbake av partneren. All innhøsting er stanset.</div></div>}
            <div className="adm-authgrid">
              <div><div className="adm-label">Autorisert domene</div><div className="adm-authval">{(auth.domains || []).join(", ")}</div></div>
              <div><div className="adm-label">Omfang</div><ScopeChips scope={auth.scope} /></div>
              <div><div className="adm-label">Utløper</div><div className="adm-authval">{auth.expires}</div></div>
              <div><div className="adm-label">Signert dokument</div><a className="adm-doclink" onClick={() => toast("Åpner " + auth.doc)}><Icon name="paperclip" size={13} />{auth.doc}</a></div>
              <div><div className="adm-label">Autorisert av</div><div className="adm-authval">{auth.by} · {auth.date}</div></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              {(auth.status === "expired" || auth.status === "revoked") && <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => setShowReg(true)}><Icon name="refresh" size={15} />Forny autorisasjon</button>}
              {auth.status === "active" && <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => { setAuth({ ...auth, status: "revoked" }); toast("Autorisasjon trukket tilbake"); }}><Icon name="x" size={15} />Trekk tilbake</button>}
            </div>
          </React.Fragment>
        )}
      </div>

      {/* Kilder */}
      <div className="adm-card adm-card--pad">
        <div className="adm-cellflex" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title" style={{ margin: 0 }}>Importkilder</h3>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setShowAdd(true)}><Icon name="plus" size={15} />Legg til kilde</button>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Innhøsting fra nettside (feed / markup) krever aktiv autorisasjon. CSV og manuell er alltid tilgjengelig.</div>

        {!active && <div className="adm-lockbanner"><Icon name="key" size={15} />Innhøstingskilder er låst — krever aktiv autorisasjon fra partner.</div>}

        {sources.length === 0 && <div className="adm-emptymini"><Icon name="link" size={22} /><span>Ingen kilder satt opp enda.</span></div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: sources.length ? 14 : 0 }}>
          {sources.map((s) => {
            const gated = c.scrapeMethod(s.method) && !active;
            return (
              <div key={s.id} className={"adm-srccard" + (gated ? " is-locked" : "")}>
                <div className="adm-srccard-main">
                  <div className="adm-cellflex" style={{ gap: 10, marginBottom: 6 }}><SrcMethodBadge m={s.method} />{gated && <span className="adm-badge adm-badge--gray"><Icon name="key" size={11} />Låst</span>}</div>
                  <div className="t-strong t-mono" style={{ fontSize: 13 }}>{s.ref}</div>
                  <div className="adm-srcmeta">
                    <span><Icon name="clock" size={13} />{s.schedule === "daily" ? "Daglig" : s.schedule === "weekly" ? "Ukentlig" : "Engangs"}</span>
                    <span>·</span><span>Sist: {s.last}</span>
                    {s.items > 0 && <React.Fragment><span>·</span><span>{s.items} varer</span></React.Fragment>}
                  </div>
                  <label className="adm-cellflex" style={{ marginTop: 10, cursor: "pointer" }}><Toggle on={!!s.autoPrice} onClick={() => setSources((ss) => ss.map((x) => x.id === s.id ? { ...x, autoPrice: !x.autoPrice } : x))} /><span className="t-sub">Auto-godkjenn rene prisendringer</span></label>
                </div>
                <div className="adm-srccard-side">
                  <SrcStatus s={s.status} error={s.error} />
                  {s.status === "failed" && <a className="adm-doclink" onClick={() => toast("Åpner importlogg")}><Icon name="list" size={13} />Se logg</a>}
                  <button className="adm-btn adm-btn--soft adm-btn--sm" disabled={gated || s.status === "running"} onClick={() => runImport(s.id)}><Icon name="refresh" size={14} />Kjør import nå</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showReg && <RegAuthModal partner={partner} auth={auth} onClose={() => setShowReg(false)} onSave={saveAuth} toast={toast} />}
      {showAdd && <AddSourceModal active={active} onClose={() => setShowAdd(false)} onPick={addSource} />}
    </div>
  );
}

/* ---- Registrer-autorisasjon-skjema (modal) ---- */
function RegAuthModal({ partner, auth, onClose, onSave, toast }) {
  const [dom, setDom] = React.useState((auth.domains || []).join(", "));
  const [scope, setScope] = React.useState(auth.scope || { text: true, images: true, prices: false });
  const [exp, setExp] = React.useState(auth.expires && auth.expires !== "—" ? auth.expires : "31.12.2025");
  const [by, setBy] = React.useState(auth.by || "");
  const [doc, setDoc] = React.useState(auth.doc || "");
  const tog = (k) => setScope((s) => ({ ...s, [k]: !s[k] }));
  return (
    <Modal title="Registrer autorisasjon" icon="shield" onClose={onClose}
      foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => onSave({ domains: dom.split(",").map((d) => d.trim()).filter(Boolean), scope, expires: exp, by: by || "—", doc: doc || "signert-avtale.pdf", date: new Date().toLocaleDateString("nb-NO") })}><Icon name="check" size={16} />Lagre autorisasjon</button></React.Fragment>}>
      <div className="t-sub" style={{ marginBottom: 16 }}>Registrer partnerens samtykke for {partner.name}. Innhøsting fra nettside låses opp når dette er aktivt.</div>
      <div className="adm-form-grid">
        <Field label="Autorisert domene" hint="Skill flere med komma." full><input className="adm-input" value={dom} onChange={(e) => setDom(e.target.value)} placeholder="partner.no, shop.partner.no" /></Field>
      </div>
      <Field label="Omfang" hint="Hva partneren tillater at vi henter.">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[["text", "Tekst"], ["images", "Bilder"], ["prices", "Priser"]].map(([k, l]) => (
            <button key={k} className={"adm-scopetoggle" + (scope[k] ? " on" : "")} onClick={() => tog(k)}><Icon name={scope[k] ? "check" : "plus"} size={14} />{l}</button>
          ))}
        </div>
      </Field>
      <div className="adm-form-grid" style={{ marginTop: 4 }}>
        <Field label="Utløpsdato"><input className="adm-input" value={exp} onChange={(e) => setExp(e.target.value)} placeholder="dd.mm.åååå" /></Field>
        <Field label="Autorisert av (navn/rolle)"><input className="adm-input" value={by} onChange={(e) => setBy(e.target.value)} placeholder="Navn, rolle" /></Field>
      </div>
      <Field label="Signert dokument" full>
        <button className="adm-upload" onClick={() => { setDoc("signert-avtale.pdf"); toast("Dokument lastet opp"); }}><Icon name="paperclip" size={16} />{doc || "Last opp signert dokument (PDF)"}</button>
      </Field>
    </Modal>
  );
}

/* ---- Legg til kilde (metodevelger, scrape gated) ---- */
function AddSourceModal({ active, onClose, onPick }) {
  const methods = [
    { m: "feed", desc: "Produkt-XML/JSON fra partner", scrape: true },
    { m: "api", desc: "Direkte integrasjon", scrape: false },
    { m: "markup", desc: "schema.org / selektorer på nettside", scrape: true },
    { m: "csv", desc: "Last opp regneark", scrape: false },
    { m: "manual", desc: "Registrer varer for hånd", scrape: false },
  ];
  return (
    <Modal title="Legg til kilde" icon="link" onClose={onClose}>
      <div className="t-sub" style={{ marginBottom: 14 }}>Velg importmetode. Innhøstingsmetoder krever aktiv autorisasjon.</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {methods.map((x) => {
          const gated = x.scrape && !active;
          return (
            <button key={x.m} className={"adm-methodrow" + (gated ? " is-locked" : "")} disabled={gated} onClick={() => onPick(x.m)}>
              <span className="adm-head-ic" style={{ width: 38, height: 38, borderRadius: 11 }}><Icon name={x.m === "csv" ? "box" : x.m === "manual" ? "user" : x.m === "api" ? "zap" : "link"} size={17} /></span>
              <div className="tx"><div className="t">{window.COM.METHOD_LABEL[x.m]}{x.scrape && <span className="adm-tinychip">Innhøsting</span>}</div><div className="s">{x.desc}</div></div>
              {gated ? <span className="adm-badge adm-badge--gray"><Icon name="key" size={11} />Låst</span> : <Icon name="chevRight" size={16} className="chev" />}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

/* ============ Skjerm 5: Produktdetalj / rediger ============ */
const OPTION_PRESETS = [
  { label: "Størrelse (klær)", values: ["XS", "S", "M", "L", "XL", "XXL"] },
  { label: "Skostørrelse", values: ["38", "39", "40", "41", "42", "43", "44", "45"] },
  { label: "Farge", values: ["Sort", "Hvit", "Blå", "Rød"] },
  { label: "Vekt / mengde", values: ["250 g", "500 g", "1 kg"] },
];

function SizeOptions({ groups, setGroups }) {
  const [draft, setDraft] = React.useState({});
  const addGroup = (preset) => setGroups((g) => [...g, preset ? { label: preset.label, values: [...preset.values] } : { label: "", values: [] }]);
  const removeGroup = (i) => setGroups((g) => g.filter((_, j) => j !== i));
  const setLabel = (i, v) => setGroups((g) => g.map((x, j) => j === i ? { ...x, label: v } : x));
  const addValue = (i, v) => { const t = (v || "").trim(); if (!t) return; setGroups((g) => g.map((x, j) => j === i ? (x.values.includes(t) ? x : { ...x, values: [...x.values, t] }) : x)); setDraft((d) => ({ ...d, [i]: "" })); };
  const removeValue = (i, vi) => setGroups((g) => g.map((x, j) => j === i ? { ...x, values: x.values.filter((_, k) => k !== vi) } : x));
  return (
    <div className="adm-card adm-card--pad">
      <div className="adm-cellflex" style={{ marginBottom: 4 }}>
        <h3 className="adm-section-title" style={{ margin: 0 }}>Størrelser & egenskaper</h3>
        <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => addGroup(null)}><Icon name="plus" size={14} />Ny egenskap</button>
      </div>
      <div className="t-sub" style={{ marginBottom: 14 }}>Fleksible valg for alt fra mat til klær og sko — f.eks. størrelse, farge eller vekt. Kunden velger ett alternativ per egenskap.</div>

      {groups.length === 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span className="t-sub" style={{ width: "100%", marginBottom: 2 }}>Hurtigvalg:</span>
          {OPTION_PRESETS.map((p) => (
            <button key={p.label} className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => addGroup(p)}><Icon name="plus" size={13} />{p.label}</button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {groups.map((grp, i) => (
          <div key={i} style={{ border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: 14 }}>
            <div className="adm-cellflex" style={{ gap: 8, marginBottom: 10 }}>
              <input className="adm-input" value={grp.label} onChange={(e) => setLabel(i, e.target.value)} placeholder="Egenskap (f.eks. Størrelse, Farge)" style={{ flex: 1 }} />
              <button className="adm-btn adm-btn--ghost adm-btn--sm danger" title="Fjern egenskap" onClick={() => removeGroup(i)}><Icon name="trash" size={14} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
              {grp.values.map((val, vi) => (
                <span key={vi} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 5px 5px 12px", borderRadius: 999, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", fontSize: 13, fontWeight: 700 }}>
                  {val}
                  <button onClick={() => removeValue(i, vi)} title="Fjern" style={{ border: "none", background: "rgba(30,79,92,.18)", color: "inherit", width: 18, height: 18, borderRadius: "50%", cursor: "pointer", display: "grid", placeItems: "center" }}><Icon name="x" size={11} /></button>
                </span>
              ))}
              <input className="adm-input" value={draft[i] || ""} onChange={(e) => setDraft((d) => ({ ...d, [i]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addValue(i, draft[i]); } }}
                placeholder="Legg til verdi + Enter" style={{ flex: "1 1 150px", minWidth: 120, height: 38 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CProductEdit({ route, nav, toast }) {
  const c = CX();
  const partner = c.partnerById(route.partnerId);
  const existing = route.productId ? c.productById(route.productId) : null;
  const isNew = !existing;
  const [f, setF] = React.useState(existing || { name: "", brand: "", ean: "", price: "", mva: 15, cat: "", desc: "", available: true, prep: 15, source: "manual", variants: [], locked: false, loose: false });
  const [variants, setVariants] = React.useState(existing && existing.variants ? existing.variants.map((v) => typeof v === "string" ? { name: v, price: "" } : { name: v.name || "", price: v.price || "" }) : []);
  const [loose, setLoose] = React.useState(!!(existing && existing.loose));
  const [locked, setLocked] = React.useState(!!(existing && existing.locked));
  const storeCats = Array.from(new Set(c.productsOf(partner.id).map((p) => p.cat).filter(Boolean)));
  const [newCat, setNewCat] = React.useState(false);
  const [optGroups, setOptGroups] = React.useState(existing && existing.optionGroups ? existing.optionGroups.map((g) => ({ label: g.label || "", values: [...(g.values || [])] })) : []);
  const [onSale, setOnSale] = React.useState(!!(existing && existing.sale));
  const [salePct, setSalePct] = React.useState(existing && existing.sale ? String(existing.sale.pct || "") : "");
  const [salePrice, setSalePrice] = React.useState(existing && existing.sale ? String(existing.sale.price || "") : "");
  const [saleLabel, setSaleLabel] = React.useState(existing && existing.sale ? (existing.sale.label || "") : "");
  const toNum = (v) => { const n = parseFloat(String(v).replace(",", ".").replace(/[^\d.]/g, "")); return isNaN(n) ? 0 : n; };
  const basePrice = toNum(f.price);
  const setPct = (v) => { setSalePct(v); const p = toNum(v); setSalePrice(basePrice > 0 && p > 0 ? String(Math.round(basePrice * (1 - p / 100))) : ""); };
  const setSalePriceSync = (v) => { setSalePrice(v); const sp = toNum(v); setSalePct(basePrice > 0 && sp > 0 ? String(Math.round((1 - sp / basePrice) * 100)) : ""); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const addVar = () => setVariants((v) => [...v, { name: "", price: "" }]);
  const setVar = (i, k, val) => setVariants((vs) => vs.map((x, j) => j === i ? { ...x, [k]: val } : x));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Partner-styring", onClick: () => nav.go("c-partners") }, { label: partner.name, onClick: () => nav.openPartner(partner.id, "sortiment") }, { label: isNew ? "Nytt produkt" : f.name }]} />
      <PageHead icon="box" title={isNew ? "Nytt produkt" : f.name} sub={isNew ? "Registrer en vare manuelt for " + partner.name : "Rediger vare · " + partner.name}
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={() => nav.openPartner(partner.id, "sortiment")}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => { toast(isNew ? "Produkt opprettet" : "Produkt lagret"); nav.openPartner(partner.id, "sortiment"); }}><Icon name="check" size={16} />{isNew ? "Opprett produkt" : "Lagre"}</button></div>} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Detaljer</h3>
            <div className="adm-form-grid">
              <Field label="Navn" full><input className="adm-input" value={f.name} onChange={set("name")} placeholder="Produktnavn" /></Field>
              <Field label="Merke"><input className="adm-input" value={f.brand} onChange={set("brand")} /></Field>
              <Field label="EAN / strekkode"><input className="adm-input t-mono" value={f.ean} onChange={set("ean")} placeholder="—" /></Field>
              <Field label="Pris"><div className="adm-inputwrap"><input className="adm-input" value={f.price} onChange={set("price")} /><span className="suf">kr</span></div></Field>
              <Field label="MVA"><select className="adm-select" value={f.mva} onChange={set("mva")}><option value={15}>15 % (mat/drikke)</option><option value={25}>25 % (øvrig)</option></select></Field>
              <Field label="Kategori">
                {newCat ? (
                  <div className="adm-cellflex" style={{ gap: 6 }}>
                    <input className="adm-input" value={f.cat} onChange={set("cat")} placeholder="Ny kategori…" autoFocus />
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" title="Velg eksisterende" onClick={() => { setNewCat(false); setF((p) => ({ ...p, cat: "" })); }}><Icon name="x" size={14} /></button>
                  </div>
                ) : (
                  <select className="adm-select" value={f.cat} onChange={(e) => { if (e.target.value === "__new__") { setNewCat(true); setF((p) => ({ ...p, cat: "" })); } else set("cat")(e); }}>
                    <option value="">Velg kategori…</option>
                    {storeCats.map((k) => <option key={k} value={k}>{k}</option>)}
                    {f.cat && !storeCats.includes(f.cat) && <option value={f.cat}>{f.cat}</option>}
                    <option value="__new__">+ Ny kategori…</option>
                  </select>
                )}
              </Field>
              <Field label="Klargjøringstid"><div className="adm-inputwrap"><input className="adm-input" value={f.prep} onChange={set("prep")} /><span className="suf">min</span></div></Field>
              <Field label="Beskrivelse" full><textarea className="adm-input" rows={3} value={f.desc} onChange={set("desc")} placeholder="Kort beskrivelse som vises i kundeappen"></textarea></Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <label className="adm-cellflex" style={{ marginBottom: onSale ? 16 : 0, cursor: "pointer" }}>
              <div style={{ flex: 1 }}><h3 className="adm-section-title" style={{ margin: 0 }}>Rabatt / tilbud</h3><div className="t-sub" style={{ marginTop: 2 }}>Sett varen på tilbud med prosent eller fast beløp — vises som tilbudspris i kundeappen.</div></div>
              <Toggle on={onSale} onClick={() => setOnSale(!onSale)} />
            </label>
            {onSale && (
              <React.Fragment>
                <div className="adm-form-grid">
                  <Field label="Rabatt (%)"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={salePct} onChange={(e) => setPct(e.target.value)} placeholder="0" /><span className="suf">%</span></div></Field>
                  <Field label="Tilbudspris"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={salePrice} onChange={(e) => setSalePriceSync(e.target.value)} placeholder="0" /><span className="suf">kr</span></div></Field>
                  <Field label="Rabattmerke (valgfritt)" full><input className="adm-input" value={saleLabel} onChange={(e) => setSaleLabel(e.target.value)} placeholder="f.eks. Ukens tilbud / 2 for 1" /></Field>
                </div>
                {basePrice > 0 && toNum(salePrice) > 0 && (
                  <div className="adm-banner info" style={{ marginTop: 14 }}><div className="ic"><Icon name="tag" size={16} /></div>
                    <div>Kunden ser <span style={{ textDecoration: "line-through", opacity: 0.7 }}>{c.kr(basePrice)}</span> <strong>{c.kr(toNum(salePrice))}</strong> — spar {c.kr(Math.max(0, basePrice - toNum(salePrice)))} ({salePct || 0} %).</div>
                  </div>
                )}
              </React.Fragment>
            )}
          </div>

          <div className="adm-card adm-card--pad">
            <div className="adm-cellflex" style={{ marginBottom: 14 }}><h3 className="adm-section-title" style={{ margin: 0 }}>Varianter / tilvalg</h3><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={addVar}><Icon name="plus" size={14} />Legg til</button></div>
            {variants.length === 0 && <div className="t-sub">Ingen varianter. Legg til f.eks. størrelse, tilbehør eller ekstra.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {variants.map((v, i) => (
                <div key={i} className="adm-cellflex" style={{ gap: 8 }}>
                  <input className="adm-input" value={v.name} onChange={(e) => setVar(i, "name", e.target.value)} placeholder="F.eks. Stor / 12 stk / Ekstra ost" style={{ flex: 1 }} />
                  <div className="adm-inputwrap" style={{ flex: "0 0 120px" }}><input className="adm-input" value={v.price} onChange={(e) => setVar(i, "price", e.target.value)} placeholder="Pris" inputMode="numeric" style={{ textAlign: "right" }} /><span className="suf">kr</span></div>
                  <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))}><Icon name="x" size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <SizeOptions groups={optGroups} setGroups={setOptGroups} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <ProductImages seed={existing ? 2 : 0} title="Bilder" hint="Det første bildet er hovedbilde — vises i kundeappen. Legg til flere for å vise varen fra ulike vinkler." />

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Tilgjengelighet & sync</h3>
            <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">Tilgjengelig</div><div className="t-sub">Kan bestilles i kundeappen.</div></div><Toggle on={f.available} onClick={() => setF({ ...f, available: !f.available })} /></label>
            <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">Løs fra master</div><div className="t-sub">Gjør varen helt egendefinert i denne butikken.</div></div><Toggle on={loose} onClick={() => { setLoose(!loose); toast(loose ? "Koblet til master igjen" : "Løsrevet fra master"); }} /></label>
            <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">Lås mot sync</div><div className="t-sub">Beskytter manuelle endringer mot overskriving ved re-sync.</div></div><Toggle on={locked} onClick={() => setLocked(!locked)} /></label>
          </div>

          {existing && existing.source === "import" && existing.prov && (
            <div className="adm-provbox">
              <div className="adm-provhead"><Icon name="link" size={14} />Provenans</div>
              <div className="adm-provrow"><span>Kilde-URL</span><span className="t-mono">{existing.prov.url}</span></div>
              <div className="adm-provrow"><span>Hentet</span><span>{existing.prov.fetched}</span></div>
              <div className="adm-provrow"><span>Autorisasjon</span><span>{existing.prov.auth}</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ Skjerm 3: Import & review-kø ============ */
const GROUPS = [["new", "Nye"], ["update", "Oppdateringer"], ["conflict", "Konflikter"], ["skipped", "Hoppet over"]];
function ImportReview({ nav, toast }) {
  const c = CX();
  const [partnerF, setPartnerF] = React.useState("all");
  const [jobF, setJobF] = React.useState("all");
  const [group, setGroup] = React.useState("new");
  const [decided, setDecided] = React.useState({}); // id -> "approved"|"rejected"
  const [sel, setSel] = React.useState([]);
  const [confWin, setConfWin] = React.useState({}); // id -> {field: "existing"|"incoming"}

  const jobs = Array.from(new Set(c.REVIEW.map((r) => r.job)));
  const base = c.REVIEW.filter((r) => (partnerF === "all" || r.partner === partnerF) && (jobF === "all" || r.job === jobF));
  const count = (g) => base.filter((r) => r.group === g && !decided[r.id]).length;
  const rows = base.filter((r) => r.group === group && !decided[r.id]);
  const total = base.length;
  const reviewedN = Object.keys(decided).filter((id) => base.some((r) => r.id === id)).length;
  const approvedN = base.filter((r) => decided[r.id] === "approved").length;

  const decide = (id, d) => { setDecided((x) => ({ ...x, [id]: d })); setSel((s) => s.filter((y) => y !== id)); };
  const bulkApprove = (g) => { const ids = base.filter((r) => r.group === g && !decided[r.id]).map((r) => r.id); setDecided((x) => { const n = { ...x }; ids.forEach((i) => n[i] = "approved"); return n; }); toast(ids.length + " godkjent"); };
  const bulkPrices = () => { const ids = base.filter((r) => r.group === "update" && r.before && r.after && r.before.price != null && !decided[r.id]).map((r) => r.id); setDecided((x) => { const n = { ...x }; ids.forEach((i) => n[i] = "approved"); return n; }); toast(ids.length + " prisendringer godkjent"); };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Import & review" }]} />
      <PageHead icon="link" title="Import & review" sub="Alt hentet innhold gjennomgås her før publisering. Ingenting går live uten godkjenning."
        actions={<button className="adm-btn adm-btn--primary" disabled={approvedN === 0} onClick={() => toast(approvedN + " varer publisert")}><Icon name="check" size={16} />Publiser godkjente{approvedN ? " (" + approvedN + ")" : ""}</button>} />

      <div className="adm-tablewrap">
        <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
          <select className="adm-select" value={partnerF} onChange={(e) => setPartnerF(e.target.value)}><option value="all">Alle partnere</option>{c.PARTNERS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select className="adm-select" value={jobF} onChange={(e) => setJobF(e.target.value)}><option value="all">Alle jobber</option>{jobs.map((j) => <option key={j} value={j}>{j}</option>)}</select>
          <div className="adm-reviewprog" style={{ marginLeft: "auto" }}>
            <span>{reviewedN} av {total} gjennomgått</span>
            <div className="adm-progtrack"><div className="adm-progfill" style={{ width: (total ? Math.round(reviewedN / total * 100) : 0) + "%" }}></div></div>
          </div>
        </div>

        <div className="adm-groupseg">
          {GROUPS.map(([g, l]) => <button key={g} className={group === g ? "on" : ""} onClick={() => setGroup(g)}>{l}<span className="adm-seg-count">{count(g)}</span></button>)}
        </div>

        <div className="adm-bulkbar adm-bulkbar--flat">
          <button onClick={() => bulkApprove("new")}><Icon name="check" size={14} />Godkjenn alle nye</button>
          <button onClick={bulkPrices}><Icon name="tag" size={14} />Godkjenn alle prisendringer</button>
          <button className="danger" disabled={sel.length === 0} onClick={() => { sel.forEach((id) => decide(id, "rejected")); toast(sel.length + " avvist"); }}><Icon name="x" size={14} />Avvis valgte{sel.length ? " (" + sel.length + ")" : ""}</button>
        </div>

        <div className="adm-reviewlist">
          {rows.length === 0 && <div className="adm-emptymini"><Icon name="check" size={22} /><span>Ingenting å gjennomgå i denne gruppen.</span></div>}
          {rows.map((r) => (
            <div key={r.id} className="adm-reviewrow">
              {group !== "skipped" && <input type="checkbox" className="adm-check" checked={sel.includes(r.id)} onChange={() => setSel((s) => s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id])} />}
              <ImpThumb color={r.img} size={46} />
              <div className="adm-reviewbody">
                <div className="adm-cellflex" style={{ gap: 8 }}><span className="t-strong">{r.name}</span><span className="adm-badge adm-badge--gray" style={{ fontSize: 11 }}>{r.match}</span></div>
                <div className="t-sub">{r.brand}{r.ean ? " · EAN " + r.ean : ""} · {c.partnerById(r.partner).name} · {r.job}</div>

                {r.group === "new" && r.price != null && <div className="adm-reviewprice">{c.kr(r.price)} · MVA {r.mva} %</div>}

                {r.group === "update" && r.before && r.after && (
                  <div className="adm-diff">
                    {Object.keys(r.after).map((k) => (
                      <div key={k} className="adm-diffline"><span className="k">{k === "price" ? "Pris" : k === "name" ? "Navn" : k}</span><span className="old">{k === "price" ? c.kr(r.before[k]) : r.before[k]}</span><Icon name="arrowUpRight" size={13} /><span className="new">{k === "price" ? c.kr(r.after[k]) : r.after[k]}</span></div>
                    ))}
                  </div>
                )}

                {r.group === "conflict" && (
                  <div className="adm-conflict">
                    {Object.keys(r.incoming).map((k) => {
                      const win = (confWin[r.id] && confWin[r.id][k]) || "existing";
                      const setWin = (w) => setConfWin((x) => ({ ...x, [r.id]: { ...(x[r.id] || {}), [k]: w } }));
                      const fmt = (v) => k === "price" ? c.kr(v) : v;
                      return (
                        <div key={k} className="adm-conflictfield">
                          <div className="lbl">{k === "price" ? "Pris" : k === "name" ? "Navn" : k}</div>
                          <button className={"adm-confopt" + (win === "existing" ? " on" : "")} onClick={() => setWin("existing")}><span className="tag">Eksisterende</span>{fmt(r.existing[k])}</button>
                          <button className={"adm-confopt" + (win === "incoming" ? " on" : "")} onClick={() => setWin("incoming")}><span className="tag">Innkommende</span>{fmt(r.incoming[k])}</button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {r.group === "skipped" && <div className="t-sub" style={{ color: "var(--ae-gray-500)" }}>Hoppet over — {r.match.toLowerCase()}.</div>}
              </div>

              {r.group !== "skipped" ? (
                <div className="adm-reviewact">
                  <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => decide(r.id, "approved")}><Icon name="check" size={14} />Godkjenn</button>
                  <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Rediger «" + r.name + "» før godkjenning")}><Icon name="settings" size={14} />Rediger</button>
                  <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => decide(r.id, "rejected")}><Icon name="x" size={14} />Avvis</button>
                </div>
              ) : (
                <div className="adm-reviewact"><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Sett opp manuelt")}><Icon name="plus" size={14} />Legg til manuelt</button></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============ Skjerm 6: Produktkatalog (master) ============ */
function MasterCatalog({ nav, toast }) {
  const c = CX();
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Produktkatalog (master)" }]} />
      <PageHead icon="layers" title="Produktkatalog (master)" sub="Delte produkter på tvers av butikker, nøkkel på EAN. Butikker arver master-data eller overstyrer lokalt."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => toast("Nytt master-produkt")}><Icon name="plus" size={16} />Nytt master-produkt</button>} />
      <ModeNote>Endringer i master-data (standard navn, beskrivelse, bilde) foreslås til alle butikker som fører varen. Butikker med «Løs fra master» beholder sine egne verdier.</ModeNote>
      <div className="adm-tablewrap" style={{ marginTop: 16 }}>
        <table className="adm-table">
          <thead><tr><th>Produkt</th><th>EAN</th><th className="num">Standardpris</th><th>Føres av</th><th></th></tr></thead>
          <tbody>
            {c.MASTER.map((m) => (
              <tr key={m.ean}>
                <td><div className="adm-cellflex"><ImpThumb color={m.img} /><div><div className="t-strong">{m.name}</div><div className="t-sub">{m.brand}</div></div></div></td>
                <td className="t-mono adm-muted" style={{ fontSize: 12.5 }}>{m.ean}</td>
                <td className="num t-money">{c.kr(m.price)}</td>
                <td><span style={{ display: "inline-flex", gap: 5, flexWrap: "wrap" }}>{m.stores.map((s) => <span key={s} className="adm-badge adm-badge--gray" style={{ fontSize: 11 }}>{s}</span>)}</span></td>
                <td><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Rediger master-data")}><Icon name="settings" size={14} />Rediger master</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

Object.assign(window, { PartnerWorkspace, SortimentPanel, ContentPanel, RegAuthModal, AddSourceModal, CProductEdit, ImportReview, MasterCatalog });
