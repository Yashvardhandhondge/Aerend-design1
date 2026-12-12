/* Ærend Kommersiell Admin — mode-specific screens (Kurér, Partner, Kunde,
   Ordrer, Provisjon & oppgjør, Soner/geo-fence, Team & tilgang).
   Reads window.COM only — never window.ADM — so the two worlds stay separate. */

const CX = () => window.COM;
const CVeh = ({ v }) => <span className="adm-cellflex" style={{ gap: 6 }}><Icon name={v === "scooter" ? "scooter" : v === "bil" ? "truck" : "navigation"} size={14} className="adm-muted" />{window.COM.VEHICLE[v]}</span>;
const CVerify = ({ v }) => v
  ? <span className="adm-badge adm-badge--green"><span className="ix"></span>BankID</span>
  : <span className="adm-badge adm-badge--amber"><span className="ix"></span>Venter</span>;
const ZoneChips = ({ ids }) => <span style={{ display: "inline-flex", gap: 5, flexWrap: "wrap" }}>{ids.map((z) => <span key={z} className="adm-badge adm-badge--gray" style={{ fontSize: 11 }}>{window.COM.zoneName(z)}</span>)}</span>;
const ModeNote = ({ children }) => (
  <div className="adm-modenote"><span className="ic"><Icon name="info" size={16} /></span><div>{children}</div></div>
);

/* ============ OVERSIKT ============ */
function CommercialDashboard({ nav, toast }) {
  const c = CX();
  const online = c.COURIERS.filter((x) => x.status === "online").length;
  const openP = c.PARTNERS.filter((x) => x.status === "open").length;
  const activeO = c.ORDERS.filter((x) => x.st !== "fulfilled").length;
  const revToday = c.ORDERS.reduce((s, o) => s + o.total, 0) * 6;
  const cards = [
    ["c-couriers", "truck", "Kurér-styring", online + " påloggede kurérer · dispatch & inntjening"],
    ["c-partners", "store", "Partner-styring", openP + " åpne partnere · sortiment & provisjon"],
    ["c-customers", "user", "Kunde-styring", c.CUSTOMERS.length + " kunder · katalog, gebyr & betaling"],
    ["c-orders", "receipt", "Kommersielle ordrer", activeO + " aktive marketplace-ordrer"],
    ["c-swipe", "tag", "Tilbud og fremheving", c.featuredOffers().filter((o) => o.active).length + c.swipeDeals().filter((d) => d.active).length + " aktive tilbud i kundeappen"],
    ["c-feed", "layers", "Ærend Feed", c.feedPosts().filter((p) => p.status !== "hidden").length + " synlige innlegg · " + c.feedReports().length + " rapporter"],
    ["c-ai", "sparkle", "Ærend AI", c.aiRecStores().filter((s) => s.rec).length + " anbefalte butikker · " + (c.aiSettings().enabled ? "aktiv" : "av")],
    ["c-finance", "wallet", "Provisjon & oppgjør", "Utbetalingskø til partnere og kurérer"],
    ["c-geo", "pin", "Områder", window.GEO.ZONES.filter((z) => z.status === "active").length + " aktive soner · " + window.GEO.PROPOSALS.filter((p) => p.status === "pending").length + " forslag fra Agent E"],
    ["c-support", "shield", "Support", window.SAM.CONVERSATIONS.filter((x) => x.state !== "closed").length + " åpne samtaler · " + window.SUP.CASES.filter((x) => ["open", "proposed", "reopened", "escalated"].includes(x.status)).length + " saker i kø" + (window.SAM.CONVERSATIONS.some((x) => x.state !== "closed" && x.queue === "haster") ? " · HASTER" : "")],
    ["c-moderation", "layers", "Moderering", window.SUP.POSTS.filter((p) => p.status === "held" || p.status === "propose_reject").length + " innlegg venter på menneske"],
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Oversikt" }]} />
      <PageHead icon="grid" title="Kommersiell oversikt" sub="Kontrollplan for den betalte plattformen — kurérer, partnere og kunder i Storbergen." />
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="receipt" label="Aktive ordrer" value={activeO} delta="marketplace" />
        <Kpi icon="truck" label="Kurérer på nett" value={online} unit={"/" + c.COURIERS.length} variant="good" />
        <Kpi icon="store" label="Åpne partnere" value={openP} unit={"/" + c.PARTNERS.length} />
        <Kpi icon="coins" label="Omsetning i dag" value={c.kr(revToday)} deltaKind="up" delta="+9 %" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {cards.map(([id, ic, t, s]) => (
          <button key={id} className="adm-card adm-navcard" onClick={() => nav.go(id)}>
            <span className="adm-head-ic"><Icon name={ic} size={22} /></span>
            <div className="tx"><div className="t">{t}</div><div className="s">{s}</div></div>
            <Icon name="chevRight" size={16} className="chev" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============ KURÉR-STYRING ============ */
function CourierMgmt({ nav, toast }) {
  const c = CX();
  const [tab, setTab] = React.useState("list");
  const [f, setF] = React.useState("all");
  const [, bump] = React.useReducer((n) => n + 1, 0);
  const deleteCourier = (x) => { if (window.confirm("Slette kurér «" + x.name + "»? Dette kan ikke angres.")) { c.deleteCourier(x.id); bump(); toast("Kurér slettet"); } };
  const rows = c.COURIERS.filter((x) => f === "all" || (f === "online" ? x.status === "online" : f === "unverified" ? !x.verified : true));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kurér-styring" }]} />
      <PageHead icon="truck" title="Kurér-styring" sub="Styrer Driver-appen — verifisering, dispatch, satser og ytelse."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => toast("Inviter kurér — kobles til BankID via Idura")}><Icon name="plus" size={16} />Inviter kurér</button>} />
      <Tabs active={tab} onChange={setTab} tabs={[{ id: "list", label: "Kurérer", icon: "list", count: c.COURIERS.length }, { id: "dispatch", label: "Tilbud & dispatch", icon: "zap" }, { id: "earn", label: "Inntjening", icon: "wallet" }, { id: "perf", label: "Ytelse", icon: "grid" }]} />

      {tab === "list" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop">
            <div className="adm-seg">{[["all", "Alle"], ["online", "På nett"], ["unverified", "Uverifisert"]].map(([k, l]) => <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{l}</button>)}</div>
            <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{rows.length} kurérer</span>
          </div>
          <table className="adm-table">
            <thead><tr><th>Kurér</th><th>Status</th><th>Kjøretøy</th><th>Verifisering</th><th className="num">Rating</th><th className="num">Leveringer</th><th className="num">Aksept</th><th>Soner</th><th className="num">Inntjening</th><th></th></tr></thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id} className="is-click" onClick={() => nav.openCourier(x.id)}>
                  <td><div className="adm-cellflex"><Avatar name={x.name} size={30} /><div><div className="t-strong">{x.name}</div><div className="t-sub t-mono">{x.id}</div></div></div></td>
                  <td><Badge status={x.status === "online" ? "active" : "inactive"} label={x.status === "online" ? "Pålogget" : "Frakoblet"} /></td>
                  <td><CVeh v={x.vehicle} /></td>
                  <td><CVerify v={x.verified} /></td>
                  <td className="num t-num">{x.verified ? x.rating.toFixed(1) : "—"}</td>
                  <td className="num t-num">{x.deliveries}</td>
                  <td className="num t-num">{x.verified ? x.accept + " %" : "—"}</td>
                  <td><span className="t-sub">{((window.GEO.courierZones(x.id) || { eligible: [] }).eligible).map((e) => window.GEO.zoneById(e[0]).name).join(" · ") || "—"}</span></td>
                  <td className="num t-money">{c.kr(x.earn)}</td>
                  <td><div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }} onClick={(e) => e.stopPropagation()}><button className="adm-iconbtn" title="Rediger kurér" onClick={() => nav.openCourier(x.id)}><Icon name="edit" size={15} /></button><button className="adm-iconbtn" style={{ color: "var(--ae-danger, #d9534f)" }} title="Slett kurér" onClick={() => deleteCourier(x)}><Icon name="trash" size={15} /></button><Icon name="chevRight" size={16} className="chev" /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "dispatch" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Tildeling</h3>
            <ToggleRow label="Auto-tildeling" sub="Oppdrag tilbys nærmeste ledige kurér automatisk." on={true} toast={toast} />
            <div className="adm-form-grid" style={{ marginTop: 16 }}>
              <Field label="Tilbudsradius" hint="Maks avstand oppdrag tilbys innenfor."><div className="adm-inputwrap"><input className="adm-input" defaultValue="3,5" /><span className="suf">km</span></div></Field>
              <Field label="Nedtelling på tilbud" hint="Auto-avvises hvis ikke akseptert."><div className="adm-inputwrap"><input className="adm-input" defaultValue="30" /><span className="suf">sek</span></div></Field>
            </div>
          </div>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Betaling per oppdrag</h3>
            <div className="adm-form-grid">
              <Field label="Grunnsats per levering"><div className="adm-inputwrap"><input className="adm-input" defaultValue="60" /><span className="suf">kr</span></div></Field>
              <Field label="Per distanse"><div className="adm-inputwrap"><input className="adm-input" defaultValue="8" /><span className="suf">kr/km</span></div></Field>
            </div>
            <ModeNote>Tips går 100 % til kuréren og er aldri gjenstand for provisjon.</ModeNote>
          </div>
        </div>
      )}

      {tab === "earn" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Satser & tips</h3>
            <DefRow k="Grunnsats per levering" v="60 kr" />
            <DefRow k="Per distanse" v="8 kr/km" />
            <DefRow k="Tips" v="100 % til kurér" />
            <DefRow k="Utbetalingsplan" v="Ukentlig (mandager)" last />
          </div>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Stripe Connect</h3>
            {c.COURIERS.map((x) => (
              <div key={x.id} className="adm-liste-row">
                <Avatar name={x.name} size={28} /><span style={{ fontWeight: 700, fontSize: 13.5 }}>{x.name}</span>
                <span style={{ marginLeft: "auto" }}><Badge status={x.stripe === "active" ? "active" : "pending"} label={x.stripe === "active" ? "Tilkoblet" : "Venter"} /></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "perf" && (
        <React.Fragment>
          <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
            <Kpi icon="check" label="Fullførte leveringer" value={c.COURIERS.reduce((s, x) => s + x.deliveries, 0).toLocaleString("nb-NO")} />
            <Kpi icon="zap" label="Snitt akseptrate" value={Math.round(c.COURIERS.filter((x) => x.verified).reduce((s, x) => s + x.accept, 0) / c.COURIERS.filter((x) => x.verified).length) + " %"} variant="good" />
            <Kpi icon="minus" label="Snitt avvisninger" value={Math.round(c.COURIERS.reduce((s, x) => s + x.reject, 0) / c.COURIERS.length) + " %"} />
          </div>
          <div className="adm-tablewrap">
            <table className="adm-table">
              <thead><tr><th>Kurér</th><th className="num">Leveringer</th><th className="num">Aksept</th><th className="num">Avvist</th><th className="num">Rating</th></tr></thead>
              <tbody>{c.COURIERS.filter((x) => x.verified).map((x) => <tr key={x.id}><td className="t-strong">{x.name}</td><td className="num t-num">{x.deliveries}</td><td className="num t-num">{x.accept} %</td><td className="num t-num">{x.reject} %</td><td className="num t-num">{x.rating.toFixed(1)}</td></tr>)}</tbody>
            </table>
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

/* ============ KURÉR — DETALJVISNING ============ */
function CInfoRow({ icon, label, value, mono }) {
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

function CourierDetail({ route, nav, toast }) {
  const c = CX();
  const base = c.courierById(route.courierId);
  const [store, setStore] = React.useState(base);
  const [editing, setEditing] = React.useState(false);
  const [dtab, setDtab] = React.useState("overview");
  const [chatOpen, setChatOpen] = React.useState(false);
  React.useEffect(() => { setStore(base); }, [route.courierId]);
  const x = store || base;
  if (!x) return <div className="adm-screen"><Empty icon="truck" title="Fant ikke kurér" /></div>;
  if (editing) return <CourierForm courier={x} zoneOpts={c.ZONES.filter((z) => !z.master)} onBack={() => setEditing(false)} toast={toast} onSave={(row) => { setStore((s) => ({ ...s, ...row })); setEditing(false); toast("Kurérprofil oppdatert"); }} />;
  const infoGrid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px 24px" };
  const history = c.courierHistory(x.id);
  const docs = c.courierDocs(x.id);
  const reviews = c.courierReviews(x.id);
  const payouts = c.courierPayouts(x.id);
  const tickets = c.courierTickets(x.id);
  const activity = c.courierActivity(x.id);
  const delCourier = () => { if (window.confirm("Slette kurér «" + x.name + "»? Dette kan ikke angres.")) { c.deleteCourier(x.id); toast("Kurér slettet"); nav.go("c-couriers"); } };
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kurér-styring", onClick: () => nav.go("c-couriers") }, { label: x.name }]} />
      <div className="adm-wshead">
        <Avatar name={x.name} size={60} />
        <div className="meta">
          <h1>{x.name}</h1>
          <div className="loc"><span className="t-mono">{x.id}</span><span><Icon name="pin" size={13} />{x.city}</span><span><Icon name="calendar" size={13} />Kurér siden {x.since}</span></div>
        </div>
        <div className="adm-wshead-act" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Badge status={x.status === "online" ? "active" : "inactive"} label={x.status === "online" ? "Pålogget" : "Frakoblet"} />
          <CVerify v={x.verified} />
          <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setChatOpen(true)}><Icon name="message" size={14} />Kontakt</button>
          <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEditing(true)}><Icon name="edit" size={14} />Rediger</button>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={delCourier}><Icon name="trash" size={14} />Slett</button>
        </div>
      </div>

      {!x.verified && <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div><div>Kuréren er ikke BankID-verifisert enda og kan ikke motta oppdrag. <b>Send påminnelse</b> for å fullføre onboarding.</div></div>}

      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="star" label="Rating" value={x.verified ? x.rating.toFixed(1) : "—"} />
        <Kpi icon="check" label="Leveringer" value={x.deliveries.toLocaleString("nb-NO")} />
        <Kpi icon="zap" label="Akseptrate" value={x.verified ? x.accept + " %" : "—"} variant="good" />
        <Kpi icon="coins" label="Inntjening (totalt)" value={c.kr(x.earn)} />
      </div>

      <Tabs active={dtab} onChange={setDtab} tabs={[{ id: "overview", label: "Oversikt", icon: "grid" }, { id: "history", label: "Leveringshistorikk", icon: "receipt", count: history.length }, { id: "payouts", label: "Utbetalingshistorikk", icon: "wallet", count: payouts.length }, { id: "docs", label: "Dokumenter", icon: "shield", count: docs.length }, { id: "reviews", label: "Vurderinger", icon: "star", count: reviews.length }, { id: "tickets", label: "Support-saker", icon: "message", count: tickets.length }, { id: "activity", label: "Aktivitetslogg", icon: "clock" }, { id: "zones", label: "Områder", icon: "pin" }]} />

      {dtab === "overview" && (
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kontaktinfo</h3>
            <div style={infoGrid}>
              <CInfoRow icon="phone" label="Telefon" value={x.phone} />
              <CInfoRow icon="user" label="E-post" value={x.email} />
              <CInfoRow icon="pin" label="By" value={x.city} />
              <CInfoRow icon="calendar" label="Kurér siden" value={x.since} />
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kjøretøy</h3>
            <div style={infoGrid}>
              <CInfoRow icon={x.vehicle === "scooter" ? "scooter" : x.vehicle === "bil" ? "truck" : "navigation"} label="Type" value={c.VEHICLE[x.vehicle]} />
              <CInfoRow icon="box" label="Modell" value={x.vehicleModel} />
              <CInfoRow icon="tag" label="Registreringsnr." value={x.plate} mono />
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Ytelse</h3>
            <DefRow k="Snitt leveringstid" v={x.verified ? x.avgTime + " min" : "—"} />
            <DefRow k="Presis levering" v={x.verified ? x.onTime + " %" : "—"} />
            <DefRow k="Akseptrate" v={x.verified ? x.accept + " %" : "—"} />
            <DefRow k="Avvisningsrate" v={x.verified ? x.reject + " %" : "—"} />
            <DefRow k="Kanselleringer" v={x.verified ? x.cancel + " %" : "—"} last />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Områder</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {((window.GEO.courierZones(x.id) || { eligible: [] }).eligible).map((e) => <span key={e[0]} className="adm-badge adm-badge--gray"><Icon name="pin" size={12} />{window.GEO.zoneById(e[0]).name}</span>)}
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Utbetaling</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="adm-cellflex" style={{ justifyContent: "space-between" }}><span className="adm-muted" style={{ fontSize: 13.5 }}>Stripe Connect</span><Badge status={x.stripe === "active" ? "active" : "pending"} label={x.stripe === "active" ? "Tilkoblet" : "Venter"} /></div>
              <DefRow k="Utbetalingsplan" v="Ukentlig (mandager)" />
              <DefRow k="Opptjent totalt" v={c.kr(x.earn)} last />
            </div>
            <button className="adm-btn adm-btn--soft" style={{ width: "100%", marginTop: 14 }} onClick={() => nav.go("c-finance")}><Icon name="wallet" size={15} />Se oppgjør</button>
          </div>
        </div>
      </div>
      )}

      {dtab === "history" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Siste leveringer for {x.name}.</span></div>
          {history.length === 0 ? <Empty icon="receipt" title="Ingen leveringer enda" body="Leveringer dukker opp her etter hvert som kuréren fullfører oppdrag." /> : (
          <table className="adm-table">
            <thead><tr><th>Ordre</th><th>Butikk</th><th>Kunde</th><th>Tidspunkt</th><th className="num">Distanse</th><th className="num">Tid</th><th className="num">Utbetalt</th><th className="num">Tips</th><th>Status</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="t-strong t-mono">{h.id}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{h.store}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{h.customer}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{h.when}</td>
                  <td className="num t-num">{h.km.toString().replace(".", ",")} km</td>
                  <td className="num t-num">{h.min} min</td>
                  <td className="num t-money">{c.kr(h.pay)}</td>
                  <td className="num t-num">{h.tip ? c.kr(h.tip) : "—"}</td>
                  <td>{h.status === "Levert" ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Levert</span> : <span className="adm-badge adm-badge--gray">{h.status}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {dtab === "docs" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Identitet, sertifiseringer og forsikringer.</span><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Last opp dokument")}><Icon name="plus" size={14} />Last opp</button></div>
          {docs.length === 0 ? <Empty icon="shield" title="Ingen dokumenter" body="Ingen dokumenter er lastet opp for denne kuréren enda." /> : (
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

      {dtab === "reviews" && (
        reviews.length === 0 ? <Empty icon="star" title="Ingen vurderinger enda" body="Kundevurderinger dukker opp her etter fullførte leveringer." /> : (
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

      {dtab === "payouts" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Grunnsats, distanse og tips per periode.</span></div>
          {payouts.length === 0 ? <Empty icon="wallet" title="Ingen utbetalinger enda" body="Utbetalinger dukker opp her når kuréren har fullført oppdrag." /> : (
          <table className="adm-table">
            <thead><tr><th>Periode</th><th>Utbetalt</th><th className="num">Leveringer</th><th className="num">Grunnsats</th><th className="num">Distanse</th><th className="num">Tips</th><th className="num">Netto</th><th>Status</th></tr></thead>
            <tbody>
              {payouts.map((p, i) => (
                <tr key={i}>
                  <td className="t-strong">{p.period}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.paid}</td>
                  <td className="num t-num">{p.deliveries}</td>
                  <td className="num t-money">{c.kr(p.base)}</td>
                  <td className="num t-money">{c.kr(p.distance)}</td>
                  <td className="num t-money">{c.kr(p.tips)}</td>
                  <td className="num t-money">{c.kr(p.net)}</td>
                  <td><Badge status={p.status === "paid" ? "active" : "pending"} label={p.status === "paid" ? "Utbetalt" : "Venter"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {dtab === "tickets" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Support-saker knyttet til {x.name}.</span><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Ny support-sak")}><Icon name="plus" size={14} />Ny sak</button></div>
          {tickets.length === 0 ? <Empty icon="message" title="Ingen support-saker" body="Denne kuréren har ingen registrerte support-saker." /> : (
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

      {dtab === "activity" && (
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Aktivitetslogg</h3>
          {activity.length === 0 ? <Empty icon="clock" title="Ingen aktivitet" body="Aktivitet logges her etter hvert som kuréren bruker appen." /> : (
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

      {dtab === "zones" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
          <HexMap height={380} overlays={{ couriers: true }} selectedZone={(window.GEO.courierZones(x.id) || {}).homeZone} />
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Områder</h3>
            <div className="t-sub" style={{ marginBottom: 14 }}>Lesefelt · vedlikeholdes automatisk. Budet er kvalifisert for soner, aldri koblet til butikker.</div>
            <CourierAreas courierId={x.id} />
          </div>
        </div>
      )}

      {chatOpen && <CourierChat courier={x} onClose={() => setChatOpen(false)} />}
    </div>
  );
}

/* ============ KURÉR — chat med support (delt med Driver-appen) ============ */
function CourierChat({ courier, onClose }) {
  const [msgs, setMsgs] = React.useState(() => window.AeChat.getThread(courier.id));
  const [text, setText] = React.useState("");
  const bodyRef = React.useRef(null);
  React.useEffect(() => window.AeChat.subscribe(courier.id, setMsgs), [courier.id]);
  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs]);
  const send = () => { const t = text.trim(); if (!t) return; setText(""); window.AeChat.send(courier.id, "admin", t); };
  const fmt = (ts) => { try { return new Date(ts).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,16,40,.42)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: "100%", height: 620, maxHeight: "90vh", background: "#fff", borderRadius: 20, boxShadow: "0 24px 60px -20px rgba(20,16,40,.5)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", borderBottom: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <Avatar name={courier.name} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ae-midnight,#1c1533)" }}>{courier.name}</div>
            <div className="t-sub" style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: courier.status === "online" ? "var(--ae-success,#22a769)" : "var(--ae-gray-400,#a49fb3)" }}></span>{courier.status === "online" ? "Pålogget" : "Frakoblet"} · Ærend-support</div>
          </div>
          <button className="adm-iconbtn" onClick={onClose} title="Lukk"><Icon name="x" size={18} /></button>
        </div>
        <div ref={bodyRef} style={{ flex: 1, overflowY: "auto", padding: "18px", display: "flex", flexDirection: "column", gap: 8, background: "var(--ae-lavender,#f3f0fb)" }}>
          {msgs.map((m, i) => {
            const me = m.from === "admin";
            return (
              <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "78%" }}>
                <div style={{ padding: "9px 13px", borderRadius: 15, fontSize: 13.5, lineHeight: 1.45, background: me ? "var(--ae-purple-600,#2A6272)" : "#fff", color: me ? "#fff" : "var(--ae-midnight,#1c1533)", borderBottomRightRadius: me ? 4 : 15, borderBottomLeftRadius: me ? 15 : 4, boxShadow: me ? "none" : "0 1px 3px rgba(20,16,40,.08)" }}>{m.text}</div>
                <div className="t-sub" style={{ fontSize: 10.5, marginTop: 3, textAlign: me ? "right" : "left" }}>{me ? "Support" : courier.name.split(" ")[0]} · {fmt(m.ts)}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 8, padding: "12px 14px", borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={"Skriv til " + courier.name.split(" ")[0] + "…"} style={{ flex: 1, border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 12, padding: "10px 13px", fontSize: 13.5, fontFamily: "inherit", outline: "none" }} />
          <button className="adm-btn adm-btn--primary" onClick={send} aria-label="Send"><Icon name="navigation" size={16} /></button>
        </div>
      </div>
    </div>
  );
}

/* ============ KURÉR — rediger (egen side) ============ */
function CourierForm({ courier, zoneOpts, onBack, onSave, toast }) {
  const c = CX();
  const [f, setF] = React.useState({ name: "", phone: "", email: "", city: "", since: "", vehicleModel: "", plate: "", ...courier });
  const [docs, setDocs] = React.useState(() => c.courierDocs(courier.id));
  const uploadDoc = () => { const nm = window.prompt("Navn på dokument (f.eks. Førerkort):"); if (!nm || !nm.trim()) return; const today = new Date().toLocaleDateString("nb-NO"); setDocs((d) => [...d, { name: nm.trim(), type: "Annet", status: "valid", updated: today, expires: "—" }]); toast && toast("Dokument lastet opp"); };
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleZone = (id) => setF((p) => ({ ...p, zones: (p.zones || []).includes(id) ? p.zones.filter((z) => z !== id) : [...(p.zones || []), id] }));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kurér-styring", onClick: () => onBack() }, { label: f.name || "Kurér", onClick: onBack }, { label: "Rediger" }]} />
      <PageHead icon="truck" title={f.name || "Rediger kurér"} sub="Rediger kurérprofil, kjøretøy og soner."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={onBack}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => onSave({ ...f, name: (f.name || "").trim() || "Kurér" })}><Icon name="check" size={16} />Lagre</button></div>} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kontaktinfo</h3>
            <div className="adm-form-grid">
              <Field label="Navn" full required><input className="adm-input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Fornavn Etternavn" /></Field>
              <Field label="Telefon"><input className="adm-input" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+47 000 00 000" /></Field>
              <Field label="E-post"><input className="adm-input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="navn@epost.no" /></Field>
              <Field label="By"><input className="adm-input" value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="Bergen" /></Field>
              <Field label="Kurér siden"><input className="adm-input" value={f.since} onChange={(e) => set("since", e.target.value)} placeholder="jan 2025" /></Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kjøretøy</h3>
            <div className="adm-form-grid">
              <Field label="Type"><select className="adm-select" value={f.vehicle} onChange={(e) => set("vehicle", e.target.value)}><option value="sykkel">Sykkel</option><option value="scooter">Scooter</option><option value="bil">Bil</option></select></Field>
              <Field label="Registreringsnr."><input className="adm-input" value={f.plate} onChange={(e) => set("plate", e.target.value)} placeholder="EK 00000" /></Field>
              <Field label="Modell" full><input className="adm-input" value={f.vehicleModel} onChange={(e) => set("vehicleModel", e.target.value)} placeholder="F.eks. Vespa Primavera 50" /></Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <div className="adm-cellflex" style={{ marginBottom: 14 }}>
              <h3 className="adm-section-title" style={{ margin: 0 }}>Dokumenter</h3>
              <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={uploadDoc}><Icon name="plus" size={14} />Last opp</button>
            </div>
            {docs.length === 0 ? <div className="t-sub">Ingen dokumenter lastet opp enda.</div> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {docs.map((d, i) => (
                  <div key={i} className="adm-liste-row"><span className="adm-head-ic" style={{ width: 32, height: 32, borderRadius: 9 }}><Icon name="shield" size={14} /></span><div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 13.5 }}>{d.name}</div><div className="t-sub">{d.type}{d.updated && d.updated !== "—" ? " · " + d.updated : ""}</div></div><span style={{ marginLeft: "auto" }}>{d.status === "missing" ? <span className="adm-badge adm-badge--red">Mangler</span> : <span className="adm-badge adm-badge--green">Gyldig</span>}</span><button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => setDocs((ds) => ds.filter((_, j) => j !== i))}><Icon name="trash" size={14} /></button></div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Status & verifisering</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Status"><select className="adm-select" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="online">Pålogget</option><option value="offline">Frakoblet</option></select></Field>
              <Field label="Stripe Connect"><select className="adm-select" value={f.stripe} onChange={(e) => set("stripe", e.target.value)}><option value="active">Tilkoblet</option><option value="pending">Venter</option></select></Field>
              <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">BankID-verifisert</div><div className="t-sub">Kuréren er bekreftet.</div></div><Toggle on={f.verified} onClick={() => set("verified", !f.verified)} /></label>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Områder</h3>
            <div className="t-sub">Kvalifisering utledes automatisk (hjemmesone + nabo-soner) og redigeres ikke her. Se «Områder» i budregisteret.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Dra-og-slipp rekkefølge (brukes av kategorier og partnere) ---- */
function useDragReorder(ids, onReorder) {
  const [dragId, setDragId] = React.useState(null);
  const [overId, setOverId] = React.useState(null);
  const commit = (targetId) => {
    if (dragId == null || dragId === targetId) { setDragId(null); setOverId(null); return; }
    const next = ids.slice();
    const from = next.indexOf(dragId), to = next.indexOf(targetId);
    if (from < 0 || to < 0) { setDragId(null); setOverId(null); return; }
    next.splice(from, 1); next.splice(to, 0, dragId);
    onReorder(next); setDragId(null); setOverId(null);
  };
  // spread on the drag handle (grip)
  const grip = (id) => ({
    draggable: true,
    onDragStart: (e) => { setDragId(id); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(id)); } catch (_) {} },
    onDragEnd: () => { setDragId(null); setOverId(null); },
    style: { cursor: "grab" },
    title: "Dra for å endre rekkefølge",
  });
  // spread on the row/card (drop zone)
  const zone = (id) => ({
    onDragEnter: () => { if (dragId != null && id !== dragId) setOverId(id); },
    onDragOver: (e) => { if (dragId != null) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; } },
    onDrop: (e) => { e.preventDefault(); commit(id); },
  });
  return { dragId, overId, grip, zone };
}

/* ---- «Speil rekkefølgen i appen»-nedtrekk (Kundeforsiden / Kategorihjulet / Butikklisten) ---- */
function ReflectOrderMenu({ options, value, onPick }) {
  const [open, setOpen] = React.useState(false);
  const cur = options.find((o) => o.id === value);
  return (
    <div style={{ position: "relative" }}>
      <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setOpen((o) => !o)} style={{ whiteSpace: "nowrap" }}>
        <Icon name="layers" size={14} />{cur ? "Speiles i: " + cur.label : "Speil rekkefølgen i…"}<Icon name="chevDown" size={14} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
      </button>
      {open && (
        <React.Fragment>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <div className="adm-card" style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 41, minWidth: 220, padding: 6, boxShadow: "0 12px 32px rgba(40,24,90,.16)" }}>
            {options.map((o) => (
              <button key={o.id} onClick={() => { onPick(o.id); setOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", cursor: "pointer", padding: "10px 12px", borderRadius: 10, border: "none", background: o.id === value ? "var(--ae-purple-100,#f2edfc)" : "transparent", font: "inherit", color: "inherit" }}>
                <Icon name={o.icon} size={16} style={{ color: "var(--ae-purple-700,#5f45a0)" }} />
                <span style={{ flex: 1, fontWeight: 600, fontSize: 13.5 }}>{o.label}</span>
                {o.id === value && <Icon name="check" size={15} style={{ color: "var(--ae-purple-600,#2A6272)" }} />}
              </button>
            ))}
          </div>
        </React.Fragment>
      )}
    </div>
  );
}
const REFLECT_SURFACES = [
  { id: "home", label: "Kundeforsiden", icon: "grid" },
  { id: "wheel", label: "Kategorihjulet", icon: "layers" },
  { id: "list", label: "Butikklisten", icon: "list" },
];

/* ============ PARTNER-STYRING ============ */
function PartnerMgmt({ nav, toast }) {
  const c = CX();
  const [tab, setTab] = React.useState("list");
  const [cat, setCat] = React.useState(c.CATALOG);
  const [partners, setPartners] = React.useState(c.PARTNERS);
  const [editP, setEditP] = React.useState(null); // partner object (with _new for add) | null
  const zoneOpts = c.ZONES.filter((z) => !z.master);
  const savePartner = (row) => {
    setPartners((ps) => row._new ? [...ps, { ...row, _new: undefined, id: "P-" + String(ps.length + 1).padStart(2, "0") }] : ps.map((p) => p.id === row.id ? row : p));
    setEditP(null);
    toast(row._new ? "Partner lagt til" : "Partner oppdatert");
  };
  const toggleAvail = (id) => setCat((cs) => cs.map((p) => p.id === id ? { ...p, available: !p.available } : p));
  const deletePartner = (p) => { if (window.confirm("Slette partner «" + p.name + "»? Dette kan ikke angres.")) { setPartners((ps) => ps.filter((x) => x.id !== p.id)); toast("Partner slettet"); } };
  const pdr = useDragReorder(partners.map((p) => p.id), (ids) => { setPartners(c.partnerReorder(ids)); toast("Rekkefølge oppdatert"); });
  const [reflectIn, setReflectIn] = React.useState("home");
  if (editP) return <PartnerForm partner={editP} zoneOpts={zoneOpts} onBack={() => setEditP(null)} onSave={savePartner} toast={toast} />;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Partner-styring" }]} />
      <PageHead icon="store" title="Partner-styring" sub="Styrer Store/Partner-appen — utsalgssteder, sortiment, provisjon og oppgjør."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--soft" onClick={() => toast("Inviter partner — ansvarlig person verifiseres med BankID")}><Icon name="send" size={16} />Inviter partner</button><button className="adm-btn adm-btn--primary" onClick={() => setEditP({ _new: true, name: "", cat: "", status: "pending", verified: false, prep: 15, commission: 18, zones: [], onboarding: "pending" })}><Icon name="plus" size={16} />Legg til partner</button></div>} />
      <Tabs active={tab} onChange={setTab} tabs={[{ id: "list", label: "Partnere", icon: "list", count: c.PARTNERS.length }, { id: "menu", label: "Sortiment", icon: "box" }, { id: "comm", label: "Provisjon", icon: "tag" }, { id: "perf", label: "Ytelse", icon: "grid" }]} />

      {tab === "list" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}><Icon name="dotsV" size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />Dra i håndtaket for å endre rekkefølgen butikkene vises i kundeappen.</span><ReflectOrderMenu options={REFLECT_SURFACES} value={reflectIn} onPick={(id) => { setReflectIn(id); toast("Rekkefølgen speiles nå i " + REFLECT_SURFACES.find((s) => s.id === id).label); }} /></div>
          <table className="adm-table">
            <thead><tr><th style={{ width: 34 }}></th><th>Partner</th><th>Status</th><th>Verifisering</th><th>Kategori</th><th className="num">Klargjøring</th><th className="num">Provisjon</th><th>Soner</th><th>Onboarding</th><th></th></tr></thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p.id} className="is-click" onClick={() => nav.openPartner(p.id)} {...pdr.zone(p.id)}
                  style={{ opacity: pdr.dragId === p.id ? 0.4 : 1, boxShadow: pdr.overId === p.id ? "inset 3px 0 0 var(--ae-purple-600,#2A6272)" : "none" }}>
                  <td onClick={(e) => e.stopPropagation()} style={{ textAlign: "center", color: "var(--ae-gray-400,#a79fc0)" }}><span {...pdr.grip(p.id)} style={{ cursor: "grab", display: "inline-flex", padding: "4px 2px" }}><Icon name="dotsV" size={16} /></span></td>
                  <td><div className="adm-cellflex"><span className="adm-storeic"><Icon name="store" size={15} /></span><div><div className="t-strong">{p.name}</div><div className="t-sub t-mono">{p.id}</div></div></div></td>
                  <td><Badge status={p.status === "open" ? "active" : p.status === "pending" ? "pending" : "inactive"} label={p.status === "open" ? "Åpen" : p.status === "pending" ? "Venter" : "Stengt"} /></td>
                  <td><CVerify v={p.verified} /></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.cat}</td>
                  <td className="num t-num">{p.prep} min</td>
                  <td className="num t-num">{p.commission} %</td>
                  <td>{(() => { const l = window.GEO.storeLoc(p.id); if (!l) return <span className="t-sub">—</span>; const P = window.GEO.PLACEMENT[l.placement]; return <Badge color={P[1]} label={P[0]} />; })()}</td>
                  <td>{p.onboarding === "done" ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Fullført</span> : <span className="adm-badge adm-badge--amber"><span className="ix"></span>Pågår</span>}</td>
                  <td><div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }} onClick={(e) => e.stopPropagation()}><button className="adm-iconbtn" title="Rediger partner" onClick={() => setEditP(p)}><Icon name="edit" size={15} /></button><button className="adm-iconbtn" style={{ color: "var(--ae-danger, #d9534f)" }} title="Slett partner" onClick={() => deletePartner(p)}><Icon name="trash" size={15} /></button><Icon name="chevRight" size={16} className="chev" /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "menu" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Skru av utsolgte varer så de ikke kan bestilles — reduserer avvisninger.</span></div>
          <table className="adm-table">
            <thead><tr><th>Vare</th><th>Partner</th><th className="num">Pris</th><th className="num">MVA</th><th>Tilgjengelig</th></tr></thead>
            <tbody>
              {cat.map((p) => (
                <tr key={p.id}>
                  <td className="t-strong">{p.name}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.partner}</td>
                  <td className="num t-money">{c.kr(p.price)}</td>
                  <td className="num t-num">{p.mva} %</td>
                  <td><label className="adm-cellflex" style={{ cursor: "pointer" }}><Toggle on={p.available} onClick={() => toggleAvail(p.id)} /><span className="t-sub">{p.available ? "På" : "Utsolgt"}</span></label></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "comm" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Provisjonssats per partner</h3>
            {c.PARTNERS.map((p) => (
              <div key={p.id} className="adm-liste-row"><span className="adm-storeic"><Icon name="store" size={14} /></span><span style={{ fontWeight: 700, fontSize: 13.5 }}>{p.name}</span><span style={{ marginLeft: "auto", fontWeight: 800, color: "var(--ae-purple-700)" }}>{p.commission} %</span></div>
            ))}
          </div>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Standard & oppgjør</h3>
            <div className="adm-form-grid">
              <Field label="Standard provisjon"><div className="adm-inputwrap"><input className="adm-input" defaultValue="18" /><span className="suf">%</span></div></Field>
              <Field label="Standard klargjøringstid"><div className="adm-inputwrap"><input className="adm-input" defaultValue="15" /><span className="suf">min</span></div></Field>
            </div>
            <Field label="Utbetalingsplan" full><select className="adm-select"><option>Ukentlig</option><option>Annenhver uke</option><option>Månedlig</option></select></Field>
            <ModeNote>Oppgjør og Stripe Connect-status per partner ligger under <b>Provisjon & oppgjør</b>.</ModeNote>
          </div>
        </div>
      )}

      {tab === "perf" && (
        <React.Fragment>
          <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
            <Kpi icon="coins" label="Omsetning (30 d)" value={c.kr(c.PARTNERS.reduce((s, p) => s + p.revenue, 0))} deltaKind="up" delta="+7 %" />
            <Kpi icon="minus" label="Snitt avvisningsrate" value={Math.round(c.PARTNERS.reduce((s, p) => s + p.reject, 0) / c.PARTNERS.length) + " %"} />
            <Kpi icon="clock" label="Snitt klargjøringstid" value={Math.round(c.PARTNERS.reduce((s, p) => s + p.prep, 0) / c.PARTNERS.length) + " min"} />
          </div>
          <div className="adm-tablewrap">
            <table className="adm-table">
              <thead><tr><th>Partner</th><th className="num">Ordrer</th><th className="num">Omsetning</th><th className="num">Avvist</th><th className="num">Klargjøring</th></tr></thead>
              <tbody>{[...c.PARTNERS].sort((a, b) => b.revenue - a.revenue).map((p) => <tr key={p.id}><td className="t-strong">{p.name}</td><td className="num t-num">{p.orders}</td><td className="num t-money">{c.kr(p.revenue)}</td><td className="num t-num">{p.reject} %</td><td className="num t-num">{p.prep} min</td></tr>)}</tbody>
            </table>
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

/* Partner — legg til / rediger (egen side): banner, logo, butikkinfo, kontakt */
function ImgUpload({ shape, height, label, hint }) {
  const [set, setSet] = React.useState(false);
  const radius = shape === "circle" ? "50%" : 14;
  return (
    <button onClick={() => setSet((s) => !s)} title={set ? "Bytt bilde" : "Last opp"} style={{
      position: "relative", width: shape === "circle" ? height : "100%", height, borderRadius: radius, cursor: "pointer",
      border: set ? "none" : "1.5px dashed var(--ae-gray-300, #d8d3e4)", flexShrink: 0,
      background: set ? "linear-gradient(135deg,#efe9fb,#d4c4f3)" : "var(--ae-gray-50)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, color: "var(--ae-purple-700)" }}>
      <Icon name="camera" size={shape === "circle" ? 22 : 26} style={set ? { color: "rgba(60,40,110,.4)" } : undefined} />
      {!set && label && <span style={{ fontWeight: 700, fontSize: 12.5 }}>{label}</span>}
      {!set && hint && <span className="t-sub" style={{ fontSize: 11 }}>{hint}</span>}
    </button>
  );
}

function PartnerForm({ partner, zoneOpts, onBack, onSave, toast }) {
  const c = CX();
  const [f, setF] = React.useState({ contact: "", email: "", phone: "", address: "", desc: "", account: "", hours: "", orgnr: "", ...partner });
  const [docs, setDocs] = React.useState(() => c.partnerDocs(partner.id));
  const [catIds, setCatIds] = React.useState(() => c.categoriesOfPartner(partner.id).map((k) => k.id));
  const toggleCat = (id) => setCatIds((cs) => cs.includes(id) ? cs.filter((x) => x !== id) : cs.concat(id));
  const uploadDoc = () => { const nm = window.prompt("Navn på dokument (f.eks. Firmaattest):"); if (!nm || !nm.trim()) return; const today = new Date().toLocaleDateString("nb-NO"); setDocs((d) => [...d, { name: nm.trim(), type: "Annet", status: "valid", updated: today, expires: "—" }]); toast && toast("Dokument lastet opp"); };
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleZone = (id) => setF((p) => ({ ...p, zones: (p.zones || []).includes(id) ? p.zones.filter((z) => z !== id) : [...(p.zones || []), id] }));
  const isNew = !!partner._new;
  const num = (v) => String(v).replace(/[^\d]/g, "");
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Partner-styring", onClick: onBack }, { label: isNew ? "Ny partner" : f.name }]} />
      <PageHead icon="store" title={isNew ? "Ny partner" : (f.name || "Rediger partner")} sub={isNew ? "Registrer et nytt utsalgssted manuelt" : "Rediger butikkprofil og kontaktinfo"}
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={onBack}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={catIds.length === 0} onClick={() => { c.setPartnerCategories(partner.id, catIds); onSave({ ...f, name: (f.name || "").trim() || "Ny partner", cat: (c.categories().find((k) => k.id === catIds[0]) || {}).name || f.cat }); }}><Icon name="check" size={16} />{isNew ? "Legg til partner" : "Lagre"}</button></div>} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Profil: banner + logo */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Butikkprofil</h3>
            <div className="t-sub" style={{ marginBottom: 14 }}>Banner og logo vises på partnerens side i kundeappen.</div>
            <ImgUpload height={150} label="Last opp banner" hint="1200 × 400 px · JPG eller PNG" />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: -34, marginLeft: 16 }}>
              <div style={{ padding: 4, background: "#fff", borderRadius: 20, boxShadow: "0 4px 14px -6px rgba(20,16,40,.3)" }}><ImgUpload shape="circle" height={72} /></div>
              <div style={{ marginTop: 30 }}><div className="adm-label">Logo</div><div className="t-sub">Kvadratisk · min. 256 px</div></div>
            </div>
          </div>

          {/* Butikkinfo */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Butikkinfo</h3>
            <div className="adm-form-grid">
              <Field label="Butikknavn" full required><input className="adm-input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="F.eks. Forstandsby Store" /></Field>
              <Field label="Kategori(er)" full required><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{c.categories().map((k) => { const on = catIds.includes(k.id); return <button key={k.id} type="button" onClick={() => toggleCat(k.id)} className={"adm-badge " + (on ? "adm-badge--purple" : "adm-badge--gray")} style={{ cursor: "pointer", border: "none", font: "inherit", fontWeight: 700, padding: "8px 13px" }}><Icon name={k.icon} size={13} style={{ marginRight: 5, verticalAlign: "-2px" }} />{on && <Icon name="check" size={12} style={{ marginRight: 3, verticalAlign: "-1px" }} />}{k.name}</button>; })}</div>{catIds.length === 0 && <div className="t-sub" style={{ marginTop: 6, color: "var(--ae-danger,#d9534f)" }}>Velg minst én kategori.</div>}</Field>
              <Field label="Adresse"><input className="adm-input" value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="Gate 1, 5000 Bergen" /></Field>
              <Field label="Klargjøringstid"><div className="adm-inputwrap"><input className="adm-input" value={f.prep} onChange={(e) => set("prep", num(e.target.value))} inputMode="numeric" /><span className="suf">min</span></div></Field>
              <Field label="Provisjon"><div className="adm-inputwrap"><input className="adm-input" value={f.commission} onChange={(e) => set("commission", num(e.target.value))} inputMode="numeric" /><span className="suf">%</span></div></Field>
              <Field label="Organisasjonsnummer"><input className="adm-input" value={f.orgnr} onChange={(e) => set("orgnr", e.target.value)} inputMode="numeric" placeholder="000 000 000" /></Field>
              <Field label="Kontonummer" full><input className="adm-input" value={f.account} onChange={(e) => set("account", e.target.value)} inputMode="numeric" placeholder="0000 00 00000" /></Field>
              <Field label="Åpningstider" full><input className="adm-input" value={f.hours} onChange={(e) => set("hours", e.target.value)} placeholder="Man–fre 08–22 · Lør 09–20 · Søn 10–20" /></Field>
              <Field label="Beskrivelse" full><textarea className="adm-input" rows={3} value={f.desc} onChange={(e) => set("desc", e.target.value)} placeholder="Kort beskrivelse som vises i kundeappen"></textarea></Field>
            </div>
          </div>

          {/* Kontaktperson */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kontaktperson</h3>
            <div className="adm-form-grid">
              <Field label="Navn"><input className="adm-input" value={f.contact} onChange={(e) => set("contact", e.target.value)} placeholder="Fornavn Etternavn" /></Field>
              <Field label="Telefon"><input className="adm-input" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+47 000 00 000" /></Field>
              <Field label="Kontakt-e-post" full><input className="adm-input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="post@butikk.no" /></Field>
            </div>
          </div>

          {/* Dokumenter */}
          <div className="adm-card adm-card--pad">
            <div className="adm-cellflex" style={{ marginBottom: 14 }}>
              <h3 className="adm-section-title" style={{ margin: 0 }}>Dokumenter</h3>
              <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={uploadDoc}><Icon name="plus" size={14} />Last opp</button>
            </div>
            {docs.length === 0 ? <div className="t-sub">Ingen dokumenter lastet opp enda.</div> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {docs.map((d, i) => (
                  <div key={i} className="adm-liste-row"><span className="adm-head-ic" style={{ width: 32, height: 32, borderRadius: 9 }}><Icon name="shield" size={14} /></span><div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 13.5 }}>{d.name}</div><div className="t-sub">{d.type}{d.updated && d.updated !== "—" ? " · " + d.updated : ""}</div></div><span style={{ marginLeft: "auto" }}>{d.status === "missing" ? <span className="adm-badge adm-badge--red">Mangler</span> : <span className="adm-badge adm-badge--green">Gyldig</span>}</span><button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => setDocs((ds) => ds.filter((_, j) => j !== i))}><Icon name="trash" size={14} /></button></div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Status & drift</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Status"><select className="adm-select" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="open">Åpen</option><option value="pending">Venter</option><option value="closed">Stengt</option></select></Field>
              <Field label="Onboarding"><select className="adm-select" value={f.onboarding} onChange={(e) => set("onboarding", e.target.value)}><option value="done">Fullført</option><option value="pending">Pågår</option></select></Field>
              <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">BankID-verifisert</div><div className="t-sub">Ansvarlig person er bekreftet.</div></div><Toggle on={f.verified} onClick={() => set("verified", !f.verified)} /></label>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Plassering</h3>
            <div className="t-sub">Butikken plasseres automatisk fra org.nr og bekreftet hentested. Ingen soner velges manuelt.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
/* ============ ÆREND SWIPE — kuraterte tilbud i Sveip-feeden ============ */
function SwipeThumb({ p, size }) {
  const s = size || 46;
  return <span style={{ width: s, height: s, borderRadius: 12, background: (p && p.img) || "#2A6272", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: s * 0.4 }}>{p ? p.name.charAt(0) : "?"}</span>;
}

function CSwipeAdd({ route, nav, toast }) {
  const c = CX();
  const [q, setQ] = React.useState("");
  const [catFilter, setCatFilter] = React.useState("all");
  const [storeFilter, setStoreFilter] = React.useState("all");
  const [sel, setSel] = React.useState(null);
  const [offer, setOffer] = React.useState("");
  const [tag, setTag] = React.useState("");
  const [blurb, setBlurb] = React.useState("");
  const existingIds = c.swipeDeals().map((d) => d.productId);
  const pool = c.PRODUCTS.filter((p) => p.published && !existingIds.includes(p.id));
  const partnerName = (pid) => { const pt = c.partnerById(pid); return pt ? pt.name : pid; };
  const prodCats = ["all", ...Array.from(new Set(pool.map((p) => p.cat).filter(Boolean)))];
  const prodStores = ["all", ...Array.from(new Set(pool.map((p) => p.partner).filter(Boolean)))];
  const list = pool.filter((p) => (catFilter === "all" || p.cat === catFilter) && (storeFilter === "all" || p.partner === storeFilter) && (!q || (p.name + " " + (p.brand || "")).toLowerCase().includes(q.toLowerCase())));
  const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const disc = sel && sel.price ? Math.round((1 - num(offer) / sel.price) * 100) : 0;
  const canSave = sel && num(offer) > 0;
  const back = () => nav.openOffers("swipe");
  const save = () => { if (!canSave) return; c.swipeSave({ id: "SW-" + Date.now(), productId: sel.id, offer: num(offer), tag: tag.trim() || (disc > 0 ? "−" + disc + " %" : "Tilbud"), blurb: blurb.trim(), active: true }); toast("Lagt til i Ærend Swipe"); back(); };
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Tilbud og fremheving", onClick: back }, { label: "Legg til i Ærend Swipe" }]} />
      <PageHead icon="layers" title="Legg til i Ærend Swipe" sub="Velg et eksisterende produkt fra butikkene og sett en tilbudspris."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={!canSave} onClick={save}><Icon name="plus" size={16} />Legg til i Swipe</button></div>} />
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
        {/* venstre: velg produkt */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Velg produkt</h3>
          <div className="adm-search" style={{ width: "100%", marginBottom: 12 }}><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk i publiserte produkter…" /></div>
          <div style={{ marginBottom: 12 }}>
            <Field label="Butikk">
              <select className="adm-input" value={storeFilter} onChange={(e) => setStoreFilter(e.target.value)}>
                {prodStores.map((sid) => <option key={sid} value={sid}>{sid === "all" ? "Alle butikker" : partnerName(sid)}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            {prodCats.map((cat) => (
              <button key={cat} onClick={() => setCatFilter(cat)} className={"adm-badge " + (catFilter === cat ? "adm-badge--purple" : "adm-badge--gray")} style={{ cursor: "pointer", border: "none", font: "inherit", fontWeight: 700, padding: "6px 12px" }}>{cat === "all" ? "Alle kategorier" : cat}</button>
            ))}
          </div>
          {list.length === 0 ? <Empty icon="box" title="Ingen produkter" body="Ingen publiserte produkter tilgjengelig å legge til." /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 460, overflowY: "auto" }}>
              {list.map((p) => (
                <button key={p.id} className={"adm-liste-row is-click" + (sel && sel.id === p.id ? " is-on" : "")} style={{ width: "100%", textAlign: "left", cursor: "pointer", border: sel && sel.id === p.id ? "1.5px solid var(--ae-purple-500,#9575cd)" : "1.5px solid transparent", borderRadius: 12 }} onClick={() => { setSel(p); setOffer(String(p.price)); }}>
                  <SwipeThumb p={p} size={38} />
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontWeight: 700, fontSize: 13.5 }}>{p.name}</div><div className="t-sub">{partnerName(p.partner)} · {p.cat}</div></div>
                  <span className="num t-money" style={{ marginRight: 6 }}>{c.kr(p.price)}</span>
                  {sel && sel.id === p.id ? <Icon name="check" size={16} style={{ color: "var(--ae-purple-600,#2A6272)" }} /> : <Icon name="chevRight" size={16} className="chev" />}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* høyre: tilbudsdetaljer */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Tilbud</h3>
          {!sel ? <div className="t-sub">Velg et produkt til venstre for å sette tilbudspris.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="adm-cellflex" style={{ gap: 12 }}>
                <SwipeThumb p={sel} size={48} />
                <div style={{ flex: 1 }}><div className="t-strong" style={{ fontSize: 15 }}>{sel.name}</div><div className="t-sub" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>{partnerName(sel.partner)} · ordinær {c.kr(sel.price)}{sel.cat && <span className="adm-badge adm-badge--gray"><Icon name="grid3" size={10} style={{ verticalAlign: "-1px", marginRight: 3 }} />{sel.cat}</span>}</div></div>
              </div>
              <div className="adm-form-grid">
                <Field label="Tilbudspris"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={offer} onChange={(e) => setOffer(e.target.value)} /><span className="suf">kr</span></div></Field>
                <Field label="Rabattmerke"><input className="adm-input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="f.eks. −20 % / 2 for 1" /></Field>
                <Field label="Tilbudstekst" full><input className="adm-input" value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="Kort beskrivelse som vises i Sveip-kortet" /></Field>
              </div>
              {num(offer) > 0 && <div className="adm-banner info"><div className="ic"><Icon name="tag" size={16} /></div><div>Kunden ser <span style={{ textDecoration: "line-through", opacity: 0.7 }}>{c.kr(sel.price)}</span> <strong>{c.kr(num(offer))}</strong>{disc > 0 && <span> — spar {disc} %</span>}.</div></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SwipePanel({ nav, toast }) {
  const c = CX();
  const [deals, setDeals] = React.useState(c.swipeDeals());
  const active = deals.filter((d) => d.active).length;
  const partnerName = (pid) => { const pt = c.partnerById(pid); return pt ? pt.name : pid; };
  const toggle = (id) => { const d = c.swipeById(id); if (d) setDeals(c.swipeSave({ ...d, active: !d.active })); };
  const remove = (id) => setDeals(c.swipeDelete(id));
  return (
    <React.Fragment>
      <ModeNote>Sveip viser eksisterende produkter fra butikkene til en tidsbegrenset tilbudspris. Kunder sveiper høyre for å legge i kurv.</ModeNote>
      <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
        <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(2,1fr)", gap: 14, flex: 1 }}>
          <Kpi icon="layers" label="Aktive tilbud" value={active} />
          <Kpi icon="tag" label="Tilbud totalt" value={deals.length} />
        </div>
        <button className="adm-btn adm-btn--primary" style={{ marginLeft: 14, alignSelf: "flex-start" }} onClick={() => nav.openSwipeAdd()}><Icon name="plus" size={16} />Legg til produkt</button>
      </div>
      {deals.length === 0 ? <Empty icon="layers" title="Ingen tilbud i Swipe" body="Legg til et eksisterende produkt for å vise det i Sveip-feeden." /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
          {deals.map((d) => {
            const p = c.productById(d.productId) || {};
            const disc = p.price ? Math.round((1 - d.offer / p.price) * 100) : 0;
            return (
              <div key={d.id} className="adm-card adm-card--pad" style={{ opacity: d.active ? 1 : 0.62 }}>
                <div className="adm-cellflex" style={{ gap: 12, marginBottom: 12 }}>
                  <SwipeThumb p={p} size={50} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t-strong" style={{ fontSize: 14.5 }}>{p.name || "Ukjent produkt"}</div>
                    <div className="t-sub" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>{partnerName(p.partner)}{p.cat && <span className="adm-badge adm-badge--gray"><Icon name="grid3" size={10} style={{ verticalAlign: "-1px", marginRight: 3 }} />{p.cat}</span>}</div>
                  </div>
                  <span className="adm-badge adm-badge--purple">{d.tag}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 20, color: "var(--ae-midnight,#1c1533)" }}>{c.kr(d.offer)}</span>
                  {p.price && <span className="t-sub" style={{ textDecoration: "line-through" }}>{c.kr(p.price)}</span>}
                  {disc > 0 && <span className="t-sub" style={{ color: "var(--ae-success,#22a769)", fontWeight: 700 }}>Spar {disc} %</span>}
                </div>
                {d.blurb && <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ae-gray-600,#5a5470)", lineHeight: 1.45 }}>{d.blurb}</p>}
                <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 12, borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
                  <Badge status={d.active ? "active" : "inactive"} label={d.active ? "Vises i Sveip" : "Skjult"} />
                  <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toggle(d.id)}>{d.active ? "Skjul" : "Vis"}</button>
                  <button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => remove(d.id)}><Icon name="trash" size={15} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </React.Fragment>
  );
}

/* ---- Fremhevede tilbud (Ærend-eksklusivt tilbud — hero-karusell på kundeforsiden) ---- */
const FEATURED_GRADS = [
  { label: "Oransje", v: "linear-gradient(135deg,#f0a868,#c4622e)" },
  { label: "Blå", v: "linear-gradient(135deg,#8a9bd8,#4b5da8)" },
  { label: "Rosa", v: "linear-gradient(135deg,#e89bb8,#b8557e)" },
  { label: "Grønn", v: "linear-gradient(135deg,#8ecf9f,#4b9e6a)" },
  { label: "Lilla", v: "linear-gradient(135deg,#b7a0d8,#173E48)" },
];

function CFeaturedEdit({ route, nav, toast }) {
  const c = CX();
  const partners = c.PARTNERS.map((p) => p.name);
  const existing = route.offerId ? c.featuredById(route.offerId) : null;
  const isNew = !existing;
  const blankId = React.useRef("FT-" + Date.now());
  const [f, setF] = React.useState(existing ? { ...existing } : { id: blankId.current, eyebrow: "", title: "", sub: "", badge: "", was: "", now: "", partner: partners[0] || "", grad: FEATURED_GRADS[0].v, image: null, active: true });
  const fileRef = React.useRef(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const onFile = (e) => { const file = e.target.files && e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => set("image", r.result); r.readAsDataURL(file); };
  const canSave = f.title.trim() && f.partner;
  const back = () => nav.openOffers("featured");
  const save = () => { if (!canSave) return; c.featuredSave({ ...f, was: num(f.was), now: num(f.now) }); toast(isNew ? "Fremhevet tilbud opprettet" : "Fremhevet tilbud lagret"); back(); };
  const heroBg = f.image ? `linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,0) 55%), url(${f.image}) center/cover` : f.grad;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Tilbud og fremheving", onClick: back }, { label: isNew ? "Nytt fremhevet tilbud" : f.title || "Rediger tilbud" }]} />
      <PageHead icon="tag" title={isNew ? "Nytt fremhevet tilbud" : "Rediger fremhevet tilbud"} sub="Vises i «Ærend-eksklusivt tilbud» øverst på kundeforsiden."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={!canSave} onClick={save}><Icon name="check" size={16} />{isNew ? "Opprett tilbud" : "Lagre"}</button></div>} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Innhold</h3>
            <div className="adm-form-grid">
              <Field label="Eyebrow (liten tekst)"><input className="adm-input" value={f.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} placeholder="f.eks. Kun i kveld" /></Field>
              <Field label="Rabattmerke"><input className="adm-input" value={f.badge} onChange={(e) => set("badge", e.target.value)} placeholder="f.eks. 2-for-1 / −30 %" /></Field>
              <Field label="Tittel" full><input className="adm-input" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="f.eks. Pizzakveld" /></Field>
              <Field label="Undertekst" full><input className="adm-input" value={f.sub} onChange={(e) => set("sub", e.target.value)} placeholder="f.eks. 2 for 1 på alle pizzaer" /></Field>
              <Field label="Butikk"><select className="adm-select" value={f.partner} onChange={(e) => set("partner", e.target.value)}>{partners.map((p) => <option key={p} value={p}>{p}</option>)}</select></Field>
              <Field label="Før-pris"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.was} onChange={(e) => set("was", e.target.value)} /><span className="suf">kr</span></div></Field>
              <Field label="Tilbudspris"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.now} onChange={(e) => set("now", e.target.value)} /><span className="suf">kr</span></div></Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Banner</h3>
            <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.5 }}>Last opp et bakgrunnsbilde for banneret. Uten bilde brukes en fargeflate.</p>
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
            {f.image ? (
              <div className="adm-push-imgrow">
                <span className="thumb" style={{ backgroundImage: `url(${f.image})` }}></span>
                <div className="meta"><div className="t-strong" style={{ fontSize: 13 }}>Bilde lagt til</div><div className="t-sub">Vises som banner-bakgrunn</div></div>
                <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => fileRef.current.click()}><Icon name="refresh" size={14} />Bytt</button>
                <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => set("image", null)}><Icon name="x" size={14} />Fjern</button>
              </div>
            ) : (
              <button className="adm-push-drop" onClick={() => fileRef.current.click()}><Icon name="camera" size={18} /><span>Last opp banner-bilde</span></button>
            )}
          </div>
        </div>

        <div>
          <div className="adm-label" style={{ marginBottom: 10 }}>Forhåndsvisning</div>
          <div className="adm-card" style={{ overflow: "hidden", position: "sticky", top: 18 }}>
            <div style={{ background: heroBg, padding: "20px 22px", color: "#fff", position: "relative", minHeight: 130 }}>
              <div style={{ fontSize: 12.5, opacity: 0.92, fontWeight: 600 }}>{f.eyebrow || "Eyebrow"}</div>
              <div style={{ fontSize: 24, fontWeight: 800, margin: "3px 0" }}>{f.title || "Tittel"}</div>
              <div style={{ fontSize: 14, opacity: 0.95 }}>{f.sub || "Undertekst"}</div>
              {f.badge && <span style={{ position: "absolute", top: 18, right: 18, background: "rgba(255,255,255,.24)", borderRadius: 999, padding: "5px 13px", fontSize: 12.5, fontWeight: 800 }}>{f.badge}</span>}
              {(num(f.now) > 0 || num(f.was) > 0) && <div style={{ position: "absolute", bottom: 18, right: 18, background: "#fff", color: "var(--ae-midnight,#1c1533)", borderRadius: 10, padding: "6px 12px", fontWeight: 800, fontSize: 14, display: "flex", gap: 6, alignItems: "baseline" }}>{num(f.was) > 0 && <span style={{ textDecoration: "line-through", opacity: 0.5, fontSize: 11.5 }}>{num(f.was)} kr</span>}{num(f.now) === 0 ? "Gratis" : c.kr(num(f.now))}</div>}
            </div>
            <div className="adm-card--pad" style={{ padding: 16 }}><div className="t-sub"><Icon name="store" size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />{f.partner || "Butikk"}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedPanel({ nav, toast }) {
  const c = CX();
  const [offers, setOffers] = React.useState(c.featuredOffers());
  const active = offers.filter((o) => o.active).length;
  const toggle = (id) => { const o = c.featuredById(id); if (o) setOffers(c.featuredSave({ ...o, active: !o.active })); };
  const remove = (id) => setOffers(c.featuredDelete(id));
  return (
    <React.Fragment>
      <ModeNote>Fremhevede tilbud vises som store hero-kort i «Ærend-eksklusivt tilbud» øverst på kundeforsiden.</ModeNote>
      <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
        <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(2,1fr)", gap: 14, flex: 1 }}>
          <Kpi icon="star" label="Aktive tilbud" value={active} />
          <Kpi icon="tag" label="Tilbud totalt" value={offers.length} />
        </div>
        <button className="adm-btn adm-btn--primary" style={{ marginLeft: 14, alignSelf: "flex-start" }} onClick={() => nav.openOfferEdit(null)}><Icon name="plus" size={16} />Nytt tilbud</button>
      </div>
      {offers.length === 0 ? <Empty icon="tag" title="Ingen fremhevede tilbud" body="Opprett et hero-tilbud som vises øverst på kundeforsiden." /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 14 }}>
          {offers.map((o) => (
            <div key={o.id} className="adm-card" style={{ overflow: "hidden", opacity: o.active ? 1 : 0.62 }}>
              <div style={{ background: o.image ? `linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,0) 55%), url(${o.image}) center/cover` : o.grad, padding: "18px 20px", color: "#fff", position: "relative", minHeight: 104 }}>
                <div style={{ fontSize: 12.5, opacity: 0.9, fontWeight: 600 }}>{o.eyebrow}</div>
                <div style={{ fontSize: 22, fontWeight: 800, margin: "2px 0" }}>{o.title}</div>
                <div style={{ fontSize: 13.5, opacity: 0.95 }}>{o.sub}</div>
                {o.badge && <span style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,.22)", borderRadius: 999, padding: "4px 12px", fontSize: 12.5, fontWeight: 800 }}>{o.badge}</span>}
                {(o.now > 0 || o.was > 0) && <div style={{ position: "absolute", bottom: 16, right: 16, background: "#fff", color: "var(--ae-midnight,#1c1533)", borderRadius: 10, padding: "6px 12px", fontWeight: 800, fontSize: 14, display: "flex", gap: 6, alignItems: "baseline" }}>{o.was > 0 && <span style={{ textDecoration: "line-through", opacity: 0.5, fontSize: 11.5 }}>{o.was} kr</span>}{o.now === 0 ? "Gratis" : c.kr(o.now)}</div>}
              </div>
              <div className="adm-card--pad" style={{ padding: 16 }}>
                <div className="t-sub" style={{ marginBottom: 12 }}><Icon name="store" size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />{o.partner}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Badge status={o.active ? "active" : "inactive"} label={o.active ? "Vises på forsiden" : "Skjult"} />
                  <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openOfferEdit(o.id)}><Icon name="edit" size={14} />Rediger</button>
                  <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toggle(o.id)}>{o.active ? "Skjul" : "Vis"}</button>
                  <button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => remove(o.id)}><Icon name="trash" size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </React.Fragment>
  );
}

/* ---- Ærend Feed: innlegg vi publiserer i kundens feed på vegne av butikkene ---- */
const AEFEED_GRADS = [
  { label: "Oransje", v: "linear-gradient(135deg,#f0a868,#c4622e)" },
  { label: "Blå", v: "linear-gradient(135deg,#8a9bd8,#4b5da8)" },
  { label: "Rosa", v: "linear-gradient(135deg,#e89bb8,#b8557e)" },
  { label: "Grønn", v: "linear-gradient(135deg,#8ecf9f,#4b9e6a)" },
  { label: "Lilla", v: "linear-gradient(135deg,#b7a0d8,#173E48)" },
];

function CFeedEdit({ route, nav, toast }) {
  const c = CX();
  const partners = c.PARTNERS.map((p) => p.name);
  const cats = c.categories().map((x) => x.name);
  const existing = route.postId ? c.aerendFeedById(route.postId) : null;
  const isNew = !existing;
  const blankId = React.useRef("AF-" + Date.now());
  const [f, setF] = React.useState(existing ? { ...existing } : { id: blankId.current, partner: partners[0] || "", cat: cats[0] || "Restaurant", media: "image", cap: "", offer: "", image: null, grad: AEFEED_GRADS[0].v, active: true, when: "Akkurat nå" });
  const fileRef = React.useRef(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const onFile = (e) => { const file = e.target.files && e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => set("image", r.result); r.readAsDataURL(file); };
  const canSave = f.partner && f.cap.trim();
  const back = () => nav.openFeed();
  const save = () => { if (!canSave) return; c.aerendFeedSave({ ...f }); toast(isNew ? "Innlegg publisert i feeden" : "Innlegg lagret"); back(); };
  const mediaBg = f.image ? `url(${f.image}) center/cover` : f.grad;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Ærend Feed", onClick: back }, { label: isNew ? "Nytt Ærend-innlegg" : "Rediger innlegg" }]} />
      <PageHead icon="camera" title={isNew ? "Nytt Ærend-innlegg" : "Rediger Ærend-innlegg"} sub="Publiseres i kundens feed under «Publisert av Ærend» på vegne av butikken. Vises ikke på butikkens egen feed-profil."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={!canSave} onClick={save}><Icon name="check" size={16} />{isNew ? "Publiser innlegg" : "Lagre"}</button></div>} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Innhold</h3>
            <div className="adm-form-grid">
              <Field label="Publiseres på vegne av"><select className="adm-select" value={f.partner} onChange={(e) => set("partner", e.target.value)}>{partners.map((p) => <option key={p} value={p}>{p}</option>)}</select></Field>
              <Field label="Kategori"><select className="adm-select" value={f.cat} onChange={(e) => set("cat", e.target.value)}>{cats.map((p) => <option key={p} value={p}>{p}</option>)}</select></Field>
              <Field label="Tilbudsmerke (valgfritt)" full><input className="adm-input" value={f.offer} onChange={(e) => set("offer", e.target.value)} placeholder="f.eks. 20 % rabatt / 2 for 199 kr / Gratis kaffe" /></Field>
              <Field label="Bildetekst" full><textarea className="adm-input" rows={3} value={f.cap} onChange={(e) => set("cap", e.target.value)} placeholder="Skriv bildeteksten kunden ser i feeden…" style={{ resize: "vertical", minHeight: 72 }} /></Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 12 }}>Medietype</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {[{ id: "image", label: "Bilde", icon: "camera" }, { id: "video", label: "Video", icon: "video" }].map((m) => (
                <button key={m.id} onClick={() => set("media", m.id)} className={"adm-btn adm-btn--sm " + (f.media === m.id ? "adm-btn--primary" : "adm-btn--soft")} style={{ flex: 1 }}><Icon name={m.icon} size={15} />{m.label}</button>
              ))}
            </div>
            <h3 className="adm-section-title" style={{ marginBottom: 6 }}>{f.media === "video" ? "Video-forhåndsbilde" : "Bilde"}</h3>
            <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.5 }}>Last opp {f.media === "video" ? "et forhåndsbilde (thumbnail) for videoen" : "bildet"} som vises i feeden. Uten opplasting brukes en fargeflate.</p>
            <input ref={fileRef} type="file" accept={f.media === "video" ? "video/*,image/*" : "image/*"} onChange={onFile} style={{ display: "none" }} />
            {f.image ? (
              <div className="adm-push-imgrow">
                <span className="thumb" style={{ backgroundImage: `url(${f.image})` }}></span>
                <div className="meta"><div className="t-strong" style={{ fontSize: 13 }}>{f.media === "video" ? "Forhåndsbilde lagt til" : "Bilde lagt til"}</div><div className="t-sub">Vises i feeden</div></div>
                <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => fileRef.current.click()}><Icon name="refresh" size={14} />Bytt</button>
                <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => set("image", null)}><Icon name="x" size={14} />Fjern</button>
              </div>
            ) : (
              <button className="adm-push-drop" onClick={() => fileRef.current.click()}><Icon name={f.media === "video" ? "video" : "camera"} size={18} /><span>Last opp {f.media === "video" ? "video / forhåndsbilde" : "bilde"}</span></button>
            )}
          </div>
        </div>

        <div>
          <div className="adm-label" style={{ marginBottom: 10 }}>Slik ser kunden det</div>
          <div className="adm-card" style={{ overflow: "hidden", position: "sticky", top: 18, maxWidth: 340 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
              <span style={{ width: 34, height: 34, borderRadius: "50%", background: f.grad }}></span>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, lineHeight: 1.2, minWidth: 0 }}>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.partner || "Butikk"}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 800, color: "var(--ae-purple-600,#2A6272)", whiteSpace: "nowrap" }}><Icon name="star" size={11} />Publisert av Ærend</span>
              </div>
            </div>
            <div style={{ position: "relative", width: "100%", aspectRatio: "1/1", background: mediaBg }}>
              {f.media === "video" && <span style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "50%", background: "rgba(0,0,0,.5)", color: "#fff", display: "grid", placeItems: "center" }}><Icon name="video" size={18} /></span>}
              {f.offer && <span style={{ position: "absolute", bottom: 12, left: 12, background: "#fff", color: "var(--ae-midnight,#1c1533)", borderRadius: 8, padding: "5px 11px", fontSize: 12.5, fontWeight: 800 }}>{f.offer}</span>}
            </div>
            <div style={{ padding: "12px 14px 16px", fontSize: 13.5, color: "var(--ae-gray-700,#3d3752)", lineHeight: 1.45 }}>
              <b>{f.partner || "Butikk"}</b> {f.cap || "Bildeteksten vises her…"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AeFeedPanel({ nav, toast }) {
  const c = CX();
  const [posts, setPosts] = React.useState(c.aerendFeed());
  const active = posts.filter((p) => p.active).length;
  const toggle = (id) => { const o = c.aerendFeedById(id); if (o) setPosts(c.aerendFeedSave({ ...o, active: !o.active })); };
  const remove = (id) => setPosts(c.aerendFeedDelete(id));
  return (
    <React.Fragment>
      <ModeNote>Innlegg her publiseres av Ærend i kundens feed under «Publisert av Ærend», på vegne av butikken. De vises ikke på butikkens egen feed-profil.</ModeNote>
      <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
        <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(2,1fr)", gap: 14, flex: 1 }}>
          <Kpi icon="star" label="Publiserte innlegg" value={active} />
          <Kpi icon="camera" label="Innlegg totalt" value={posts.length} />
        </div>
        <button className="adm-btn adm-btn--primary" style={{ marginLeft: 14, alignSelf: "flex-start" }} onClick={() => nav.openFeedPost(null)}><Icon name="plus" size={16} />Publiser innlegg</button>
      </div>
      {posts.length === 0 ? <Empty icon="camera" title="Ingen Ærend-innlegg" body="Publiser et bilde eller en video i feeden på vegne av en butikk." /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
          {posts.map((o) => (
            <div key={o.id} className="adm-card" style={{ overflow: "hidden", opacity: o.active ? 1 : 0.62 }}>
              <div style={{ position: "relative", height: 150, background: o.image ? `url(${o.image}) center/cover` : o.grad }}>
                <span className="adm-badge adm-badge--purple" style={{ position: "absolute", top: 10, left: 10 }}><Icon name="star" size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} />Ærend</span>
                {o.media === "video" && <span style={{ position: "absolute", top: 10, right: 10, width: 30, height: 30, borderRadius: "50%", background: "rgba(0,0,0,.5)", color: "#fff", display: "grid", placeItems: "center" }}><Icon name="video" size={15} /></span>}
                {o.offer && <span style={{ position: "absolute", bottom: 10, left: 10, background: "#fff", color: "var(--ae-midnight,#1c1533)", borderRadius: 7, padding: "4px 9px", fontSize: 11.5, fontWeight: 800 }}>{o.offer}</span>}
              </div>
              <div className="adm-card--pad" style={{ padding: 16 }}>
                <div className="adm-cellflex" style={{ gap: 8, marginBottom: 8 }}>
                  <div className="t-strong" style={{ fontSize: 13.5, flex: 1, minWidth: 0 }}><Icon name="store" size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />{o.partner}</div>
                  <span className="adm-badge adm-badge--gray">{o.cat}</span>
                </div>
                <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--ae-gray-600,#5a5470)", lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{o.cap}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 12, borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
                  <Badge status={o.active ? "active" : "inactive"} label={o.active ? "Publisert" : "Skjult"} />
                  <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openFeedPost(o.id)}><Icon name="edit" size={14} />Rediger</button>
                  <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toggle(o.id)}>{o.active ? "Skjul" : "Vis"}</button>
                  <button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => remove(o.id)}><Icon name="trash" size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </React.Fragment>
  );
}

function OffersMgmt({ route, nav, toast }) {
  const [tab, setTab] = React.useState((route && route.otab) || "featured");
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Tilbud og fremheving" }]} />
      <PageHead icon="tag" title="Tilbud og fremheving" sub="Kuratér tilbudene kundene ser — fremhevede hero-tilbud og Ærend Swipe-feeden." />
      <Tabs active={tab} onChange={setTab} tabs={[{ id: "featured", label: "Fremhevede tilbud", icon: "star" }, { id: "swipe", label: "Ærend Swipe", icon: "layers" }, { id: "sections", label: "Forsideseksjoner", icon: "grid" }]} />
      {tab === "featured" ? <FeaturedPanel nav={nav} toast={toast} /> : tab === "swipe" ? <SwipePanel nav={nav} toast={toast} /> : <SectionsPanel nav={nav} toast={toast} />}
    </div>
  );
}

/* ---- Forsideseksjoner: rediger overskrift + hvilke butikker/tilbud som vises ---- */
function StorePicker({ selected, options, onChange }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map((name) => {
        const on = selected.includes(name);
        return (
          <button key={name} onClick={() => onChange(on ? selected.filter((s) => s !== name) : [...selected, name])}
            className={"adm-badge " + (on ? "adm-badge--purple" : "adm-badge--gray")}
            style={{ cursor: "pointer", border: "none", font: "inherit", fontWeight: 700, padding: "6px 12px" }}>
            {on && <Icon name="check" size={12} style={{ marginRight: 4, verticalAlign: "-1px" }} />}{name}
          </button>
        );
      })}
    </div>
  );
}

/* ---- Live forhåndsvisning av kundeforsiden ---- */
const PREVIEW_GRADS = ["linear-gradient(160deg,#f0a868,#c4622e)", "linear-gradient(160deg,#e0c25f,#b7902e)", "linear-gradient(160deg,#8ecf9f,#4b9e6a)", "linear-gradient(160deg,#8a9bd8,#4b5da8)", "linear-gradient(160deg,#e89bb8,#b8557e)", "linear-gradient(160deg,#b7a0d8,#173E48)"];
const gradFor = (name) => { let h = 0; for (let i = 0; i < (name || "").length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; return PREVIEW_GRADS[h % PREVIEW_GRADS.length]; };

function HomePreview({ sections }) {
  const c = CX();
  const feat = c.featuredOffers().filter((o) => o.active);
  const heroOffer = feat[0];
  const swipeActive = c.swipeDeals().filter((d) => d.active).length;
  const partnerLoc = (name) => { const p = c.PARTNERS.find((x) => x.name === name); return p ? (p.address || "").split(",")[0] : ""; };
  const shown = sections.filter((s) => s.active);
  return (
    <div style={{ width: 300, background: "#0f0a1e", borderRadius: 34, padding: 9, boxShadow: "0 24px 60px -18px rgba(20,16,40,.5)", position: "sticky", top: 18 }}>
      <div style={{ background: "var(--ae-lavender,#f3f0fb)", borderRadius: 26, overflow: "hidden", height: 600, display: "flex", flexDirection: "column" }}>
        {/* hero header */}
        <div style={{ background: "var(--ae-purple-600,#2A6272)", padding: "14px 16px 16px", color: "#fff" }}>
          <div style={{ height: 18, display: "flex", justifyContent: "center", marginBottom: 8 }}><span style={{ width: 64, height: 5, borderRadius: 999, background: "rgba(255,255,255,.35)" }}></span></div>
          <div style={{ fontSize: 10.5, opacity: 0.85 }}>Leverer til</div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Bergen, Hordaland</div>
          <div style={{ background: "#fff", borderRadius: 12, padding: "8px 12px", display: "flex", alignItems: "center", gap: 7, color: "var(--ae-gray-500,#8a83a0)", fontSize: 11.5 }}><Icon name="search" size={13} style={{ color: "var(--ae-purple-600,#2A6272)" }} />Spør Ærend AI eller søk…</div>
        </div>
        {/* feed */}
        <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px 20px" }}>
          {shown.length === 0 && <div style={{ textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 12, marginTop: 40 }}>Ingen synlige seksjoner</div>}
          {shown.map((s) => (
            <div key={s.id} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)" }}>{s.title}</span>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ae-purple-600,#2A6272)", background: "rgba(30,79,92,.12)", borderRadius: 999, padding: "2px 8px" }}>Se alle</span>
              </div>
              {s.kind === "featured" && (
                heroOffer ? (
                  <div style={{ borderRadius: 14, overflow: "hidden", display: "flex", minHeight: 88, background: "#fff", boxShadow: "0 2px 8px rgba(20,16,40,.06)" }}>
                    <div style={{ flex: 1, padding: "12px 13px" }}>
                      <div style={{ fontSize: 10, color: "var(--ae-gray-500,#8a83a0)" }}>{heroOffer.eyebrow}</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", lineHeight: 1.1, margin: "1px 0 2px" }}>{heroOffer.title}</div>
                      <div style={{ fontSize: 10.5, color: "var(--ae-gray-500,#8a83a0)" }}>{heroOffer.sub}</div>
                    </div>
                    <div style={{ width: 96, background: heroOffer.grad, position: "relative" }}>
                      {heroOffer.badge && <span style={{ position: "absolute", top: 8, right: 8, background: "var(--ae-purple-600,#2A6272)", color: "#fff", borderRadius: 999, padding: "2px 8px", fontSize: 9.5, fontWeight: 800 }}>{heroOffer.badge}</span>}
                      {(heroOffer.now > 0 || heroOffer.was > 0) && <span style={{ position: "absolute", bottom: 8, right: 8, background: "#fff", borderRadius: 7, padding: "3px 7px", fontSize: 10.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)" }}>{heroOffer.now === 0 ? "Gratis" : heroOffer.now + " kr"}</span>}
                    </div>
                  </div>
                ) : <div style={{ borderRadius: 14, background: "#fff", padding: "18px 14px", textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 11 }}>Ingen aktive tilbud</div>
              )}
              {s.kind === "stores" && (
                <div style={{ display: "flex", gap: 10, overflowX: "hidden" }}>
                  {(s.partners || []).length === 0 && <div style={{ fontSize: 11, color: "var(--ae-gray-400,#a49fb3)", padding: "8px 0" }}>Ingen butikker valgt</div>}
                  {(s.partners || []).slice(0, 2).map((nm) => (
                    <div key={nm} style={{ width: 132, flexShrink: 0, background: "#fff", borderRadius: 12, overflow: "hidden", boxShadow: "0 2px 8px rgba(20,16,40,.06)" }}>
                      <div style={{ height: 70, background: gradFor(nm), position: "relative" }}><span style={{ position: "absolute", top: 7, left: 7, background: "var(--ae-success,#22a769)", color: "#fff", borderRadius: 6, padding: "2px 7px", fontSize: 9, fontWeight: 800 }}>Åpen</span></div>
                      <div style={{ padding: "7px 9px 9px" }}>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nm}</div>
                        <div style={{ fontSize: 9.5, color: "var(--ae-gray-500,#8a83a0)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{partnerLoc(nm) || "—"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {s.kind === "swipe" && (
                <div style={{ borderRadius: 14, background: "#fff", padding: "14px 13px", boxShadow: "0 2px 8px rgba(20,16,40,.06)", display: "flex", alignItems: "center", gap: 11 }}>
                  <span style={{ width: 38, height: 38, borderRadius: 11, background: "var(--ae-purple-600,#2A6272)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name="layers" size={18} /></span>
                  <div><div style={{ fontSize: 12, fontWeight: 800, color: "var(--ae-midnight,#1c1533)" }}>Sveip for tilbud</div><div style={{ fontSize: 10.5, color: "var(--ae-gray-500,#8a83a0)" }}>{swipeActive} tilbud å sveipe</div></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionsPanel({ nav, toast }) {
  const c = CX();
  const [sections, setSections] = React.useState(c.homeSections());
  const partners = c.PARTNERS.map((p) => p.name);
  const kindLabel = { featured: "Hero-karusell", swipe: "Ærend Swipe", stores: "Butikk-rad" };
  const setTitle = (id, v) => setSections((s) => s.map((x) => x.id === id ? { ...x, title: v } : x));
  const setPartners = (id, arr) => setSections((s) => s.map((x) => x.id === id ? { ...x, partners: arr } : x));
  const toggle = (id) => setSections((s) => s.map((x) => x.id === id ? { ...x, active: !x.active } : x));
  const move = (i, dir) => setSections((s) => { const j = i + dir; if (j < 0 || j >= s.length) return s; const cp = s.slice(); const t = cp[i]; cp[i] = cp[j]; cp[j] = t; return cp; });
  const [dragI, setDragI] = React.useState(null);
  const [overI, setOverI] = React.useState(null);
  const reorder = (from, to) => setSections((s) => { if (from == null || to == null || from === to) return s; const cp = s.slice(); const [m] = cp.splice(from, 1); cp.splice(to, 0, m); return cp; });
  const onDrop = (to) => { reorder(dragI, to); setDragI(null); setOverI(null); };
  const addRow = () => setSections((s) => [...s, { id: "HS-" + Date.now(), title: "Ny seksjon", kind: "stores", partners: [], active: true }]);
  const remove = (id) => setSections((s) => s.filter((x) => x.id !== id));
  return (
    <React.Fragment>
      <ModeNote>Dra i håndtaket for å endre rekkefølge — eller bruk pilene. Overskriftene styrer seksjonene på kundeforsiden. For butikk-rader velger du hvilke butikker som vises. Forhåndsvisningen til høyre oppdateres live.</ModeNote>
      <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
        <span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{sections.length} seksjoner på forsiden</span>
        <button className="adm-btn adm-btn--primary" style={{ marginLeft: "auto" }} onClick={addRow}><Icon name="plus" size={16} />Ny butikk-rad</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 318px", gap: 20, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {sections.map((s, i) => (
            <div key={s.id} className="adm-card adm-card--pad"
              onDragOver={(e) => { if (dragI !== null) { e.preventDefault(); if (overI !== i) setOverI(i); } }}
              onDrop={(e) => { e.preventDefault(); onDrop(i); }}
              style={{ opacity: dragI === i ? 0.4 : (s.active ? 1 : 0.62), outline: overI === i && dragI !== null && dragI !== i ? "2px dashed var(--ae-purple-500,#9575cd)" : "none", outlineOffset: 2, transition: "outline .12s" }}>
              <div className="adm-cellflex" style={{ gap: 12, marginBottom: s.kind === "stores" ? 14 : 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span draggable onDragStart={(e) => { setDragI(i); try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); } catch (_) {} }} onDragEnd={() => { setDragI(null); setOverI(null); }} title="Dra for å endre rekkefølge" className="adm-iconbtn" style={{ cursor: "grab", touchAction: "none" }}><Icon name="dotsV" size={16} /></span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <button className="adm-iconbtn" title="Flytt opp" disabled={i === 0} onClick={() => move(i, -1)}><Icon name="chevDown" size={15} style={{ transform: "rotate(180deg)" }} /></button>
                    <button className="adm-iconbtn" title="Flytt ned" disabled={i === sections.length - 1} onClick={() => move(i, 1)}><Icon name="chevDown" size={15} /></button>
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span className="adm-badge adm-badge--gray">{kindLabel[s.kind]}</span>
                    {s.kind === "featured" && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-swipe")}>Rediger tilbud →</button>}
                  </div>
                  <input className="adm-input" value={s.title} onChange={(e) => setTitle(s.id, e.target.value)} placeholder="Overskrift på forsiden" style={{ fontWeight: 700, fontSize: 15 }} />
                </div>
                <Badge status={s.active ? "active" : "inactive"} label={s.active ? "Vises" : "Skjult"} />
                <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toggle(s.id)}>{s.active ? "Skjul" : "Vis"}</button>
                <button className="adm-iconbtn" title="Fjern seksjon" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => remove(s.id)}><Icon name="trash" size={15} /></button>
              </div>
              {s.kind === "stores" && (
                <div style={{ paddingTop: 14, borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
                  <div className="adm-label" style={{ marginBottom: 8 }}>Butikker som vises ({(s.partners || []).length})</div>
                  <StorePicker selected={s.partners || []} options={partners} onChange={(arr) => setPartners(s.id, arr)} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div>
          <div className="adm-label" style={{ marginBottom: 10, textAlign: "center" }}>Forhåndsvisning · kundeforsiden</div>
          <HomePreview sections={sections} />
        </div>
      </div>
    </React.Fragment>
  );
}

/* ============ KUNDE — detalj (egen side) ============ */
function CustomerDetail({ route, nav, toast }) {
  const c = CX();
  const x = c.customerById(route.customerId);
  const [dtab, setDtab] = React.useState("overview");
  if (!x) return <div className="adm-screen"><Empty icon="user" title="Fant ikke kunde" /></div>;
  const orders = c.customerOrders(x.id);
  const methods = c.customerMethods(x.id);
  const activity = c.customerActivity(x.id);
  const statusMap = { vip: { s: "active", l: "VIP" }, active: { s: "active", l: "Aktiv" }, new: { s: "pending", l: "Ny kunde" } };
  const sb = statusMap[x.status] || { s: "inactive", l: x.status };
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kunde-styring", onClick: () => nav.go("c-customers") }, { label: x.name }]} />
      <div className="adm-wshead">
        <Avatar name={x.name} size={60} />
        <div className="meta">
          <h1>{x.name}</h1>
          <div className="loc"><span className="t-mono">{x.id}</span><span><Icon name="pin" size={13} />{c.zoneName(x.zone)}</span><span><Icon name="calendar" size={13} />Kunde siden {x.since}</span></div>
        </div>
        <div className="adm-wshead-act" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Badge status={sb.s} label={sb.l} />
          <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Melding sendt til " + x.name)}><Icon name="message" size={14} />Kontakt</button>
        </div>
      </div>

      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="receipt" label="Ordrer (totalt)" value={x.orders} />
        <Kpi icon="coins" label="Forbruk (totalt)" value={c.kr(x.spend)} />
        <Kpi icon="wallet" label="Snittordre" value={c.kr(x.avgOrder)} />
        <Kpi icon="star" label="Snittvurdering gitt" value={x.rating.toFixed(1)} />
      </div>

      <Tabs active={dtab} onChange={setDtab} tabs={[{ id: "overview", label: "Oversikt", icon: "grid" }, { id: "orders", label: "Kjøpshistorikk", icon: "receipt", count: orders.length }, { id: "payment", label: "Betalingsmåter", icon: "wallet", count: methods.length }, { id: "activity", label: "Aktivitetslogg", icon: "clock" }]} />

      {dtab === "overview" && (
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Kundeinfo</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "16px 28px" }}>
            <InfoRow icon="user" label="E-post" value={x.email} />
            <InfoRow icon="phone" label="Telefon" value={x.phone} />
            <InfoRow icon="pin" label="Adresse" value={x.address} />
            <InfoRow icon="pin" label="Sone" value={c.zoneName(x.zone)} />
            <InfoRow icon="wallet" label="Foretrukket betaling" value={x.pay} />
            <InfoRow icon="calendar" label="Kunde siden" value={x.since} />
            <InfoRow icon="clock" label="Siste ordre" value={x.lastOrder} />
          </div>
        </div>
      )}

      {dtab === "orders" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Alle kjøp for {x.name}.</span></div>
          {orders.length === 0 ? <Empty icon="receipt" title="Ingen kjøp enda" body="Kjøp dukker opp her når kunden legger inn ordrer." /> : (
          <table className="adm-table">
            <thead><tr><th>Ordre</th><th>Partner</th><th className="num">Varer</th><th className="num">Sum</th><th>Tidspunkt</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="t-strong t-mono">{o.id}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{o.partner}</td>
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

      {dtab === "payment" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
          {methods.map((m, i) => (
            <div key={i} className="adm-card adm-card--pad">
              <div className="adm-cellflex" style={{ marginBottom: 6 }}>
                <span className="adm-head-ic" style={{ width: 38, height: 38, borderRadius: 11 }}><Icon name="wallet" size={17} /></span>
                <div style={{ flex: 1 }}><div className="t-strong" style={{ fontSize: 14.5 }}>{m.type}</div><div className="t-sub">{m.detail}</div></div>
                {m.primary && <span className="adm-badge adm-badge--green">Primær</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {dtab === "activity" && (
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Aktivitetslogg</h3>
          {activity.length === 0 ? <Empty icon="clock" title="Ingen aktivitet" body="Aktivitet logges her etter hvert som kunden bruker appen." /> : (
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
    </div>
  );
}

function CustomerMgmt({ nav, toast }) {
  const c = CX();
  const [tab, setTab] = React.useState("list");
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kunde-styring" }]} />
      <PageHead icon="user" title="Kunde-styring" sub="Styrer Ærend Customer-appen — kunder, katalog, gebyr, kampanjer og betaling." />
      <Tabs active={tab} onChange={setTab} tabs={[{ id: "list", label: "Kunder", icon: "list", count: c.CUSTOMERS.length }, { id: "cat", label: "Produktkatalog", icon: "box" }, { id: "fee", label: "Leveringsgebyr", icon: "pin" }, { id: "promo", label: "Kampanjer", icon: "tag" }, { id: "pay", label: "Betaling", icon: "wallet" }]} />

      {tab === "list" && (
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead><tr><th>Kunde</th><th className="num">Ordrer</th><th className="num">Forbruk</th><th>Sone</th><th>Betaling</th><th>Kunde siden</th><th></th></tr></thead>
            <tbody>{c.CUSTOMERS.map((x) => <tr key={x.id} className="is-click" onClick={() => nav.openCustomer(x.id)}><td><div className="adm-cellflex"><Avatar name={x.name} size={30} /><div className="t-strong">{x.name}</div></div></td><td className="num t-num">{x.orders}</td><td className="num t-money">{c.kr(x.spend)}</td><td className="adm-muted" style={{ fontSize: 13 }}>{c.zoneName(x.zone)}</td><td><span className="adm-badge adm-badge--gray">{x.pay}</span></td><td className="adm-muted" style={{ fontSize: 13 }}>{x.since}</td><td><Icon name="chevRight" size={16} className="chev" /></td></tr>)}</tbody>
          </table>
        </div>
      )}

      {tab === "cat" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Kommersielle varer og prising — distinkt fra dugnad-kampanjevarer.</span>
            <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Ny vare")}><Icon name="plus" size={15} />Ny vare</button></div>
          <table className="adm-table">
            <thead><tr><th>Vare</th><th>Partner</th><th className="num">Pris</th><th className="num">MVA</th><th>Status</th></tr></thead>
            <tbody>{c.CATALOG.map((p) => <tr key={p.id}><td className="t-strong">{p.name}</td><td className="adm-muted" style={{ fontSize: 13 }}>{p.partner}</td><td className="num t-money">{c.kr(p.price)}</td><td className="num t-num">{p.mva} %</td><td>{p.available ? <Badge status="active" label="Aktiv" /> : <Badge status="soldout" />}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {tab === "fee" && (
        <React.Fragment>
          <ModeNote>Leveringsgebyr og minste ordre er sonebasert og kobles til geo-fence. Soner styres under <b>Områder</b>.</ModeNote>
          <div className="adm-tablewrap" style={{ marginTop: 16 }}>
            <table className="adm-table">
              <thead><tr><th>Sone</th><th>Status</th><th className="num">Leveringsgebyr</th><th className="num">Minste ordre</th><th className="num">Åpningstid</th></tr></thead>
              <tbody>{c.ZONES.filter((z) => !z.master).map((z) => <tr key={z.id}><td><span className="adm-cellflex"><span className="adm-zonedot" style={{ background: z.color }}></span><span className="t-strong">{z.name}</span></span></td><td><Badge status={z.active ? "active" : "inactive"} label={z.active ? "Aktiv" : "Inaktiv"} /></td><td className="num t-money">{c.kr(z.fee)}</td><td className="num t-money">{c.kr(z.minOrder)}</td><td className="num adm-muted">{z.hours}</td></tr>)}</tbody>
            </table>
          </div>
        </React.Fragment>
      )}

      {tab === "promo" && (
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Kommersielle promoteringer — distinkt fra dugnad-kampanjer.</span>
            <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Ny kampanje")}><Icon name="plus" size={15} />Ny kampanje</button></div>
          <table className="adm-table">
            <thead><tr><th>Kampanje</th><th>Type</th><th>Soner</th><th>Status</th></tr></thead>
            <tbody>{c.PROMOS.map((p) => <tr key={p.id}><td className="t-strong">{p.name}</td><td className="adm-muted" style={{ fontSize: 13 }}>{p.type}</td><td><ZoneChips ids={p.zones} /></td><td><Badge status={p.active ? "active" : "inactive"} label={p.active ? "Aktiv" : "Av"} /></td></tr>)}</tbody>
          </table>
        </div>
      )}

      {tab === "pay" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Stripe</h3>
            <ToggleRow label="Kort" sub="Visa, Mastercard" on={true} toast={toast} />
            <ToggleRow label="Apple Pay" on={true} toast={toast} />
            <ToggleRow label="Google Pay" on={true} toast={toast} />
          </div>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Vipps</h3>
            <ToggleRow label="Vipps" sub="Norges mest brukte betaling" on={true} toast={toast} />
            <ModeNote>Kommersielle betalinger avregnes mot partner- og kurér-oppgjør, adskilt fra dugnad-donasjoner.</ModeNote>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ KOMMERSIELLE ORDRER ============ */
function CommercialOrders({ nav, toast }) {
  const c = CX();
  const [st, setSt] = React.useState("all");
  const rows = c.ORDERS.filter((o) => st === "all" || o.st === st);
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Ordrer" }]} />
      <PageHead icon="receipt" title="Kommersielle ordrer" sub="Alle marketplace-ordrer på tvers av partnere og kurérer." />
      <ModeNote>Kommersielle marketplace-ordrer holdes adskilt fra dugnad-kampanjeordrer.</ModeNote>
      <div className="adm-tablewrap" style={{ marginTop: 16 }}>
        <div className="adm-tabletop">
          <div className="adm-seg">{[["all", "Alle"], ["active", "Aktive"], ["pending", "Venter"], ["fulfilled", "Levert"]].map(([k, l]) => <button key={k} className={st === k ? "on" : ""} onClick={() => setSt(k)}>{l}</button>)}</div>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{rows.length} ordrer</span>
        </div>
        <table className="adm-table">
          <thead><tr><th>Ordre</th><th>Kunde</th><th>Partner</th><th>Kurér</th><th>Sone</th><th>Steg</th><th>Sak · refusjon</th><th className="num">Beløp</th><th className="num">Tid</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="t-mono t-strong">{o.id}</td>
                <td>{o.customer}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{o.partner}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{o.courier}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{c.zoneName(o.zone)}</td>
                <td><Badge status={o.st === "fulfilled" ? "fulfilled" : o.st === "pending" ? "pending" : "active"} label={o.stage} /></td>
                <td><OrderCaseCell orderId={o.id} nav={nav} /></td>
                <td className="num t-money">{c.kr(o.total)}</td>
                <td className="num adm-muted">{o.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============ PROVISJON & OPPGJØR ============ */
function CommercialFinance({ nav, toast }) {
  const c = CX();
  const [view, setView] = React.useState("home"); // home | partner | courier
  const [pRows, setPRows] = React.useState(c.PARTNER_PAYOUTS);
  const [cRows, setCRows] = React.useState(c.COURIER_PAYOUTS);
  const [edit, setEdit] = React.useState(null); // { kind, index, row } | null
  const pendP = pRows.filter((x) => x.status === "pending");
  const pendC = cRows.filter((x) => x.status === "pending");
  const toPay = pendP.reduce((s, x) => s + x.net, 0) + pendC.reduce((s, x) => s + x.net, 0);
  const partnerToPay = pendP.reduce((s, x) => s + x.net, 0);
  const courierToPay = pendC.reduce((s, x) => s + x.net, 0);
  const payRow = (kind, i) => { const setter = kind === "partner" ? setPRows : setCRows; setter((rows) => rows.map((r, j) => j === i ? { ...r, status: "paid" } : r)); toast("Utbetalt til " + (kind === "partner" ? pRows : cRows)[i].who); };
  const saveEdit = (row) => { const setter = edit.kind === "partner" ? setPRows : setCRows; setter((rows) => rows.map((r, j) => j === edit.index ? row : r)); setEdit(null); toast("Oppgjør oppdatert"); };
  const modal = edit && <PayoutEditModal kind={edit.kind} row={edit.row} onClose={() => setEdit(null)} onSave={saveEdit} />;

  if (view === "partner") {
    return (
      <div className="adm-screen">
        <Crumbs items={[{ label: "Provisjon & oppgjør", onClick: () => setView("home") }, { label: "Partner-oppgjør" }]} />
        <PageHead icon="store" title="Partner-oppgjør" sub="Kommersiell utbetalingskø — til partnere. Klikk en rad for å redigere."
          actions={<button className="adm-btn adm-btn--primary" disabled={pendP.length === 0} onClick={() => toast("Utbetaler alle partner-oppgjør via Stripe Connect…")}><Icon name="check" size={16} />Utbetal alle</button>} />
        <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(2,1fr)", margin: "0 0 18px" }}>
          <Kpi icon="wallet" label="Til utbetaling" value={c.kr(partnerToPay)} variant="warn" />
          <Kpi icon="store" label="Partner-oppgjør" value={pendP.length} unit=" i kø" />
        </div>
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead><tr><th>Partner</th><th>Periode</th><th>Plan</th><th>Kontonummer</th><th className="num">Brutto</th><th className="num">Provisjon</th><th className="num">Netto</th><th>Status</th><th></th></tr></thead>
            <tbody>{pRows.map((x, i) => <tr key={i} className="is-click" onClick={() => setEdit({ kind: "partner", index: i, row: x })}><td className="t-strong">{x.who}</td><td className="adm-muted">{x.period}</td><td className="adm-muted" style={{ fontSize: 13 }}>{x.plan}</td><td className="t-mono adm-muted" style={{ fontSize: 13 }}>{x.account || "—"}</td><td className="num t-money">{c.kr(x.gross)}</td><td className="num t-num">−{c.kr(x.commission)}</td><td className="num t-money">{c.kr(x.net)}</td><td><Badge status={x.status} /></td><td onClick={(e) => e.stopPropagation()}><div style={{ display: "flex", gap: 4, justifyContent: "flex-end", alignItems: "center" }}>{x.status === "pending" ? <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => payRow("partner", i)}>Utbetal</button> : <Icon name="check" size={16} className="adm-muted" />}<button className="adm-iconbtn" title="Rediger" onClick={() => setEdit({ kind: "partner", index: i, row: x })}><Icon name="edit" size={15} /></button></div></td></tr>)}</tbody>
          </table>
        </div>
        {modal}
      </div>
    );
  }

  if (view === "courier") {
    return (
      <div className="adm-screen">
        <Crumbs items={[{ label: "Provisjon & oppgjør", onClick: () => setView("home") }, { label: "Kurér-oppgjør" }]} />
        <PageHead icon="truck" title="Kurér-oppgjør" sub="Kommersiell utbetalingskø — til kurérer. Klikk en rad for å redigere."
          actions={<button className="adm-btn adm-btn--primary" disabled={pendC.length === 0} onClick={() => toast("Utbetaler alle kurér-oppgjør via Stripe Connect…")}><Icon name="check" size={16} />Utbetal alle</button>} />
        <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(2,1fr)", margin: "0 0 18px" }}>
          <Kpi icon="wallet" label="Til utbetaling" value={c.kr(courierToPay)} variant="warn" />
          <Kpi icon="truck" label="Kurér-oppgjør" value={pendC.length} unit=" i kø" />
        </div>
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead><tr><th>Kurér</th><th>Periode</th><th>Kontonummer</th><th className="num">Leveringer</th><th className="num">Grunn</th><th className="num">Distanse</th><th className="num">Tips</th><th className="num">Netto</th><th>Status</th><th></th></tr></thead>
            <tbody>{cRows.map((x, i) => <tr key={i} className="is-click" onClick={() => setEdit({ kind: "courier", index: i, row: x })}><td className="t-strong">{x.who}</td><td className="adm-muted">{x.period}</td><td className="t-mono adm-muted" style={{ fontSize: 13 }}>{x.account || "—"}</td><td className="num t-num">{x.deliveries}</td><td className="num t-money">{c.kr(x.base)}</td><td className="num t-money">{c.kr(x.distance)}</td><td className="num t-num">{c.kr(x.tips)}</td><td className="num t-money">{c.kr(x.net)}</td><td><Badge status={x.status} /></td><td onClick={(e) => e.stopPropagation()}><div style={{ display: "flex", gap: 4, justifyContent: "flex-end", alignItems: "center" }}>{x.status === "pending" ? <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => payRow("courier", i)}>Utbetal</button> : <Icon name="check" size={16} className="adm-muted" />}<button className="adm-iconbtn" title="Rediger" onClick={() => setEdit({ kind: "courier", index: i, row: x })}><Icon name="edit" size={15} /></button></div></td></tr>)}</tbody>
          </table>
        </div>
        {modal}
      </div>
    );
  }

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Provisjon & oppgjør" }]} />
      <PageHead icon="wallet" title="Provisjon & oppgjør" sub="Kommersiell utbetalingskø — velg partnere eller kurérer." />
      <ModeNote>Kommersielle oppgjør går til partnere og kurérer. Dugnad-oppgjør til klubber ligger under Dugnad-modus.</ModeNote>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(1,1fr)", margin: "16px 0 18px" }}>
        <Kpi icon="wallet" label="Til utbetaling totalt" value={c.kr(toPay)} variant="warn" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <button className="adm-card adm-navcard" onClick={() => setView("partner")}>
          <span className="adm-head-ic"><Icon name="store" size={22} /></span>
          <div className="tx"><div className="t">Partner-oppgjør</div><div className="s">{pendP.length} i kø · {c.kr(partnerToPay)} til utbetaling</div></div>
          <Icon name="chevRight" size={16} className="chev" />
        </button>
        <button className="adm-card adm-navcard" onClick={() => setView("courier")}>
          <span className="adm-head-ic"><Icon name="truck" size={22} /></span>
          <div className="tx"><div className="t">Kurér-oppgjør</div><div className="s">{pendC.length} i kø · {c.kr(courierToPay)} til utbetaling</div></div>
          <Icon name="chevRight" size={16} className="chev" />
        </button>
      </div>
    </div>
  );
}

/* Rediger et enkelt oppgjør (partner eller kurér) */
function PayoutEditModal({ kind, row, onClose, onSave }) {
  const [f, setF] = React.useState({ ...row });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const isPartner = kind === "partner";
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,16,40,.42)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: "100%", maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 20, boxShadow: "0 24px 60px -20px rgba(20,16,40,.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 20px", borderBottom: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <span className="adm-head-ic" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name={isPartner ? "store" : "truck"} size={18} /></span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 16, color: "var(--ae-midnight,#1c1533)" }}>Rediger oppgjør</div><div className="t-sub">{f.who}</div></div>
          <button className="adm-iconbtn" onClick={onClose} title="Lukk"><Icon name="x" size={18} /></button>
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label={isPartner ? "Partner" : "Kurér"}><input className="adm-input" value={f.who} onChange={(e) => set("who", e.target.value)} /></Field>
          <div className="adm-form-grid">
            <Field label="Periode"><input className="adm-input" value={f.period} onChange={(e) => set("period", e.target.value)} /></Field>
            {isPartner
              ? <Field label="Plan"><select className="adm-select" value={f.plan} onChange={(e) => set("plan", e.target.value)}><option>Ukentlig</option><option>Annenhver uke</option><option>Månedlig</option></select></Field>
              : <Field label="Leveringer"><input className="adm-input" inputMode="numeric" value={f.deliveries} onChange={(e) => set("deliveries", num(e.target.value))} /></Field>}
          </div>
          {isPartner ? (
            <div className="adm-form-grid">
              <Field label="Brutto"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.gross} onChange={(e) => set("gross", num(e.target.value))} /><span className="suf">kr</span></div></Field>
              <Field label="Provisjon"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.commission} onChange={(e) => set("commission", num(e.target.value))} /><span className="suf">kr</span></div></Field>
            </div>
          ) : (
            <div className="adm-form-grid">
              <Field label="Grunnsats"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.base} onChange={(e) => set("base", num(e.target.value))} /><span className="suf">kr</span></div></Field>
              <Field label="Distanse"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.distance} onChange={(e) => set("distance", num(e.target.value))} /><span className="suf">kr</span></div></Field>
              <Field label="Tips"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.tips} onChange={(e) => set("tips", num(e.target.value))} /><span className="suf">kr</span></div></Field>
              <Field label="Netto"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.net} onChange={(e) => set("net", num(e.target.value))} /><span className="suf">kr</span></div></Field>
            </div>
          )}
          {isPartner && <Field label="Netto"><div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={f.net} onChange={(e) => set("net", num(e.target.value))} /><span className="suf">kr</span></div></Field>}
          <Field label="Kontonummer"><input className="adm-input" value={f.account || ""} onChange={(e) => set("account", e.target.value)} placeholder="0000.00.00000" /></Field>
          <Field label="Status"><select className="adm-select" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="pending">Venter</option><option value="paid">Utbetalt</option></select></Field>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 20px", borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
          <button className="adm-btn adm-btn--primary" onClick={() => onSave(f)}><Icon name="check" size={16} />Lagre</button>
        </div>
      </div>
    </div>
  );
}

/* ============ SONER & GEO-FENCE ============ */
function ZoneMap() {
  const pts = [[300,72],[372,64],[430,96],[462,168],[430,232],[360,266],[300,256],[256,206],[248,132],[268,96]];
  return (
    <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", border: "1px solid var(--ae-gray-200)" }}>
      <svg viewBox="0 0 640 340" style={{ display: "block", width: "100%", height: "auto" }}>
        <rect width="640" height="340" fill="#a9d3df" />
        {/* land */}
        <path d="M0 0 H640 V96 Q560 132 470 112 Q392 96 336 140 Q286 178 322 236 Q356 292 276 314 Q210 330 150 300 Q96 274 120 214 Q150 150 70 118 Q30 104 0 128 Z" fill="#eae9e1" />
        <path d="M470 300 Q540 268 560 200 Q574 150 640 150 V340 H470 Z" fill="#eae9e1" />
        {/* parks */}
        <ellipse cx="96" cy="60" rx="78" ry="46" fill="#d2e4c3" />
        <ellipse cx="588" cy="86" rx="86" ry="54" fill="#d2e4c3" />
        <ellipse cx="250" cy="300" rx="70" ry="40" fill="#d2e4c3" />
        {/* roads */}
        <path d="M0 150 Q180 120 320 176 T640 190" fill="none" stroke="#fff" strokeWidth="4.5" opacity=".85" />
        <path d="M320 0 Q344 120 300 232 T340 340" fill="none" stroke="#fff" strokeWidth="3.5" opacity=".7" />
        <path d="M120 214 Q260 240 430 232" fill="none" stroke="#fff" strokeWidth="3" opacity=".6" />
        {/* zone polygon */}
        <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="rgba(85,62,124,.18)" stroke="#553E7C" strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#fff" stroke="#553E7C" strokeWidth="2.5" />)}
      </svg>
      <div style={{ position: "absolute", top: 12, left: 12, display: "flex", background: "#fff", borderRadius: 8, boxShadow: "0 1px 5px rgba(0,0,0,.2)", overflow: "hidden", fontSize: 12.5, fontWeight: 700 }}>
        <span style={{ padding: "6px 12px", color: "var(--ae-midnight)" }}>Kart</span>
        <span style={{ padding: "6px 12px", color: "var(--ae-gray-400)" }}>Satellitt</span>
      </div>
      <div style={{ position: "absolute", bottom: 12, right: 12, display: "flex", alignItems: "center", gap: 6, background: "#fff", borderRadius: 999, padding: "6px 12px", boxShadow: "0 1px 5px rgba(0,0,0,.2)", fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)" }}>
        <Icon name="pin" size={13} />Polygon-verktøy aktivt
      </div>
    </div>
  );
}

function ZoneForm({ entity, entityCap, item, onBack, onSave }) {
  const [name, setName] = React.useState(item.name || "");
  const [active, setActive] = React.useState(item.active !== false);
  const isMaster = entity === "master zone";
  const editing = !!item.id;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Soner & geo-fence", onClick: onBack }, { label: (editing ? "Rediger " : "Ny ") + entity }]} />
      <PageHead icon={isMaster ? "pin" : "grid"} title={(editing ? "Rediger " : "Ny ") + entity}
        sub={"Sett navn og status, og tegn " + (isMaster ? "tjenestegrensen" : "driftsområdet") + " på kartet."}
        actions={<button className="adm-btn adm-btn--ghost" onClick={onBack}><Icon name="arrowLeft" size={16} />Tilbake</button>} />
      <div className="adm-card adm-card--pad">
        <div className="adm-form-grid" style={{ marginBottom: 22 }}>
          <Field label={entityCap + "-navn"} required><input className="adm-input" placeholder={isMaster ? "Bergen Sentrum" : "Bergen sentrum"} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Status"><select className="adm-select" value={active ? "on" : "off"} onChange={(e) => setActive(e.target.value === "on")}><option value="on">På</option><option value="off">Av</option></select></Field>
        </div>
        <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Kart & grense</h3>
        <div className="t-sub" style={{ marginBottom: 12 }}>Søk etter et sted, og bruk polygon-verktøyet til å tegne {isMaster ? "tjenestegrensen" : "området"}.</div>
        <div className="adm-search" style={{ width: "100%", maxWidth: 440, marginBottom: 14 }}><Icon name="search" size={16} /><input placeholder="Skriv inn et sted…" /></div>
        <ZoneMap />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button className="adm-btn adm-btn--ghost" onClick={onBack}>Avbryt</button>
          <button className="adm-btn adm-btn--primary" onClick={() => onSave({ ...item, name: name.trim() || (isMaster ? "Ny master zone" : "Ny cluster"), active })}><Icon name="check" size={16} />Lagre {entity}</button>
        </div>
      </div>
    </div>
  );
}

function GeoFencing({ nav, toast }) {
  const [tab, setTab] = React.useState("master");
  const [form, setForm] = React.useState(null); // null | { item }
  const [masters, setMasters] = React.useState([
    { id: 1, name: "Bergen Sentrum (Sandviken–Laksevåg–Danmarksplass)", active: true },
    { id: 2, name: "Kun Bergen Sentrum *TEST*", active: false },
    { id: 3, name: "Paradis", active: false },
    { id: 4, name: "Oslo", active: false },
    { id: 5, name: "Hele Bergen", active: true },
    { id: 6, name: "Vestland", active: true },
  ]);
  const [clusters, setClusters] = React.useState([
    { id: 1, name: "Bergen sentrum", active: true },
    { id: 2, name: "Bergen nord & Åsane", active: true },
    { id: 3, name: "Fyllingsdalen & vest", active: false },
  ]);

  const isMaster = tab === "master";
  const list = isMaster ? masters : clusters;
  const setList = isMaster ? setMasters : setClusters;
  const entity = isMaster ? "master zone" : "cluster";
  const entityCap = isMaster ? "Master zone" : "Cluster";

  const toggleActive = (id) => setList((l) => l.map((z) => z.id === id ? { ...z, active: !z.active } : z));
  const remove = (id) => { setList((l) => l.filter((z) => z.id !== id)); toast(entityCap + " slettet"); };
  const save = (row) => {
    setList((l) => row.id ? l.map((z) => z.id === row.id ? row : z) : [...l, { ...row, id: Date.now() }]);
    setForm(null);
    toast(entityCap + " lagret");
  };

  if (form) return <ZoneForm entity={entity} entityCap={entityCap} item={form.item} onBack={() => setForm(null)} onSave={save} />;

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Soner & geo-fence" }]} />
      <PageHead icon="pin" title="Gammelt oppsett · Soner & geo-fence" sub="Skrivebeskyttet. Erstattet av «Områder» (celler, ikke polygoner). Polygonene er importert som cellesett og sammenlignes i skyggemodus."
        actions={<button className="adm-btn adm-btn--dark" onClick={() => nav.go("c-geo")}><Icon name="pin" size={16} />Gå til Områder</button>} />
      <ModeNote>Lesevisning. Endringer gjøres i <b>Områder</b>. Bud-til-butikk-kobling er fjernet fra hele den kommersielle delen.</ModeNote>
      <ModeNote><b>Master zone</b> er den overordnede tjenestegrensen — ingen ordre, kurér eller partner kan operere utenfor. <b>Clusters</b> deler master zone inn i mindre driftsområder.</ModeNote>

      <Tabs tabs={[{ id: "master", label: "Master zones" }, { id: "cluster", label: "Clusters" }]} active={tab} onChange={setTab} />

      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th style={{ width: 56 }}>Nr</th><th>Område</th><th style={{ width: 150 }}>Status</th><th style={{ width: 110, textAlign: "right" }}>Handlinger</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={4} className="adm-muted" style={{ textAlign: "center", padding: "30px 0" }}>Ingen {entity}s ennå. Legg til én for å komme i gang.</td></tr>}
            {list.map((z, i) => (
              <tr key={z.id}>
                <td className="adm-muted" style={{ fontVariantNumeric: "tabular-nums" }}>{i + 1}</td>
                <td><div className="adm-cellflex"><span className="adm-storeic"><Icon name={isMaster ? "pin" : "grid"} size={15} /></span><div className="t-strong">{z.name}</div></div></td>
                <td><label className="adm-cellflex" style={{ cursor: "pointer" }}><Toggle on={z.active} onClick={() => toggleActive(z.id)} /><span style={{ fontSize: 13, fontWeight: 700, color: z.active ? "var(--ae-success)" : "var(--ae-gray-500)" }}>{z.active ? "Aktiv" : "Inaktiv"}</span></label></td>
                <td><div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                  <button className="adm-iconbtn" title="Rediger" onClick={() => setForm({ item: z })}><Icon name="edit" size={15} /></button>
                  <button className="adm-iconbtn" style={{ color: "var(--ae-danger, #d9534f)" }} title="Slett" onClick={() => remove(z.id)}><Icon name="trash" size={15} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============ TEAM & TILGANG (delt) ============ */
function AccessControl({ nav, toast }) {
  const c = CX();
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Team & tilgang" }]} />
      <PageHead icon="shield" title="Team & tilgang" sub="Admin-brukere og roller. Felles tilgangsstyring for begge modi."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => toast("Inviter admin-bruker")}><Icon name="plus" size={16} />Inviter bruker</button>} />
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Navn</th><th>E-post</th><th>Rolle</th><th>Tilgang</th><th></th></tr></thead>
          <tbody>{c.TEAM.map((m, i) => <tr key={i}><td><div className="adm-cellflex"><span className="adm-av" style={{ width: 30, height: 30, fontSize: 11 }}>{m.init}</span><div className="t-strong">{m.name}</div></div></td><td className="adm-muted t-mono" style={{ fontSize: 12.5 }}>{m.email}</td><td><span className="adm-badge adm-badge--purple">{m.role}</span></td><td className="adm-muted" style={{ fontSize: 13 }}>{m.scope}</td><td><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Rediger " + m.name)}><Icon name="settings" size={14} /></button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ============ ÆREND FEED (Customer-appens feed) ============ */
function FeedThumb({ store, size }) {
  const s = size || 46;
  return <span style={{ width: s, height: s, borderRadius: 12, background: store ? store.grad : "#2A6272", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: s * 0.4 }}>{store ? store.name.charAt(0) : "?"}</span>;
}

/* Live telefon-forhåndsvisning av Ærend Feed */
function FeedPreview({ posts, stores, settings, storeById }) {
  const shown = posts.filter((p) => p.status !== "hidden").slice().sort((a, b) => (b.status === "featured" ? 1 : 0) - (a.status === "featured" ? 1 : 0));
  const storyStores = stores.filter((s) => s.story);
  return (
    <div style={{ width: 300, background: "#0f0a1e", borderRadius: 34, padding: 9, boxShadow: "0 24px 60px -18px rgba(20,16,40,.5)", position: "sticky", top: 18 }}>
      <div style={{ background: "#fff", borderRadius: 26, overflow: "hidden", height: 604, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 14px 11px", borderBottom: "1px solid #efecf6" }}>
          <img src="assets/aerend-mark.svg" alt="" style={{ width: 22, height: 22 }} />
          <span style={{ fontWeight: 800, fontSize: 15, color: "var(--ae-midnight,#1c1533)" }}>Ærend Feed</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 12, color: "var(--ae-gray-500,#8a83a0)" }}><Icon name="heart" size={17} />{settings.allowSharing && <Icon name="send" size={16} />}</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {settings.stories && (
            <div style={{ display: "flex", gap: 12, padding: "12px 12px 14px", borderBottom: "1px solid #f3f0fb", overflowX: "hidden" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0 }}>
                <span style={{ width: 50, height: 50, borderRadius: 999, background: "#f3f0fb", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--ae-gray-500,#8a83a0)" }}><Icon name="user" size={20} /></span>
                <span style={{ fontSize: 9.5, color: "var(--ae-gray-500,#8a83a0)" }}>Din historie</span>
              </div>
              {storyStores.map((s) => (
                <div key={s.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, width: 58 }}>
                  <span style={{ width: 50, height: 50, borderRadius: 999, padding: 2, background: "linear-gradient(135deg,#f0a868,#c4622e)", display: "inline-flex" }}><span style={{ flex: 1, borderRadius: 999, background: s.grad, border: "2px solid #fff" }}></span></span>
                  <span style={{ fontSize: 9.5, color: "var(--ae-midnight,#1c1533)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 56 }}>{s.name}</span>
                </div>
              ))}
            </div>
          )}
          {shown.length === 0 ? <div style={{ textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 12, marginTop: 50 }}>Ingen synlige innlegg</div> : shown.map((p) => {
            const st = storeById(p.storeId) || {};
            return (
              <div key={p.id} style={{ borderBottom: "1px solid #f3f0fb" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px" }}>
                  <span style={{ width: 30, height: 30, borderRadius: 999, background: st.grad }}></span>
                  <span style={{ fontWeight: 700, fontSize: 12.5, color: "var(--ae-midnight,#1c1533)" }}>{st.name}</span>
                  {p.status === "featured" && <span style={{ marginLeft: "auto", background: "rgba(30,79,92,.12)", color: "var(--ae-purple-600,#2A6272)", borderRadius: 999, padding: "2px 8px", fontSize: 9, fontWeight: 800 }}>Fremhevet</span>}
                </div>
                <div style={{ height: 150, background: st.grad }}></div>
                <div style={{ padding: "8px 12px 12px" }}>
                  <div style={{ display: "flex", gap: 14, marginBottom: 6, color: "var(--ae-midnight,#1c1533)" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 700 }}><Icon name="heart" size={16} />{settings.likeCounts && p.likes}</span>
                    {settings.comments && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 700 }}><Icon name="message" size={15} />{p.comments}</span>}
                    <span style={{ marginLeft: "auto", fontSize: 10.5, fontWeight: 700, color: "var(--ae-purple-600,#2A6272)" }}>Besøk butikken</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--ae-midnight,#1c1533)", lineHeight: 1.4 }}><b>{st.name}</b> {p.cap}</div>
                  {settings.comments && p.comments > 0 && <div style={{ fontSize: 10.5, color: "var(--ae-gray-500,#8a83a0)", marginTop: 4 }}>Se {p.comments} kommentarer</div>}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-around", padding: "9px 0", borderTop: "1px solid #efecf6", color: "var(--ae-midnight,#1c1533)" }}>
          <Icon name="home" size={22} fill />
          {settings.explore && <Icon name="search" size={22} style={{ color: "var(--ae-gray-400,#a49fb3)" }} />}
        </div>
      </div>
    </div>
  );
}

function FeedMgmt({ nav, toast }) {
  const c = CX();
  const [tab, setTab] = React.useState("posts");
  const [posts, setPosts] = React.useState(c.feedPosts());
  const [stores, setStores] = React.useState(c.feedStores());
  const [reports, setReports] = React.useState(c.feedReports());
  const [settings, setSettings] = React.useState(c.feedSettings());
  const storeById = (id) => c.feedStoreById(id);

  const visiblePosts = posts.filter((p) => p.status !== "hidden").length;
  const activeStories = stores.filter((s) => s.story).length;

  const setStatus = (id, status) => { const p = c.feedPostById(id); if (p) setPosts(c.feedPostSave({ ...p, status })); };
  const delPost = (id) => setPosts(c.feedPostDelete(id));
  const toggleStore = (id, key) => { const s = c.feedStoreById(id); if (s) setStores(c.feedStoreSave({ ...s, [key]: !s[key] })); };
  const delReport = (id) => { setReports(c.feedReportDelete(id)); toast("Kommentar beholdt"); };
  const removeReportedComment = (r) => { setReports(c.feedReportDelete(r.id)); toast("Kommentar slettet fra feeden"); };
  const setSetting = (k) => { setSettings(c.feedSettingSet(k, !settings[k])); };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Ærend Feed" }]} />
      <PageHead icon="layers" title="Ærend Feed" sub="Styr den sosiale feeden i kundeappen — innlegg, historier, butikkprofiler, moderering og funksjoner." />

      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", margin: "0 0 18px" }}>
        <Kpi icon="layers" label="Synlige innlegg" value={visiblePosts} />
        <Kpi icon="store" label="Butikker i feeden" value={stores.length} />
        <Kpi icon="sparkle" label="Aktive historier" value={activeStories} />
        <Kpi icon="bell" label="Rapporter i kø" value={reports.length} variant={reports.length ? "warn" : undefined} />
      </div>

      <Tabs active={tab} onChange={setTab} tabs={[
        { id: "posts", label: "Publisert av butikker", icon: "grid", count: posts.length },
        { id: "aerend", label: "Publisert av Ærend", icon: "star", count: c.aerendFeed().length },
        { id: "stories", label: "Historier", icon: "sparkle", count: activeStories },
        { id: "stores", label: "Butikker", icon: "store", count: stores.length },
        { id: "reports", label: "Moderering", icon: "shield", count: reports.length },
        { id: "settings", label: "Funksjoner", icon: "settings" },
      ]} />

      {tab === "aerend" && <AeFeedPanel nav={nav} toast={toast} />}

      {tab === "posts" && (
        <React.Fragment>
          <ModeNote>Innlegg publiseres av butikkene. Fremhev sterke innlegg øverst i feeden, skjul upassende innlegg, eller fjern dem helt. Forhåndsvisningen til høyre viser feeden slik kundene ser den.</ModeNote>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 318px", gap: 20, alignItems: "start", marginTop: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
              {posts.map((p) => {
                const st = storeById(p.storeId) || {};
                return (
                  <div key={p.id} className="adm-card adm-card--pad" style={{ opacity: p.status === "hidden" ? 0.6 : 1 }}>
                    <div className="adm-cellflex" style={{ gap: 11, marginBottom: 12 }}>
                      <FeedThumb store={st} size={42} />
                      <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{st.name}</div><div className="t-sub">{p.time}</div></div>
                      {p.status === "featured" && <span className="adm-badge adm-badge--purple"><Icon name="star" size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />Fremhevet</span>}
                      {p.status === "hidden" && <span className="adm-badge adm-badge--gray">Skjult</span>}
                      {p.reported > 0 && <span className="adm-badge adm-badge--red">{p.reported} rapport{p.reported > 1 ? "er" : ""}</span>}
                    </div>
                    <div style={{ height: 96, borderRadius: 12, background: st.grad, marginBottom: 12, display: "flex", alignItems: "flex-end", padding: 10 }}>
                      <span style={{ display: "inline-flex", gap: 12, fontSize: 12, color: "#fff", fontWeight: 700, textShadow: "0 1px 3px rgba(0,0,0,.3)" }}><span><Icon name="heart" size={13} fill style={{ verticalAlign: "-2px", marginRight: 3 }} />{p.likes}</span><span><Icon name="message" size={13} style={{ verticalAlign: "-2px", marginRight: 3 }} />{p.comments}</span></span>
                    </div>
                    <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ae-gray-600,#5a5470)", lineHeight: 1.45 }}>{p.cap}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 12, borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
                      {p.status === "featured"
                        ? <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setStatus(p.id, "visible")}><Icon name="star" size={13} />Fjern fremheving</button>
                        : <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setStatus(p.id, "featured")}><Icon name="star" size={13} />Fremhev</button>}
                      <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setStatus(p.id, p.status === "hidden" ? "visible" : "hidden")}>{p.status === "hidden" ? "Vis" : "Skjul"}</button>
                      <button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => delPost(p.id)}><Icon name="trash" size={15} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div>
              <div className="adm-label" style={{ marginBottom: 10, textAlign: "center" }}>Forhåndsvisning · kundeappen</div>
              <FeedPreview posts={posts} stores={stores} settings={settings} storeById={storeById} />
            </div>
          </div>
        </React.Fragment>
      )}

      {tab === "stories" && (
        <React.Fragment>
          <ModeNote>Historier vises i historie-raden øverst i feeden. Slå av for butikker som ikke skal vises der.</ModeNote>
          <div className="adm-card" style={{ marginTop: 16, overflow: "hidden" }}>
            {stores.map((s, i) => (
              <label key={s.id} className="adm-liste-row" style={{ cursor: "pointer", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
                <FeedThumb store={s} size={40} />
                <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{s.name}</div><div className="t-sub">{s.story ? "Vises i historie-raden" : "Ikke i historie-raden"}</div></div>
                <Toggle on={s.story} onClick={() => toggleStore(s.id, "story")} />
              </label>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "stores" && (
        <React.Fragment>
          <ModeNote>Butikkprofilene i feeden. Styr om en butikk vises i «Utforsk»-søket og i historie-raden.</ModeNote>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14, marginTop: 16 }}>
            {stores.map((s) => (
              <div key={s.id} className="adm-card adm-card--pad">
                <div className="adm-cellflex" style={{ gap: 12, marginBottom: 12 }}>
                  <FeedThumb store={s} size={48} />
                  <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14.5 }}>{s.name}</div><div className="t-sub">{s.bio}</div></div>
                </div>
                <div style={{ display: "flex", gap: 18, padding: "10px 0 12px", borderBottom: "1px solid var(--ae-gray-100,#efecf6)", marginBottom: 6 }}>
                  <div><div style={{ fontWeight: 800, fontSize: 15 }}>{s.posts}</div><div className="t-sub">Innlegg</div></div>
                  <div><div style={{ fontWeight: 800, fontSize: 15 }}>{s.followers}</div><div className="t-sub">Følgere</div></div>
                </div>
                <label className="adm-liste-row" style={{ cursor: "pointer", padding: "8px 0" }}><div style={{ flex: 1 }}><div className="adm-label">Vis i Utforsk</div></div><Toggle on={s.explore} onClick={() => toggleStore(s.id, "explore")} /></label>
                <label className="adm-liste-row" style={{ cursor: "pointer", padding: "8px 0" }}><div style={{ flex: 1 }}><div className="adm-label">Aktiv historie</div></div><Toggle on={s.story} onClick={() => toggleStore(s.id, "story")} /></label>
              </div>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "reports" && (
        <React.Fragment>
          <ModeNote>Kommentarer som er rapportert av brukere. Behold kommentaren, eller slett den fra feeden.</ModeNote>
          {reports.length === 0 ? <Empty icon="shield" title="Ingen rapporter" body="Ingen rapporterte kommentarer i kø akkurat nå." /> : (
            <div className="adm-tablewrap" style={{ marginTop: 16 }}>
              <table className="adm-table">
                <thead><tr><th>Kommentar</th><th>Bruker</th><th>Innlegg</th><th>Årsak</th><th>Tid</th><th></th></tr></thead>
                <tbody>
                  {reports.map((r) => {
                    const post = c.feedPostById(r.postId); const st = post ? storeById(post.storeId) : null;
                    return (
                      <tr key={r.id}>
                        <td style={{ maxWidth: 320 }}>{r.text}</td>
                        <td className="adm-muted t-mono" style={{ fontSize: 13 }}>{r.who}</td>
                        <td className="adm-muted" style={{ fontSize: 13 }}>{st ? st.name : "—"}</td>
                        <td>{r.reason === "Spam" ? <span className="adm-badge adm-badge--amber">Spam</span> : <span className="adm-badge adm-badge--red">Upassende</span>}</td>
                        <td className="adm-muted" style={{ fontSize: 13 }}>{r.time}</td>
                        <td><div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => delReport(r.id)}>Behold</button>
                          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => removeReportedComment(r)}><Icon name="trash" size={14} />Slett</button>
                        </div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </React.Fragment>
      )}

      {tab === "settings" && (
        <React.Fragment>
          <ModeNote>Slå funksjoner i feeden av eller på for hele kundeappen.</ModeNote>
          <div className="adm-card adm-card--pad" style={{ marginTop: 16, maxWidth: 640 }}>
            {[
              ["stories", "Historier", "Vis historie-raden øverst i feeden."],
              ["comments", "Kommentarer", "La kunder kommentere på innlegg."],
              ["explore", "Utforsk-fane", "Søkbar oversikt over butikker i feeden."],
              ["likeCounts", "Vis liker-tall", "Vis antall likerklikk på innlegg."],
              ["allowSharing", "Deling", "La kunder dele innlegg videre."],
              ["requireApproval", "Krev godkjenning", "Nye innlegg må godkjennes før de vises i feeden."],
            ].map(([k, label, sub], i) => (
              <label key={k} className="adm-liste-row" style={{ cursor: "pointer", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
                <div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div>
                <Toggle on={settings[k]} onClick={() => setSetting(k)} />
              </label>
            ))}
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

/* ============ ÆREND AI (styring) ============ */
function AIPreview({ stores, prompts, settings, dayparts }) {
  const c = CX();
  const recs = stores.filter((s) => s.rec).slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0)).slice(0, settings.maxRecs);
  const activeDay = (dayparts || []).filter((d) => d.on)[0];
  return (
    <div style={{ width: 300, background: "#0f0a1e", borderRadius: 34, padding: 9, boxShadow: "0 24px 60px -18px rgba(20,16,40,.5)", position: "sticky", top: 18 }}>
      <div style={{ background: "var(--ae-lavender,#f3f0fb)", borderRadius: 26, overflow: "hidden", height: 604, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 14px 11px", borderBottom: "1px solid #efecf6", background: "#fff" }}>
          <span style={{ marginLeft: 4, fontWeight: 800, fontSize: 15, color: "var(--ae-midnight,#1c1533)" }}>Ærend AI</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
          {!settings.enabled ? <div style={{ textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 12.5, marginTop: 60 }}>Ærend AI er slått av</div> : (
            <React.Fragment>
              <div style={{ width: 60, height: 60, borderRadius: 18, margin: "8px auto 14px", background: "linear-gradient(135deg,#b69ee8,#1E4F5C)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 26 }}>Æ</div>
              <div style={{ textAlign: "center", fontSize: 14.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", lineHeight: 1.35, marginBottom: 6 }}>{settings.greeting}</div>
              {activeDay && <div style={{ textAlign: "center", fontSize: 10.5, color: "var(--ae-purple-600,#2A6272)", fontWeight: 700, marginBottom: 14 }}>{activeDay.label} · {activeDay.focus}</div>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
                {recs.length === 0 ? <div style={{ gridColumn: "1 / -1", textAlign: "center", fontSize: 11, color: "var(--ae-gray-400,#a49fb3)" }}>Ingen anbefalte butikker</div> : recs.map((s) => (
                  <div key={s.id} style={{ background: "#fff", borderRadius: 12, padding: "11px 10px", boxShadow: "0 2px 8px rgba(20,16,40,.06)", position: "relative" }}>
                    {s.pin && <span style={{ position: "absolute", top: 7, right: 7, color: "#e6a817" }}><Icon name="star" size={11} fill /></span>}
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: "var(--ae-purple-100,#ece5fb)", color: "var(--ae-purple-700,#5b3fa0)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 6 }}><Icon name="store" size={15} /></span>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                    <div style={{ fontSize: 9.5, color: "var(--ae-gray-500,#8a83a0)" }}>★ 4,8</div>
                  </div>
                ))}
              </div>
              {settings.allowFreeText && prompts.filter((q) => q.trim()).length > 0 && (
                <React.Fragment>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 800, color: "var(--ae-midnight,#1c1533)", marginBottom: 8 }}><Icon name="sparkle" size={14} fill />Spør med AI</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    {prompts.filter((q) => q.trim()).slice(0, 4).map((q, i) => (
                      <div key={i} style={{ background: "#fff", borderRadius: 11, padding: "9px 11px", fontSize: 11, color: "var(--ae-midnight,#1c1533)", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 1px 4px rgba(20,16,40,.05)" }}>{q}<Icon name="chevRight" size={13} className="chev" style={{ marginLeft: "auto", color: "var(--ae-gray-400,#a49fb3)" }} /></div>
                    ))}
                  </div>
                </React.Fragment>
              )}
            </React.Fragment>
          )}
        </div>
        {settings.enabled && settings.allowFreeText && (
          <div style={{ display: "flex", gap: 8, padding: "10px 12px", borderTop: "1px solid #efecf6", background: "#fff" }}>
            <div style={{ flex: 1, background: "var(--ae-lavender,#f3f0fb)", borderRadius: 11, padding: "9px 12px", fontSize: 11, color: "var(--ae-gray-500,#8a83a0)" }}>Spør Ærend om hva som helst…</div>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: "var(--ae-purple-600,#2A6272)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="send" size={15} /></span>
          </div>
        )}
      </div>
    </div>
  );
}

function AIControl({ nav, toast }) {
  const c = CX();
  const [tab, setTab] = React.useState("recs");
  const [recTab, setRecTab] = React.useState("stores");
  const [stores, setStores] = React.useState(c.aiRecStores());
  const [prods, setProds] = React.useState(c.aiRecProducts());
  const [prompts, setPrompts] = React.useState(c.aiPrompts());
  const [knowledge, setKnowledge] = React.useState(c.aiKnowledge());
  const [settings, setSettings] = React.useState(c.aiSettings());
  const [cuisines, setCuisines] = React.useState(c.aiCuisines());
  const [zones, setZones] = React.useState(c.aiZones());
  const [dietary, setDietary] = React.useState(c.aiDietary());
  const [dayparts, setDayparts] = React.useState(c.aiDayparts());
  const partnerName = (pid) => { const p = c.partnerById(pid); return p ? p.name : pid; };

  const recCount = stores.filter((s) => s.rec).length + prods.filter((p) => p.rec).length;
  const setStore = (id, patch) => setStores(c.aiRecStoreSet(id, patch));
  const setProd = (id, patch) => setProds(c.aiRecProductSet(id, patch));
  const setSetting = (k, v) => setSettings(c.aiSettingSet(k, v));

  const setPrompt = (i, v) => setPrompts((ps) => { const cp = ps.slice(); cp[i] = v; c.aiPromptsSet(cp); return cp; });
  const addPrompt = () => setPrompts((ps) => { const cp = [...ps, ""]; c.aiPromptsSet(cp); return cp; });
  const delPrompt = (i) => setPrompts((ps) => { const cp = ps.filter((_, j) => j !== i); c.aiPromptsSet(cp); return cp; });

  const setKn = (id, key, v) => setKnowledge((ks) => { const next = ks.map((k) => k.id === id ? { ...k, [key]: v } : k); c.aiKnowledgeSave(next.find((k) => k.id === id)); return next; });
  const addKn = () => { const k = { id: "kn" + Date.now(), q: "", a: "" }; setKnowledge(c.aiKnowledgeSave(k)); };
  const delKn = (id) => setKnowledge(c.aiKnowledgeDelete(id));
  const setCuisine = (id, patch) => setCuisines(c.aiCuisineSet(id, patch));
  const setZone = (id, patch) => setZones(c.aiZoneSet(id, patch));
  const setDiet = (id, patch) => setDietary(c.aiDietarySet(id, patch));
  const setDaypart = (id, patch) => setDayparts(c.aiDaypartSet(id, patch));

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Ærend AI" }]} />
      <PageHead icon="sparkle" title="Ærend AI" sub="Styr hva Ærend AI anbefaler kundene, foreslåtte spørsmål, kunnskap og adferd."
        actions={<div className="adm-cellflex" style={{ gap: 10 }}><span className="t-sub">{settings.enabled ? "AI aktiv" : "AI av"}</span><Toggle on={settings.enabled} onClick={() => setSetting("enabled", !settings.enabled)} /></div>} />

      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", margin: "0 0 18px" }}>
        <Kpi icon="store" label="Anbefalte elementer" value={recCount} />
        <Kpi icon="sparkle" label="Foreslåtte spørsmål" value={prompts.length} />
        <Kpi icon="message" label="Kunnskapssvar" value={knowledge.length} />
        <Kpi icon="grid" label="Maks anbefalinger" value={settings.maxRecs} />
      </div>

      <Tabs active={tab} onChange={setTab} tabs={[
        { id: "recs", label: "Anbefalinger", icon: "star" },
        { id: "prompts", label: "Foreslåtte spørsmål", icon: "message", count: prompts.length },
        { id: "knowledge", label: "Kunnskap", icon: "layers", count: knowledge.length },
        { id: "cuisines", label: "Kjøkkenkategorier", icon: "tag", count: cuisines.filter((x) => x.rec).length },
        { id: "zones", label: "Leveringssoner", icon: "pin", count: zones.filter((x) => x.rec).length },
        { id: "dietary", label: "Diettfiltre", icon: "heart", count: dietary.filter((x) => x.on).length },
        { id: "dayparts", label: "Tid på døgnet", icon: "clock", count: dayparts.filter((x) => x.on).length },
        { id: "behavior", label: "Adferd & regler", icon: "settings" },
      , { id: "geo", label: "Geo · Agent E", icon: "pin", count: window.GEO.PROPOSALS.filter((p) => p.status === "pending").length },
        { id: "agentF", label: "Support · Agent F", icon: "shield", count: window.SUP.CASES.filter((c) => ["proposed", "reopened", "escalated"].includes(c.status)).length },
        { id: "agentG", label: "Feed · Agent G", icon: "layers", count: window.SUP.POSTS.filter((p) => p.status === "held" || p.status === "propose_reject").length },
        { id: "gov", label: "Styring", icon: "zap" }]} />

      {tab === "recs" && (
        <React.Fragment>
          <ModeNote>Velg hvilke butikker og produkter Ærend AI kan anbefale kundene. Fremhevede vises først i AI-anbefalingene. Forhåndsvisningen til høyre oppdateres live.</ModeNote>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 318px", gap: 20, alignItems: "start", marginTop: 16 }}>
            <div>
              <div className="adm-seg" style={{ marginBottom: 14 }}>
                {[["stores", "Butikker"], ["products", "Produkter"]].map(([k, l]) => <button key={k} className={recTab === k ? "on" : ""} onClick={() => setRecTab(k)}>{l}</button>)}
              </div>
              {recTab === "stores" ? (
                <div className="adm-card" style={{ overflow: "hidden" }}>
                  {stores.map((s, i) => (
                    <div key={s.id} className="adm-liste-row" style={{ borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none", opacity: s.rec ? 1 : 0.55 }}>
                      <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon name="store" size={15} /></span>
                      <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{s.name}</div><div className="t-sub">{s.cat}</div></div>
                      <button className="adm-iconbtn" title={s.pin ? "Fjern fremheving" : "Fremhev"} style={{ color: s.pin ? "var(--ae-purple-600,#2A6272)" : "var(--ae-gray-400,#a49fb3)" }} onClick={() => setStore(s.id, { pin: !s.pin })}><Icon name="star" size={16} fill={s.pin} /></button>
                      <Toggle on={s.rec} onClick={() => setStore(s.id, { rec: !s.rec })} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="adm-card" style={{ overflow: "hidden" }}>
                  {prods.map((p, i) => (
                    <div key={p.id} className="adm-liste-row" style={{ borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none", opacity: p.rec ? 1 : 0.55 }}>
                      <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon name="box" size={15} /></span>
                      <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{p.name}</div><div className="t-sub">{partnerName(p.partner)} · {c.kr(p.price)}</div></div>
                      <button className="adm-iconbtn" title={p.pin ? "Fjern fremheving" : "Fremhev"} style={{ color: p.pin ? "var(--ae-purple-600,#2A6272)" : "var(--ae-gray-400,#a49fb3)" }} onClick={() => setProd(p.id, { pin: !p.pin })}><Icon name="star" size={16} fill={p.pin} /></button>
                      <Toggle on={p.rec} onClick={() => setProd(p.id, { rec: !p.rec })} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div className="adm-label" style={{ marginBottom: 10, textAlign: "center" }}>Forhåndsvisning · Ærend AI</div>
              <AIPreview stores={stores} prompts={prompts} settings={settings} dayparts={dayparts} />
            </div>
          </div>
        </React.Fragment>
      )}

      {tab === "cuisines" && (
        <React.Fragment>
          <ModeNote>Velg hvilke kjøkkenkategorier Ærend AI kan trekke frem i anbefalinger og svar.</ModeNote>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
            {cuisines.map((k) => (
              <button key={k.id} onClick={() => setCuisine(k.id, { rec: !k.rec })} className={"adm-badge " + (k.rec ? "adm-badge--purple" : "adm-badge--gray")} style={{ cursor: "pointer", border: "none", font: "inherit", fontWeight: 700, padding: "9px 15px", fontSize: 13.5 }}>
                {k.rec && <Icon name="check" size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}{k.name}
              </button>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "zones" && (
        <React.Fragment>
          <ModeNote>Ærend AI anbefaler bare butikker og leveringer innenfor de aktiverte sonene.</ModeNote>
          <div className="adm-card" style={{ overflow: "hidden", marginTop: 16 }}>
            {zones.map((z, i) => (
              <label key={z.id} className="adm-liste-row" style={{ cursor: "pointer", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
                <span className="adm-zonedot" style={{ background: z.color, width: 12, height: 12, borderRadius: 999 }}></span>
                <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{z.name}</div><div className="t-sub">{z.rec ? "AI dekker denne sonen" : "Ikke dekket"}</div></div>
                <Toggle on={z.rec} onClick={() => setZone(z.id, { rec: !z.rec })} />
              </label>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "dietary" && (
        <React.Fragment>
          <ModeNote>Diettfiltre lar AI-en forstå og prioritere kostbehov når kunder spør (f.eks. «vegansk lunsj»).</ModeNote>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
            {dietary.map((d) => (
              <button key={d.id} onClick={() => setDiet(d.id, { on: !d.on })} className={"adm-badge " + (d.on ? "adm-badge--green" : "adm-badge--gray")} style={{ cursor: "pointer", border: "none", font: "inherit", fontWeight: 700, padding: "9px 15px", fontSize: 13.5 }}>
                {d.on && <Icon name="check" size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}{d.name}
              </button>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "dayparts" && (
        <React.Fragment>
          <ModeNote>Styr hva Ærend AI løfter frem til ulike tider på døgnet.</ModeNote>
          <div className="adm-card" style={{ overflow: "hidden", marginTop: 16 }}>
            {dayparts.map((d, i) => (
              <div key={d.id} className="adm-liste-row" style={{ borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none", opacity: d.on ? 1 : 0.55, gap: 12 }}>
                <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon name="clock" size={15} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-strong" style={{ fontSize: 14 }}>{d.label} <span className="t-sub" style={{ fontWeight: 500 }}>· {d.time}</span></div>
                  <input className="adm-input" value={d.focus} onChange={(e) => setDaypart(d.id, { focus: e.target.value })} placeholder="Hva AI-en løfter frem…" style={{ marginTop: 6, height: 34, fontSize: 13 }} />
                </div>
                <Toggle on={d.on} onClick={() => setDaypart(d.id, { on: !d.on })} />
              </div>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "prompts" && (
        <React.Fragment>
          <ModeNote>Foreslåtte spørsmål vises som klikkbare forslag under «Spør med AI» i kundeappen.</ModeNote>
          <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
            <span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{prompts.length} forslag</span>
            <button className="adm-btn adm-btn--primary" style={{ marginLeft: "auto" }} onClick={addPrompt}><Icon name="plus" size={16} />Nytt forslag</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {prompts.map((q, i) => (
              <div key={i} className="adm-cellflex" style={{ gap: 8 }}>
                <span className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon name="sparkle" size={15} /></span>
                <input className="adm-input" value={q} onChange={(e) => setPrompt(i, e.target.value)} placeholder="Skriv et foreslått spørsmål…" style={{ flex: 1 }} />
                <button className="adm-iconbtn" title="Fjern" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => delPrompt(i)}><Icon name="trash" size={15} /></button>
              </div>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "knowledge" && (
        <React.Fragment>
          <ModeNote>Kunnskapssvar lærer AI-en faste svar på vanlige spørsmål. Uten treff svarer AI-en fritt basert på anbefalingene.</ModeNote>
          <div className="adm-tabletop" style={{ margin: "16px 0 14px", padding: 0, border: "none", background: "transparent" }}>
            <span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{knowledge.length} svar</span>
            <button className="adm-btn adm-btn--primary" style={{ marginLeft: "auto" }} onClick={addKn}><Icon name="plus" size={16} />Nytt svar</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {knowledge.map((k) => (
              <div key={k.id} className="adm-card adm-card--pad">
                <div className="adm-cellflex" style={{ marginBottom: 10 }}>
                  <span className="adm-head-ic" style={{ width: 32, height: 32, borderRadius: 9 }}><Icon name="message" size={14} /></span>
                  <span className="adm-label" style={{ margin: 0 }}>Spørsmål</span>
                  <button className="adm-iconbtn" title="Fjern" style={{ marginLeft: "auto", color: "var(--ae-danger, #d9534f)" }} onClick={() => delKn(k.id)}><Icon name="trash" size={15} /></button>
                </div>
                <input className="adm-input" value={k.q} onChange={(e) => setKn(k.id, "q", e.target.value)} placeholder="Hva kan kunden spørre om?" style={{ marginBottom: 10 }} />
                <div className="adm-label" style={{ marginBottom: 6 }}>AI-svar</div>
                <textarea className="adm-input" rows={2} value={k.a} onChange={(e) => setKn(k.id, "a", e.target.value)} placeholder="Hva skal AI-en svare?"></textarea>
              </div>
            ))}
          </div>
        </React.Fragment>
      )}

      {tab === "behavior" && (
        <React.Fragment>
          <ModeNote>Generelle regler for hvordan Ærend AI oppfører seg og prioriterer anbefalinger.</ModeNote>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 16, alignItems: "start" }}>
            <div className="adm-card adm-card--pad">
              <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Presentasjon</h3>
              <Field label="Hilsen (vises øverst i AI)"><input className="adm-input" value={settings.greeting} onChange={(e) => setSetting("greeting", e.target.value)} /></Field>
              <div className="adm-form-grid" style={{ marginTop: 14 }}>
                <Field label="Maks anbefalinger"><input className="adm-input" type="number" min={1} max={8} value={settings.maxRecs} onChange={(e) => setSetting("maxRecs", Math.max(1, Math.min(8, parseInt(e.target.value, 10) || 1)))} /></Field>
                <Field label="Tone"><select className="adm-select" value={settings.tone} onChange={(e) => setSetting("tone", e.target.value)}>{["Vennlig", "Nøytral", "Entusiastisk", "Kortfattet"].map((t) => <option key={t} value={t}>{t}</option>)}</select></Field>
              </div>
            </div>
            <div className="adm-card adm-card--pad">
              <h3 className="adm-section-title" style={{ marginBottom: 8 }}>Regler</h3>
              {[
                ["prioritizeOffers", "Prioriter tilbud", "Løft varer og butikker med aktive tilbud."],
                ["onlyOpen", "Kun åpne butikker", "Anbefal bare butikker som er åpne nå."],
                ["excludeSoldout", "Skjul utsolgt", "Ikke anbefal utsolgte varer."],
                ["showSources", "Vis kilder", "Vis hvilke butikker svaret bygger på."],
                ["allowFreeText", "Tillat fritekst-spørsmål", "La kunder skrive egne spørsmål til AI-en."],
              ].map(([k, label, sub], i) => (
                <label key={k} className="adm-liste-row" style={{ cursor: "pointer", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
                  <div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div>
                  <Toggle on={settings[k]} onClick={() => setSetting(k, !settings[k])} />
                </label>
              ))}
            </div>
          </div>
        </React.Fragment>
      )}
      {tab === "geo" && (
        <React.Fragment>
          <ModeNote>Agent E foreslår soner, utvidelser og dekningstiltak med bevis fra geo-motoren. Samme kort og handlinger som under <b>Områder → Forslagskø</b>. Kontroller for agenten ligger under Områder → Kontroll og logg.</ModeNote>
          <div style={{ marginTop: 16 }}><GeoProposalList nav={nav} toast={toast} /></div>
        </React.Fragment>
      )}
      {tab === "agentF" && (
        <React.Fragment>
          <ModeNote>Agent F tar imot alle ordreproblemer fra kunde, bud, partner og system, samler bevis og foreslår løsning fra katalogen. Mennesker beslutter. Køen ligger under <b>Support</b>. Alle tak er 0 kr til de settes bevisst.</ModeNote>
          <div style={{ marginTop: 16 }}><AgentFControl toast={toast} /></div>
          <div style={{ marginTop: 16 }}><SupportList compact onOpen={(id) => nav.go("c-support", { caseId: id })} /></div>
        </React.Fragment>
      )}
      {tab === "agentG" && (
        <React.Fragment>
          <ModeNote>Agent G gjennomgår partnerinnlegg før publisering. Rene innlegg publiseres automatisk, resten holdes for et menneske under <b>Moderering</b>. Agenten avviser aldri selv.</ModeNote>
          <div style={{ marginTop: 16 }}><AgentGControl toast={toast} /></div>
        </React.Fragment>
      )}
      {tab === "gov" && (
        <React.Fragment>
          <ModeNote>Viser om menneskene faktisk vurderer det agentene foreslår. Godkjenningsrate over 95 % med beslutninger på få sekunder utløser gjennomgang av rekkverkene, ikke feiring.</ModeNote>
          <div style={{ marginTop: 16 }}><GovernancePanel toast={toast} /></div>
        </React.Fragment>
      )}
    </div>
  );
}

/* ============ KATEGORIER (kundeappens kategorihjul) ============ */
const CAT_ICON_OPTS = ["store", "shirt", "box", "sparkle", "tag", "home", "heart", "shield", "coins", "truck"];

function CategoryEditModal({ cat, onClose, onSave }) {
  const isNew = !cat;
  const [name, setName] = React.useState(cat ? cat.name : "");
  const [icon, setIcon] = React.useState(cat ? cat.icon : "store");
  const canSave = name.trim();
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,16,40,.42)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 440, maxWidth: "100%", background: "#fff", borderRadius: 20, boxShadow: "0 24px 60px -20px rgba(20,16,40,.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 20px", borderBottom: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <span className="adm-head-ic" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name={icon} size={18} /></span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 16, color: "var(--ae-midnight,#1c1533)" }}>{isNew ? "Ny kategori" : "Rediger kategori"}</div><div className="t-sub">Vises i kategorihjulet i kundeappen.</div></div>
          <button className="adm-iconbtn" onClick={onClose} title="Lukk"><Icon name="x" size={18} /></button>
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Navn"><input className="adm-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="f.eks. Restaurant" /></Field>
          <div>
            <div className="adm-label" style={{ marginBottom: 8 }}>Ikon</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {CAT_ICON_OPTS.map((ic) => (
                <button key={ic} onClick={() => setIcon(ic)} style={{ width: 44, height: 44, borderRadius: 12, display: "grid", placeItems: "center", cursor: "pointer", border: icon === ic ? "2px solid var(--ae-purple-600,#2A6272)" : "2px solid var(--ae-gray-200,#e2ddf0)", background: icon === ic ? "var(--ae-purple-100,#ece5fb)" : "#fff", color: icon === ic ? "var(--ae-purple-700,#5b3fa0)" : "var(--ae-gray-500,#8a83a0)" }}><Icon name={ic} size={18} /></button>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 20px", borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
          <button className="adm-btn adm-btn--primary" disabled={!canSave} onClick={() => onSave({ id: cat ? cat.id : "cat-" + Date.now(), name: name.trim(), icon, active: cat ? cat.active !== false : true, partners: cat ? cat.partners : [] })}><Icon name="check" size={16} />Lagre</button>
        </div>
      </div>
    </div>
  );
}

function CategoryMgmt({ nav, toast }) {
  const c = CX();
  const [cats, setCats] = React.useState(c.categories());
  const [edit, setEdit] = React.useState(null); // cat | "new"
  const partners = c.PARTNERS;
  const partnerName = (pid) => { const p = c.partnerById(pid); return p ? p.name : pid; };
  const uncategorized = partners.filter((p) => !cats.some((k) => (k.partners || []).includes(p.id)));
  const save = (k) => { setCats(c.categorySave(k)); setEdit(null); toast("Kategori lagret"); };
  const del = (id) => { if (window.confirm("Slette kategorien?")) { setCats(c.categoryDelete(id)); toast("Kategori slettet"); } };
  const cdr = useDragReorder(cats.map((k) => k.id), (ids) => { setCats(c.categoryReorder(ids)); toast("Rekkefølge oppdatert"); });
  const [reflectIn, setReflectIn] = React.useState("wheel");

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kategorier" }]} />
      <PageHead icon="grid" title="Kategorier" sub="Kategoriene i kundeappens kategorihjul — navn, ikon og hvilke butikker som ligger under hver kategori."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => setEdit("new")}><Icon name="plus" size={16} />Ny kategori</button>} />

      {uncategorized.length > 0 && (
        <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
          <div>Alle partnere må ligge under minst én kategori. Uten kategori: <b>{uncategorized.map((p) => p.name).join(", ")}</b>.</div>
        </div>
      )}

      <div className="adm-tabletop" style={{ padding: 0, border: "none", background: "transparent", marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}><Icon name="dotsV" size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />Dra i håndtaket for å endre rekkefølgen på kategorihjulet i kundeappen.</span><ReflectOrderMenu options={REFLECT_SURFACES} value={reflectIn} onPick={(id) => { setReflectIn(id); toast("Rekkefølgen speiles nå i " + REFLECT_SURFACES.find((s) => s.id === id).label); }} /></div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 14 }}>
        {cats.map((k) => (
          <div key={k.id} className="adm-card adm-card--pad" {...cdr.zone(k.id)} style={{ opacity: cdr.dragId === k.id ? 0.4 : (k.active === false ? 0.6 : 1), outline: cdr.overId === k.id ? "2px solid var(--ae-purple-600,#2A6272)" : "none", outlineOffset: 2 }}>
            <div className="adm-cellflex" style={{ gap: 10, marginBottom: 12 }}>
              <span {...cdr.grip(k.id)} title="Dra for å endre rekkefølge" style={{ cursor: "grab", color: "var(--ae-gray-400,#a79fc0)", display: "inline-flex", padding: "2px" }}><Icon name="dotsV" size={16} /></span>
              <span className="adm-head-ic" style={{ width: 42, height: 42, borderRadius: 12 }}><Icon name={k.icon} size={19} /></span>
              <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 15 }}>{k.name}</div><div className="t-sub">{(k.partners || []).length} butikker · {k.active === false ? "Skjult" : "Vises i appen"}</div></div>
              <Toggle on={k.active !== false} onClick={() => setCats(c.categorySave({ ...k, active: k.active === false }))} />
              <button className="adm-iconbtn" title="Rediger" onClick={() => setEdit(k)}><Icon name="edit" size={15} /></button>
              <button className="adm-iconbtn" title="Slett" style={{ color: "var(--ae-danger, #d9534f)" }} onClick={() => del(k.id)}><Icon name="trash" size={15} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 8 }}>
              {(k.partners || []).length === 0 ? <span className="t-sub">Ingen butikker</span> : k.partners.map((pid) => <span key={pid} className="adm-badge adm-badge--gray">{partnerName(pid)}</span>)}
            </div>
            <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ width: "100%", marginTop: 12 }} onClick={() => nav.openCategory(k.id)}><Icon name="store" size={14} />Velg butikker</button>
          </div>
        ))}
      </div>
      {edit && <CategoryEditModal cat={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSave={save} />}
    </div>
  );
}

/* ---- Kategori-detalj: egen skjerm for å velge butikker med søk + lagre ---- */
function CategoryDetail({ route, nav, toast }) {
  const c = CX();
  const cat = c.categories().find((k) => k.id === route.categoryId);
  const [sel, setSel] = React.useState(() => (cat ? [...(cat.partners || [])] : []));
  const [q, setQ] = React.useState("");
  if (!cat) return <div className="adm-screen"><Empty icon="grid" title="Fant ikke kategori" /></div>;
  const partners = c.PARTNERS;
  const ql = q.trim().toLowerCase();
  const shown = partners.filter((p) => !ql || p.name.toLowerCase().includes(ql));
  const toggle = (pid) => setSel((s) => s.includes(pid) ? s.filter((x) => x !== pid) : s.concat(pid));
  const back = () => nav.go("c-categories");
  const save = () => { c.categorySave({ ...cat, partners: sel }); toast("Butikker oppdatert"); back(); };
  const dirty = sel.length !== (cat.partners || []).length || sel.some((x) => !(cat.partners || []).includes(x));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kategorier", onClick: back }, { label: cat.name }]} />
      <PageHead icon={cat.icon} title={cat.name} sub="Velg hvilke butikker som skal ligge under denne kategorien i kundeappen."
        actions={<div style={{ display: "flex", gap: 10 }}><button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={!dirty} onClick={save}><Icon name="check" size={16} />Lagre butikker</button></div>} />

      <div className="adm-card adm-card--pad" style={{ maxWidth: 720 }}>
        <div className="adm-cellflex" style={{ gap: 12, marginBottom: 16 }}>
          <div className="adm-search" style={{ flex: 1 }}>
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk butikk…" />
            {q && <button className="adm-iconbtn" title="Tøm" onClick={() => setQ("")}><Icon name="x" size={15} /></button>}
          </div>
          <span className="adm-badge adm-badge--purple" style={{ whiteSpace: "nowrap" }}>{sel.length} valgt</span>
        </div>
        {shown.length === 0 ? <Empty icon="store" title="Ingen butikker" body="Ingen butikker matcher søket." /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {shown.map((p) => {
              const on = sel.includes(p.id);
              return (
                <button key={p.id} onClick={() => toggle(p.id)} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left", cursor: "pointer", padding: "12px 14px", borderRadius: 12, border: on ? "2px solid var(--ae-purple-600,#2A6272)" : "1px solid var(--ae-gray-200,#e2ddf0)", background: on ? "var(--ae-purple-100,#f2edfc)" : "#fff", font: "inherit" }}>
                  <span className="adm-head-ic" style={{ width: 36, height: 36, borderRadius: 10, opacity: on ? 1 : 0.7 }}><Icon name="store" size={16} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{p.name}</div><div className="t-sub">{p.cat || "—"}</div></div>
                  <span style={{ width: 24, height: 24, borderRadius: 999, display: "grid", placeItems: "center", background: on ? "var(--ae-purple-600,#2A6272)" : "var(--ae-gray-100,#efecf6)", color: on ? "#fff" : "transparent" }}><Icon name="check" size={14} /></span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function DeliveryPricing({ nav, toast }) {
  const c = CX();
  const [tiers, setTiers] = React.useState(() => c.deliveryTiers().map((t) => ({ ...t })));
  const [cfg, setCfg] = React.useState(() => ({ ...c.deliveryConfig() }));
  const [dirty, setDirty] = React.useState(false);
  const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const setTier = (id, patch) => { setTiers((ts) => ts.map((t) => t.id === id ? { ...t, ...patch } : t)); setDirty(true); };
  const setConf = (patch) => { setCfg((x) => ({ ...x, ...patch })); setDirty(true); };
  const save = () => {
    tiers.forEach((t) => c.deliveryTierSet(t.id, t));
    c.deliveryConfigSet(cfg);
    setDirty(false);
    toast && toast("Leveringspriser lagret — synkronisert til kunde- og kurérapp");
  };
  const activeTiers = tiers.filter((t) => t.active);
  const avgPrice = activeTiers.length ? Math.round(activeTiers.reduce((s, t) => s + t.price, 0) / activeTiers.length) : 0;
  const avgCourier = activeTiers.length ? Math.round(activeTiers.reduce((s, t) => s + t.courier, 0) / activeTiers.length) : 0;
  const avgMargin = avgPrice - avgCourier;

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Leveringspriser" }]} />
      <PageHead icon="truck" title="Leveringspriser" sub="Avstandsbaserte leveringstiers — hva kunden betaler og hva kuréren tjener per tier."
        actions={<button className="adm-btn adm-btn--primary" disabled={!dirty} style={!dirty ? { opacity: .55, cursor: "default" } : null} onClick={save}><Icon name="check" size={16} />Lagre priser</button>} />
      <ModeNote>Prisen kunden ser beregnes ut fra leveringsavstanden og tieret den treffer. <b>Kunde betaler</b> legges til ordren; <b>kurér får</b> utbetales til budet. Differansen er Ærends leveringsmargin.</ModeNote>

      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
        <Kpi icon="wallet" label="Snitt kundepris" value={c.kr(avgPrice)} />
        <Kpi icon="truck" label="Snitt kurér-betaling" value={c.kr(avgCourier)} />
        <Kpi icon="zap" label="Snitt margin per levering" value={c.kr(avgMargin)} variant={avgMargin >= 0 ? "good" : "bad"} />
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Prising per avstands-tier</h3>
        <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--ae-gray-500)" }}>Rediger kundepris og kurér-betaling for hvert tier. Slå av et tier for å stenge levering på den avstanden.</p>
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead><tr><th>Avstand</th><th className="num">Kunde betaler</th><th className="num">Kurér får</th><th className="num">Margin</th><th>Aktiv</th></tr></thead>
            <tbody>
              {tiers.map((t) => {
                const margin = t.price - t.courier;
                return (
                  <tr key={t.id} style={t.active ? null : { opacity: .5 }}>
                    <td className="t-strong">{t.label}</td>
                    <td className="num">
                      <div className="adm-inputwrap" style={{ maxWidth: 120, marginLeft: "auto" }}>
                        <input className="adm-input" inputMode="numeric" value={t.price} onChange={(e) => setTier(t.id, { price: num(e.target.value) })} />
                        <span className="suf">kr</span>
                      </div>
                    </td>
                    <td className="num">
                      <div className="adm-inputwrap" style={{ maxWidth: 120, marginLeft: "auto" }}>
                        <input className="adm-input" inputMode="numeric" value={t.courier} onChange={(e) => setTier(t.id, { courier: num(e.target.value) })} />
                        <span className="suf">kr</span>
                      </div>
                    </td>
                    <td className="num t-num" style={{ fontWeight: 700, color: margin >= 0 ? "var(--ae-success,#1f8a5b)" : "var(--ae-danger,#d9534f)" }}>{margin >= 0 ? "+" : ""}{c.kr(margin)}</td>
                    <td><span className="dr-toggle" data-on={t.active} onClick={() => setTier(t.id, { active: !t.active })} style={{ cursor: "pointer" }}></span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-card adm-card--pad">
        <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Generelle leveringsregler</h3>
        <div className="adm-form-grid">
          <Field label="Gratis levering over" hint="Ordre over dette beløpet får gratis levering for kunden.">
            <div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={cfg.freeOver} onChange={(e) => setConf({ freeOver: num(e.target.value) })} /><span className="suf">kr</span></div>
          </Field>
          <Field label="Fast grunngebyr" hint="Legges til alle leveringer i tillegg til tier-prisen.">
            <div className="adm-inputwrap"><input className="adm-input" inputMode="numeric" value={cfg.baseFee} onChange={(e) => setConf({ baseFee: num(e.target.value) })} /><span className="suf">kr</span></div>
          </Field>
        </div>
        <ModeNote>Ved gratis levering dekker Ærend kurér-betalingen for tieret. Tips går alltid 100 % til kuréren og påvirker ikke marginen.</ModeNote>
      </div>
    </div>
  );
}

/* ---- small helpers ---- */
function ToggleRow({ label, sub, on, toast }) {
  const [v, setV] = React.useState(on);
  return (
    <label className="adm-liste-row" style={{ cursor: "pointer" }}>
      <div style={{ flex: 1 }}><div className="adm-label">{label}</div>{sub && <div className="t-sub">{sub}</div>}</div>
      <Toggle on={v} onClick={() => { setV(!v); toast && toast(label + (v ? " av" : " på")); }} />
    </label>
  );
}
function DefRow({ k, v, last }) {
  return <div className="adm-defrow" style={last ? { borderBottom: "none" } : {}}><span className="adm-muted" style={{ fontSize: 13.5 }}>{k}</span><span style={{ fontWeight: 800, fontSize: 13.5 }}>{v}</span></div>;
}

/* ============ PUSH-VARSLER (kommersiell — til Ærend Customer-appen) ============ */
const C_PUSH_TARGETS = [
  { id: "home",     label: "Hjem",                 icon: "grid",    group: "Oppdag", hint: "Kundeforsiden med tilbud og butikker" },
  { id: "offers",   label: "Tilbud & fremheving",  icon: "tag",     group: "Oppdag", hint: "Fremhevede hero-tilbud på forsiden" },
  { id: "swipe",    label: "Ærend Swipe",          icon: "layers",  group: "Oppdag", hint: "Sveip-feeden med dagens tilbud" },
  { id: "category", label: "Kategori",             icon: "box",     group: "Oppdag", hint: "En valgt produktkategori", needsCategory: true },
  { id: "store",    label: "Butikk",               icon: "store",   group: "Handle", hint: "En valgt butikks side", needsStore: true },
  { id: "cart",     label: "Handlekurv",           icon: "cart",    group: "Handle", hint: "Kundens handlekurv" },
  { id: "orders",   label: "Mine ordrer",          icon: "receipt", group: "Konto",  hint: "Ordrehistorikk og leveringsstatus" },
  { id: "profile",  label: "Profil",               icon: "user",    group: "Konto",  hint: "Kundens profil og innstillinger" },
];
const C_PUSH_GROUPS = ["Oppdag", "Handle", "Konto"];
const cTargetById = (id) => C_PUSH_TARGETS.find((t) => t.id === id);
const C_PUSH_CATEGORIES = ["Meieri", "Kolonial", "Frukt & grønt", "Ferskvare", "Drikke", "Nigiri", "Bowls", "Reseptfritt"];

const C_PUSH_LOG_SEED = [
  { id: "cp1", title: "Kveldens tilbud er her 🍕", body: "2 for 1 på alle pizzaer hos Fyllingsdalen Pizza — kun i kveld.", target: "offers", audience: "Alle kunder", recipients: 4820, status: "sent", when: "I dag · 16:30", openRate: 0.38 },
  { id: "cp2", title: "Fersk sushi levert hjem 🍣", body: "Nye tilbud i Ærend Swipe — sveip og spar på favorittene dine.", target: "swipe", audience: "Sentrum", recipients: 1940, status: "sent", when: "I går · 11:10", openRate: 0.44 },
  { id: "cp3", title: "Velkommen tilbake 💜", body: "Vi har samlet de beste tilbudene i nærheten av deg.", target: "home", audience: "Nye kunder", recipients: 486, status: "scheduled", when: "I morgen · 10:00", openRate: null },
];

function CPushStatusBadge({ status }) {
  if (status === "sent") return <Badge status="active" label="Sendt" />;
  if (status === "scheduled") return <Badge status="pending" label="Planlagt" />;
  return <Badge status="inactive" label="Utkast" />;
}

function CPushPreview({ title, body, image, target }) {
  const tgt = cTargetById(target);
  return (
    <div className="adm-pushprev">
      <div className="ph">
        <div className="ph-time">9:41</div>
        <div className="ph-wm">torsdag 2. juli</div>
        <div className="adm-push-banner">
          <span className="ico" style={{ backgroundImage: "url(assets/aerend-mark.svg)" }}></span>
          <div className="bd">
            <div className="hd"><span className="ap">ÆREND</span><span className="tm">nå</span></div>
            <div className="ti">{title || "Varseltittel vises her"}</div>
            <div className="bo">{body || "Meldingsteksten til kunden vises her."}</div>
            {image && <div className="im" style={{ backgroundImage: `url(${image})` }}></div>}
          </div>
        </div>
        <div className="adm-push-deep">
          <Icon name="navigation" size={13} />
          <span>Trykk åpner <strong>{tgt ? tgt.label : "Hjem"}</strong></span>
        </div>
      </div>
    </div>
  );
}

function CommercialPush({ nav, toast }) {
  const c = CX();
  const zones = c.ZONES.filter((z) => !z.master);
  const [log, setLog] = React.useState(C_PUSH_LOG_SEED);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [image, setImage] = React.useState(null);
  const [target, setTarget] = React.useState("offers");
  const [store, setStore] = React.useState(c.PARTNERS[0].name);
  const [category, setCategory] = React.useState(C_PUSH_CATEGORIES[0]);
  const [aud, setAud] = React.useState("all"); // all | zone | vip | new
  const [zoneId, setZoneId] = React.useState(zones[0] ? zones[0].id : "");
  const [when, setWhen] = React.useState("now");
  const [schedAt, setSchedAt] = React.useState("");
  const fileRef = React.useRef(null);
  const tgt = cTargetById(target);

  const perZone = (zid) => Math.max(320, c.CUSTOMERS.filter((x) => x.zone === zid).length * 680);
  const recipients = aud === "all" ? 4820 : aud === "zone" ? perZone(zoneId) : aud === "vip" ? 312 : 486;
  const audienceLabel = aud === "all" ? "Alle kunder" : aud === "zone" ? c.zoneName(zoneId) : aud === "vip" ? "VIP-kunder" : "Nye kunder";

  const onFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setImage(r.result); r.readAsDataURL(f); };
  const reset = () => { setTitle(""); setBody(""); setImage(null); };
  const publish = () => {
    if (!title.trim()) { toast("Skriv en tittel først"); return; }
    if (when === "schedule" && !schedAt) { toast("Velg tidspunkt for planlagt sending"); return; }
    const rec = { id: "cp" + Date.now(), title: title.trim(), body: body.trim(), image, target, audience: audienceLabel, recipients, status: when === "schedule" ? "scheduled" : "sent", when: when === "schedule" ? cFormatSched(schedAt) : "Akkurat nå", openRate: null };
    setLog((l) => [rec, ...l]);
    toast(when === "schedule" ? "Varsel planlagt ✓" : `Varsel sendt til ${recipients.toLocaleString("nb-NO")} kunder ✓`);
    reset();
  };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Push-varsler" }]} />
      <PageHead icon="bell" title="Push-varsler" sub="Komponér og publisér push-varsler til kundene i Ærend-appen. Velg målgruppe og hvilken seksjon som åpnes når varselet trykkes." />

      <div className="adm-push-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Innhold</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Tittel" hint={`${title.length}/65 tegn · vises i fet skrift øverst i varselet`}>
                <input className="adm-input" maxLength={65} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="F.eks. Kveldens tilbud er her 🍕" />
              </Field>
              <Field label="Melding" hint={`${body.length}/140 tegn`}>
                <textarea className="adm-textarea" maxLength={140} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Kort, engasjerende tekst som forklarer hvorfor kunden bør åpne appen."></textarea>
              </Field>
              <Field label="Bilde (valgfritt)" hint="Vises som rikt varsel på låseskjermen. 16:9 anbefales.">
                <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
                {image ? (
                  <div className="adm-push-imgrow">
                    <span className="thumb" style={{ backgroundImage: `url(${image})` }}></span>
                    <div className="meta"><div className="t-strong" style={{ fontSize: 13 }}>Bilde lagt til</div><div className="t-sub">Vises i varselet</div></div>
                    <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => fileRef.current.click()}><Icon name="refresh" size={14} />Bytt</button>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => setImage(null)}><Icon name="x" size={14} />Fjern</button>
                  </div>
                ) : (
                  <button className="adm-push-drop" onClick={() => fileRef.current.click()}><Icon name="camera" size={18} /><span>Last opp bilde</span></button>
                )}
              </Field>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Åpne i appen</h3>
            <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 16px", lineHeight: 1.5 }}>Velg hvilken seksjon som åpnes når kunden trykker på varselet.</p>
            {C_PUSH_GROUPS.map((g) => (
              <div key={g} style={{ marginBottom: 16 }}>
                <div className="adm-push-grouplbl">{g}</div>
                <div className="adm-push-targets">
                  {C_PUSH_TARGETS.filter((t) => t.group === g).map((t) => (
                    <button key={t.id} className={"adm-push-target" + (target === t.id ? " is-on" : "")} onClick={() => setTarget(t.id)}>
                      <span className="ic"><Icon name={t.icon} size={17} /></span>
                      <span className="tx"><span className="lb">{t.label}</span><span className="hn">{t.hint}</span></span>
                      <span className="rd"></span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {tgt && tgt.needsStore && (
              <Field label="Hvilken butikk?" hint="Varselet åpner denne butikken direkte.">
                <select className="adm-select" value={store} onChange={(e) => setStore(e.target.value)}>{c.PARTNERS.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
              </Field>
            )}
            {tgt && tgt.needsCategory && (
              <Field label="Hvilken kategori?" hint="Varselet åpner denne kategorien direkte.">
                <select className="adm-select" value={category} onChange={(e) => setCategory(e.target.value)}>{C_PUSH_CATEGORIES.map((k) => <option key={k} value={k}>{k}</option>)}</select>
              </Field>
            )}
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Målgruppe & levering</h3>
            <Field label="Hvem skal motta varselet?">
              <div className="adm-seg" style={{ display: "flex", flexWrap: "wrap" }}>
                {[["all", "Alle kunder"], ["zone", "Etter sone"], ["vip", "VIP-kunder"], ["new", "Nye kunder"]].map(([k, l]) => (
                  <button key={k} className={aud === k ? "on" : ""} onClick={() => setAud(k)}>{l}</button>
                ))}
              </div>
            </Field>
            {aud === "zone" && (
              <div style={{ marginTop: 14 }}>
                <Field label="Sone">
                  <select className="adm-select" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>{zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select>
                </Field>
              </div>
            )}
            <div className="adm-divider-h"></div>
            <Field label="Når skal det sendes?">
              <div className="adm-seg">
                {[["now", "Send nå"], ["schedule", "Planlegg"]].map(([k, l]) => (
                  <button key={k} className={when === k ? "on" : ""} onClick={() => setWhen(k)}>{l}</button>
                ))}
              </div>
            </Field>
            {when === "schedule" && (
              <Field label="Tidspunkt" full>
                <input className="adm-input" type="datetime-local" value={schedAt} onChange={(e) => setSchedAt(e.target.value)} />
              </Field>
            )}
          </div>
        </div>

        <div className="adm-push-side">
          <CPushPreview title={title} body={body} image={image} target={target} />
          <div className="adm-card adm-card--pad" style={{ marginTop: 16 }}>
            <div className="adm-push-summary">
              <div className="row"><span className="adm-muted"><Icon name="user" size={14} />Mottakere</span><span className="v">{recipients.toLocaleString("nb-NO")}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="pin" size={14} />Målgruppe</span><span className="v">{audienceLabel}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="navigation" size={14} />Åpner</span><span className="v">{tgt ? tgt.label : "Hjem"}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="clock" size={14} />Levering</span><span className="v">{when === "schedule" ? (schedAt ? cFormatSched(schedAt) : "Ikke valgt") : "Umiddelbart"}</span></div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
              <button className="adm-btn adm-btn--primary" style={{ width: "100%" }} onClick={publish}><Icon name="send" size={16} />{when === "schedule" ? "Planlegg varsel" : "Send varsel nå"}</button>
              <button className="adm-btn adm-btn--soft" style={{ width: "100%" }} onClick={() => toast("Testvarsel sendt til din enhet")}><Icon name="bell" size={15} />Send testvarsel til meg</button>
            </div>
          </div>
        </div>
      </div>

      <h3 className="adm-section-title" style={{ margin: "30px 0 14px" }}>Sendte & planlagte varsler</h3>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Varsel</th><th>Målgruppe</th><th>Åpner</th><th>Status</th><th>Tidspunkt</th><th className="num">Åpningsrate</th></tr></thead>
          <tbody>
            {log.map((p) => {
              const pt = cTargetById(p.target);
              return (
                <tr key={p.id}>
                  <td style={{ maxWidth: 340 }}>
                    <div className="adm-cellflex">
                      {p.image && <span className="adm-push-logthumb" style={{ backgroundImage: `url(${p.image})` }}></span>}
                      <div><div className="t-strong">{p.title}</div><div className="t-sub" style={{ whiteSpace: "normal" }}>{p.body}</div></div>
                    </div>
                  </td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.audience}<div className="t-sub">{p.recipients.toLocaleString("nb-NO")} mottakere</div></td>
                  <td><span className="adm-push-tchip"><Icon name={pt ? pt.icon : "grid"} size={13} />{pt ? pt.label : "Hjem"}</span></td>
                  <td><CPushStatusBadge status={p.status} /></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.when}</td>
                  <td className="num t-num">{p.openRate != null ? Math.round(p.openRate * 100) + " %" : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function cFormatSched(v) {
  try { const d = new Date(v); return d.toLocaleDateString("nb-NO", { day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return v; }
}

Object.assign(window, { CommercialDashboard, CourierMgmt, CourierDetail, CourierForm, PartnerMgmt, PartnerForm, CustomerMgmt, CommercialOrders, CommercialFinance, GeoFencing, AccessControl, CommercialPush, OffersMgmt, CFeaturedEdit, CSwipeAdd, FeedMgmt, AIControl, CategoryMgmt, CategoryDetail, DeliveryPricing });
