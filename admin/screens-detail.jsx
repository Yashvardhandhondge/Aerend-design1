/* Ærend Dugnad Admin — detail & edit destinations:
   campaign edit/create, product edit/create, points ledger, global catalog,
   plus create modals for organisasjon and lag. Exposed on window. */

/* ============ PRODUKTBILDER — galleri m/ hovedbilde ============ */
function ProductImages({ seed = 0, title = "Produktbilde", hint = "Det første bildet er hovedbilde — vises i katalog og kampanje." }) {
  const palette = [
    "linear-gradient(135deg,#efe9fb,#d4c4f3)",
    "linear-gradient(135deg,#e4f1ea,#c6e3d1)",
    "linear-gradient(135deg,#fdf0e0,#f5d6ad)",
    "linear-gradient(135deg,#fbe7ed,#f2c2d1)",
    "linear-gradient(135deg,#e6eefb,#c2d5f4)",
    "linear-gradient(135deg,#edeff3,#d4d9e1)",
  ];
  const [imgs, setImgs] = React.useState(() =>
    Array.from({ length: seed }, (_, i) => ({ id: "img" + i, bg: palette[i % palette.length] }))
  );
  const nextRef = React.useRef(seed);
  const add = () => { const id = "img" + nextRef.current++; setImgs((a) => [...a, { id, bg: palette[(nextRef.current - 1) % palette.length] }]); };
  const remove = (id) => setImgs((a) => a.filter((x) => x.id !== id));
  const makeMain = (id) => setImgs((a) => { const i = a.findIndex((x) => x.id === id); if (i <= 0) return a; const c = a.slice(); const [it] = c.splice(i, 1); c.unshift(it); return c; });

  const cornerBtn = { width: 30, height: 30, borderRadius: 9, border: "none", background: "rgba(255,255,255,.92)", boxShadow: "0 1px 4px rgba(20,16,40,.18)", cursor: "pointer", display: "grid", placeItems: "center", color: "var(--ae-midnight)" };

  return (
    <div className="adm-card adm-card--pad">
      <div className="adm-eyebrow" style={{ marginBottom: 4 }}>{title}</div>
      <div className="t-sub" style={{ marginBottom: 14 }}>{hint}</div>

      {imgs.length === 0 ? (
        <button onClick={add} style={{ width: "100%", border: "1.5px dashed var(--ae-gray-300)", background: "var(--ae-gray-50)", borderRadius: 14, padding: "28px 16px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: "var(--ae-purple-700)" }}>
          <Icon name="camera" size={26} /><span style={{ fontWeight: 700, fontSize: 13.5 }}>Last opp bilde</span>
          <span className="t-sub">PNG eller JPG · firkantet 250–500px</span>
        </button>
      ) : (
        <>
          <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", aspectRatio: "4 / 3", background: imgs[0].bg, marginBottom: 12, border: "1.5px solid var(--ae-purple-300, #cdb8f0)", display: "grid", placeItems: "center" }}>
            <Icon name="camera" size={32} style={{ color: "rgba(60,40,110,.32)" }} />
            <span style={{ position: "absolute", top: 10, left: 10, display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 999, background: "var(--ae-purple-600)", color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: ".02em", boxShadow: "0 2px 8px rgba(90,50,180,.3)" }}><Icon name="star" size={12} fill />Hovedbilde</span>
            <button title="Fjern" onClick={() => remove(imgs[0].id)} style={{ ...cornerBtn, position: "absolute", top: 10, right: 10 }}><Icon name="trash" size={15} /></button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {imgs.slice(1).map((im) => (
              <div key={im.id} style={{ position: "relative", aspectRatio: "1 / 1", borderRadius: 11, overflow: "hidden", background: im.bg, border: "1px solid var(--ae-gray-200)", display: "grid", placeItems: "center" }}>
                <Icon name="camera" size={20} style={{ color: "rgba(60,40,110,.3)" }} />
                <button title="Sett som hovedbilde" onClick={() => makeMain(im.id)} style={{ ...cornerBtn, width: 26, height: 26, borderRadius: 8, position: "absolute", top: 6, left: 6 }}><Icon name="star" size={13} /></button>
                <button title="Fjern" onClick={() => remove(im.id)} style={{ ...cornerBtn, width: 26, height: 26, borderRadius: 8, position: "absolute", top: 6, right: 6 }}><Icon name="trash" size={13} /></button>
              </div>
            ))}
            <button onClick={add} style={{ aspectRatio: "1 / 1", border: "1.5px dashed var(--ae-gray-300)", background: "var(--ae-gray-50)", borderRadius: 11, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: "var(--ae-purple-700)" }}>
              <Icon name="plus" size={20} /><span style={{ fontWeight: 700, fontSize: 11.5 }}>Legg til</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ============ KAMPANJE — REDIGER / NY ============ */
function CampaignEdit({ route, nav, toast }) {
  const isNew = !route.campId;
  const c = isNew ? null : window.ADM.campaignById(route.campId);
  const orgId = isNew ? (route.orgId || "fana") : c.org;
  const org = window.ADM.orgById(orgId);
  const teamId = isNew ? (route.teamId || null) : c.team;
  const team = teamId ? window.ADM.teamOf(orgId, teamId) : null;

  const [f, setF] = React.useState(() => isNew
    ? { org: orgId, team: teamId || "", status: "draft", name: "", slug: "", desc: "", salesStart: "", salesEnd: "", dist: "", place: "Bergen, Norge", heading: "", intro: "", goal: "", override: "", note: "", noteInfo: "" }
    : { org: c.org, team: c.team || "", status: c.status, name: c.name, slug: c.slug, desc: c.heading, salesStart: c.salesStart, salesEnd: c.salesEnd, dist: c.dist, place: c.place, heading: c.heading, intro: "", goal: c.goal, override: "", note: c.note || "", noteInfo: c.noteInfo || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const teamsOfOrg = window.ADM.teamsOf(f.org);

  const crumbs = [
    { label: "Organisasjoner", onClick: nav.openOrgs },
    { label: org.name, onClick: () => nav.openOrg(org.id) },
  ];
  if (team) crumbs.push({ label: team.name, onClick: () => nav.openTeam(org.id, team.id) });
  if (!isNew) crumbs.push({ label: c.name, onClick: () => nav.openCampaign(c.id) });
  crumbs.push({ label: isNew ? "Ny kampanje" : "Rediger" });

  const onSave = () => { toast(isNew ? "Kampanje opprettet" : "Kampanje lagret"); isNew ? (team ? nav.openTeam(org.id, team.id) : nav.openOrg(org.id)) : nav.openCampaign(c.id); };

  return (
    <div className="adm-screen">
      <Crumbs items={crumbs} />
      <PageHead icon="edit" title={isNew ? "Ny kampanje" : "Rediger kampanje"} sub="Konfigurer en innsamlingskampanje for et lag — salgsvindu, landingsside og fordeling."
        actions={<button className="adm-btn adm-btn--ghost" onClick={() => isNew ? (team ? nav.openTeam(org.id, team.id) : nav.openOrg(org.id)) : nav.openCampaign(c.id)}><Icon name="chevLeft" size={16} />Tilbake</button>} />
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-form-grid">
          <Field label="Organisasjon" required>
            <select className="adm-select" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value, team: "" })}>
              {window.ADM.ORGS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select></Field>
          <Field label="Lag" hint="Velg laget kampanjen støtter, eller la stå tom for hele klubben.">
            <select className="adm-select" value={f.team} onChange={set("team")}>
              <option value="">Hele klubben</option>
              {teamsOfOrg.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select></Field>
          <Field label="Status" required>
            <select className="adm-select" value={f.status} onChange={set("status")}>
              <option value="draft">Utkast</option><option value="active">Aktiv</option><option value="ended">Avsluttet</option><option value="fulfilled">Levert</option>
            </select></Field>
          <Field label="Kampanjenavn" required><input className="adm-input" placeholder="Sommerens Grillkasse" value={f.name} onChange={set("name")} /></Field>
          <Field label="URL-slug" required hint="Kun små bokstaver, tall og bindestrek.">
            <div className="adm-input-pre"><span className="pre">ærend.no/</span><input placeholder="fana-g16-grill" value={f.slug} onChange={set("slug")} /></div></Field>
          <Field label="Distribusjonssted"><input className="adm-input" value={f.place} onChange={set("place")} /></Field>
          <Field label="Beskrivelse" full><textarea className="adm-textarea" placeholder="Kort beskrivelse av kampanjen…" value={f.desc} onChange={set("desc")}></textarea></Field>
          <Field label="Salgsvindu start" required><input className="adm-input" type="text" placeholder="15. jun 2026" value={f.salesStart} onChange={set("salesStart")} /></Field>
          <Field label="Salgsvindu slutt" required><input className="adm-input" type="text" placeholder="29. jun 2026" value={f.salesEnd} onChange={set("salesEnd")} /></Field>
          <Field label="Distribusjon dato & tid"><input className="adm-input" type="text" placeholder="5. jul 2026 · 13:00" value={f.dist} onChange={set("dist")} /></Field>
          <Field label="Innsamlingsmål (kr)"><input className="adm-input" type="number" placeholder="40000" value={f.goal} onChange={set("goal")} /></Field>
        </div>
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-eyebrow" style={{ marginBottom: 16 }}>Landingsside</div>
        <div className="adm-form-grid">
          <Field label="Overskrift" full><input className="adm-input" placeholder="Gutter 16 — grill til sommeren" value={f.heading} onChange={set("heading")} /></Field>
          <Field label="Introtekst" full><textarea className="adm-textarea" placeholder="Tekst på landingssiden…" value={f.intro} onChange={set("intro")}></textarea></Field>
          <Field label="Kampanjelogo"><button className="adm-btn adm-btn--ghost" onClick={() => toast("Last opp logo")}><Icon name="camera" size={15} />Velg fil</button></Field>
          <Field label="Hero-bilde"><button className="adm-btn adm-btn--ghost" onClick={() => toast("Last opp hero-bilde")}><Icon name="camera" size={15} />Velg fil</button></Field>
        </div>
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-eyebrow" style={{ marginBottom: 4 }}>Leverandør</div>
        <div className="t-sub" style={{ marginBottom: 16 }}>Vises som et trykkbart banner i kampanjen. Overskriften står på banneret; infoteksten åpnes i en slide-up når kunden trykker.</div>
        <div className="adm-form-grid">
          <Field label="Leverandør-overskrift" full hint="Kort tittel på banneret, f.eks. «Kjøtt fra Jens Eide»."><input className="adm-input" placeholder="Kjøtt fra Jens Eide" value={f.note} onChange={set("note")} /></Field>
          <Field label="Leverandør-info" full hint="Teksten som vises i slide-upen når kunden trykker på banneret."><textarea className="adm-textarea" placeholder="Jens Eide er en familiedrevet slakter med lange tradisjoner for kortreist kvalitetskjøtt…" value={f.noteInfo} onChange={set("noteInfo")}></textarea></Field>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => isNew ? (team ? nav.openTeam(org.id, team.id) : nav.openOrg(org.id)) : nav.openCampaign(c.id)}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />{isNew ? "Opprett kampanje" : "Lagre kampanje"}</button>
      </div>
    </div>
  );
}

/* ============ PRODUKT — REDIGER / NY ============ */
function ProductEdit({ route, nav, toast }) {
  const c = window.ADM.campaignById(route.campId);
  const org = window.ADM.orgById(c.org);
  const team = c.team ? window.ADM.teamOf(c.org, c.team) : null;
  const p = route.productId ? window.ADM.productsOf(c.id).find((x) => x.id === route.productId) : null;
  const isNew = !p;
  const [f, setF] = React.useState(() => isNew
    ? { name: "", desc: "", contents: "", price: "", supplier: c.supplier || "Jens Eide", producer: "", team: "", aerend: "", stock: "", sort: 0, active: true, soldOut: false }
    : { name: p.name, desc: p.desc, contents: p.contents, price: p.price, supplier: p.supplier, producer: p.producer, team: p.teamShare, aerend: p.aerendShare, stock: p.stock == null ? "" : p.stock, sort: 0, active: p.active, soldOut: p.soldOut });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const price = Number(f.price) || 0;
  const sProducer = Number(f.producer) || 0, sTeam = Number(f.team) || 0, sAerend = Number(f.aerend) || 0;
  const allocated = sProducer + sTeam + sAerend;
  const remainder = price - allocated;
  const pct = (x) => price ? Math.round((x / price) * 100) : 0;

  const back = () => nav.openCampaign(c.id, "products");
  const onSave = () => { toast(isNew ? "Produkt lagt til" : "Produkt lagret"); back(); };

  const crumbs = [
    { label: "Organisasjoner", onClick: nav.openOrgs },
    { label: org.name, onClick: () => nav.openOrg(org.id) },
  ];
  if (team) crumbs.push({ label: team.name, onClick: () => nav.openTeam(org.id, team.id) });
  crumbs.push({ label: c.name, onClick: () => nav.openCampaign(c.id) });
  crumbs.push({ label: isNew ? "Nytt produkt" : p.name });

  return (
    <div className="adm-screen">
      <Crumbs items={crumbs} />
      <PageHead icon="box" title={isNew ? "Nytt produkt" : "Rediger produkt"} sub={"Kampanje: " + c.name}
        actions={<button className="adm-btn adm-btn--ghost" onClick={back}><Icon name="chevLeft" size={16} />Tilbake</button>} />
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Produktnavn" required><input className="adm-input" placeholder="Liten Grillkasse" value={f.name} onChange={set("name")} /></Field>
            <Field label="Beskrivelse"><input className="adm-input" placeholder="Grillpakke for 2–3 personer" value={f.desc} onChange={set("desc")} /></Field>
            <Field label="Innholdsbeskrivelse" hint="Vises på landingssiden som «hva er i kassa».">
              <textarea className="adm-textarea" placeholder="2 kg karbonadedeig · 6 grillpølser …" value={f.contents} onChange={set("contents")}></textarea></Field>
            <div className="adm-form-grid">
              <Field label="Pris (kr)" required hint="Salgspris til kunde — fordeles i de tre andelene under."><input className="adm-input" type="number" value={f.price} onChange={set("price")} /></Field>
              <Field label="Produsent / leverandør"><input className="adm-input" value={f.supplier} onChange={set("supplier")} /></Field>
              <Field label="Lagerantall" hint="Tom = ubegrenset."><input className="adm-input" type="number" placeholder="Ubegrenset" value={f.stock} onChange={set("stock")} /></Field>
            </div>
            <fieldset className="adm-fieldset">
              <legend>Fordeling per produkt (kr)</legend>
              <div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 500, marginBottom: 14 }}>Del salgsprisen i tre andeler per produkt — ingen fast prosent på klubb-, lag- eller kampanjenivå.</div>
              <div className="adm-form-grid">
                <Field label="Produsentandel (kr)" required><input className="adm-input" type="number" placeholder="130" value={f.producer} onChange={set("producer")} /></Field>
                <Field label="Lagandel (kr)" required><input className="adm-input" type="number" placeholder="220" value={f.team} onChange={set("team")} /></Field>
                <Field label="Ærend-andel (kr)" required><input className="adm-input" type="number" placeholder="50" value={f.aerend} onChange={set("aerend")} /></Field>
              </div>
            </fieldset>
            <div style={{ display: "flex", gap: 24, paddingTop: 4 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}><Toggle on={f.active} onClick={() => setF({ ...f, active: !f.active })} /><span className="adm-label">Aktiv</span></label>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}><Toggle on={f.soldOut} onClick={() => setF({ ...f, soldOut: !f.soldOut })} /><span className="adm-label">Utsolgt</span></label>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Kalkulert oversikt</div>
            {[["Produsent", sProducer, "var(--ae-warning)"], ["Lag", sTeam, "var(--ae-success)"], ["Ærend", sAerend, "var(--ae-purple-600)"]].map(([lbl, val, col]) => (
              <div key={lbl} style={{ marginBottom: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-midnight)" }}>{lbl}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 800, color: col }}>{window.ADM.kr(val)} <span style={{ color: "var(--ae-gray-500)", fontWeight: 700 }}>· {pct(val)}%</span></span>
                </div>
                <div style={{ height: 7, borderRadius: 999, background: "var(--ae-gray-100)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", borderRadius: 999, width: Math.min(100, pct(val)) + "%", background: col }}></span></div>
              </div>
            ))}
            <div className="adm-divider-h" style={{ margin: "14px 0" }}></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5 }}>
              <span style={{ fontWeight: 700, color: "var(--ae-midnight)" }}>Fordelt</span>
              <span style={{ fontWeight: 800, color: "var(--ae-midnight)" }}>{window.ADM.kr(allocated)} / {window.ADM.kr(price)}</span>
            </div>
            {remainder !== 0 && <div className="adm-banner" style={{ marginTop: 12, padding: "10px 13px", background: remainder > 0 ? "rgba(201,138,26,.12)" : "rgba(220,64,64,.1)", color: remainder > 0 ? "var(--ae-warning)" : "var(--ae-error)" }}>
              <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.4)" }}><Icon name="info" size={15} /></div>
              <div style={{ fontSize: 12.5 }}>{remainder > 0 ? window.ADM.kr(remainder) + " ikke fordelt ennå" : window.ADM.kr(-remainder) + " over salgspris"}</div></div>}
            {remainder === 0 && price > 0 && <div className="adm-banner green" style={{ marginTop: 12, padding: "10px 13px" }}><div className="ic" style={{ width: 30, height: 30 }}><Icon name="check" size={15} /></div><div style={{ fontSize: 12.5 }}>Andelene går opp i salgsprisen.</div></div>}
          </div>
          <ProductImages seed={isNew ? 0 : 2} />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
        <button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />{isNew ? "Legg til produkt" : "Lagre produkt"}</button>
      </div>
    </div>
  );
}

/* ============ POENG-LEDGER (per bruker) ============ */
function Ledger({ route, nav, toast }) {
  const org = window.ADM.orgById(route.orgId);
  const team = window.ADM.teamOf(route.orgId, route.teamId);
  const user = window.ADM.POINTS.find((p) => p.name === route.ledgerUser) || window.ADM.POINTS[0];
  // synthesize a chronological ledger from the user's totals
  const events = [
    { date: "18. jun 2026", type: "Kampanjekjøp", note: "Sommerens Grillkasse · Stor Kasse", pts: 80 },
    { date: "12. jun 2026", type: "Verving", note: "Vervet Mayank Chandra", pts: 100 },
    { date: "1. jun 2026", type: "Abonnementstrekk", note: "Fast støtte · 150 kr", pts: 30 },
    { date: "20. mai 2026", type: "Kampanjekjøp", note: "Vårlodd · 5 lodd", pts: 50 },
    { date: "1. mai 2026", type: "Abonnementstrekk", note: "Fast støtte · 150 kr", pts: 30 },
    { date: "15. apr 2026", type: "Sesongbonus", note: "Topp 3 i laget", pts: 60 },
  ];
  let bal = user.lifetime;
  const rows = events.map((e) => { const r = { ...e, balance: bal }; bal -= e.pts; return r; });
  const typeColor = { "Kampanjekjøp": "purple", "Verving": "green", "Abonnementstrekk": "mid", "Sesongbonus": "amber" };

  // STØ-kort: delfaktorene (pilarene) som utgjør ratingen — hentet fra medlemsdata.
  const member = (window.ADM.MEMBERS || []).find((x) => x.name === user.name);
  const sb = (member && member.sb) || { stotte: user.subs ? 72 : 18, verving: Math.min(100, (user.refs || 0) * 12), kjop: Math.min(100, (user.buys || 0) * 9), lojalitet: 55 };
  const stoPillars = [
    { key: "stotte", label: "Fast støtte", icon: "heart", hint: "Donasjonsnivå og varighet", w: 34 },
    { key: "verving", label: "Verving", icon: "share", hint: "Antall vervede medlemmer", w: 22 },
    { key: "kjop", label: "Kjøpsaktivitet", icon: "flame", hint: "Kampanjekjøp over tid", w: 22 },
    { key: "lojalitet", label: "Lojalitet", icon: "shield", hint: "Ansiennitet som medlem", w: 22 },
  ];
  const stoScore = Math.round(stoPillars.reduce((a, p) => a + sb[p.key] * p.w / 100, 0));
  const stoRating = Math.max(1, Math.min(5, Math.round(stoScore / 20)));

  return (
    <div className="adm-screen">
      <Crumbs items={[
        { label: "Organisasjoner", onClick: nav.openOrgs },
        { label: org.name, onClick: () => nav.openOrg(org.id) },
        { label: team.name, onClick: () => nav.openTeam(org.id, team.id) },
        { label: "Poeng & kort", onClick: () => nav.openTeamTab(org.id, team.id, "points") },
        { label: user.name },
      ]} />
      <div className="adm-wshead">
        <Avatar name={user.name} size={56} />
        <div className="meta">
          <h1>{user.name}</h1>
          <div className="loc"><span><Tier tier={user.tier} /></span><span><Icon name="shield" size={13} />{team.name}</span><span>STØ <Sto n={stoRating} /> <strong style={{ color: "var(--ae-midnight)", fontWeight: 800 }}>{stoRating} / 5</strong></span></div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer ledger")}><Icon name="receipt" size={15} />Eksport</button>
          <button className="adm-btn adm-btn--dark" onClick={() => nav.openTeamTab(org.id, team.id, "points")}><Icon name="chevLeft" size={15} />Til Poeng & kort</button>
        </div>
      </div>
      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="coins" label="Livstidspoeng" value={user.lifetime.toLocaleString("nb-NO")} variant="accent" />
        <Kpi icon="trophy" label="Sesongpoeng" value={user.season} />
        <Kpi icon="flame" label="Kjøp" value={user.buys} />
        <Kpi icon="share" label="Vervinger" value={user.refs} />
      </div>
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 6 }}>
          <h3 className="adm-section-title">STØ-kort · rating</h3>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 8 }}><Sto n={stoRating} /><span className="t-strong" style={{ fontSize: 14 }}>{stoRating} / 5</span></span>
        </div>
        <div className="adm-banner info" style={{ marginBottom: 16 }}><div className="ic"><Icon name="info" size={16} /></div>
          <div>STØ-kortet er et vektet snitt av fire pilarer (0–100). Fast støtte teller mest (34 %), deretter verving, kjøp og lojalitet (22 % hver). Snittet deles på 20 og avrundes til 1–5 stjerner.</div></div>
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 22, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {stoPillars.map((p) => (
              <div key={p.key}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 7 }}>
                  <div className="adm-head-ic" style={{ width: 28, height: 28, borderRadius: 8, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none" }}><Icon name={p.icon} size={14} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 13.5 }}>{p.label} <span className="adm-muted" style={{ fontWeight: 700, fontSize: 11.5 }}>· {p.w} %</span></div><div className="t-sub">{p.hint}</div></div>
                  <div className="t-num" style={{ fontSize: 13.5, fontVariantNumeric: "tabular-nums" }}>{sb[p.key]}<span className="adm-muted" style={{ fontWeight: 600 }}> / 100</span></div>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: "var(--ae-gray-100)", overflow: "hidden" }}>
                  <div style={{ width: sb[p.key] + "%", height: "100%", borderRadius: 99, background: "var(--ae-shiny-purple)" }}></div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9, background: "var(--ae-purple-50, #f4f1fd)", borderRadius: 16, padding: 18 }}>
            <div className="adm-eyebrow">Slik regnes ratingen</div>
            {stoPillars.map((p) => (
              <div key={p.key} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                <span style={{ flex: 1, minWidth: 0, color: "var(--ae-gray-600, #5a5470)", fontWeight: 600 }}>{p.label}</span>
                <span className="t-mono" style={{ color: "var(--ae-gray-500)", fontSize: 11, whiteSpace: "nowrap" }}>{sb[p.key]}×{p.w}%</span>
                <span className="t-num" style={{ width: 40, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{Math.round(sb[p.key] * p.w / 100)}</span>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", paddingTop: 11, marginTop: 2, borderTop: "1px solid var(--ae-purple-100)" }}>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 800, color: "var(--ae-midnight)" }}>Vektet score</span>
              <span className="t-num" style={{ fontSize: 15, fontWeight: 800, color: "var(--ae-purple-700)" }}>{stoScore} / 100</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4, padding: "11px 14px", background: "#fff", borderRadius: 12 }}>
              <span className="t-mono" style={{ fontSize: 12.5, color: "var(--ae-gray-600,#5a5470)" }}>{stoScore} ÷ 20 ≈</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Sto n={stoRating} /><span className="t-strong" style={{ fontSize: 14 }}>{stoRating} / 5</span></span>
            </div>
          </div>
        </div>
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Poeng-ledger</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>{events.length} hendelser</span></div>
        <table className="adm-table">
          <thead><tr><th>Dato</th><th>Hendelse</th><th>Type</th><th className="num">Endring</th><th className="num">Saldo</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="adm-muted" style={{ fontSize: 13 }}>{r.date}</td>
                <td className="t-strong" style={{ fontSize: 13.5 }}>{r.note}</td>
                <td><span className={"adm-badge adm-badge--" + (typeColor[r.type] || "gray")} style={{ padding: "3px 10px" }}>{r.type}</span></td>
                <td className="num t-money">+{r.pts}</td>
                <td className="num t-num">{r.balance.toLocaleString("nb-NO")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============ GLOBAL PRODUKTKATALOG ============ */
function Catalog({ nav, toast }) {
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Organisasjoner", onClick: nav.openOrgs }, { label: "Produktkatalog" }]} />
      <PageHead icon="layers" title="Global produktkatalog" sub="Synket til alle klubbene. Per-klubb pris/margin settes på hver klubbs katalog."
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={nav.openOrgs}><Icon name="flag" size={16} />Organisasjoner</button>
          <button className="adm-btn adm-btn--primary" onClick={() => nav.openCatalogProduct(null)}><Icon name="plus" size={16} />Legg til produkt</button>
        </>} />
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>ID</th><th>Navn</th><th>Kategori</th><th className="num">Pris</th><th>Leverandør</th><th className="num">Klubber</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {window.ADM.CATALOG.map((p) => (
              <tr key={p.id} className="is-click" onClick={() => nav.openCatalogProduct(p.id)}>
                <td className="t-mono">{p.id}</td>
                <td className="t-strong">{p.name}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{p.category}</td>
                <td className="num t-num" style={{ whiteSpace: "nowrap" }}>{window.ADM.kr(p.price)}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{p.supplier}</td>
                <td className="num t-num">{p.clubs}</td>
                <td><Badge status={p.status === "active" ? "active" : "inactive"} /></td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => nav.openCatalogLink(p.id)}><Icon name="flag" size={14} />Koble til kampanje</button>
                    <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => nav.openCatalogProduct(p.id)}><Icon name="edit" size={14} />Rediger</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Rediger / nytt katalogprodukt — full side */
function CatalogProductEdit({ route, nav, toast }) {
  const product = route.productId ? window.ADM.CATALOG.find((x) => x.id === route.productId) : null;
  const isNew = !product;
  const [f, setF] = React.useState(product
    ? { name: product.name, category: product.category, price: String(product.price), supplier: product.supplier, supplierDesc: product.supplierDesc || "", status: product.status, desc: "", contents: "", stock: "" }
    : { name: "", category: "Matkasse", price: "", supplier: "", supplierDesc: "", status: "active", desc: "", contents: "", stock: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const back = () => nav.openCatalog();
  const onSave = () => { toast(isNew ? "Katalogprodukt opprettet" : "Katalogprodukt lagret"); back(); };

  return (
    <div className="adm-screen">
      <Crumbs items={[
        { label: "Organisasjoner", onClick: nav.openOrgs },
        { label: "Produktkatalog", onClick: nav.openCatalog },
        { label: isNew ? "Nytt produkt" : product.name },
      ]} />
      <PageHead icon="box" title={isNew ? "Nytt katalogprodukt" : "Rediger " + product.name} sub="Sentralt produkt i den globale katalogen — synkes til alle klubbene."
        actions={<button className="adm-btn adm-btn--ghost" onClick={back}><Icon name="chevLeft" size={16} />Tilbake</button>} />
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Produktnavn" required><input className="adm-input" placeholder="Liten Grillkasse" value={f.name} onChange={set("name")} /></Field>
            <Field label="Beskrivelse"><input className="adm-input" placeholder="Grillpakke for 2–3 personer" value={f.desc} onChange={set("desc")} /></Field>
            <Field label="Innholdsbeskrivelse" hint="Vises som «hva er i kassa» når produktet legges til i en kampanje.">
              <textarea className="adm-textarea" placeholder="2 kg karbonadedeig · 6 grillpølser …" value={f.contents} onChange={set("contents")}></textarea></Field>
            <div className="adm-form-grid">
              <Field label="Kategori" required>
                <select className="adm-select" value={f.category} onChange={set("category")}>
                  {["Matkasse", "Sjokolade", "Lotteri", "Husholdning", "Bakeri", "Annet"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select></Field>
              <Field label="Veiledende pris (kr)" required hint="Per-klubb pris justeres på hver klubbs katalog."><input className="adm-input" type="number" placeholder="400" value={f.price} onChange={set("price")} /></Field>
              <Field label="Produsent / leverandør"><input className="adm-input" placeholder="Jens Eide" value={f.supplier} onChange={set("supplier")} /></Field>
              <Field label="Lagerantall" hint="Tom = ubegrenset."><input className="adm-input" type="number" placeholder="Ubegrenset" value={f.stock} onChange={set("stock")} /></Field>
            </div>
            <Field label="Leverandørbeskrivelse" hint="Kort om produsenten — vises på landingssiden og i kampanjen.">
              <textarea className="adm-textarea" placeholder="Jens Eide er en lokal kjøttprodusent fra Agder med kortreist råvare …" value={f.supplierDesc} onChange={set("supplierDesc")}></textarea></Field>
            <div style={{ display: "flex", gap: 24, paddingTop: 4 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}><Toggle on={f.status === "active"} onClick={() => setF({ ...f, status: f.status === "active" ? "inactive" : "active" })} /><span className="adm-label">Aktiv i katalogen</span></label>
            </div>
            <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div><div>Endringer synkes til alle klubbene. Fordeling (produsent / lag / Ærend) settes per produkt når det legges til i en kampanje.</div></div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <ProductImages seed={isNew ? 0 : 2} />
          {!isNew && <div className="adm-card adm-card--pad">
            <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Bruk</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-midnight)" }}>Klubber som selger</span>
              <span style={{ fontSize: 22, fontWeight: 800, color: "var(--ae-purple-600)" }}>{product.clubs}</span>
            </div>
            <button className="adm-btn adm-btn--soft" style={{ width: "100%" }} onClick={() => nav.openCatalogLink(product.id)}><Icon name="flag" size={15} />Koble til kampanje</button>
          </div>}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
        <button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />{isNew ? "Opprett produkt" : "Lagre produkt"}</button>
      </div>
    </div>
  );
}

/* Koble katalogprodukt direkte til flere lag sine kampanjer på én gang. */
/* Koble katalogprodukt direkte til flere lag sine kampanjer på én gang — full side. */
function CatalogLink({ route, nav, toast }) {
  const product = window.ADM.CATALOG.find((x) => x.id === route.productId) || window.ADM.CATALOG[0];
  const orgs = window.ADM.ORGS;
  const teamsOf = (id) => window.ADM.teamsOf(id).filter((t) => t.campaigns > 0);
  const [sel, setSel] = React.useState({});
  const [openClub, setOpenClub] = React.useState(null);
  const [q, setQ] = React.useState("");
  const count = Object.values(sel).filter(Boolean).length;
  const toggle = (k) => setSel((s) => ({ ...s, [k]: !s[k] }));
  const selCountOf = (org) => teamsOf(org.id).filter((t) => sel[org.id + "·" + t.id]).length;
  const toggleClub = (org) => {
    const keys = teamsOf(org.id).map((t) => org.id + "·" + t.id);
    const allOn = keys.length > 0 && keys.every((k) => sel[k]);
    setSel((s) => { const n = { ...s }; keys.forEach((k) => { n[k] = !allOn; }); return n; });
  };
  const back = () => nav.openCatalog();
  const onSave = () => { toast("La til «" + product.name + "» hos " + count + " lag"); back(); };
  const Check = ({ on }) => (
    <span style={{ width: 20, height: 20, borderRadius: 6, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff",
      background: on ? "var(--ae-purple-600)" : "#fff", border: "1.5px solid " + (on ? "var(--ae-purple-600)" : "var(--ae-gray-300, #cfc9dd)") }}>
      {on && <Icon name="check" size={13} />}
    </span>
  );

  const clubOrg = openClub ? window.ADM.orgById(openClub) : null;
  const clubList = orgs.filter((o) => teamsOf(o.id).length > 0 &&
    (o.name.toLowerCase().includes(q.toLowerCase()) || (o.place || "").toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="adm-screen">
      <Crumbs items={[
        { label: "Organisasjoner", onClick: nav.openOrgs },
        { label: "Produktkatalog", onClick: nav.openCatalog },
        { label: product.name, onClick: () => nav.openCatalogProduct(product.id) },
        { label: "Koble til kampanjer", onClick: clubOrg ? () => setOpenClub(null) : undefined },
        ...(clubOrg ? [{ label: clubOrg.name }] : []),
      ]} />
      <PageHead icon="flag" title={"Koble «" + product.name + "» til kampanjer"} sub="Velg lagene som skal selge produktet — det legges til i hvert lags kampanje med felles oppsett."
        actions={<button className="adm-btn adm-btn--ghost" onClick={back}><Icon name="chevLeft" size={16} />Tilbake</button>} />
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Velg lagene som skal selge <strong>{product.name}</strong> ({window.ADM.kr(product.price)}). Produktet legges til i hvert lags kampanje med felles oppsett — sett opp én gang, bruk for mange lag.</div></div>

      {!clubOrg ? (
        /* ---- Steg 1: klubb-oversikt ---- */
        <div style={{ marginBottom: 90 }}>
          <div className="adm-tabletop adm-card" style={{ borderRadius: 16, marginBottom: 16, boxShadow: "var(--ae-shadow-card)" }}>
            <div className="adm-search" style={{ width: 340 }}>
              <Icon name="search" size={16} />
              <input placeholder="Søk klubb eller sted…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{clubList.length} klubber</div>
          </div>
          {clubList.length === 0
            ? <Empty icon="flag" title="Ingen treff" body="Ingen klubber matcher søket." />
            : <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                {clubList.map((org) => {
                  const teams = teamsOf(org.id);
                  const sc = selCountOf(org);
                  return (
                    <button key={org.id} onClick={() => setOpenClub(org.id)}
                      style={{ display: "flex", alignItems: "center", gap: 13, padding: "16px 18px", background: "#fff", border: "1px solid var(--ae-gray-150, #ececf0)", borderRadius: 16, cursor: "pointer", textAlign: "left", boxShadow: "var(--ae-shadow-card)" }}>
                      <Crest org={org} size={42} radius="28%" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="t-strong" style={{ fontSize: 15 }}>{org.name}</div>
                        <div className="t-sub"><Icon name="pin" size={11} /> {org.place} · {teams.length} lag</div>
                      </div>
                      {sc > 0 && <span className="adm-badge adm-badge--purple" style={{ padding: "3px 10px" }}>{sc} valgt</span>}
                      <Icon name="chevRight" size={18} />
                    </button>
                  );
                })}
              </div>}
        </div>
      ) : (
        /* ---- Steg 2: lag i valgt klubb ---- */
        (() => {
          const teams = teamsOf(clubOrg.id);
          const keys = teams.map((t) => clubOrg.id + "·" + t.id);
          const allOn = keys.length > 0 && keys.every((k) => sel[k]);
          return (
            <div style={{ marginBottom: 90 }}>
              <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginBottom: 14 }} onClick={() => setOpenClub(null)}><Icon name="chevLeft" size={15} />Alle klubber</button>
              <div style={{ border: "1px solid var(--ae-gray-150, #ececf0)", borderRadius: 16, overflow: "hidden", boxShadow: "var(--ae-shadow-card)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: "#faf9fe", borderBottom: "1px solid var(--ae-gray-150, #ececf0)" }}>
                  <Crest org={clubOrg} size={36} radius="28%" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t-strong" style={{ fontSize: 15.5 }}>{clubOrg.name}</div>
                    <div className="t-sub">{teams.length} lag · {selCountOf(clubOrg)} valgt</div>
                  </div>
                  <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toggleClub(clubOrg)}>{allOn ? "Fjern alle" : "Velg alle"}</button>
                </div>
                <div>
                  {teams.map((t) => {
                    const k = clubOrg.id + "·" + t.id;
                    const on = !!sel[k];
                    return (
                      <button key={k} onClick={() => toggle(k)}
                        style={{ width: "100%", display: "flex", alignItems: "center", gap: 13, padding: "14px 18px", background: on ? "#f6f3fd" : "#fff", border: "none", borderTop: "1px solid #f3f1f9", cursor: "pointer", textAlign: "left" }}>
                        <Check on={on} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="t-strong" style={{ fontSize: 14 }}>{t.name}</div>
                          <div className="t-sub">{t.level} · {t.players} spillere</div>
                        </div>
                        {t.campaigns > 0 && <span className="adm-badge adm-badge--green" style={{ padding: "2px 8px" }}>{t.campaigns} kampanjer</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()
      )}

      <div style={{ position: "sticky", bottom: 0, marginTop: -72, background: "linear-gradient(to top, var(--ae-bg, #f5f4f9) 60%, transparent)", padding: "18px 0 4px", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ae-gray-500)", marginRight: "auto" }}>{count} lag valgt</span>
        <button className="adm-btn adm-btn--ghost" onClick={back}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" disabled={count === 0} onClick={onSave}><Icon name="check" size={16} />Legg til hos {count} lag</button>
      </div>
    </div>
  );
}

/* ============ CREATE MODALS (organisasjon / lag) ============ */
function NewOrgModal({ onClose, onSave }) {
  const [f, setF] = React.useState({ name: "", short: "", place: "", clubPct: 10 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title="Ny organisasjon" icon="flag" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />Opprett</button></>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="Navn" required><input className="adm-input" placeholder="Fana Fotball" value={f.name} onChange={set("name")} /></Field>
        <Field label="Kort navn / prefiks" hint="Aldri auto-utledet fra navnet."><input className="adm-input" placeholder="Fana" value={f.short} onChange={set("short")} /></Field>
        <Field label="Sted"><input className="adm-input" placeholder="Nesttun · Bergen" value={f.place} onChange={set("place")} /></Field>
      </div>
    </Modal>
  );
}

function NewTeamModal({ org, onClose, onSave }) {
  const [f, setF] = React.useState({ name: "", level: "", players: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={"Nytt lag i " + org.name} icon="shield" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />Opprett</button></>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="Lagnavn" required><input className="adm-input" placeholder="Gutter 16" value={f.name} onChange={set("name")} /></Field>
        <Field label="Nivå"><input className="adm-input" placeholder="Aldersbestemt · G16" value={f.level} onChange={set("level")} /></Field>
        <Field label="Antall spillere"><input className="adm-input" type="number" placeholder="22" value={f.players} onChange={set("players")} /></Field>
        <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div><div>Lagets kontaktperson og kontonummer settes etterpå under «Kontakt & konto».</div></div>
      </div>
    </Modal>
  );
}

Object.assign(window, { CampaignEdit, ProductEdit, ProductImages, Ledger, Catalog, CatalogProductEdit, CatalogLink, NewOrgModal, NewTeamModal });
