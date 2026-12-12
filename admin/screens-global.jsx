/* Ærend Dugnad Admin — campaign dashboard + global areas
   (Sesonger, Økonomi/Utbetalingskø/Settlements, Gebyr & fordeling, Donasjoner). */

const gStyles = {
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 },
  grid5: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 },
};

/* sample orders for a campaign — full buyer detail for export + fulfillment */
function campOrders(c, limit) {
  if (c.orders === 0) return [];
  const first = ["Didrik", "Sofie", "Mayank", "Jonas", "Emma", "Henrik", "Geir", "Kari", "Nina", "Tom", "Per", "Ola", "Mette", "Ingrid", "Lars", "Anne", "Ole", "Maria", "Erik", "Hanne", "Bjorn", "Linn", "Stein", "Tone"];
  const last = ["Eide", "Aas", "Chandra", "Berg", "Lie", "Vik", "Tveit", "Strand", "Ek", "Solberg", "Nyhus", "Dahl", "Moen", "Vang", "Lund", "Rod", "Haug", "Sand", "Brekke", "Holm"];
  const streets = ["Fanaveien", "Nesttunbrekka", "Storetveitvegen", "Sædalsveien", "Hardangervegen", "Birkelundsbakken", "Landåssvingen", "Fjøsangerveien"];
  const posts = ["5221 Nesttun", "5232 Paradis", "5096 Bergen", "5239 Rådal", "5151 Straumsgrend"];
  const pays = ["Vipps", "Vipps", "Vipps", "Kort", "Vipps", "Faktura"];
  const prods = window.ADM.productsOf(c.id);
  const n = Math.min(c.orders, limit || c.orders);
  const out = [];
  for (let i = 0; i < n; i++) {
    const fn = first[i % first.length], ln = last[(i * 3 + 1) % last.length];
    const name = fn + " " + ln;
    const prod = prods[i % Math.max(prods.length, 1)] || { name: "Grillkasse", price: 400 };
    const qty = i % 4 === 0 ? 2 : 1;
    const delivery = i % 5 === 1 || i % 5 === 3;
    out.push({
      id: "AE-" + (3200 + c.id * 10 + i),
      name,
      email: (fn + "." + ln).toLowerCase() + "@gmail.com",
      phone: "+47 " + (900 + (i * 13) % 99) + " " + String(10 + (i * 7) % 89) + " " + String(100 + (i * 17) % 899),
      pay: pays[i % pays.length],
      product: prod.name + (qty > 1 ? " ×" + qty : ""),
      total: prod.price * qty,
      fulfil: delivery ? "levering" : "henting",
      address: delivery ? streets[i % streets.length] + " " + (2 + (i * 7) % 80) + ", " + posts[i % posts.length] : c.place,
      placed: ["i dag 09:1" + (i % 10), "i går 14:2" + (i % 10), (2 + (i % 9)) + " dgr siden"][i % 3],
    });
  }
  return out;
}

/* ============ KAMPANJE-DASHBOARD ============ */
function CampaignDashboard({ campId, initialView, nav, toast }) {
  const c = window.ADM.campaignById(campId);
  const org = window.ADM.orgById(c.org);
  const team = c.team ? window.ADM.teamOf(c.org, c.team) : null;
  const [status, setStatus] = React.useState(c.status);
  const [view, setView] = React.useState(initialView || "dashboard");
  const orders = campOrders(c, 6);
  const steps = [["draft", "Utkast"], ["active", "Aktiv"], ["ended", "Avsluttet"], ["fulfilled", "Levert"]];
  const stIdx = steps.findIndex((s) => s[0] === status);

  const crumbs = [
    { label: "Organisasjoner", onClick: nav.openOrgs },
    { label: org.name, onClick: () => nav.openOrg(org.id) },
  ];
  if (team) crumbs.push({ label: team.name, onClick: () => nav.openTeam(org.id, team.id) });
  crumbs.push({ label: c.name });

  const advance = () => {
    if (status === "draft") { setStatus("active"); toast("Kampanjen er aktivert"); }
    else if (status === "active") { setStatus("ended"); toast("Kampanjen er avsluttet"); }
    else if (status === "ended") { setStatus("fulfilled"); toast("Kampanjen er markert levert"); }
  };
  const advLabel = status === "draft" ? "Aktiver" : status === "active" ? "Avslutt" : status === "ended" ? "Marker levert" : null;
  const advIcon = status === "draft" ? "power" : status === "active" ? "flag" : "check";

  return (
    <div className="adm-screen">
      <Crumbs items={crumbs} />
      <div className="adm-wshead">
        <div className="adm-head-ic" style={{ width: 56, height: 56, borderRadius: 17 }}><Icon name="flag" size={25} /></div>
        <div className="meta">
          <h1>{c.name}</h1>
          <div className="loc"><span><Badge status={status} /></span><span className="t-mono" style={{ color: "var(--ae-purple-700)" }}>ærend.no/{c.slug}</span><span><Icon name="pin" size={13} />{c.place}</span></div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer CSV")}><Icon name="receipt" size={15} />CSV</button>
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer XLSX")}><Icon name="receipt" size={15} />XLSX</button>
          <button className="adm-btn adm-btn--dark" onClick={() => nav.openCampaignEdit(c.id)}><Icon name="edit" size={15} />Rediger</button>
        </div>
      </div>

      <div className="adm-seg" style={{ marginBottom: 20 }}>
        <button className={view === "dashboard" ? "on" : ""} onClick={() => setView("dashboard")}>Dashboard</button>
        <button className={view === "orders" ? "on" : ""} onClick={() => setView("orders")}>Ordrer</button>
        <button className={view === "products" ? "on" : ""} onClick={() => setView("products")}>Produkter</button>
      </div>

      {view === "dashboard" ? <>
        {/* Lifecycle */}
        <div className="adm-card adm-card--pad" style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div className="adm-life">
            {steps.map(([k, l], i) => (
              <React.Fragment key={k}>
                {i > 0 && <span className={"adm-life-line" + (i <= stIdx ? " done" : "")}></span>}
                <span className={"adm-life-step" + (i < stIdx ? " done" : i === stIdx ? " current" : "")}>
                  <span className="dot">{i < stIdx ? <Icon name="check" size={13} /> : i + 1}</span>{l}
                </span>
              </React.Fragment>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
            {(status === "ended" || status === "fulfilled") && <button className="adm-btn adm-btn--ghost" onClick={() => nav.go("g-finance")}><Icon name="wallet" size={16} />Til betalingsinformasjon</button>}
            {advLabel && <button className="adm-btn adm-btn--primary" onClick={advance}><Icon name={advIcon} size={16} />{advLabel}</button>}
            {!advLabel && <span className="adm-badge adm-badge--green"><Icon name="check" size={13} />Fullført syklus</span>}
          </div>
        </div>

        {/* KPIs */}
        <div className="adm-kpis" style={{ ...gStyles.grid5, marginBottom: 18 }}>
          <Kpi icon="receipt" label="Ordrer betalt" value={c.orders} />
          <Kpi icon="coins" label="Brutto" value={window.ADM.kr(c.gross)} variant="money" />
          <Kpi icon="truck" label="Leverandør-kost" value={window.ADM.kr(c.supplierCost)} delta={c.supplier} />
          <Kpi icon="shield" label="Klubbandel" value={window.ADM.kr(c.clubShare)} />
          <Kpi icon="sparkle" label="Ærend-margin" value={window.ADM.kr(c.margin)} variant="accent" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <div className="adm-eyebrow">Innsamlingsmål</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-0.02em" }}>{window.ADM.kr(c.goal)}</div>
            <div className="adm-goal" style={{ margin: "14px 0 8px" }}><span style={{ width: Math.min(100, Math.round(c.raised / c.goal * 100)) + "%" }}></span></div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-success)" }}>{window.ADM.kr(c.raised)} samlet · {Math.round(c.raised / c.goal * 100)}% av mål</div>
            <div className="adm-divider-h"></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Leverandør</span><span style={{ fontWeight: 700 }}>{c.supplier}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Salgsvindu</span><span style={{ fontWeight: 700 }}>{c.salesStart} – {c.salesEnd}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Distribusjon</span><span style={{ fontWeight: 700 }}>{c.dist}</span></div>
            </div>
          </div>

          <div className="adm-tablewrap">
            <div className="adm-tabletop"><h3 className="adm-section-title">Ordrer</h3>
              <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setView("orders")}>Se alle {c.orders} ordrer<Icon name="chevRight" size={15} /></button></div>
            {orders.length === 0 ? <div className="adm-empty" style={{ padding: "40px 24px" }}><div className="ic"><Icon name="receipt" size={26} /></div><h3>Ingen ordrer enda</h3><p>Ordrer dukker opp her når kampanjen er aktiv og salget starter.</p></div>
              : <table className="adm-table">
                  <thead><tr><th>Ordre #</th><th>Kunde</th><th>Lev.</th><th>Betaling</th><th className="num">Total</th><th>Plassert</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="is-click" onClick={() => setView("orders")}>
                        <td className="t-mono">{o.id}</td>
                        <td><div className="adm-cellflex"><Avatar name={o.name} size={32} /><span className="t-strong" style={{ fontSize: 13.5 }}>{o.name}</span></div></td>
                        <td><span className={"adm-badge adm-badge--" + (o.fulfil === "levering" ? "purple" : "gray")} style={{ padding: "2px 9px" }}>{o.fulfil === "levering" ? "Levering" : "Henting"}</span></td>
                        <td><span className="adm-badge adm-badge--purple" style={{ padding: "2px 9px" }}>{o.pay}</span></td>
                        <td className="num t-num">{window.ADM.kr(o.total)}</td>
                        <td className="adm-muted" style={{ fontSize: 13 }}>{o.placed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>}
          </div>
        </div>
      </> : view === "orders" ? <CampaignOrders c={c} toast={toast} /> : <CampaignProducts c={c} nav={nav} toast={toast} />}
    </div>
  );
}

function CampaignProducts({ c, nav, toast }) {
  const prods = window.ADM.productsOf(c.id);
  if (prods.length === 0) return <Empty icon="box" title="Ingen produkter enda" body="Legg til produkter for denne kampanjen — navn, innhold, pris, leverandør-kost og bilder."
    action={<button className="adm-btn adm-btn--primary" onClick={() => nav.openProductEdit(c.id, null)}><Icon name="plus" size={16} />Legg til produkt</button>} />;
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop"><h3 className="adm-section-title">Produkter — {c.name}</h3>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openProductEdit(c.id, null)}><Icon name="plus" size={15} />Legg til produkt</button></div>
      <table className="adm-table">
        <thead><tr><th>Produkt</th><th className="num">Pris</th><th className="num">Produsent</th><th className="num">Lag</th><th className="num">Ærend</th><th>Lager</th><th>Aktiv</th><th></th></tr></thead>
        <tbody>
          {prods.map((p) => (
            <tr key={p.id}>
              <td><div className="t-strong">{p.name}</div><div className="t-sub">{p.desc} · {p.supplier}</div></td>
              <td className="num t-num">{window.ADM.kr(p.price)}</td>
              <td className="num adm-muted">{window.ADM.kr(p.producer)}</td>
              <td className="num t-money">{window.ADM.kr(p.teamShare)}</td>
              <td className="num t-num" style={{ color: "var(--ae-purple-700)" }}>{window.ADM.kr(p.aerendShare)}</td>
              <td>{p.soldOut ? <Badge status="soldout" /> : p.stock == null ? <span className="adm-muted" style={{ fontSize: 13 }}>Ubegrenset</span> : <span className="t-num">{p.stock}</span>}</td>
              <td><Badge status={p.active ? "active" : "inactive"} label={p.active ? "Ja" : "Nei"} /></td>
              <td><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => nav.openProductEdit(c.id, p.id)}>Rediger</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ padding: "14px 20px", borderTop: "1px solid var(--ae-gray-100)", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>
        Salgsprisen fordeles per produkt i tre andeler: produsent, lag og Ærend. Ingen fast prosent på klubb-, lag- eller kampanjenivå.
      </div>
    </div>
  );
}

/* Full ordreoversikt for én kampanje — navn, beløp, betaling, e-post, adresse
   og henting/levering. Eksporterbar for oss og for utsending til laget. */
function CampaignOrders({ c, toast }) {
  const all = campOrders(c);
  const [q, setQ] = React.useState("");
  const [seg, setSeg] = React.useState("all"); // all | henting | levering
  const needle = q.trim().toLowerCase();
  const rows = all.filter((o) =>
    (seg === "all" || o.fulfil === seg) &&
    (!needle || o.name.toLowerCase().includes(needle) || o.email.toLowerCase().includes(needle) || o.id.toLowerCase().includes(needle) || o.address.toLowerCase().includes(needle)));
  const pickup = all.filter((o) => o.fulfil === "henting").length;
  const deliver = all.filter((o) => o.fulfil === "levering").length;
  const brutto = c.gross;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div>
        <div>Full kjøperoversikt for <strong>{c.name}</strong> — navn, kontakt, adresse og henting/levering. Eksportér og send til laget før distribusjon <strong>{c.dist}</strong>.</div></div>

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <Kpi icon="receipt" label="Betalte ordrer" value={c.orders} />
        <Kpi icon="box" label="Til henting" value={pickup} />
        <Kpi icon="truck" label="Til levering" value={deliver} />
        <Kpi icon="coins" label="Brutto" value={window.ADM.kr(brutto)} variant="money" />
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
          <div className="adm-search" style={{ width: 280 }}><Icon name="search" size={16} /><input placeholder="Søk navn, e-post, adresse…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="adm-seg">
            {[["all", "Alle"], ["henting", "Henting"], ["levering", "Levering"]].map(([k, l]) => (
              <button key={k} className={seg === k ? "on" : ""} onClick={() => setSeg(k)}>{l}</button>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Eksporterer " + rows.length + " ordrer til CSV")}><Icon name="receipt" size={15} />CSV</button>
            <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Eksporterer " + rows.length + " ordrer til XLSX")}><Icon name="receipt" size={15} />XLSX</button>
            <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => toast("Sendte ordreliste til laget · " + rows.length + " ordrer")}><Icon name="share" size={15} />Send til laget</button>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="adm-table" style={{ minWidth: 1080 }}>
            <thead><tr><th>Ordre #</th><th>Kunde</th><th>Kontakt</th><th>Vare</th><th>Levering</th><th>Adresse</th><th>Betaling</th><th>Plassert</th><th className="num">Total</th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td className="t-mono">{o.id}</td>
                  <td><div className="adm-cellflex"><Avatar name={o.name} size={32} /><span className="t-strong" style={{ fontSize: 13.5 }}>{o.name}</span></div></td>
                  <td><div className="t-strong" style={{ fontSize: 12.5 }}>{o.email}</div><div className="t-sub t-mono">{o.phone}</div></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{o.product}</td>
                  <td><span className={"adm-badge adm-badge--" + (o.fulfil === "levering" ? "purple" : "gray")} style={{ padding: "2px 9px" }}>{o.fulfil === "levering" ? "Levering" : "Henting"}</span></td>
                  <td className="adm-muted" style={{ fontSize: 12.5, maxWidth: 200 }}>{o.address}</td>
                  <td><span className="adm-badge adm-badge--purple" style={{ padding: "2px 9px" }}>{o.pay}</span></td>
                  <td className="adm-muted" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{o.placed}</td>
                  <td className="num t-money" style={{ whiteSpace: "nowrap", fontSize: 14 }}>{window.ADM.kr(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div style={{ padding: "30px 22px", textAlign: "center", color: "var(--ae-gray-500)", fontSize: 13.5 }}>Ingen ordrer matcher filteret.</div>}
        <div style={{ padding: "13px 20px", borderTop: "1px solid var(--ae-gray-100)", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>
          Viser {rows.length} av {c.orders} ordrer · {pickup} til henting · {deliver} til levering
        </div>
      </div>
    </div>
  );
}

/* ============ GLOBAL: SESONGER ============ */
function GlobalSeasons({ toast }) {
  const [adding, setAdding] = React.useState(false);
  const [editing, setEditing] = React.useState(null);
  const season = window.ADM.SEASONS.find((s) => s.status === "active");
  const rows = window.ADM.STANDINGS.map((r, i) => ({ ...r, pos: i + 1 }));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Sesonger" }]} />
      <PageHead icon="trophy" title="Sesonger" sub="Sesongkadens, premiepott og premiesone for topplistene. Lagene konkurrerer på sesongpoeng."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => setAdding(true)}><Icon name="plus" size={16} />Ny sesong</button>} />

      <div className="adm-tablewrap" style={{ marginBottom: 18 }}>
        <table className="adm-table">
          <thead><tr><th>Etikett</th><th>Organisasjon</th><th>Periode</th><th className="num">Premie</th><th>Premiesone</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {window.ADM.SEASONS.map((s) => (
              <tr key={s.id}>
                <td className="t-strong">{s.label}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{s.org === "all" ? "Alle klubber (global)" : (window.ADM.orgById(s.org) || {}).name}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{s.period}</td>
                <td className="num t-num">{window.ADM.kr(s.prize)}</td>
                <td><span className="adm-badge adm-badge--green" style={{ padding: "2px 9px" }}>Topp {s.zone}</span></td>
                <td><Badge status={s.status} /></td>
                <td><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEditing(s)}>Rediger</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Tabellstilling — {season.label}</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, fontWeight: 700, color: "var(--ae-success)" }}>Premiesone: topp {season.zone} lag</span></div>
        <table className="adm-table">
          <thead><tr><th>#</th><th>Lag</th><th>Organisasjon</th><th className="num">Ordrer</th><th className="num">Sesongpoeng</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.pos} className={r.pos <= season.zone ? "prize-zone" : ""}>
                <td><span className={"adm-rank" + (r.pos <= 3 ? " r" + r.pos : "")}>{r.pos}</span></td>
                <td className="t-strong">{r.team}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{r.org}</td>
                <td className="num t-num">{r.orders}</td>
                <td className="num t-num">{r.pts.toLocaleString("nb-NO")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding && <SeasonForm onClose={() => setAdding(false)} onSave={() => { setAdding(false); toast("Sesong lagret"); }} />}
      {editing && <SeasonForm season={editing} onClose={() => setEditing(null)} onSave={() => { setEditing(null); toast("Sesong oppdatert"); }} />}
    </div>
  );
}

function SeasonForm({ org, season, onClose, onSave }) {
  const [f, setF] = React.useState(season
    ? { label: season.label, start: "2026-01-01", end: "2026-06-30", prize: season.prize, zone: season.zone, goal: season.goalPts, status: season.status }
    : { label: "", start: "2026-01-01", end: "2026-06-30", prize: 5000, zone: 2, goal: 4000, status: "draft" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={season ? "Rediger sesong" : "Ny sesong"} icon="trophy" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />Lagre sesong</button></>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="adm-banner info"><div className="ic"><Icon name="shield" size={16} /></div><div>Intern sesong for <b>{org ? org.name : "organisasjonen"}</b> — kun lagene i denne organisasjonen konkurrerer.</div></div>
        <Field label="Etikett" hint="F.eks. «Vår 2026»."><input className="adm-input" placeholder="Vår 2026" value={f.label} onChange={set("label")} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Starter"><input className="adm-input" type="date" value={f.start} onChange={set("start")} /></Field>
          <Field label="Slutter"><input className="adm-input" type="date" value={f.end} onChange={set("end")} /></Field>
        </div>
        <Field label="Status" hint="Kun én aktiv sesong per organisasjon.">
          <select className="adm-select" value={f.status} onChange={set("status")}>
            <option value="draft">Utkast</option><option value="active">Aktiv</option><option value="ended">Avsluttet</option>
          </select></Field>
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "10px 13px", background: "var(--ae-gray-50)", borderRadius: 12 }}>
          <Icon name="gift" size={15} style={{ color: "var(--ae-purple-600)", flexShrink: 0 }} />
          <div className="adm-muted" style={{ fontSize: 12.5 }}>Premier og premiesone settes opp i premie-modulen etter at sesongen er opprettet.</div>
        </div>
      </div>
    </Modal>
  );
}

/* ============ GLOBAL: ØKONOMI & UTBETALINGER ============ */
const FIN_MONTHS = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
function GlobalFinance({ nav, toast }) {
  const [tab, setTab] = React.useState("queue");
  const [month, setMonth] = React.useState("all");
  const [year, setYear] = React.useState("all");
  const years = Array.from(new Set(window.ADM.SETTLEMENTS.concat(window.ADM.PAYOUTS).map((x) => (x.period || "").slice(0, 4)).filter(Boolean))).sort().reverse();
  const periodActive = year !== "all" || month !== "all";
  const periodLabel = periodActive
    ? ((month !== "all" ? FIN_MONTHS[parseInt(month, 10) - 1].charAt(0).toUpperCase() + FIN_MONTHS[parseInt(month, 10) - 1].slice(1) + " " : "") + (year !== "all" ? year : "alle år"))
    : "all historikk";
  const tabs = [
    { id: "queue", label: "Utbetalingskø", icon: "wallet", count: window.ADM.PAYOUTS.filter((p) => p.status === "pending").length },
    { id: "settlements", label: "Settlements", icon: "receipt" },
    { id: "fees", label: "Gebyr & fordeling", icon: "settings" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Økonomi & utbetalinger" }]} />
      <PageHead icon="wallet" title="Økonomi & utbetalinger" sub="Settlements, manuell utbetalingskø og redigerbar gebyr-/fordelingskonfig — på tvers av alle organisasjoner."
        actions={<button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer månedsslutt-CSV · " + periodLabel)}><Icon name="receipt" size={16} />Månedsslutt CSV<span style={{ marginLeft: 8, fontSize: 11.5, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-50, #f4f1fd)", padding: "2px 8px", borderRadius: 7 }}>{periodLabel}</span></button>} />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === "queue" && <PayoutQueue toast={toast} month={month} year={year} setMonth={setMonth} setYear={setYear} years={years} periodActive={periodActive} periodLabel={periodLabel} />}
      {tab === "settlements" && <SettlementsTable nav={nav} toast={toast} month={month} year={year} setMonth={setMonth} setYear={setYear} years={years} periodActive={periodActive} periodLabel={periodLabel} />}
      {tab === "fees" && <FeeConfig toast={toast} />}
    </div>
  );
}

function PayoutQueue({ toast, month, year, setMonth, setYear, years, periodActive }) {
  const [rows, setRows] = React.useState(window.ADM.PAYOUTS);
  const [stream, setStream] = React.useState("donasjon");
  const [cat, setCat] = React.useState("organisasjon"); // kun for kampanje
  const [detail, setDetail] = React.useState(null);
  const [editGroup, setEditGroup] = React.useState(null);
  const [correctLine, setCorrectLine] = React.useState(null);
  const kr = window.ADM.kr;

  const MONTHS = FIN_MONTHS;
  const inPeriod = (p) => (year === "all" || (p.period || "").slice(0, 4) === year) && (month === "all" || (p.period || "").slice(5, 7) === month);

  const markPaid = (id) => { setRows((r) => r.map((p) => p.id === id ? { ...p, status: "paid", date: "i dag", by: "Super Admin" } : p)); toast("Markert utbetalt"); };
  const markGroup = (g) => { setRows((r) => r.map((p) => p.account === g.account && p.stream === g.stream && p.category === g.category && p.status === "pending" ? { ...p, status: "paid", date: "i dag", by: "Super Admin" } : p)); toast("Hele gruppen markert utbetalt"); };
  const applyPayoutEdits = (updates, alsoPay) => {
    setRows((r) => r.map((p) => {
      if (updates[p.id] == null) return p;
      const np = { ...p, amount: updates[p.id] };
      if (alsoPay) { np.status = "paid"; np.date = "i dag"; np.by = "Super Admin"; }
      return np;
    }));
    toast(alsoPay ? "Fordeling lagret · markert utbetalt" : "Fordeling oppdatert");
    setEditGroup(null);
  };
  // Korriger en allerede utbetalt linje (feilregistrert beløp) — status forblir utbetalt, men beløpet oppdateres og linjen merkes korrigert.
  const applyCorrection = (updates) => {
    setRows((r) => r.map((p) => updates[p.id] == null ? p : { ...p, amount: updates[p.id], by: "Super Admin", corrected: true }));
    toast("Utbetaling korrigert");
    setCorrectLine(null);
    setDetail(null);
  };

  // Ventende kø = nåtid → IKKE periodefiltrert (køen viser alltid det som skal betales nå).
  // Periodefilteret styrer historikk-loggen lenger ned.
  const visible = rows.filter((p) => p.status === "pending" && p.stream === stream && (stream !== "kampanje" || p.category === cat));
  const total = visible.reduce((a, p) => a + p.amount, 0);
  const groups = {};
  visible.forEach((p) => { const k = p.account + "·" + p.category; (groups[k] = groups[k] || { account: p.account, recipient: p.recipient, org: p.org, stream: p.stream, category: p.category, lines: [] }).lines.push(p); });

  // counts for the stream tabs (ventende — uavhengig av periode)
  const streamCount = (s, c) => rows.filter((p) => p.status === "pending" && p.stream === s && (s !== "kampanje" || !c || p.category === c)).length;
  const isSupplier = stream === "kampanje" && cat === "leverandør";
  // Historikk-logg: respekterer strøm/kategori + periode
  const paidRows = rows.filter((p) => p.status === "paid" && p.stream === stream && (stream !== "kampanje" || p.category === cat) && inPeriod(p));
  const paidTotal = paidRows.reduce((a, p) => a + p.amount, 0);
  const hasAnyPaid = rows.some((p) => p.status === "paid");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* inntektsstrøm-velger + periode-filter */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div className="adm-seg adm-seg--lg">
          {[["donasjon", "Donasjoner", "heart"], ["kampanje", "Kampanjer", "flag"]].map(([k, l, ic]) => (
            <button key={k} className={stream === k ? "on" : ""} onClick={() => setStream(k)}>
              <Icon name={ic} size={15} />{l}
              <span className="adm-seg-count">{streamCount(k)}</span>
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)", marginRight: 2 }}>Historikk:</span>
          <Icon name="calendar" size={15} style={{ color: "var(--ae-gray-500)" }} />
          <select className="adm-select" style={{ width: 158 }} value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Alle måneder</option>
            {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
          </select>
          <select className="adm-select" style={{ width: 100 }} value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="all">Alle år</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          {periodActive && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Nullstill</button>}
        </div>
      </div>

      {/* kategori-velger (kun kampanje) */}
      {stream === "kampanje" && (
        <div className="adm-seg" style={{ alignSelf: "flex-start", marginTop: -6 }}>
          {[["organisasjon", "Til organisasjon", "shield"], ["leverandør", "Til leverandør", "box"]].map(([k, l, ic]) => (
            <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>
              <Icon name={ic} size={14} />{l}
              <span className="adm-seg-count">{streamCount("kampanje", k)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="adm-kpis" style={gStyles.grid3}>
        <Kpi icon="wallet" label="Venter på utbetaling" value={kr(total)} variant="accent" delta={visible.length + (visible.length === 1 ? " linje" : " linjer") + " · " + Object.keys(groups).length + " mottakere"} />
        <Kpi icon="check" label={periodActive ? "Utbetalt (valgt periode)" : "Utbetalt (historikk)"} value={kr(paidTotal)} variant="money" delta={paidRows.length + (paidRows.length === 1 ? " linje" : " linjer")} />
        <Kpi icon={isSupplier ? "box" : "receipt"} label={isSupplier ? "Leverandører" : "Mottakerkontoer"} value={Object.keys(groups).length} />
      </div>

      {visible.length === 0 ? <Empty icon="check" title="Køen er tom" body="Ingen ventende utbetalinger i denne strømmen. Nye linjer dukker opp ved neste settlement." />
        : <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {Object.values(groups).map((g) => {
              const gTotal = g.lines.reduce((a, p) => a + p.amount, 0);
              const single = g.lines.length === 1;
              const gOrg = window.ADM.ORGS.find((o) => o.name === g.org);
              return (
                <div key={g.account + g.category} className="adm-card" style={{ overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 18px" }}>
                    {isSupplier || !gOrg
                      ? <div className="adm-head-ic" style={{ width: 42, height: 42, borderRadius: 13, background: isSupplier ? "rgba(201,138,26,.14)" : "var(--ae-shiny-purple)", color: isSupplier ? "var(--ae-warning)" : "#fff", boxShadow: "none", flexShrink: 0 }}><Icon name={isSupplier ? "box" : "wallet"} size={19} /></div>
                      : <Crest org={gOrg} size={42} radius="13px" />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="t-strong" style={{ fontSize: 15.5, letterSpacing: "-.01em" }}>{g.recipient}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 4, flexWrap: "wrap" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "var(--ae-gray-600, #6a6580)", background: "var(--ae-gray-50)", padding: "2px 9px", borderRadius: 7 }}><Icon name="wallet" size={11} /><span style={{ fontVariantNumeric: "tabular-nums" }}>{g.account}</span></span>
                        {g.org && g.org !== "Leverandør" && <span className="t-sub">{g.org}</span>}
                      </div>
                    </div>
                    {single && <div style={{ textAlign: "right", marginRight: 6, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: isSupplier ? "var(--ae-warning)" : "var(--ae-purple-700)", background: isSupplier ? "rgba(201,138,26,.1)" : "var(--ae-purple-50, #f4f1fd)", padding: "5px 11px", borderRadius: 8, whiteSpace: "nowrap" }}><Icon name={stream === "donasjon" ? "heart" : isSupplier ? "box" : "flag"} size={12} />{g.lines[0].ref}</span>
                      <span className="t-sub t-mono" style={{ fontSize: 11 }}>{g.lines[0].id}</span>
                    </div>}
                    <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                      <div className="t-money" style={{ fontSize: 17 }}>{kr(gTotal)}</div>
                      {!single && <div className="t-sub">{g.lines.length} linjer</div>}
                    </div>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ flexShrink: 0 }} onClick={() => setEditGroup(g)}><Icon name="edit" size={15} />Rediger</button>
                    <button className="adm-btn adm-btn--success adm-btn--sm" style={{ flexShrink: 0 }} onClick={() => markGroup(g)}><Icon name="check" size={15} />Marker utbetalt</button>
                  </div>
                  {!single && (
                    <div style={{ borderTop: "1px solid var(--ae-gray-100)", background: "#fbfafe" }}>
                      {g.lines.map((p) => (
                        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 18px 11px 71px", borderTop: "1px solid #f0eff5" }}>
                          <div style={{ flex: 1, minWidth: 0 }}><span className="t-strong" style={{ fontSize: 13.5 }}>{p.ref}</span> <span className="t-sub t-mono" style={{ marginLeft: 6 }}>{p.id}</span></div>
                          <div className="t-num" style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{kr(p.amount)}</div>
                          <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ flexShrink: 0 }} onClick={() => markPaid(p.id)}>Marker utbetalt</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>}

      {hasAnyPaid && (
        <div className="adm-tablewrap" style={{ marginTop: 6 }}>
          <div className="adm-tabletop">
            <h3 className="adm-section-title">Utbetalt — logg</h3>
            <span className="adm-pill" style={{ marginLeft: 10, fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-50, #f4f1fd)", padding: "3px 10px", borderRadius: 8 }}>
              {periodActive ? ((month !== "all" ? MONTHS[parseInt(month, 10) - 1].charAt(0).toUpperCase() + MONTHS[parseInt(month, 10) - 1].slice(1) + " " : "") + (year !== "all" ? year : "alle år")) : "All historikk"}
            </span>
            {paidRows.length > 0 && <span className="t-sub" style={{ marginLeft: "auto" }}>{paidRows.length} {paidRows.length === 1 ? "linje" : "linjer"} · {kr(paidTotal)}</span>}
          </div>
          {paidRows.length === 0
            ? <div style={{ padding: "34px 18px", textAlign: "center" }}>
                <div className="adm-muted" style={{ fontSize: 13.5 }}>Ingen utbetalinger i valgt periode for denne strømmen.</div>
                <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 12 }} onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Vis all historikk</button>
              </div>
            : <table className="adm-table">
                <thead><tr><th>Referanse</th><th>Mottaker</th><th className="num">Beløp</th><th>Dato</th><th>Av</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {paidRows.map((p) => (
                    <tr key={p.id} className="is-click" onClick={() => setDetail(p)}>
                      <td><div className="t-strong" style={{ fontSize: 13.5 }}>{p.ref}</div><div className="t-sub t-mono">{p.id}</div></td>
                      <td className="adm-muted" style={{ fontSize: 13 }}>{p.recipient}</td>
                      <td className="num t-num">{kr(p.amount)}</td>
                      <td className="adm-muted" style={{ fontSize: 13 }}>{p.date}</td>
                      <td className="adm-muted" style={{ fontSize: 13 }}>{p.by}{p.corrected && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 7, fontSize: 10.5, fontWeight: 700, letterSpacing: ".02em", textTransform: "uppercase", color: "var(--ae-warning)", background: "rgba(201,138,26,.12)", padding: "2px 7px", borderRadius: 6 }}><Icon name="edit" size={10} />Korrigert</span>}</td>
                      <td><Badge status="paid" /></td>
                      <td style={{ textAlign: "right" }}><Icon name="chevRight" size={16} className="chev" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>}
        </div>
      )}
      {detail && <PayoutDetail p={detail} onClose={() => setDetail(null)} toast={toast} onEdit={(row) => { setDetail(null); setCorrectLine(row); }} />}
      {editGroup && <PayoutEditor g={editGroup} onClose={() => setEditGroup(null)} onApply={applyPayoutEdits} />}
      {correctLine && <PayoutEditor mode="correct" g={{ recipient: correctLine.recipient, account: correctLine.account, stream: correctLine.stream, category: correctLine.category, lines: [correctLine] }} onClose={() => setCorrectLine(null)} onApply={(updates) => applyCorrection(updates)} />}
    </div>
  );
}

/* Detalj-modal for én utbetalingslinje (logg) */
function PayoutDetail({ p, onClose, toast, onEdit }) {
  const kr = window.ADM.kr;
  const MONTHS = FIN_MONTHS;
  const periodLabel = p.period ? ((MONTHS[parseInt(p.period.slice(5, 7), 10) - 1] || "").charAt(0).toUpperCase() + (MONTHS[parseInt(p.period.slice(5, 7), 10) - 1] || "").slice(1) + " " + p.period.slice(0, 4)) : "—";
  const streamLabel = p.stream === "donasjon" ? "Fast støtte (donasjon)" : (p.category === "leverandør" ? "Kampanje → leverandør" : "Kampanje → organisasjon");
  const org = window.ADM.ORGS.find((o) => o.name === p.org);
  const Row = ({ label, value, mono, strong }) => value == null || value === "" ? null : (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "11px 0", borderTop: "1px solid var(--ae-gray-100)" }}>
      <span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 13.5, fontWeight: strong ? 800 : 600, color: strong ? "var(--ae-success)" : "var(--ae-ink)", fontFamily: mono ? "var(--ae-font-mono)" : "inherit", textAlign: "right" }}>{value}</span>
    </div>
  );
  return (
    <Modal title="Utbetalingsdetaljer" icon="wallet" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Lukk</button>
        {onEdit && <button className="adm-btn adm-btn--ghost" onClick={() => onEdit(p)}><Icon name="edit" size={16} />Rediger / korriger</button>}
        <button className="adm-btn adm-btn--primary" onClick={() => toast("Laster ned kvittering · " + p.id)}><Icon name="download" size={16} />Last ned kvittering</button></>}>
      <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 16 }}>
        {org ? <Crest org={org} size={48} radius="13px" /> : <div className="adm-head-ic" style={{ width: 48, height: 48, borderRadius: 13, background: "var(--ae-shiny-purple)", color: "#fff", boxShadow: "none" }}><Icon name={p.category === "leverandør" ? "box" : "wallet"} size={21} /></div>}
        <div style={{ minWidth: 0 }}>
          <div className="t-strong" style={{ fontSize: 17, letterSpacing: "-.01em" }}>{p.recipient}</div>
          <div className="t-sub" style={{ marginTop: 2 }}>{p.ref}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div className="t-money" style={{ fontSize: 20 }}>{kr(p.amount)}</div>
          <span className="adm-badge adm-badge--green" style={{ marginTop: 4 }}><Icon name="check" size={13} />Utbetalt</span>
        </div>
      </div>
      <Row label="Beløp" value={kr(p.amount)} strong />
      <Row label="Mottaker" value={p.recipient} />
      <Row label="Kontonummer" value={p.account} mono />
      <Row label="Inntektsstrøm" value={streamLabel} />
      <Row label="Periode" value={periodLabel} />
      <Row label="Referanse" value={p.ref} />
      <Row label="Linje-ID" value={p.id} mono />
      <Row label="Utbetalt dato" value={p.date} />
      <Row label="Utført av" value={p.by} />
      {p.corrected && <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 14, padding: "10px 13px", background: "rgba(201,138,26,.1)", borderRadius: 12 }}><Icon name="edit" size={15} style={{ color: "var(--ae-warning)", flexShrink: 0 }} /><span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ae-warning)" }}>Beløpet er korrigert i ettertid.</span></div>}
    </Modal>
  );
}

/* Rediger fordeling + beløp på ventende utbetalinger (donasjon / organisasjon / leverandør) */
function PayoutEditor({ g, onClose, onApply, mode }) {
  const correcting = mode === "correct";
  const kr = window.ADM.kr;
  const curPct = (window.ADM.FEE_VERSIONS.find((v) => v.current) || {}).donationFeePct || 7;
  const buildModel = (p) => {
    if (p.stream === "donasjon") { const pct = curPct; return { kind: "donasjon", brutto: Math.round(p.amount / (1 - pct / 100)), pct }; }
    if (p.category === "leverandør") return { kind: "lev", varekost: p.amount };
    const m = /#(\d+)/.exec(p.ref || "");
    const s = m ? window.ADM.SETTLEMENTS.find((x) => x.id === "S-" + m[1]) : null;
    if (s) return { kind: "org", brutto: s.gross, varekost: s.supplier, margin: s.margin };
    return { kind: "org", brutto: p.amount, varekost: 0, margin: 0 };
  };
  const [models, setModels] = React.useState(() => { const o = {}; g.lines.forEach((p) => { o[p.id] = buildModel(p); }); return o; });
  const [note, setNote] = React.useState("");
  const num = (v) => Math.max(0, Math.round(Number(v) || 0));
  const payoutOf = (mod) => mod.kind === "donasjon" ? num(mod.brutto * (1 - num(mod.pct) / 100)) : mod.kind === "lev" ? num(mod.varekost) : Math.max(0, num(mod.brutto) - num(mod.varekost) - num(mod.margin));
  const setField = (id, k, v) => setModels((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));
  const updates = {}; g.lines.forEach((p) => { updates[p.id] = payoutOf(models[p.id]); });
  const total = g.lines.reduce((a, p) => a + updates[p.id], 0);
  const overspent = g.lines.some((p) => { const m = models[p.id]; return m.kind === "org" && (num(m.varekost) + num(m.margin)) > num(m.brutto); });

  const NF = ({ label, val, onChange, suffix, accent }) => (
    <div style={{ flex: "1 1 160px", minWidth: 160 }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".03em", textTransform: "uppercase", color: "var(--ae-gray-500)", marginBottom: 5 }}>{label}</div>
      <div className="adm-input-pre">
        <input className="adm-input" style={{ border: "none", color: accent ? "var(--ae-success)" : "var(--ae-ink)", fontWeight: accent ? 800 : 600 }} type="number" value={val} onChange={(e) => onChange(num(e.target.value))} />
        {suffix && <span className="pre" style={{ borderLeft: "1.5px solid var(--ae-gray-100)" }}>{suffix}</span>}
      </div>
    </div>
  );
  const RO = ({ label, val, accent }) => (
    <div style={{ flex: "1 1 160px", minWidth: 160 }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".03em", textTransform: "uppercase", color: "var(--ae-gray-500)", marginBottom: 5 }}>{label}</div>
      <div style={{ height: 44, display: "flex", alignItems: "center", padding: "0 14px", borderRadius: 11, background: accent ? "var(--ae-purple-50, #f4f1fd)" : "var(--ae-gray-50)", fontWeight: 800, fontSize: 14.5, color: accent ? "var(--ae-success)" : "var(--ae-ink)", fontVariantNumeric: "tabular-nums" }}>{val}</div>
    </div>
  );

  return (
    <Modal title={correcting ? "Korriger utbetaling" : "Rediger fordeling & beløp"} icon="edit" onClose={onClose}
      foot={correcting ? <>
        <button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
        <button className={"adm-btn adm-btn--primary" + (overspent ? " is-disabled" : "")} onClick={() => !overspent && onApply(updates)}><Icon name="check" size={16} />Lagre korrigering</button>
      </> : <>
        <button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
        <button className={"adm-btn adm-btn--ghost" + (overspent ? " is-disabled" : "")} onClick={() => !overspent && onApply(updates, false)}><Icon name="check" size={16} />Lagre fordeling</button>
        <button className={"adm-btn adm-btn--success" + (overspent ? " is-disabled" : "")} onClick={() => !overspent && onApply(updates, true)}><Icon name="wallet" size={16} />Lagre og marker utbetalt</button>
      </>}>
      <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14, padding: "12px 14px", background: correcting ? "rgba(201,138,26,.1)" : "var(--ae-gray-50)", borderRadius: 13 }}>
        <Icon name={correcting ? "edit" : "info"} size={16} style={{ color: correcting ? "var(--ae-warning)" : "var(--ae-purple-600)", flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: correcting ? "var(--ae-warning)" : "var(--ae-gray-600, #5a5470)", lineHeight: 1.45 }}>{correcting ? "Denne utbetalingen er allerede gjennomført. Korriger beløpet hvis det ble registrert feil — linjen merkes som korrigert i loggen." : "Korriger fordeling og beløp før du betaler. Utbetalt beløp beregnes automatisk fra tallene du setter."}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div className="t-strong" style={{ fontSize: 16 }}>{g.recipient}</div>
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ae-gray-500)", fontFamily: "var(--ae-font-mono)", background: "var(--ae-gray-50)", padding: "2px 9px", borderRadius: 7 }}>{g.account}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {g.lines.map((p) => {
          const mod = models[p.id];
          const pay = updates[p.id];
          return (
            <div key={p.id} style={{ border: "1.5px solid var(--ae-gray-100)", borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 13 }}>
                <span className="t-strong" style={{ fontSize: 14 }}>{p.ref}</span>
                <span className="t-sub t-mono">{p.id}</span>
              </div>
              {mod.kind === "donasjon" && (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <NF label="Brutto støtte" val={mod.brutto} onChange={(v) => setField(p.id, "brutto", v)} suffix="kr" />
                  <NF label="Ærend honorar" val={mod.pct} onChange={(v) => setField(p.id, "pct", v)} suffix="%" />
                  <RO label="Honorar" val={kr(Math.max(0, num(mod.brutto) - pay))} />
                  <RO label="Utbetales til klubb" val={kr(pay)} accent />
                </div>
              )}
              {mod.kind === "org" && (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <NF label="Brutto" val={mod.brutto} onChange={(v) => setField(p.id, "brutto", v)} suffix="kr" />
                  <NF label="Varekost (leverandør)" val={mod.varekost} onChange={(v) => setField(p.id, "varekost", v)} suffix="kr" />
                  <NF label="Ærend-margin" val={mod.margin} onChange={(v) => setField(p.id, "margin", v)} suffix="kr" />
                  <RO label="Netto til lag" val={kr(pay)} accent />
                </div>
              )}
              {mod.kind === "lev" && (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <NF label="Varekost" val={mod.varekost} onChange={(v) => setField(p.id, "varekost", v)} suffix="kr" />
                  <RO label="Utbetales til leverandør" val={kr(pay)} accent />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {overspent && <div className="adm-banner" style={{ marginTop: 14, padding: "10px 13px", background: "rgba(220,64,64,.1)", color: "var(--ae-error)" }}><div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.4)" }}><Icon name="info" size={15} /></div><div style={{ fontSize: 12.5 }}>Varekost + margin kan ikke overstige brutto.</div></div>}

      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".03em", textTransform: "uppercase", color: "var(--ae-gray-500)", marginBottom: 6 }}>Begrunnelse for korrigering <span style={{ textTransform: "none", fontWeight: 600 }}>(valgfritt)</span></div>
        <textarea className="adm-textarea" placeholder="F.eks. justert varekost etter ny faktura fra leverandør …" value={note} onChange={(e) => setNote(e.target.value)}></textarea>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, padding: "13px 16px", background: "var(--ae-purple-50, #f4f1fd)", borderRadius: 13 }}>
        <span style={{ fontWeight: 700, fontSize: 13.5, color: "var(--ae-purple-700)" }}>Sum til utbetaling</span>
        <span className="t-money" style={{ fontSize: 19 }}>{kr(total)}</span>
      </div>
    </Modal>
  );
}

function SettlementsTable({ nav, toast, month, year, setMonth, setYear, years, periodActive, periodLabel }) {
  const inPeriod = (s) => (year === "all" || (s.period || "").slice(0, 4) === year) && (month === "all" || (s.period || "").slice(5, 7) === month);
  const rows = window.ADM.SETTLEMENTS.filter(inPeriod);
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
        <h3 className="adm-section-title">Settlements per kampanje</h3>
        <span className="adm-pill" style={{ fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-50, #f4f1fd)", padding: "3px 10px", borderRadius: 8 }}>{periodActive ? periodLabel : "All historikk"}</span>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Icon name="calendar" size={15} style={{ color: "var(--ae-gray-500)" }} />
          <select className="adm-select adm-select--sm" style={{ width: 158, height: 38 }} value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Alle måneder</option>
            {FIN_MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
          </select>
          <select className="adm-select adm-select--sm" style={{ width: 100, height: 38 }} value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="all">Alle år</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          {periodActive && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Nullstill</button>}
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Eksporterer " + rows.length + " settlements · " + (periodActive ? periodLabel : "all historikk"))}><Icon name="receipt" size={15} />Eksport</button>
        </div>
      </div>
      {rows.length === 0
        ? <div style={{ padding: "40px 18px", textAlign: "center" }}>
            <div className="adm-muted" style={{ fontSize: 13.5 }}>Ingen settlements i valgt periode.</div>
            <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 12 }} onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Vis all historikk</button>
          </div>
        : <div style={{ overflowX: "auto" }}>
            <table className="adm-table">
              <thead><tr><th>ID</th><th>Kampanje</th><th>Organisasjon</th><th className="num">Brutto</th><th className="num">Leverandør</th><th className="num">Overskudd</th><th className="num">Netto til lag</th><th className="num">Ærend-margin</th><th>Periode</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {rows.map((s) => {
                  const camp = s.campId != null ? window.ADM.campaignById(s.campId) : null;
                  return (
                  <tr key={s.id} className={camp ? "is-click" : ""} onClick={camp ? () => nav.openCampaign(camp.id) : undefined}>
                    <td className="t-mono" style={{ whiteSpace: "nowrap" }}>{s.id}</td>
                    <td className="t-strong" style={{ whiteSpace: "nowrap" }}>{s.camp}</td>
                    <td className="adm-muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{s.org}</td>
                    <td className="num t-num">{window.ADM.kr(s.gross)}</td>
                    <td className="num adm-muted">−{window.ADM.kr(s.supplier)}</td>
                    <td className="num t-num">{window.ADM.kr(s.surplus)}</td>
                    <td className="num t-money">{window.ADM.kr(s.net)}</td>
                    <td className="num adm-muted">{window.ADM.kr(s.margin)}</td>
                    <td className="adm-muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{s.date}</td>
                    <td><Badge status={s.status} /></td>
                    <td>{camp && <Icon name="chevRight" size={16} className="chev" />}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>}
    </div>
  );
}

/* Gebyr & fordeling — REDIGERBART, versjonert */
function FeeConfig({ toast }) {
  const cur = window.ADM.FEE_VERSIONS.find((v) => v.current);
  const [f, setF] = React.useState({ txnPct: cur.txnPct, platformPct: cur.platformPct, minFeeOre: cur.minFeeOre, donationPoints: cur.donationPoints, donationFeePct: cur.donationFeePct, clubPctDefault: cur.clubPctDefault, from: "2026-07-01" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
      <div className="adm-card adm-card--pad">
        <div className="adm-section-head">
          <h3 className="adm-section-title">Gjeldende konfig</h3>
          <span className="adm-badge adm-badge--green"><Icon name="check" size={13} />v{cur.v} · gjelder fra {cur.from}</span>
        </div>
        <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
          <div>Endringer lagres som en ny, datostemplet versjon. Historikk bevares og gamle oppgjør røres ikke. Ingen app-restart.</div></div>
        <fieldset className="adm-fieldset" style={{ marginBottom: 16 }}>
          <legend>Gebyr</legend>
          <div className="adm-form-grid">
            <Field label="Transaksjonsgebyr %"><input className="adm-input" type="number" step="0.1" value={f.txnPct} onChange={set("txnPct")} /></Field>
            <Field label="Plattform-/driftsgebyr %"><input className="adm-input" type="number" step="0.1" value={f.platformPct} onChange={set("platformPct")} /></Field>
            <Field label="Minimumsgebyr (øre)"><input className="adm-input" type="number" value={f.minFeeOre} onChange={set("minFeeOre")} /></Field>
            <Field label="Donasjonshonorar %" hint=" Trekkes av fast støtte før utbetaling til klubb."><input className="adm-input" type="number" step="0.1" value={f.donationFeePct} onChange={set("donationFeePct")} /></Field>
            <Field label="Donasjons-poengbasis"><input className="adm-input" type="number" value={f.donationPoints} onChange={set("donationPoints")} /></Field>
          </div>
        </fieldset>
        <fieldset className="adm-fieldset" style={{ marginBottom: 18 }}>
          <legend>Versjon</legend>
          <div className="adm-form-grid">
            <Field label="Gjelder fra"><input className="adm-input" type="date" value={f.from} onChange={set("from")} /></Field>
          </div>
        </fieldset>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Tilbakestilt til gjeldende")}>Tilbakestill</button>
          <button className="adm-btn adm-btn--primary" onClick={() => toast("Lagret som v" + (cur.v + 1) + " · gjelder fra " + f.from)}><Icon name="check" size={16} />Lagre ny versjon</button>
        </div>
      </div>

      <div className="adm-card adm-card--pad">
        <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Versjonshistorikk</h3>
        {window.ADM.FEE_VERSIONS.map((v) => (
          <div key={v.v} className="adm-row" style={{ padding: "13px 0", alignItems: "flex-start" }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontFamily: "var(--ae-font-mono)", fontSize: 13.5, fontWeight: 800, letterSpacing: "-.01em", background: v.current ? "var(--ae-shiny-purple)" : "var(--ae-purple-100)", color: v.current ? "#fff" : "var(--ae-purple-700)" }}>v{v.v}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="t-strong" style={{ fontSize: 13.5 }}>Gjelder fra {v.from}</span>
                {v.current && <span className="adm-badge adm-badge--green" style={{ padding: "2px 8px" }}>Gjeldende</span>}
              </div>
              <div className="t-sub" style={{ marginTop: 3 }}>Txn {v.txnPct}% · plattform {v.platformPct}% · donasjon {v.donationFeePct}%</div>
              <div className="t-sub" style={{ marginTop: 1 }}>{v.by}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ GLOBAL: DONASJONER ============ */
/* Automatisk honorarmodell: Ærend trekker en fast % av ALT som kommer inn på
   fast støtte (uavhengig av giver og beløp), og betaler resten ut til klubben
   abonnementet støtter. Honorar og utbetaling beregnes løpende fra abonnementene
   og gjeldende donasjonshonorar-%. */
function donationEngine(pctOverride, monthsAgo, allTime) {
  const back = monthsAgo > 0 ? monthsAgo : 0;
  const cur = window.ADM.FEE_VERSIONS.find((v) => v.current);
  const pct = pctOverride != null ? pctOverride : cur.donationFeePct;
  const honorarOf = (amt) => Math.round((amt * pct) / 100);
  const subs = window.ADM.SUBSCRIBERS;
  // En giver var aktiv i en gitt måned bare hvis abonnementet allerede hadde startet
  // (s.months teller hvor mange måneder de har betalt fram til i dag).
  // allTime = akkumulert livstid: summer alle betalte måneder per giver.
  const incl = (s) => allTime ? s.months > 0 : (s.status === "active" && s.months > back);
  const mult = (s) => allTime ? s.months : 1;
  const active = subs.filter(incl);
  const grossMo = active.reduce((a, s) => a + s.amount * mult(s), 0);
  const honorarMo = active.reduce((a, s) => a + honorarOf(s.amount) * mult(s), 0);
  const netMo = grossMo - honorarMo;

  // Bygg klubb → lag → givere-tre (overskudd kun fra aktive trekk)
  const clubMap = {};
  subs.forEach((s) => {
    if (!clubMap[s.orgId]) clubMap[s.orgId] = { orgId: s.orgId, org: s.org, teamMap: {}, subs: 0, activeSubs: 0, gross: 0, honorar: 0 };
    const c = clubMap[s.orgId];
    if (!c.teamMap[s.team]) c.teamMap[s.team] = { team: s.team, account: s.account, subs: [], activeSubs: 0, gross: 0, honorar: 0 };
    const t = c.teamMap[s.team];
    t.subs.push(s);
    c.subs += 1;
    const on = incl(s);
    if (on) {
      const m = mult(s);
      const hon = honorarOf(s.amount) * m;
      t.activeSubs += 1; t.gross += s.amount * m; t.honorar += hon;
      c.activeSubs += 1; c.gross += s.amount * m; c.honorar += hon;
    }
  });
  const clubs = Object.values(clubMap)
    .filter((c) => c.activeSubs > 0)
    .map((c) => ({
      ...c, net: c.gross - c.honorar,
      teams: Object.values(c.teamMap).map((t) => ({ ...t, net: t.gross - t.honorar })).sort((a, b) => b.gross - a.gross),
    })).sort((a, b) => b.gross - a.gross);

  // Flat lag-liste for utbetaling (kun lag med aktive givere)
  const payouts = [];
  clubs.forEach((c) => c.teams.forEach((t) => { if (t.activeSubs > 0) payouts.push({ org: c.org, team: t.team, account: t.account, count: t.activeSubs, gross: t.gross, honorar: t.honorar, net: t.net }); }));

  return { pct, honorarOf, active, grossMo, honorarMo, netMo, clubs, payouts };
}

/* Felles periodevelger for donasjoner (brukes på oversikt + klubb + lag). */
function DonationPeriodBar({ pMonth, pYear, setPMonth, setPYear, isCurrent, isFuture, allTime, CUR_M, CUR_Y }) {
  return (
    <div className="adm-card adm-card--pad" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", marginBottom: 16, flexWrap: "wrap" }}>
      <Icon name="calendar" size={16} style={{ color: "var(--ae-purple-700)" }} />
      <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-midnight)" }}>Måned</span>
      <select className="adm-select" style={{ width: 150, height: 40 }} value={pMonth} onChange={(e) => setPMonth(e.target.value)}>
        <option value="all">Alle måneder</option>
        {FIN_MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
      </select>
      <select className="adm-select" style={{ width: 100, height: 40 }} value={pYear} onChange={(e) => setPYear(e.target.value)} disabled={allTime}>
        {["2026", "2025"].map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
      {allTime
        ? <span className="adm-badge adm-badge--purple" style={{ marginLeft: 4 }}><Icon name="coins" size={12} />Akkumulert · all historikk</span>
        : isCurrent
          ? <span className="adm-badge adm-badge--purple" style={{ marginLeft: 4 }}><Icon name="flag" size={12} />Inneværende månedsslutt</span>
          : isFuture
            ? <span className="adm-badge" style={{ marginLeft: 4, background: "var(--ae-gray-100)", color: "var(--ae-gray-500)" }}>Fremtidig periode</span>
            : <span className="adm-badge adm-badge--green" style={{ marginLeft: 4 }}><Icon name="check" size={12} />Historikk · utbetalt</span>}
      {!isCurrent && <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => { setPMonth(String(CUR_M).padStart(2, "0")); setPYear(String(CUR_Y)); }}><Icon name="x" size={14} />Til inneværende</button>}
    </div>
  );
}

function GlobalDonations({ sub, toast }) {
  const curPct = window.ADM.FEE_VERSIONS.find((v) => v.current).donationFeePct;
  const [pct, setPct] = React.useState(curPct);
  const [showEdit, setShowEdit] = React.useState(false);
  const [clubId, setClubId] = React.useState(null);
  const [teamName, setTeamName] = React.useState(null);
  // Periodefilter (måned + år). Inneværende månedsslutt = juli 2026.
  const CUR_Y = 2026, CUR_M = 7;
  const curIdx = CUR_Y * 12 + (CUR_M - 1);
  const [pMonth, setPMonth] = React.useState(String(CUR_M).padStart(2, "0"));
  const [pYear, setPYear] = React.useState(String(CUR_Y));
  const selIdx = parseInt(pYear, 10) * 12 + (parseInt(pMonth, 10) - 1);
  const monthsAgo = curIdx - selIdx;
  const allTime = pMonth === "all";
  const isCurrent = !allTime && monthsAgo === 0;
  const isFuture = !allTime && monthsAgo < 0;
  const periodLabel = allTime ? "Alle måneder · totalt" : (FIN_MONTHS[parseInt(pMonth, 10) - 1].charAt(0).toUpperCase() + FIN_MONTHS[parseInt(pMonth, 10) - 1].slice(1) + " " + pYear);
  const eng = donationEngine(pct, Math.max(0, monthsAgo), allTime);
  const tabs = [
    { id: "subscriptions", label: "Oversikt", icon: "flag" },
    { id: "payouts", label: "Utbetalinger", icon: "wallet", count: eng.payouts.length },
  ];
  const [tab, setTab] = React.useState(sub === "charges" ? "payouts" : (sub || "subscriptions"));
  React.useEffect(() => { if (sub) setTab(sub === "charges" ? "payouts" : sub); }, [sub]);
  const kr = window.ADM.kr;

  // Drill-in: egen seksjon for én klubb, og egen side for ett lag
  const selectedClub = clubId ? eng.clubs.find((c) => c.orgId === clubId) : null;
  const selectedTeam = selectedClub && teamName ? selectedClub.teams.find((t) => t.team === teamName) : null;
  const periodProps = { pMonth, pYear, setPMonth, setPYear, isCurrent, isFuture, allTime, periodLabel, monthsAgo: Math.max(0, monthsAgo), CUR_M, CUR_Y };
  if (selectedTeam) return <DonationTeamDetail club={selectedClub} team={selectedTeam} pct={eng.pct} honorarOf={eng.honorarOf} onBackClub={() => setTeamName(null)} onHome={() => { setTeamName(null); setClubId(null); }} toast={toast} periodProps={periodProps} />;
  if (selectedClub) return <DonationClubDetail club={selectedClub} pct={eng.pct} honorarOf={eng.honorarOf} onBack={() => setClubId(null)} onSelectTeam={setTeamName} toast={toast} periodProps={periodProps} />;

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Donasjoner" }]} />
      <PageHead icon="heart" title="Fast støtte (donasjoner)" sub="Ærend mottar hele beløpet automatisk — beholder honorar og betaler resten manuelt ut til lagene ved månedsslutt."
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={() => setShowEdit(true)}><Icon name="settings" size={16} />Rediger sats</button>
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer " + periodLabel + " · CSV")}><Icon name="receipt" size={16} />Eksport</button>
        </>} />

      <div className="adm-banner info" style={{ marginBottom: 16 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Slik fungerer det: Ærend mottar <strong>100%</strong> av donasjonene automatisk, beholder <strong>{eng.pct}%</strong> i honorar, og betaler manuelt ut de resterende <strong>{100 - eng.pct}%</strong> til hvert lag ved månedsslutt. Endre satsen med <strong>Rediger sats</strong> — lagres versjonert.</div></div>

      {/* Periodefilter — gjelder hele donasjonsbildet (nåværende + historikk) */}
      <DonationPeriodBar pMonth={pMonth} pYear={pYear} setPMonth={setPMonth} setPYear={setPYear} isCurrent={isCurrent} isFuture={isFuture} allTime={allTime} CUR_M={CUR_M} CUR_Y={CUR_Y} />

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="flag" label="Klubber med fast støtte" value={eng.clubs.length} />
        <Kpi icon="coins" label={"Inn til Ærend · " + periodLabel} value={kr(eng.grossMo)} />
        <Kpi icon="settings" label={"Ærend honorar (" + eng.pct + "%)"} value={kr(eng.honorarMo)} variant="money" />
        <Kpi icon="wallet" label={"Til utbetaling til lag (" + (100 - eng.pct) + "%)"} value={kr(eng.netMo)} variant="money" />
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === "subscriptions" && <DonationOverview eng={eng} toast={toast} onSelectClub={setClubId} periodLabel={periodLabel} isCurrent={isCurrent} isFuture={isFuture} allTime={allTime} />}
      {tab === "payouts" && <DonationPayouts eng={eng} toast={toast} periodLabel={periodLabel} isCurrent={isCurrent} isFuture={isFuture} allTime={allTime} />}

      {showEdit && <DonationFeeEditor pct={pct} onClose={() => setShowEdit(false)} onSave={(p) => { setPct(p); setShowEdit(false); toast("Ny honorar-sats lagret: " + p + "% · gjelder fra neste månedsslutt"); }} />}
    </div>
  );
}

/* Redigerbar honorar-sats — lagres som ny versjon (samme modell som Gebyr & fordeling). */
function DonationFeeEditor({ pct, onClose, onSave }) {
  const [val, setVal] = React.useState(String(pct));
  const n = parseFloat(val);
  const valid = !isNaN(n) && n >= 0 && n <= 100;
  const sample = 1000;
  return (
    <Modal title="Rediger honorar-sats" icon="settings" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" disabled={!valid} onClick={() => valid && onSave(n)}><Icon name="check" size={16} />Lagre ny versjon</button></>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div>
          <div>Prosenten Ærend beholder av fast støtte. Resten utbetales til laget. Endringen gjelder fra neste månedsslutt — gamle utbetalinger røres ikke.</div></div>
        <Field label="Ærend honorar %" hint="Trekkes av alt som kommer inn, uansett giver og beløp.">
          <input className="adm-input" type="number" step="0.5" min="0" max="100" value={val} onChange={(e) => setVal(e.target.value)} autoFocus /></Field>
        <div className="adm-card adm-card--pad" style={{ background: "var(--ae-purple-50, #f6f3fd)" }}>
          <div className="adm-eyebrow" style={{ marginBottom: 10 }}>Eksempel · 1 000 kr inn</div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
            <div><div className="t-sub">Ærend beholder</div><div className="t-num" style={{ color: "var(--ae-purple-700)", fontSize: 17, fontWeight: 700 }}>{valid ? window.ADM.kr(Math.round(sample * n / 100)) : "—"}</div></div>
            <div style={{ textAlign: "right" }}><div className="t-sub">Til laget ({valid ? (100 - n) : "—"}%)</div><div className="t-money" style={{ fontSize: 17, fontWeight: 700 }}>{valid ? window.ADM.kr(sample - Math.round(sample * n / 100)) : "—"}</div></div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* Oversikt — ren klubb-liste. Klikk en klubb → egen klubb-seksjon. */
function DonationOverview({ eng, toast, onSelectClub, periodLabel, isCurrent, isFuture, allTime }) {
  const kr = window.ADM.kr;
  const [q, setQ] = React.useState("");
  const cols = "minmax(0,1fr) 124px 116px 124px 34px";
  const num = { textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const eyebrow = { fontSize: 10.5, fontWeight: 700, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--ae-gray-500)" };
  const needle = q.trim().toLowerCase();
  const clubs = !needle ? eng.clubs : eng.clubs.filter((c) =>
    c.org.toLowerCase().includes(needle) ||
    c.teams.some((t) => t.team.toLowerCase().includes(needle) || t.subs.some((s) => s.name.toLowerCase().includes(needle))));
  if (isFuture) return <Empty icon="calendar" title="Fremtidig periode" body={"Ingen fast støtte er registrert for " + periodLabel + " enda. Velg inneværende eller en tidligere måned."} />;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="adm-tabletop" style={{ padding: "0 2px" }}>
        <h3 className="adm-section-title">Fast støtte per klubb</h3>
        <span className="adm-pill" style={{ marginLeft: 10, fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-50, #f4f1fd)", padding: "3px 10px", borderRadius: 8 }}>{periodLabel}{(!isCurrent && !allTime) ? " · utbetalt" : ""}</span>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk en klubb for å åpne klubbens egen oversikt</span>
      </div>
      <div className="adm-search" style={{ width: 340 }}>
        <Icon name="search" size={16} />
        <input placeholder="Søk klubb, lag eller giver…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="adm-card" style={{ overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "12px 22px", background: "#fbfafe", borderBottom: "1px solid #ececf0" }}>
          <div style={eyebrow}>Klubb</div>
          <div style={{ ...eyebrow, ...num }}>Brutto/mnd</div>
          <div style={{ ...eyebrow, ...num }}>Honorar ({eng.pct}%)</div>
          <div style={{ ...eyebrow, ...num }}>Netto/mnd</div>
          <div></div>
        </div>
        {clubs.length === 0 && (
          <div style={{ padding: "40px 22px", textAlign: "center", color: "var(--ae-gray-500)", fontSize: 13.5 }}>Ingen klubber matcher «{q}».</div>
        )}
        {clubs.map((c, ci) => {
          const org = window.ADM.orgById(c.orgId);
          return (
          <button key={c.orgId} className="adm-gridrow" onClick={() => onSelectClub(c.orgId)}
            style={{ width: "100%", display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "15px 22px", background: "#fff", border: "none", borderTop: ci > 0 ? "1px solid #f0eff5" : "none", cursor: "pointer", textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 13, minWidth: 0 }}>
              <Crest org={org} size={42} radius="13px" />
              <div style={{ minWidth: 0 }}>
                <div className="t-strong" style={{ fontSize: 15.5, letterSpacing: "-.01em" }}>{c.org}</div>
                <div className="t-sub" style={{ marginTop: 2 }}>{c.teams.filter((t) => t.activeSubs > 0).length} lag · {c.activeSubs} givere</div>
              </div>
            </div>
            <div className="t-num" style={{ ...num, fontSize: 14 }}>{kr(c.gross)}</div>
            <div className="t-num" style={{ ...num, fontSize: 14, color: "var(--ae-purple-700)" }}>−{kr(c.honorar)}</div>
            <div className="t-money" style={{ ...num, fontSize: 14 }}>{kr(c.net)}</div>
            <div style={{ display: "flex", justifyContent: "flex-end", color: "var(--ae-gray-400)" }}><Icon name="chevRight" size={17} className="chev" /></div>
          </button>
          );
        })}
      </div>
    </div>
  );
}

/* Klubb-seksjon — fokusert visning for ÉN klubb: lagene og giverne deres. */
function DonationClubDetail({ club, pct, honorarOf, onBack, onSelectTeam, toast, periodProps }) {
  const kr = window.ADM.kr;
  const cols = "minmax(0,1fr) 124px 116px 124px 34px";
  const num = { textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const eyebrow = { fontSize: 10.5, fontWeight: 700, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--ae-gray-500)" };
  const activeTeams = club.teams.filter((t) => t.activeSubs > 0).length;
  const pp = periodProps || {};
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Donasjoner", onClick: onBack }, { label: club.org }]} />
      <PageHead icon="flag" title={club.org} sub={"Fast støtte for " + club.org + " — lagene og giverne deres. Honorar " + pct + "% trekkes per giver."}
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={onBack}><Icon name="chevLeft" size={16} />Alle klubber</button>
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksport CSV · " + club.org + " · " + (pp.periodLabel || ""))}><Icon name="receipt" size={16} />Eksport</button>
        </>} />

      {periodProps && <DonationPeriodBar {...periodProps} />}
      {pp.isFuture && <Empty icon="calendar" title="Fremtidig periode" body={"Ingen fast støtte er registrert for " + pp.periodLabel + " enda. Velg inneværende eller en tidligere måned."} />}
      {!pp.isFuture && <>
      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="shield" label="Lag med fast støtte" value={activeTeams} />
        <Kpi icon="coins" label="Brutto / mnd" value={kr(club.gross)} />
        <Kpi icon="settings" label={"Ærend honorar (" + pct + "%)"} value={kr(club.honorar)} variant="money" />
        <Kpi icon="wallet" label="Netto til klubb / mnd" value={kr(club.net)} variant="money" />
      </div>

      <div className="adm-tabletop" style={{ padding: "0 2px", marginBottom: 12 }}>
        <h3 className="adm-section-title">Lag i {club.org}</h3>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk et lag for å åpne lagets side</span>
      </div>
      <div className="adm-card" style={{ overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "12px 22px", background: "#fbfafe", borderBottom: "1px solid #ececf0" }}>
          <div style={eyebrow}>Lag</div>
          <div style={{ ...eyebrow, ...num }}>Brutto/mnd</div>
          <div style={{ ...eyebrow, ...num }}>Honorar ({pct}%)</div>
          <div style={{ ...eyebrow, ...num }}>Netto/mnd</div>
          <div></div>
        </div>
        {club.teams.map((t, ti) => {
          const dormant = t.activeSubs === 0;
          const init = t.team.replace(/[^A-Za-z0-9]/g, "").replace(/[a-z]/g, "").slice(0, 3) || "LAG";
          return (
            <button key={t.team} onClick={() => onSelectTeam(t.team)}
              style={{ width: "100%", display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "14px 22px", background: "#fff", border: "none", borderTop: ti > 0 ? "1px solid #f0eff5" : "none", cursor: "pointer", textAlign: "left", opacity: dormant ? 0.6 : 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div className="adm-head-ic" style={{ width: 36, height: 36, borderRadius: 10, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0, fontSize: 12, fontWeight: 700 }}>{init}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="t-strong" style={{ fontSize: 14 }}>{t.team}</div>
                  <div className="t-sub">{t.account} · {t.activeSubs} aktive{t.subs > t.activeSubs ? " · " + (t.subs - t.activeSubs) + " pauset" : ""}</div>
                </div>
              </div>
              <div className="t-num" style={{ ...num, fontSize: 13.5 }}>{kr(t.gross)}</div>
              <div className="t-num" style={{ ...num, fontSize: 13.5, color: "var(--ae-purple-700)" }}>−{kr(t.honorar)}</div>
              <div className="t-money" style={{ ...num, fontSize: 13.5 }}>{kr(t.net)}</div>
              <div style={{ display: "flex", justifyContent: "flex-end", color: "var(--ae-gray-400)" }}><Icon name="chevRight" size={16} /></div>
            </button>
          );
        })}
      </div>
      </>}
    </div>
  );
}

/* Lag-side (donasjoner) — fokusert visning for ÉT lag: giverne deres. */
function DonationTeamDetail({ club, team: t, pct, honorarOf, onBackClub, onHome, toast, periodProps }) {
  const kr = window.ADM.kr;
  const init = t.team.replace(/[^A-Za-z0-9]/g, "").replace(/[a-z]/g, "").slice(0, 3) || "LAG";
  const pp = periodProps || {};
  const allTime = pp.allTime;
  const back = pp.monthsAgo || 0;
  const activeIn = (s) => allTime ? s.months > 0 : (s.status === "active" && s.months > back);
  const mult = (s) => allTime ? s.months : 1;
  const paused = t.subs.filter((s) => !activeIn(s)).length;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Donasjoner", onClick: onHome }, { label: club.org, onClick: onBackClub }, { label: t.team }]} />
      <div className="adm-wshead">
        <div className="adm-head-ic" style={{ width: 56, height: 56, borderRadius: 17 }}>{init}</div>
        <div className="meta">
          <h1>{t.team}</h1>
          <div className="loc"><span><Icon name="flag" size={13} />{club.org}</span><span className="t-mono">{t.account}</span><span>{t.activeSubs} aktive givere{paused ? " · " + paused + " pauset" : ""}</span></div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksport CSV · " + t.team)}><Icon name="receipt" size={15} />Eksport</button>
          <button className="adm-btn adm-btn--dark" onClick={onBackClub}><Icon name="chevLeft" size={15} />Til {club.org}</button>
        </div>
      </div>

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="heart" label="Aktive givere" value={t.activeSubs} />
        <Kpi icon="coins" label="Brutto / mnd" value={kr(t.gross)} />
        <Kpi icon="settings" label={"Ærend honorar (" + pct + "%)"} value={kr(t.honorar)} variant="money" />
        <Kpi icon="wallet" label="Netto til lag / mnd" value={kr(t.net)} variant="money" />
      </div>

      {periodProps && <DonationPeriodBar {...periodProps} />}
      {pp.isFuture && <Empty icon="calendar" title="Fremtidig periode" body={"Ingen fast støtte er registrert for " + pp.periodLabel + " enda. Velg inneværende eller en tidligere måned."} />}
      {!pp.isFuture && <>
      <div className="adm-banner info" style={{ marginBottom: 16 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Netto utbetales til lagets konto <strong>{t.account}</strong> ved månedsslutt — honorar {pct}% er allerede holdt tilbake.</div></div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Givere — {t.team}</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>{t.subs.length} abonnement</span></div>
        <table className="adm-table">
          <thead><tr><th>Giver</th><th className="num">{allTime ? "Beløp (totalt)" : "Beløp/mnd"}</th><th className="num">Ærend honorar</th><th className="num">Netto til lag</th><th className="num">Ubrutte mnd</th><th>Neste trekk</th><th>Status</th></tr></thead>
          <tbody>
            {t.subs.map((s, i) => {
              const on = activeIn(s);
              const notStarted = !allTime && s.status === "active" && s.months <= back;
              const m = mult(s);
              const gross = s.amount * m;
              const hon = on ? honorarOf(s.amount) * m : 0;
              return (
                <tr key={i}>
                  <td><div className="adm-cellflex"><Avatar name={s.name} size={32} /><span className="t-strong" style={{ fontSize: 13.5 }}>{s.name}</span></div></td>
                  <td className="num t-num">{kr(gross)}</td>
                  <td className="num adm-muted">{on ? "−" + kr(hon) : "—"}</td>
                  <td className="num t-money">{on ? kr(gross - hon) : "—"}</td>
                  <td className="num t-num">{s.months}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{s.next}</td>
                  <td>{notStarted ? <Badge status="inactive" label="Ikke startet" /> : <Badge status={s.status} />}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </>}
    </div>
  );
}

/* Utbetalinger — den MANUELLE jobben ved månedsslutt: Ærend har allerede mottatt
   100% av donasjonene, og betaler nå ut ~(100−honorar)% til hvert lag. Samlet per
   lag og gruppert per klubb. */
function DonationPayouts({ eng, toast, periodLabel, isCurrent, isFuture, allTime }) {
  const kr = window.ADM.kr;
  if (isFuture) return <Empty icon="calendar" title="Fremtidig periode" body={"Ingen utbetaling er registrert for " + periodLabel + " enda. Velg inneværende eller en tidligere måned."} />;
  // grupper utbetalinger per klubb
  const byClub = {};
  eng.payouts.forEach((p) => {
    if (!byClub[p.org]) byClub[p.org] = { org: p.org, rows: [], gross: 0, honorar: 0, net: 0 };
    const g = byClub[p.org]; g.rows.push(p); g.gross += p.gross; g.honorar += p.honorar; g.net += p.net;
  });
  const clubs = Object.values(byClub).sort((a, b) => b.net - a.net);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Månedsslutt — hovedhandlingen (inneværende) / kvittering (historikk) */}
      <div className="adm-card adm-card--pad" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", background: isCurrent ? "var(--ae-shiny-purple)" : "#fff", color: isCurrent ? "#fff" : "var(--ae-ink)", border: isCurrent ? "none" : "1.5px solid var(--ae-gray-100)" }}>
        <div className="adm-head-ic" style={{ width: 48, height: 48, borderRadius: 14, background: isCurrent ? "rgba(255,255,255,.16)" : "var(--ae-purple-100)", color: isCurrent ? "#fff" : "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0 }}><Icon name={isCurrent ? "wallet" : "check"} size={22} /></div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{allTime ? "Akkumulert · all historikk" : "Månedsslutt · " + periodLabel}</div>
          <div style={{ fontSize: 13.5, opacity: isCurrent ? .85 : 1, color: isCurrent ? "#fff" : "var(--ae-gray-600, #6a6580)", marginTop: 2 }}>
            {isCurrent
              ? <>Ærend har mottatt {kr(eng.grossMo)}. Behold {kr(eng.honorarMo)} i honorar, betal ut <strong>{kr(eng.netMo)}</strong> til {eng.payouts.length} lag.</>
              : <>Ærend mottok {kr(eng.grossMo)}, beholdt {kr(eng.honorarMo)} i honorar og betalte ut <strong>{kr(eng.netMo)}</strong> til {eng.payouts.length} lag.</>}
          </div>
        </div>
        {isCurrent
          ? <button className="adm-btn" style={{ background: "#fff", color: "var(--ae-purple-700)", fontWeight: 700 }} onClick={() => toast("Registrerte utbetaling til " + eng.payouts.length + " lag · " + kr(eng.netMo))}><Icon name="check" size={16} />Betal ut til alle lag</button>
          : <span className="adm-badge adm-badge--green" style={{ fontSize: 13, padding: "7px 13px" }}><Icon name="check" size={14} />Utbetalt</span>}
      </div>
      <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div>
        <div>Netto utbetales manuelt til <strong>lagets eget kontonummer</strong> — samlet per lag og gruppert per klubb. Ærend-honorar er allerede holdt tilbake.</div></div>
      {clubs.map((c) => {
        const org = window.ADM.ORGS.find((o) => o.name === c.org);
        return (
        <div key={c.org} className="adm-tablewrap">
          <div className="adm-tabletop">
            <Crest org={org} size={32} radius="10px" />
            <h3 className="adm-section-title">{c.org}</h3>
            <span style={{ marginLeft: 12, fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Netto {kr(c.net)} / mnd</span>
            {isCurrent
              ? <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Markerte " + c.rows.length + " utbetalinger i " + c.org + " som utført")}><Icon name="check" size={15} />Marker klubb utbetalt</button>
              : <span className="adm-badge adm-badge--green" style={{ marginLeft: "auto" }}><Icon name="check" size={13} />Utbetalt</span>}
          </div>
          <div style={{ overflowX: "auto" }}>
          <table className="adm-table">
            <thead><tr><th>Mottaker (lag)</th><th>Konto</th><th className="num">Givere</th><th className="num">Brutto</th><th className="num">Ærend honorar</th><th className="num">Netto utbetalt</th><th>Status</th>{isCurrent && <th></th>}</tr></thead>
            <tbody>
              {c.rows.map((p, i) => (
                <tr key={i}>
                  <td className="t-strong" style={{ fontSize: 13.5 }}>{p.team}</td>
                  <td className="t-mono">{p.account}</td>
                  <td className="num t-num">{p.count}</td>
                  <td className="num t-num">{kr(p.gross)}</td>
                  <td className="num adm-muted">−{kr(p.honorar)}</td>
                  <td className="num t-money">{kr(p.net)}</td>
                  <td><Badge status={isCurrent ? "pending" : "paid"} /></td>
                  {isCurrent && <td><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Markerte " + p.team + " utbetalt · " + kr(p.net))}><Icon name="check" size={14} />Marker utbetalt</button></td>}
                </tr>
              ))}
              <tr style={{ borderTop: "2px solid var(--ae-gray-200)", fontWeight: 700 }}>
                <td className="t-strong">Sum {c.org}</td>
                <td></td>
                <td className="num t-num">{c.rows.reduce((a, r) => a + r.count, 0)}</td>
                <td className="num t-num">{kr(c.gross)}</td>
                <td className="num" style={{ color: "var(--ae-purple-700)" }}>−{kr(c.honorar)}</td>
                <td className="num t-money">{kr(c.net)}</td>
                <td></td>{isCurrent && <td></td>}
              </tr>
            </tbody>
          </table>
          </div>
        </div>
        );
      })}
    </div>
  );
}

Object.assign(window, { CampaignDashboard, GlobalSeasons, GlobalFinance, GlobalDonations, SeasonForm });
