/* Ærend Dugnad Admin — Nivå 3 (LAG / team workspace). The core new surface. */

const teamStyles = {
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 },
};

function TeamWorkspace({ org, team, tab, setTab, nav, toast }) {
  const camps = window.ADM.campaignsOf(org.id, team.id);
  const tabs = [
    { id: "overview", label: "Oversikt", icon: "grid3" },
    { id: "campaigns", label: "Kampanjer", icon: "flag", count: camps.length },
    { id: "users", label: "App-brukere", icon: "user", count: team.users },
    { id: "subscribers", label: "Abonnenter", icon: "heart", count: team.subscribers },
    { id: "points", label: "Poeng & kort", icon: "coins" },
    { id: "ranks", label: "Topplister", icon: "trophy" },
    { id: "contact", label: "Kontakt & konto", icon: "wallet" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[
        { label: "Organisasjoner", onClick: nav.openOrgs },
        { label: org.name, onClick: () => nav.openOrg(org.id) },
        { label: team.name },
      ]} />
      <WsHead org={org} title={team.name}
        metaItems={[{ icon: "shield", text: team.level }, { icon: "user", text: team.players + " spillere" }, { icon: "trophy", text: "Sesongplassering #" + team.rank }]}
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={() => setTab("contact")}><Icon name="wallet" size={16} />Kontakt & konto</button>
          <button className="adm-btn adm-btn--primary" onClick={() => nav.openNewCampaign(org.id, team.id)}><Icon name="plus" size={16} />Ny kampanje</button>
        </>} />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === "overview" && <TeamOverview org={org} team={team} camps={camps} nav={nav} setTab={setTab} />}
      {tab === "campaigns" && <TeamCampaigns org={org} team={team} camps={camps} nav={nav} toast={toast} />}
      {tab === "users" && <TeamUsers team={team} toast={toast} />}
      {tab === "subscribers" && <TeamSubscribers team={team} toast={toast} />}
      {tab === "points" && <TeamPoints org={org} team={team} nav={nav} toast={toast} />}
      {tab === "ranks" && <TeamRanks org={org} team={team} />}
      {tab === "contact" && <TeamContact org={org} team={team} toast={toast} />}
    </div>
  );
}

function TeamOverview({ org, team, camps, nav, setTab }) {
  const active = camps.filter((c) => c.status === "active");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-kpis" style={teamStyles.grid4}>
        <Kpi icon="coins" label="Samlet inn" value={window.ADM.kr(team.raised)} variant="money" />
        <Kpi icon="trophy" label="Sesongpoeng" value={team.seasonPts.toLocaleString("nb-NO")} variant="accent" delta={"Plassering #" + team.rank} />
        <Kpi icon="flag" label="Aktive kampanjer" value={active.length} />
        <Kpi icon="wallet" label="Til utbetaling" value={window.ADM.kr(team.payout)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-section-head"><h3 className="adm-section-title">Aktive kampanjer</h3>
            <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setTab("campaigns")}>Se alle</button></div>
          {active.length === 0 ? <div className="adm-muted" style={{ fontSize: 13.5 }}>Ingen aktive kampanjer for dette laget akkurat nå.</div>
            : active.map((c) => {
              const pct = Math.round(c.raised / c.goal * 100);
              return (
              <button key={c.id} className="adm-camprow" onClick={() => nav.openCampaign(c.id)}>
                <div className="adm-camprow-top">
                  <div className="adm-head-ic" style={{ width: 44, height: 44, borderRadius: 13, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0 }}><Icon name="flag" size={19} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 15 }}>{c.name}</div><div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}><span className="adm-statchip"><Icon name="receipt" size={11} />{c.orders} ordrer</span><span className="adm-statchip"><Icon name="box" size={11} />{c.products} produkter</span></div></div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}><div className="t-money" style={{ fontSize: 15 }}>{window.ADM.kr(c.gross)}</div><div className="t-sub" style={{ color: "var(--ae-purple-700)", fontWeight: 700 }}>{pct}% av mål</div></div>
                  <Icon name="chevRight" size={16} className="chev" style={{ flexShrink: 0 }} />
                </div>
                <div className="adm-goal" style={{ marginTop: 12, height: 7 }}><span style={{ width: Math.min(100, pct) + "%" }}></span></div>
              </button>
              );
            })}
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Lagets bidragsytere</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "var(--ae-gray-100)", borderRadius: 13, overflow: "hidden" }}>
            {[["App-brukere", team.users], ["Abonnenter", team.subscribers], ["Spillere", team.players], ["Kampanjer", team.campaigns]].map(([k, v]) => (
              <div key={k} style={{ background: "#fff", padding: "13px 14px" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{k}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--ae-midnight)", marginTop: 3 }}>{v}</div>
              </div>
            ))}
          </div>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ width: "100%", marginTop: 14 }} onClick={() => setTab("ranks")}><Icon name="trophy" size={15} />Toppscorer & rangeringer</button>
        </div>
      </div>
    </div>
  );
}

function TeamCampaigns({ org, team, camps, nav, toast }) {
  if (camps.length === 0) return <Empty icon="flag" title="Ingen kampanjer enda" body={`${team.name} har ikke kjørt noen kampanjer. Opprett den første.`}
    action={<button className="adm-btn adm-btn--primary" onClick={() => nav.openNewCampaign(org.id, team.id)}><Icon name="plus" size={16} />Ny kampanje</button>} />;
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop"><h3 className="adm-section-title">Kampanjer</h3>
        <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openNewCampaign(org.id, team.id)}><Icon name="plus" size={15} />Ny kampanje</button></div>
      <table className="adm-table">
        <thead><tr><th>Kampanje</th><th>Salgsvindu</th><th>Status</th><th className="num">Ordrer</th><th className="num">Brutto</th><th></th></tr></thead>
        <tbody>
          {camps.map((c) => (
            <tr key={c.id} className="is-click" onClick={() => nav.openCampaign(c.id)}>
              <td><div className="t-strong">{c.name}</div><div className="t-sub t-mono">ærend.no/{c.slug}</div></td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{c.salesStart} – {c.salesEnd}</td>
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

function TeamUsers({ team, toast }) {
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop">
        <div className="adm-search" style={{ width: 260 }}><Icon name="search" size={16} /><input placeholder="Søk bruker…" /></div>
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Eksporterer brukerliste")}><Icon name="receipt" size={15} />Eksport CSV</button>
      </div>
      <table className="adm-table">
        <thead><tr><th>Bruker</th><th>Kontakt</th><th className="num">Poeng</th><th>Støtter siden</th><th>Personvern</th><th>Status</th></tr></thead>
        <tbody>
          {window.ADM.USERS.map((u, i) => (
            <tr key={i}>
              <td><div className="adm-cellflex"><Avatar name={u.name} size={36} /><span className="t-strong">{u.name}</span></div></td>
              <td><div style={{ fontSize: 13 }}>{u.phone}</div><div className="t-sub">{u.email}</div></td>
              <td className="num t-num">{u.points.toLocaleString("nb-NO")}</td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{u.since}</td>
              <td><span className="adm-priv"><Icon name={u.priv === "Synlig" ? "eye" : "shield"} size={13} />{u.priv}</span></td>
              <td><Badge status={u.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TeamSubscribers({ team, toast }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-kpis" style={teamStyles.grid3}>
        <Kpi icon="heart" label="Aktive abonnenter" value={team.subscribers} variant="money" />
        <Kpi icon="coins" label="Fast støtte / mnd" value={window.ADM.kr(window.ADM.SUBSCRIBERS.filter((s) => s.status === "active").reduce((a, s) => a + s.amount, 0))} />
        <Kpi icon="refresh" label="Snitt ubrutte mnd" value={Math.round(window.ADM.SUBSCRIBERS.reduce((a, s) => a + s.months, 0) / window.ADM.SUBSCRIBERS.length)} />
      </div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Abonnenter — faste givere</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Opptil 3 abonnement per bruker</span></div>
        <table className="adm-table">
          <thead><tr><th>Giver</th><th>Månedsbeløp / bånd</th><th className="num">Ubrutte mnd</th><th className="num">Abonnement</th><th>Neste trekk</th><th>Status</th></tr></thead>
          <tbody>
            {window.ADM.SUBSCRIBERS.map((s, i) => (
              <tr key={i}>
                <td><div className="adm-cellflex"><Avatar name={s.name} size={34} /><span className="t-strong">{s.name}</span></div></td>
                <td className="t-num">{s.band}</td>
                <td className="num t-num">{s.months}</td>
                <td className="num"><span className="adm-badge adm-badge--purple" style={{ padding: "2px 9px" }}>{s.plans} / 3</span></td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{s.next}</td>
                <td><Badge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TeamPoints({ org, team, nav, toast }) {
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop"><h3 className="adm-section-title">Poeng & kort — per bruker</h3>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Kampanjekjøp · abonnement · vervinger → livstidspoeng</span></div>
      <table className="adm-table">
        <thead><tr><th>Bruker</th><th className="num">Kjøp</th><th className="num">Abonnement</th><th className="num">Vervinger</th><th className="num">Livstid</th><th className="num">Sesong</th><th>Tier</th><th>STØ</th><th></th></tr></thead>
        <tbody>
          {window.ADM.POINTS.map((p, i) => (
            <tr key={i} className="is-click" onClick={() => nav.openLedger(org.id, team.id, p.name)}>
              <td><div className="adm-cellflex"><Avatar name={p.name} size={34} /><span className="t-strong">{p.name}</span></div></td>
              <td className="num t-num">{p.buys}</td>
              <td className="num t-num">{p.subs}</td>
              <td className="num t-num">{p.refs}</td>
              <td className="num t-num" style={{ color: "var(--ae-purple-700)" }}>{p.lifetime.toLocaleString("nb-NO")}</td>
              <td className="num t-num">{p.season}</td>
              <td><Tier tier={p.tier} /></td>
              <td><Sto n={p.sto} /></td>
              <td><Icon name="chevRight" size={16} className="chev" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TeamRanks({ org, team }) {
  const boards = [
    { key: "scorer", title: "Toppscorer", sub: "Flest kampanjekjøp", icon: "flame", data: window.ADM.RANKINGS.scorer },
    { key: "assist", title: "Assistkonge", sub: "Flest vervinger", icon: "share", data: window.ADM.RANKINGS.assist },
    { key: "mvp", title: "Mest verdifulle", sub: "Høyest markedsverdi", icon: "star", data: window.ADM.RANKINGS.mvp },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
      {boards.map((b) => (
        <div key={b.key} className="adm-card adm-card--pad">
          <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 16 }}>
            <div className="adm-head-ic" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name={b.icon} size={19} /></div>
            <div><h3 className="adm-section-title" style={{ fontSize: 15 }}>{b.title}</h3><div className="t-sub">{b.sub}</div></div>
          </div>
          {b.data.map((r, i) => (
            <div key={i} className="adm-row" style={{ padding: "11px 0" }}>
              <span className={"adm-rank" + (i < 3 ? " r" + (i + 1) : "")}>{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{r.name}</div></div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "var(--ae-purple-700)" }}>{r.v}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function TeamContact({ org, team, toast }) {
  const [contact, setContact] = React.useState(team.contact);
  const [account, setAccount] = React.useState(team.account);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="adm-banner info"><div className="ic"><Icon name="info" size={16} /></div>
        <div>Lagets EGEN kontaktperson og EGET kontonummer. Kampanjeoverskudd og lag-donasjoner betales hit — uavhengig av organisasjonens hovedkonto.</div></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Lagets kontaktperson</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Navn"><input className="adm-input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></Field>
            <Field label="Rolle"><input className="adm-input" value={contact.role} onChange={(e) => setContact({ ...contact, role: e.target.value })} /></Field>
            <Field label="Telefon"><input className="adm-input" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></Field>
            <Field label="E-post"><input className="adm-input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></Field>
          </div>
        </div>
        <div className="adm-card adm-card--pad">
          <div className="adm-eyebrow" style={{ marginBottom: 14 }}>Lagets kontonummer</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Kontonummer" hint="Kampanjeoverskudd og lag-donasjoner utbetales hit."><input className="adm-input" value={account.number} onChange={(e) => setAccount({ ...account, number: e.target.value })} /></Field>
            <Field label="Kontohaver"><input className="adm-input" value={account.holder} onChange={(e) => setAccount({ ...account, holder: e.target.value })} /></Field>
            <Field label="Bank"><input className="adm-input" value={account.bank} onChange={(e) => setAccount({ ...account, bank: e.target.value })} /></Field>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4, padding: "11px 13px", background: "var(--ae-gray-50)", borderRadius: 12 }}>
              <Crest org={org} size={32} />
              <div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Tilhører {team.name} · {org.name}</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={() => toast("Kontakt & konto lagret")}><Icon name="check" size={16} />Lagre</button>
      </div>
    </div>
  );
}

Object.assign(window, { TeamWorkspace });
