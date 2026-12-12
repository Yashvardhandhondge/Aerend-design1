/* Ærend Dugnad Admin — Nivå 1 (Organisasjoner) + Nivå 2 (Organisasjon workspace). */

const orgStyles = {
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 },
};

/* ============ NIVÅ 1 — ORGANISASJONER (hjem) ============ */
function OrgsHome({ nav, toast }) {
  const [q, setQ] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const orgs = window.ADM.ORGS.filter((o) =>
    (filter === "all" || o.status === filter) &&
    (o.name.toLowerCase().includes(q.toLowerCase()) || o.place.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Organisasjoner" }]} />
      <PageHead icon="flag" title="Organisasjoner" sub="Idrettslag på Ærend Dugnad — start her og bor deg inn på ett lag om gangen."
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={nav.openCatalog}><Icon name="layers" size={16} />Produktkatalog</button>
          <button className="adm-btn adm-btn--primary" onClick={nav.openNewOrg}><Icon name="plus" size={16} />Legg til organisasjon</button>
        </>} />

      <div className="adm-tabletop adm-card" style={{ borderRadius: 16, marginBottom: 18, boxShadow: "var(--ae-shadow-card)" }}>
        <div className="adm-search" style={{ width: 320 }}>
          <Icon name="search" size={16} />
          <input placeholder="Søk organisasjon eller sted…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="adm-seg">
          {[["all", "Alle"], ["open", "Åpne"], ["paused", "Pauset"]].map(([k, l]) => (
            <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{orgs.length} av {window.ADM.ORGS.length} organisasjoner</div>
      </div>

      {orgs.length === 0
        ? <Empty icon="flag" title="Ingen treff" body="Ingen organisasjoner matcher søket. Prøv et annet navn eller legg til en ny organisasjon." />
        : <div className="adm-orggrid">
            {orgs.map((o) => (
              <button key={o.id} className="adm-orgcard" onClick={() => nav.openOrg(o.id)}>
                <div className="adm-orgcard-top">
                  <Crest org={o} size={48} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="nm">{o.name}</div>
                    <div className="lc"><Icon name="pin" size={12} />{o.place}</div>
                  </div>
                  <Badge status={o.status} />
                </div>
                <div className="adm-orgcard-stats">
                  <div><div className="k">Lag</div><div className="vv">{o.teams}</div></div>
                  <div><div className="k">Aktive kampanjer</div><div className="vv">{o.campaigns}</div></div>
                  <div><div className="k">Samlet inn</div><div className="vv money">{window.ADM.kr(o.raised)}</div></div>
                  <div><div className="k">Til utbetaling</div><div className="vv">{window.ADM.kr(o.payout)}</div></div>
                </div>
                <div className="adm-orgcard-foot">
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>{o.campaigns} aktive kampanjer</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ae-purple-700)", fontWeight: 700, fontSize: 13 }}>Åpne<Icon name="chevRight" size={15} /></span>
                </div>
              </button>
            ))}
          </div>}
    </div>
  );
}

/* ============ NY ORGANISASJON (full side) ============ */
function OrgCreate({ nav, toast }) {
  const [f, setF] = React.useState({ name: "", short: "", place: "", status: "open" });
  const [brand, setBrand] = React.useState({ primary: "#7f5fc4", secondary: "#5b5fd6", btnText: "light" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pri = /^#?[0-9a-fA-F]{6}$/.test(brand.primary) ? "#" + brand.primary.replace("#", "") : "#7f5fc4";
  const sec = /^#?[0-9a-fA-F]{6}$/.test(brand.secondary) ? "#" + brand.secondary.replace("#", "") : "#5b5fd6";
  const btnTextColor = brand.btnText === "dark" ? "#2d1b5b" : "#fff";
  const previewOrg = { name: f.name || "Ny organisasjon", short: f.short || "Ny", primary: pri };
  const onSave = () => { toast("Organisasjon opprettet"); nav.openOrgs(); };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Organisasjoner", onClick: nav.openOrgs }, { label: "Ny organisasjon" }]} />
      <PageHead icon="flag" title="Ny organisasjon" sub="Opprett et nytt idrettslag på Ærend Dugnad — profil og merkevare settes her."
        actions={<button className="adm-btn adm-btn--ghost" onClick={nav.openOrgs}><Icon name="chevLeft" size={16} />Tilbake</button>} />

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 18 }}>Organisasjonsprofil</h3>
        <div className="adm-form-grid">
          <Field label="Navn" required><input className="adm-input" placeholder="Fana Fotball" value={f.name} onChange={set("name")} /></Field>
          <Field label="Kort navn / prefiks" hint="Brukes til app-nivåer og verving — aldri auto-utledet fra navnet.">
            <input className="adm-input" placeholder="Fana" value={f.short} onChange={set("short")} /></Field>
          <Field label="Sted"><input className="adm-input" placeholder="Nesttun · Bergen" value={f.place} onChange={set("place")} /></Field>
          <Field label="Logo / tema">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Crest org={previewOrg} size={44} />
              <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Last opp logo")}><Icon name="camera" size={15} />Last opp logo</button>
            </div>
          </Field>
          <Field label="Status">
            <select className="adm-select" value={f.status} onChange={set("status")}>
              <option value="open">Åpen</option><option value="paused">Pauset</option>
            </select></Field>
        </div>
      </div>

      <div className="adm-card adm-card--pad">
        <div className="adm-section-head" style={{ marginBottom: 6 }}>
          <h3 className="adm-section-title">Merkevare — app & nettside</h3>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 18, height: 18, borderRadius: 6, background: pri, border: "1px solid rgba(45,27,91,.15)" }}></span>
            <span style={{ width: 18, height: 18, borderRadius: 6, background: sec, border: "1px solid rgba(45,27,91,.15)" }}></span>
          </span>
        </div>
        <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
          <div>Fargene gjelder <strong>både klubbens app og nettside</strong> — hoved- og sekundærfarge, knapper, lenker og detaljer utledes automatisk, så medlemmene kjenner igjen klubbens merkevare.</div></div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <ColorField label="Hovedfarge" hint="Klubbens primærfarge — knapper, lenker og highlights." value={brand.primary} onChange={(v) => setBrand({ ...brand, primary: v })} />
            <ColorField label="Sekundærfarge" hint="Støttefarge — sekundærknapper og detaljer." value={brand.secondary} onChange={(v) => setBrand({ ...brand, secondary: v })} />
            <Field label="Knappetekst" hint="Tekstfarge oppå knapper i klubbfargen.">
              <div className="adm-seg" style={{ width: "fit-content" }}>
                {[["light", "Lys"], ["dark", "Mørk"]].map(([k, l]) => (
                  <button key={k} type="button" className={brand.btnText === k ? "on" : ""} onClick={() => setBrand({ ...brand, btnText: k })}>{l}</button>
                ))}
              </div>
            </Field>
          </div>

          <div>
            <div className="adm-eyebrow" style={{ marginBottom: 10 }}>Forhåndsvisning</div>
            <div style={{ border: "1px solid var(--ae-gray-150, #ececf0)", borderRadius: 18, overflow: "hidden", boxShadow: "0 8px 24px -12px rgba(45,27,91,.3)" }}>
              <div style={{ height: 72, background: pri, display: "flex", alignItems: "center", gap: 12, padding: "0 18px" }}>
                <Crest org={previewOrg} size={40} />
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, textShadow: "0 1px 2px rgba(0,0,0,.2)" }}>{previewOrg.name}</div>
              </div>
              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14, background: "#fff" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ background: ccTint(pri), color: ccShade(pri), fontSize: 12, fontWeight: 700, padding: "4px 11px", borderRadius: 999 }}>Gull-giver</span>
                  <span style={{ color: ccShade(sec, 0.12), fontSize: 13, fontWeight: 700 }}>Se kampanjer →</span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ background: pri, color: btnTextColor, fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12, boxShadow: "0 6px 14px -5px " + pri }}>Støtt laget</span>
                  <span style={{ background: sec, color: btnTextColor, fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12 }}>Se mer</span>
                  <span style={{ background: ccTint(pri), color: ccShade(pri), fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12 }}>Les mer</span>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: ccTint(pri), overflow: "hidden" }}>
                  <div style={{ width: "68%", height: "100%", background: pri }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
        <button className="adm-btn adm-btn--ghost" onClick={nav.openOrgs}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={onSave}><Icon name="check" size={16} />Opprett organisasjon</button>
      </div>
    </div>
  );
}

/* ============ NIVÅ 2 — ORGANISASJON (arbeidsområde) ============ */
function OrgWorkspace({ org, tab, setTab, nav, toast }) {
  const teams = window.ADM.teamsOf(org.id);
  const camps = window.ADM.campaignsOf(org.id, null);
  const tabs = [
    { id: "overview", label: "Oversikt", icon: "grid3" },
    { id: "teams", label: "Lag", icon: "shield", count: teams.length },
    { id: "campaigns", label: "Kampanjer", icon: "flag", count: camps.length },
    { id: "seasons", label: "Sesonger", icon: "trophy" },
    { id: "finance", label: "Økonomi", icon: "wallet" },
    { id: "settings", label: "Innstillinger", icon: "settings" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Organisasjoner", onClick: nav.openOrgs }, { label: org.name }]} />
      <WsHead org={org} title={org.name}
        metaItems={[{ icon: "pin", text: org.place }, { icon: "shield", text: org.teams + " lag" }, { icon: "flag", text: org.campaigns + " aktive kampanjer" }]}
        actions={<>
          <Badge status={org.status} />
          <button className="adm-btn adm-btn--ghost" onClick={() => setTab("settings")}><Icon name="settings" size={16} />Innstillinger</button>
        </>} />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === "overview" && <OrgOverview org={org} teams={teams} camps={camps} nav={nav} setTab={setTab} />}
      {tab === "teams" && <OrgTeams org={org} teams={teams} nav={nav} toast={toast} />}
      {tab === "campaigns" && <OrgCampaigns org={org} camps={camps} nav={nav} toast={toast} />}
      {tab === "seasons" && <OrgSeasons org={org} nav={nav} toast={toast} />}
      {tab === "finance" && <OrgFinance org={org} toast={toast} />}
      {tab === "settings" && <OrgSettings org={org} toast={toast} />}
    </div>
  );
}

function OrgOverview({ org, teams, camps, nav, setTab }) {
  const active = camps.filter((c) => c.status === "active");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-kpis" style={orgStyles.grid4}>
        <Kpi icon="shield" label="Lag" value={org.teams} />
        <Kpi icon="flag" label="Aktive kampanjer" value={org.campaigns} />
        <Kpi icon="coins" label="Samlet inn (netto)" value={window.ADM.kr(org.raised)} variant="money" delta="+12 % mot forrige sesong" deltaKind="up" />
        <Kpi icon="wallet" label="Til utbetaling" value={window.ADM.kr(org.payout)} variant="accent" delta={org.teams + " lag i intern sesong"} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-section-head">
            <h3 className="adm-section-title">Aktive kampanjer</h3>
            <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setTab("campaigns")}>Se alle</button>
          </div>
          {active.length === 0 ? <div className="adm-muted" style={{ fontSize: 13.5 }}>Ingen aktive kampanjer akkurat nå.</div>
            : <div>
                {active.map((c) => {
                  const pct = Math.round(c.raised / c.goal * 100);
                  return (
                  <button key={c.id} className="adm-camprow" onClick={() => nav.openCampaign(c.id)}>
                    <div className="adm-camprow-top">
                      <div className="adm-head-ic" style={{ width: 44, height: 44, borderRadius: 13, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0 }}><Icon name="flag" size={19} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="t-strong" style={{ fontSize: 15 }}>{c.name}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                          <span className="adm-statchip"><Icon name="shield" size={11} />{(window.ADM.teamOf(org.id, c.team) || {}).name || "Hele klubben"}</span>
                          <span className="adm-statchip"><Icon name="receipt" size={11} />{c.orders} ordrer</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div className="t-money" style={{ fontSize: 15 }}>{window.ADM.kr(c.gross)}</div>
                        <div className="t-sub" style={{ color: "var(--ae-purple-700)", fontWeight: 700 }}>{pct}% av mål</div>
                      </div>
                      <Icon name="chevRight" size={16} className="chev" style={{ flexShrink: 0 }} />
                    </div>
                    <div className="adm-goal" style={{ marginTop: 12, height: 7 }}><span style={{ width: Math.min(100, pct) + "%" }}></span></div>
                  </button>
                  );
                })}
              </div>}
        </div>

        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Lag i organisasjonen</h3>
          <div className="t-sub" style={{ marginBottom: 14 }}>Intern rangering på sesongpoeng</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {(() => {
              const top = teams.slice(0, 5);
              const maxPts = Math.max(1, ...top.map((t) => t.seasonPts));
              return top.map((t) => {
                const medal = t.rank <= 3 ? " r" + t.rank : "";
                return (
                  <button key={t.id} className="adm-teamrow" style={{ width: "100%", border: 0, cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 13, padding: "11px 12px", borderRadius: 13, background: t.rank <= 3 ? "#faf9fe" : "#fff" }} onClick={() => nav.openTeam(org.id, t.id)}>
                    <span className={"adm-rank" + medal} style={{ width: 34, height: 34, borderRadius: 11, fontSize: 14, flexShrink: 0 }}>{t.rank}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="t-strong" style={{ fontSize: 14.5 }}>{t.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                        <span style={{ height: 5, borderRadius: 999, background: "var(--ae-gray-100)", flex: 1, overflow: "hidden", maxWidth: 120 }}><span style={{ display: "block", height: "100%", borderRadius: 999, width: Math.round((t.seasonPts / maxPts) * 100) + "%", background: t.rank <= 3 ? "var(--ae-shiny-purple)" : "var(--ae-purple-300, #c4b1ec)" }}></span></span>
                        <span className="t-sub">{t.players} spillere</span>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div className="t-num" style={{ fontSize: 16, fontWeight: 800, color: "var(--ae-purple-700)", fontVariantNumeric: "tabular-nums" }}>{t.seasonPts.toLocaleString("nb-NO")}</div>
                      <div className="adm-eyebrow" style={{ fontSize: 9.5 }}>poeng</div>
                    </div>
                    <Icon name="chevRight" size={16} className="chev" />
                  </button>
                );
              });
            })()}
          </div>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ width: "100%", marginTop: 14 }} onClick={() => setTab("teams")}>Alle {teams.length} lag</button>
        </div>
      </div>
    </div>
  );
}

function OrgTeams({ org, teams, nav, toast }) {
  const [addTeam, setAddTeam] = React.useState(false);
  if (teams.length === 0) {
    return <><Empty icon="shield" title="Ingen lag enda" body={`${org.name} har ingen registrerte lag. Legg til det første for å starte kampanjer og sesonger.`}
      action={<button className="adm-btn adm-btn--primary" onClick={() => setAddTeam(true)}><Icon name="plus" size={16} />Legg til lag</button>} />
      {addTeam && <NewTeamModal org={org} onClose={() => setAddTeam(false)} onSave={() => { setAddTeam(false); toast("Lag opprettet"); }} />}</>;
  }
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop">
        <div className="adm-search" style={{ width: 280 }}><Icon name="search" size={16} /><input placeholder="Søk lag…" /></div>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setAddTeam(true)}><Icon name="plus" size={15} />Legg til lag</button>
      </div>
      <table className="adm-table">
        <thead><tr><th>Lag</th><th>Nivå</th><th className="num">Spillere</th><th className="num">Kampanjer</th><th className="num">Samlet inn</th><th className="num">Sesongpoeng</th><th>Plassering</th><th></th></tr></thead>
        <tbody>
          {teams.map((t) => (
            <tr key={t.id} className="is-click" onClick={() => nav.openTeam(org.id, t.id)}>
              <td><div className="adm-cellflex"><span className="adm-rank" style={{ background: org.crest, color: "#fff" }}>{t.name.split(" ").map((w) => w[0]).slice(0,2).join("")}</span><span className="t-strong">{t.name}</span></div></td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{t.level}</td>
              <td className="num t-num">{t.players}</td>
              <td className="num t-num">{t.campaigns}</td>
              <td className="num t-money">{window.ADM.kr(t.raised)}</td>
              <td className="num t-num">{t.seasonPts.toLocaleString("nb-NO")}</td>
              <td><span className={"adm-rank" + (t.rank <= 3 ? " r" + t.rank : "")}>{t.rank}</span></td>
              <td><Icon name="chevRight" size={16} className="chev" /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {addTeam && <NewTeamModal org={org} onClose={() => setAddTeam(false)} onSave={() => { setAddTeam(false); toast("Lag opprettet"); }} />}
    </div>
  );
}

function OrgCampaigns({ org, camps, nav, toast }) {
  if (camps.length === 0) return <Empty icon="flag" title="Ingen kampanjer enda" body="Opprett den første kampanjen for et av lagene i organisasjonen."
    action={<button className="adm-btn adm-btn--primary" onClick={() => nav.openNewCampaign(org.id, null)}><Icon name="plus" size={16} />Ny kampanje</button>} />;
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop">
        <div className="adm-search" style={{ width: 260 }}><Icon name="search" size={16} /><input placeholder="Søk kampanje…" /></div>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openNewCampaign(org.id, null)}><Icon name="plus" size={15} />Ny kampanje</button>
      </div>
      <table className="adm-table">
        <thead><tr><th>Kampanje</th><th>Lag</th><th>Slug</th><th>Status</th><th className="num">Ordrer</th><th className="num">Brutto</th><th></th></tr></thead>
        <tbody>
          {camps.map((c) => (
            <tr key={c.id} className="is-click" onClick={() => nav.openCampaign(c.id)}>
              <td className="t-strong">{c.name}</td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{(window.ADM.teamOf(org.id, c.team) || {}).name || "Hele klubben"}</td>
              <td><span className="t-mono">ærend.no/{c.slug}</span></td>
              <td><Badge status={c.status} /></td>
              <td className="num t-num">{c.orders}</td>
              <td className="num t-money">{window.ADM.kr(c.gross)}</td>
              <td><Icon name="chevRight" size={16} className="chev" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrgSeasons({ org, nav, toast }) {
  const [adding, setAdding] = React.useState(false);
  const [editing, setEditing] = React.useState(null);
  const seasons = window.ADM.seasonsOf(org.id);
  const active = seasons.find((s) => s.status === "active") || seasons[0];
  const rows = window.ADM.standingsOf(org.id);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-banner info"><div className="ic"><Icon name="trophy" size={18} /></div>
        <div>Intern sesong — kun lagene i <b>{org.name}</b> konkurrerer mot hverandre. Organisasjoner konkurrerer aldri mot hverandre.</div></div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Sesonger — {org.name}</h3>
          <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setAdding(true)}><Icon name="plus" size={15} />Ny sesong</button></div>
        <table className="adm-table">
          <thead><tr><th>Etikett</th><th>Periode</th><th className="num">Premie</th><th>Premiesone</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {seasons.map((s) => (
              <tr key={s.id}>
                <td className="t-strong">{s.label}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{s.period}</td>
                <td className="num t-num">{window.ADM.kr(s.prize)}</td>
                <td><span className="adm-badge adm-badge--green" style={{ padding: "2px 9px" }}>{"Topp " + s.zone}</span></td>
                <td><Badge status={s.status} /></td>
                <td><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEditing(s)}>Rediger</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Tabellstilling — {active.label}</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, fontWeight: 700, color: "var(--ae-success)" }}>{"Premiesone: topp " + active.zone + " lag"}</span></div>
        <table className="adm-table">
          <thead><tr><th>#</th><th>Lag</th><th className="num">Spillere</th><th className="num">Ordrer</th><th className="num">Sesongpoeng</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={"is-click" + (r.pos <= active.zone ? " prize-zone" : "")} onClick={() => nav.openTeam(org.id, r.id)}>
                <td><span className={"adm-rank" + (r.pos <= 3 ? " r" + r.pos : "")}>{r.pos}</span></td>
                <td className="t-strong">{r.team}</td>
                <td className="num t-num">{r.players}</td>
                <td className="num t-num">{r.orders}</td>
                <td className="num t-num">{r.pts.toLocaleString("nb-NO")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding && <SeasonForm org={org} onClose={() => setAdding(false)} onSave={() => { setAdding(false); toast("Sesong opprettet"); }} />}
      {editing && <SeasonForm org={org} season={editing} onClose={() => setEditing(null)} onSave={() => { setEditing(null); toast("Sesong oppdatert"); }} />}

      <SeasonPrizes org={org} season={active} toast={toast} />
    </div>
  );
}

/* Premier — redigeres i panelet, vises i klubbens app ved sesongslutt.
   3 lag-premier (ligaplassering) + 3 individuelle kåringer. */
function PrizeCard({ badge, eyebrow, prize, onChange }) {
  const kr = window.ADM.kr;
  const imgPalette = [
    "linear-gradient(135deg,#efe7fb,#d7c6f2)",
    "linear-gradient(135deg,#e7eefb,#c6d6f2)",
    "linear-gradient(135deg,#fbeef0,#f2c6d2)",
    "linear-gradient(135deg,#eafaf0,#c6f0d8)",
    "linear-gradient(135deg,#fbf3e0,#f0dcae)",
  ];
  const nextImg = () => imgPalette[Math.floor(Math.random() * imgPalette.length)];
  const cornerBtn = { width: 28, height: 28, borderRadius: 8, border: "none", background: "rgba(255,255,255,.92)", boxShadow: "0 1px 4px rgba(20,16,40,.18)", cursor: "pointer", display: "grid", placeItems: "center", color: "var(--ae-midnight)" };
  return (
    <div style={{ border: "1.5px solid var(--ae-gray-100)", borderRadius: 16, overflow: "hidden", background: prize.show ? "#fff" : "#fbfafe", opacity: prize.show ? 1 : 0.72, transition: "opacity .14s" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", borderBottom: "1px solid var(--ae-gray-100)" }}>
        {badge}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{eyebrow}</div>
          <div className="t-strong" style={{ fontSize: 14.5, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{prize.title || "Ingen premie satt"}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
          <Toggle on={prize.show} onClick={() => onChange({ ...prize, show: !prize.show })} />
          <span style={{ fontSize: 11, fontWeight: 700, color: prize.show ? "var(--ae-success)" : "var(--ae-gray-500)" }}>{prize.show ? "Vises i app" : "Skjult"}</span>
        </div>
      </div>
      <div style={{ padding: "13px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Bilde</span>
            {prize.img && <button onClick={() => onChange({ ...prize, img: null })} style={{ appearance: "none", border: 0, background: "transparent", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "var(--ae-gray-500)", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}><Icon name="trash" size={13} />Fjern</button>}
          </div>
          {prize.img ? (
            <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", aspectRatio: "16 / 9", background: prize.img, border: "1.5px solid var(--ae-purple-300, #cdb8f0)", display: "grid", placeItems: "center" }}>
              <Icon name="gift" size={28} style={{ color: "rgba(60,40,110,.34)" }} />
              <span style={{ position: "absolute", top: 9, left: 9, display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 999, background: "rgba(255,255,255,.92)", color: "var(--ae-purple-700)", fontSize: 10.5, fontWeight: 800, letterSpacing: ".02em" }}><Icon name="camera" size={11} />Vises i appen</span>
              <button title="Bytt bilde" onClick={() => onChange({ ...prize, img: nextImg() })} style={{ ...cornerBtn, position: "absolute", bottom: 9, right: 9 }}><Icon name="camera" size={14} /></button>
            </div>
          ) : (
            <button onClick={() => onChange({ ...prize, img: nextImg() })} style={{ width: "100%", border: "1.5px dashed var(--ae-gray-300)", background: "var(--ae-gray-50)", borderRadius: 12, padding: "16px 14px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, color: "var(--ae-purple-700)" }}>
              <Icon name="camera" size={22} /><span style={{ fontWeight: 700, fontSize: 12.5 }}>Last opp bilde</span>
              <span className="t-sub">Vises i appen ved sesongslutt · PNG/JPG</span>
            </button>
          )}
        </div>
        <Field label="Premie"><input className="adm-input" value={prize.title} placeholder="F.eks. Gavekort 5 000 kr" onChange={(e) => onChange({ ...prize, title: e.target.value })} /></Field>
        <Field label="Beskrivelse"><input className="adm-input" value={prize.desc} placeholder="Kort beskrivelse som vises i appen" onChange={(e) => onChange({ ...prize, desc: e.target.value })} /></Field>
        <Field label="Verdi (kr)" hint="0 = vises uten kronebeløp i appen.">
          <div className="adm-input-pre"><span className="pre">kr</span><input className="adm-input" type="number" min="0" style={{ border: 0, borderRadius: 0 }} value={prize.value} onChange={(e) => onChange({ ...prize, value: parseInt(e.target.value || "0", 10) })} /></div>
        </Field>
      </div>
    </div>
  );
}

function SeasonPrizes({ org, season, toast }) {
  const [prizes, setPrizes] = React.useState(() => window.ADM.prizesOf(org.id));
  const [dirty, setDirty] = React.useState(false);
  React.useEffect(() => { setPrizes(window.ADM.prizesOf(org.id)); setDirty(false); }, [org.id]);
  const setLeague = (i, p) => { setPrizes((s) => ({ ...s, league: s.league.map((x, j) => j === i ? p : x) })); setDirty(true); };
  const setAward = (k, p) => { setPrizes((s) => ({ ...s, awards: { ...s.awards, [k]: p } })); setDirty(true); };
  const medal = [
    { bg: "linear-gradient(150deg,#F4D06A,#D8A93A)", label: "1. plass i ligaen", ring: "#E8B53C" },
    { bg: "linear-gradient(150deg,#DCE0E8,#AEB6C6)", label: "2. plass i ligaen", ring: "#AEB6C6" },
    { bg: "linear-gradient(150deg,#E0A87A,#B97842)", label: "3. plass i ligaen", ring: "#C0875A" },
  ];
  const awardMeta = [
    { key: "scorer", icon: "flame", label: "Toppscorer", hint: "Flest kampanjekjøp" },
    { key: "assist", icon: "share", label: "Assistkonge", hint: "Flest vervinger" },
    { key: "mvp", icon: "star", label: "Mest verdifulle spiller", hint: "Høyest markedsverdi" },
  ];
  const shownCount = prizes.league.filter((p) => p.show).length + Object.values(prizes.awards).filter((p) => p.show).length;
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
        <div className="adm-head-ic" style={{ width: 34, height: 34, borderRadius: 11, background: "var(--ae-shiny-purple)", color: "#fff", boxShadow: "none" }}><Icon name="gift" size={16} /></div>
        <div>
          <h3 className="adm-section-title">Premier — {season.label}</h3>
          <div className="t-sub" style={{ marginTop: 2 }}>Vises i {org.name}-appen ved sesongslutt · {shownCount} av 6 premier synlige</div>
        </div>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} disabled={!dirty} onClick={() => { setDirty(false); toast("Premier lagret for " + season.label + " · " + org.name); }}><Icon name="check" size={15} />Lagre premier</button>
      </div>
      <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-midnight)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}><Icon name="trophy" size={15} style={{ color: "var(--ae-purple-700)" }} />Ligaen — lagpremier</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
            {prizes.league.map((p, i) => (
              <PrizeCard key={p.place} prize={p} eyebrow={medal[i].label} onChange={(np) => setLeague(i, np)}
                badge={<div style={{ width: 38, height: 38, borderRadius: 12, background: medal[i].bg, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 16, flexShrink: 0, boxShadow: "0 2px 6px -2px rgba(45,27,91,.4)" }}>{p.place}</div>} />
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-midnight)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}><Icon name="star" size={15} style={{ color: "var(--ae-purple-700)" }} />Individuelle kåringer</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
            {awardMeta.map((a) => (
              <PrizeCard key={a.key} prize={prizes.awards[a.key]} eyebrow={a.label} onChange={(np) => setAward(a.key, np)}
                badge={<div className="adm-head-ic" style={{ width: 38, height: 38, borderRadius: 12, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0 }}><Icon name={a.icon} size={18} /></div>} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrgFinance({ org, toast }) {
  const MONTHS = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
  const allSetts = window.ADM.SETTLEMENTS.filter((s) => s.org === org.name);
  const pending = window.ADM.PAYOUTS.filter((p) => p.org === org.name && p.status === "pending");
  const years = Array.from(new Set(allSetts.map((s) => (s.period || "").slice(0, 4)).filter(Boolean))).sort().reverse();
  const [month, setMonth] = React.useState("all");
  const [year, setYear] = React.useState("all");
  const periodActive = year !== "all" || month !== "all";
  const periodLabel = periodActive
    ? ((month !== "all" ? MONTHS[parseInt(month, 10) - 1].charAt(0).toUpperCase() + MONTHS[parseInt(month, 10) - 1].slice(1) + " " : "") + (year !== "all" ? year : "alle år"))
    : "All historikk";
  const setts = allSetts.filter((s) => (year === "all" || (s.period || "").slice(0, 4) === year) && (month === "all" || (s.period || "").slice(5, 7) === month));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-kpis" style={orgStyles.grid3}>
        <Kpi icon="coins" label="Inntekter (sesong)" value={window.ADM.kr(org.raised)} variant="money" />
        <Kpi icon="wallet" label="Venter på utbetaling" value={window.ADM.kr(org.payout)} delta={pending.length + " linjer i kø"} deltaKind="warn" />
        <Kpi icon="cash" label="Klubbandel" value={org.clubPct} unit="%" delta="av brutto per ordrelinje" />
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
          <h3 className="adm-section-title">Settlements per kampanje</h3>
          <span className="adm-statchip accent">{periodLabel}</span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Icon name="calendar" size={15} style={{ color: "var(--ae-gray-500)" }} />
            <select className="adm-select" style={{ width: 152, height: 38 }} value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="all">Alle måneder</option>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
            </select>
            <select className="adm-select" style={{ width: 100, height: 38 }} value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="all">Alle år</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {periodActive && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Nullstill</button>}
            <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Eksporterer " + setts.length + " settlements · " + periodLabel)}><Icon name="receipt" size={15} />Eksport CSV</button>
          </div>
        </div>
        {setts.length === 0
          ? <div style={{ padding: "38px 18px", textAlign: "center" }}>
              <div className="adm-muted" style={{ fontSize: 13.5 }}>Ingen settlements i valgt periode.</div>
              <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 12 }} onClick={() => { setYear("all"); setMonth("all"); }}><Icon name="x" size={14} />Vis all historikk</button>
            </div>
          : <table className="adm-table">
          <thead><tr><th>Settlement</th><th>Kampanje</th><th className="num">Brutto</th><th className="num">Leverandør</th><th className="num">Overskudd</th><th className="num">Netto til lag</th><th className="num">Ærend-margin</th><th>Periode</th><th>Status</th></tr></thead>
          <tbody>
            {setts.map((s) => (
              <tr key={s.id}>
                <td className="t-mono">{s.id}</td>
                <td className="t-strong">{s.camp}</td>
                <td className="num t-num">{window.ADM.kr(s.gross)}</td>
                <td className="num adm-muted">−{window.ADM.kr(s.supplier)}</td>
                <td className="num t-num">{window.ADM.kr(s.surplus)}</td>
                <td className="num t-money">{window.ADM.kr(s.net)}</td>
                <td className="num adm-muted">{window.ADM.kr(s.margin)}</td>
                <td className="adm-muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{s.date}</td>
                <td><Badge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>}
      </div>
    </div>
  );
}

/* ---- Fargehjelpere + spektrum-velger (drag + HEX) ---- */
function ccHexToRgb(h) { h = (h || "").replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }; }
function ccRgbToHex(r, g, b) { const t = (x) => ("0" + Math.round(Math.max(0, Math.min(255, x))).toString(16)).slice(-2); return "#" + t(r) + t(g) + t(b); }
function ccRgbToHsv({ r, g, b }) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return { h, s: mx ? d / mx : 0, v: mx }; }
function ccHsvToHex({ h, s, v }) { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; let r, g, b; if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x]; return ccRgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255); }
function ccMix(hex, target, amt) { const a = ccHexToRgb(hex), b = ccHexToRgb(target); return ccRgbToHex(a.r + (b.r - a.r) * amt, a.g + (b.g - a.g) * amt, a.b + (b.b - a.b) * amt); }
const ccTint = (hex, amt) => ccMix(hex, "#ffffff", amt == null ? 0.86 : amt);
const ccShade = (hex, amt) => ccMix(hex, "#000000", amt == null ? 0.22 : amt);
const ccClamp = (n) => Math.max(0, Math.min(1, n));
const CC_PRESETS = ["#7f5fc4", "#5b5fd6", "#1f9c8a", "#a23e8c", "#dc4040", "#22a769", "#c98a1a", "#2d1b5b", "#e0533a", "#0f7bd6"];

function ColorField({ label, hint, value, onChange }) {
  const valid = /^#?[0-9a-fA-F]{6}$/.test(value || "");
  const hex = valid ? ("#" + value.replace("#", "")) : "#7f5fc4";
  const hsv = ccRgbToHsv(ccHexToRgb(hex));
  const [text, setText] = React.useState(value);
  React.useEffect(() => { setText(value); }, [value]);
  const svRef = React.useRef(null), hueRef = React.useRef(null);
  const fromSV = (e) => { const r = svRef.current.getBoundingClientRect(); const s = ccClamp((e.clientX - r.left) / r.width); const v = 1 - ccClamp((e.clientY - r.top) / r.height); onChange(ccHsvToHex({ h: hsv.h, s, v })); };
  const fromHue = (e) => { const r = hueRef.current.getBoundingClientRect(); const h = ccClamp((e.clientX - r.left) / r.width) * 360; onChange(ccHsvToHex({ h, s: hsv.s || 1, v: hsv.v || 1 })); };
  const drag = (fn) => (e) => { e.preventDefault(); const el = e.currentTarget; try { el.setPointerCapture(e.pointerId); } catch (x) {} fn(e); const mv = (ev) => fn(ev); const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); }; el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); };
  const onText = (e) => { const v = e.target.value; setText(v); if (/^#?[0-9a-fA-F]{6}$/.test(v)) onChange("#" + v.replace("#", "")); };
  const hueColor = ccHsvToHex({ h: hsv.h, s: 1, v: 1 });
  return (
    <Field label={label} hint={hint}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4, maxWidth: 320 }}>
        <div ref={svRef} onPointerDown={drag(fromSV)} style={{ position: "relative", height: 120, borderRadius: 12, cursor: "crosshair", touchAction: "none",
          background: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, " + hueColor + ")" }}>
          <span style={{ position: "absolute", left: (hsv.s * 100) + "%", top: ((1 - hsv.v) * 100) + "%", width: 16, height: 16, marginLeft: -8, marginTop: -8, borderRadius: "50%", background: hex, border: "2.5px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,.4)", pointerEvents: "none" }}></span>
        </div>
        <div ref={hueRef} onPointerDown={drag(fromHue)} style={{ position: "relative", height: 14, borderRadius: 99, cursor: "pointer", touchAction: "none",
          background: "linear-gradient(to right,#f00 0%,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00 100%)" }}>
          <span style={{ position: "absolute", left: (hsv.h / 360 * 100) + "%", top: "50%", width: 16, height: 16, marginLeft: -8, marginTop: -8, borderRadius: "50%", background: hueColor, border: "2.5px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,.35)", pointerEvents: "none" }}></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 34, height: 34, borderRadius: 9, background: hex, border: "1px solid rgba(45,27,91,.15)", flexShrink: 0 }}></span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid var(--ae-gray-200, #e3def0)", borderRadius: 10, padding: "0 10px", height: 38, maxWidth: 130 }}>
            <span style={{ color: "var(--ae-gray-500)", fontWeight: 700 }}>#</span>
            <input value={(text || "").replace("#", "")} onChange={onText} maxLength={6} spellCheck={false}
              style={{ border: 0, outline: 0, background: "transparent", font: "inherit", fontSize: 14, fontWeight: 600, letterSpacing: ".04em", textTransform: "uppercase", width: "100%", color: "var(--ae-ink)" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {CC_PRESETS.map((p) => (
            <button key={p} type="button" title={p} onClick={() => onChange(p)}
              style={{ width: 22, height: 22, borderRadius: 7, background: p, cursor: "pointer", border: hex.toLowerCase() === p.toLowerCase() ? "2px solid var(--ae-midnight)" : "1px solid rgba(45,27,91,.15)" }}></button>
          ))}
        </div>
      </div>
    </Field>
  );
}

/* Klubbens merkevarefarger — samme palett som nettsiden (club-picker) og
   Custom Dugnad-appen. Valgt aksent gjelder BÅDE nettside og app: primærfarge,
   knapper, lenker, highlights og gradient utledes automatisk. */
const BRAND_ACCENTS = [
  { id: "purple",  name: "Lilla",   c6: "rgb(127,95,196)", c7: "rgb(107,79,168)", c1: "rgb(232,222,245)", sh: "linear-gradient(150deg,#a98fe0 0%,#7f5fc4 55%,#6b4fa8 100%)" },
  { id: "blue",    name: "Blå",     c6: "#5b5fd6", c7: "#4a4eb8", c1: "#e3e3f8", sh: "linear-gradient(150deg,#9396e6 0%,#5b5fd6 55%,#4a4eb8 100%)" },
  { id: "teal",    name: "Petrol",  c6: "#1f9c8a", c7: "#177e70", c1: "#d8efeb", sh: "linear-gradient(150deg,#5cc4b6 0%,#1f9c8a 55%,#177e70 100%)" },
  { id: "magenta", name: "Magenta", c6: "#a23e8c", c7: "#853274", c1: "#f4def0", sh: "linear-gradient(150deg,#cf7ec0 0%,#a23e8c 55%,#853274 100%)" },
  { id: "red",     name: "Rød",     c6: "#dc4040", c7: "#b53030", c1: "#fbe3e3", sh: "linear-gradient(150deg,#e8616e,#cf3b3b)" },
  { id: "green",   name: "Grønn",   c6: "#22a769", c7: "#1f8a55", c1: "#d8f0e4", sh: "linear-gradient(150deg,#33b777,#1f8a55)" },
  { id: "amber",   name: "Gul",     c6: "#c98a1a", c7: "#a8721a", c1: "#f6ecd5", sh: "linear-gradient(150deg,#e0a93a,#c2871c)" },
];

function OrgSettings({ org, toast }) {
  const [contact, setContact] = React.useState(org.contact);
  const [account, setAccount] = React.useState(org.account);
  const [profile, setProfile] = React.useState({ name: org.name, short: org.short, place: org.place, clubPct: org.clubPct, status: org.status });
  const [brand, setBrand] = React.useState({ primary: org.primary || "#7f5fc4", secondary: org.secondary || "#5b5fd6", btnText: "light" });
  const pri = /^#?[0-9a-fA-F]{6}$/.test(brand.primary) ? "#" + brand.primary.replace("#", "") : "#7f5fc4";
  const sec = /^#?[0-9a-fA-F]{6}$/.test(brand.secondary) ? "#" + brand.secondary.replace("#", "") : "#5b5fd6";
  const btnTextColor = brand.btnText === "dark" ? "var(--ae-midnight)" : "#fff";
  const save = () => toast("Organisasjonsprofil lagret");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-card adm-card--pad">
        <h3 className="adm-section-title" style={{ marginBottom: 18 }}>Organisasjonsprofil</h3>
        <div className="adm-form-grid">
          <Field label="Navn" required><input className="adm-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
          <Field label="Kort navn / prefiks" hint="Brukes til app-nivåer og verving — aldri auto-utledet fra navnet.">
            <input className="adm-input" value={profile.short} onChange={(e) => setProfile({ ...profile, short: e.target.value })} /></Field>
          <Field label="Sted"><input className="adm-input" value={profile.place} onChange={(e) => setProfile({ ...profile, place: e.target.value })} /></Field>
          <Field label="Logo / tema">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Crest org={org} size={44} />
              <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Last opp logo")}><Icon name="camera" size={15} />Bytt logo</button>
            </div>
          </Field>
          <Field label="Status">
            <select className="adm-select" value={profile.status} onChange={(e) => setProfile({ ...profile, status: e.target.value })}>
              <option value="open">Åpen</option><option value="paused">Pauset</option>
            </select></Field>
        </div>
      </div>

      {/* Merkevare — farger for app & nettside */}
      <div className="adm-card adm-card--pad">
        <div className="adm-section-head" style={{ marginBottom: 6 }}>
          <h3 className="adm-section-title">Merkevare — app & nettside</h3>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 18, height: 18, borderRadius: 6, background: pri, border: "1px solid rgba(45,27,91,.15)" }}></span>
            <span style={{ width: 18, height: 18, borderRadius: 6, background: sec, border: "1px solid rgba(45,27,91,.15)" }}></span>
          </span>
        </div>
        <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
          <div>Fargene gjelder <strong>både klubbens app og nettside</strong> — hoved- og sekundærfarge, knapper, lenker og gradienter utledes automatisk, så medlemmene kjenner igjen klubbens merkevare.</div></div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <ColorField label="Hovedfarge" hint="Klubbens primærfarge — knapper, lenker og highlights." value={brand.primary} onChange={(v) => setBrand({ ...brand, primary: v })} />
            <ColorField label="Sekundærfarge" hint="Støttefarge — gradient, sekundærknapper og detaljer." value={brand.secondary} onChange={(v) => setBrand({ ...brand, secondary: v })} />
            <Field label="Knappetekst" hint="Tekstfarge oppå knapper i klubbfargen.">
              <div className="adm-seg" style={{ width: "fit-content" }}>
                {[["light", "Lys"], ["dark", "Mørk"]].map(([k, l]) => (
                  <button key={k} type="button" className={brand.btnText === k ? "on" : ""} onClick={() => setBrand({ ...brand, btnText: k })}>{l}</button>
                ))}
              </div>
            </Field>
          </div>

          {/* Live forhåndsvisning */}
          <div>
            <div className="adm-eyebrow" style={{ marginBottom: 10 }}>Forhåndsvisning</div>
            <div style={{ border: "1px solid var(--ae-gray-150, #ececf0)", borderRadius: 18, overflow: "hidden", boxShadow: "0 8px 24px -12px rgba(45,27,91,.3)" }}>
              <div style={{ height: 72, background: pri, display: "flex", alignItems: "center", gap: 12, padding: "0 18px" }}>
                <Crest org={org} size={40} />
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, textShadow: "0 1px 2px rgba(0,0,0,.2)" }}>{profile.name}</div>
              </div>
              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14, background: "#fff" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ background: ccTint(pri), color: ccShade(pri), fontSize: 12, fontWeight: 700, padding: "4px 11px", borderRadius: 999 }}>Gull-giver</span>
                  <span style={{ color: ccShade(sec, 0.12), fontSize: 13, fontWeight: 700 }}>Se kampanjer →</span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ background: pri, color: btnTextColor, fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12, boxShadow: "0 6px 14px -5px " + pri }}>Støtt laget</span>
                  <span style={{ background: sec, color: btnTextColor, fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12 }}>Se mer</span>
                  <span style={{ background: ccTint(pri), color: ccShade(pri), fontSize: 13.5, fontWeight: 700, padding: "10px 18px", borderRadius: 12 }}>Les mer</span>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: ccTint(pri), overflow: "hidden" }}>
                  <div style={{ width: "68%", height: "100%", background: pri }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Hovedkontaktperson</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Navn"><input className="adm-input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></Field>
            <Field label="Rolle"><input className="adm-input" value={contact.role} onChange={(e) => setContact({ ...contact, role: e.target.value })} /></Field>
            <Field label="Telefon"><input className="adm-input" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></Field>
            <Field label="E-post"><input className="adm-input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></Field>
          </div>
        </div>
        <div className="adm-card adm-card--pad">
          <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Hovedkontonummer</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Kontonummer" hint="Organisasjonens utbetalingskonto."><input className="adm-input" value={account.number} onChange={(e) => setAccount({ ...account, number: e.target.value })} /></Field>
            <Field label="Kontohaver"><input className="adm-input" value={account.holder} onChange={(e) => setAccount({ ...account, holder: e.target.value })} /></Field>
            <Field label="Bank"><input className="adm-input" value={account.bank} onChange={(e) => setAccount({ ...account, bank: e.target.value })} /></Field>
            <div className="adm-banner info" style={{ marginTop: 4 }}><div className="ic"><Icon name="info" size={16} /></div><div>Hvert lag har sitt EGET kontonummer i tillegg — settes per lag under «Kontakt & konto».</div></div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={save}><Icon name="check" size={16} />Lagre profil</button>
      </div>
    </div>
  );
}

Object.assign(window, { OrgsHome, OrgCreate, OrgWorkspace });
