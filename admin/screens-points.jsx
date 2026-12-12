/* Ærend Dugnad Admin — global POENG-seksjon.
   Klubb-først: velg klubb → se lagene og medlemmene med vervinger, donasjons-
   abonnement (+ metall), kampanjekjøp, full poengoversikt og STØ-kort-rating. */

/* Bygg klubb → lag → medlem-tre fra MEMBERS. */
function pointsTree() {
  const M = window.ADM.MEMBERS;
  const map = {};
  M.forEach((m) => {
    if (!map[m.orgId]) map[m.orgId] = { orgId: m.orgId, org: m.org, teamMap: {}, members: 0, donors: 0, lifetime: 0, season: 0, refs: 0, buys: 0, stoSum: 0 };
    const c = map[m.orgId];
    if (!c.teamMap[m.team]) c.teamMap[m.team] = { team: m.team, members: [], donors: 0, lifetime: 0, season: 0, refs: 0, buys: 0, stoSum: 0 };
    const t = c.teamMap[m.team];
    t.members.push(m); t.lifetime += m.lifetime; t.season += m.season; t.refs += m.refs; t.buys += m.buys; t.stoSum += m.sto; if (m.donAmount) t.donors += 1;
    c.members += 1; c.lifetime += m.lifetime; c.season += m.season; c.refs += m.refs; c.buys += m.buys; c.stoSum += m.sto; if (m.donAmount) c.donors += 1;
  });
  return Object.values(map).map((c) => ({
    ...c, avgSto: c.members ? c.stoSum / c.members : 0,
    teams: Object.values(c.teamMap).map((t) => ({ ...t, avgSto: t.members.length ? t.stoSum / t.members.length : 0 })).sort((a, b) => b.lifetime - a.lifetime),
  })).sort((a, b) => b.lifetime - a.lifetime);
}

const nb = (n) => n.toLocaleString("nb-NO");

function GlobalPoints({ toast }) {
  const clubs = pointsTree();
  const [clubId, setClubId] = React.useState(null);
  const [teamName, setTeamName] = React.useState(null);
  const [memberKey, setMemberKey] = React.useState(null); // "orgId·name"
  const [showRules, setShowRules] = React.useState(false);

  const club = clubId ? clubs.find((c) => c.orgId === clubId) : null;
  const team = club && teamName ? club.teams.find((t) => t.team === teamName) : null;
  const member = memberKey ? window.ADM.MEMBERS.find((m) => m.orgId + "·" + m.name === memberKey) : null;
  const clearAll = () => { setMemberKey(null); setTeamName(null); setClubId(null); };

  if (showRules) return <PointsRules onBack={() => setShowRules(false)} toast={toast} />;
  if (member) return <PointsMemberDetail member={member} onHome={clearAll} onClub={() => { setMemberKey(null); setTeamName(null); }} onTeam={() => setMemberKey(null)} toast={toast} />;
  if (team) return <PointsTeamDetail club={club} team={team} onSelectMember={setMemberKey} onHome={clearAll} onBackClub={() => setTeamName(null)} toast={toast} />;
  if (club) return <PointsClubDetail club={club} onSelectTeam={setTeamName} onBack={() => setClubId(null)} toast={toast} />;
  return <PointsHome clubs={clubs} onSelectClub={setClubId} onOpenRules={() => setShowRules(true)} toast={toast} />;
}

/* Side 1 — velg klubb. */
function PointsHome({ clubs, onSelectClub, onOpenRules, toast }) {
  const [q, setQ] = React.useState("");
  const cols = "minmax(0,1fr) 120px 120px 116px 110px 34px";
  const num = { textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const eyebrow = { fontSize: 10.5, fontWeight: 700, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--ae-gray-500)" };
  const totMembers = clubs.reduce((a, c) => a + c.members, 0);
  const totLife = clubs.reduce((a, c) => a + c.lifetime, 0);
  const totRefs = clubs.reduce((a, c) => a + c.refs, 0);
  const avgSto = totMembers ? clubs.reduce((a, c) => a + c.stoSum, 0) / totMembers : 0;
  const needle = q.trim().toLowerCase();
  const list = !needle ? clubs : clubs.filter((c) => c.org.toLowerCase().includes(needle) ||
    c.teams.some((t) => t.team.toLowerCase().includes(needle) || t.members.some((m) => m.name.toLowerCase().includes(needle))));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Poeng" }]} />
      <PageHead icon="trophy" title="Poeng & STØ-kort" sub="Full oversikt over medlemmenes poeng, vervinger, donasjoner og STØ-kort — velg en klubb for å bore deg inn på lagene og brukerne."
        actions={<button className="adm-btn adm-btn--soft" onClick={onOpenRules}><Icon name="settings" size={16} />Poengregler</button>} />

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="user" label="Medlemmer" value={totMembers} />
        <Kpi icon="coins" label="Livstidspoeng" value={nb(totLife)} variant="accent" />
        <Kpi icon="share" label="Vervinger" value={totRefs} />
        <Kpi icon="star" label="Snitt STØ" value={avgSto.toFixed(1) + " / 5"} />
      </div>

      <div className="adm-tabletop" style={{ padding: "0 2px", marginBottom: 12 }}>
        <h3 className="adm-section-title">Velg klubb</h3>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk en klubb for å se lagene og medlemmene</span>
      </div>
      <div className="adm-search" style={{ width: 340, marginBottom: 14 }}>
        <Icon name="search" size={16} />
        <input placeholder="Søk klubb, lag eller medlem…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="adm-card" style={{ overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "12px 22px", background: "#fbfafe", borderBottom: "1px solid #ececf0" }}>
          <div style={eyebrow}>Klubb</div>
          <div style={{ ...eyebrow, ...num }}>Medlemmer</div>
          <div style={{ ...eyebrow, ...num }}>Livstid</div>
          <div style={{ ...eyebrow, ...num }}>Vervinger</div>
          <div style={{ ...eyebrow, ...num }}>Snitt STØ</div>
          <div></div>
        </div>
        {list.length === 0 && <div style={{ padding: "40px 22px", textAlign: "center", color: "var(--ae-gray-500)", fontSize: 13.5 }}>Ingen klubber matcher «{q}».</div>}
        {list.map((c, ci) => (
          <button key={c.orgId} onClick={() => onSelectClub(c.orgId)}
            style={{ width: "100%", display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 14, padding: "15px 22px", background: "#fff", border: "none", borderTop: ci > 0 ? "1px solid #f0eff5" : "none", cursor: "pointer", textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <div className="adm-head-ic" style={{ width: 40, height: 40, borderRadius: 12, background: "var(--ae-shiny-purple)", color: "#fff", flexShrink: 0 }}><Icon name="flag" size={18} /></div>
              <div style={{ minWidth: 0 }}>
                <div className="t-strong" style={{ fontSize: 15.5, letterSpacing: "-.01em" }}>{c.org}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                  <span className="adm-statchip"><Icon name="shield" size={11} />{c.teams.length} lag</span>
                  <span className="adm-statchip"><Icon name="heart" size={11} fill />{c.donors} faste givere</span>
                </div>
              </div>
            </div>
            <div className="t-num" style={{ ...num, fontSize: 14 }}>{c.members}</div>
            <div className="t-num" style={{ ...num, fontSize: 14, color: "var(--ae-purple-700)" }}>{nb(c.lifetime)}</div>
            <div className="t-num" style={{ ...num, fontSize: 14 }}>{c.refs}</div>
            <div style={{ ...num }}><Sto n={Math.round(c.avgSto)} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", color: "var(--ae-gray-400)" }}><Icon name="chevRight" size={17} /></div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* Side 2 — klubb: lagene (klikk → egen lag-side). */
function PointsClubDetail({ club, onSelectTeam, onBack, toast }) {
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Poeng", onClick: onBack }, { label: club.org }]} />
      <PageHead icon="flag" title={club.org} sub={"Poeng og STØ-kort for medlemmene i " + club.org + " — fordelt på lagene."}
        actions={<>
          <button className="adm-btn adm-btn--ghost" onClick={onBack}><Icon name="chevLeft" size={16} />Alle klubber</button>
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksport CSV · " + club.org)}><Icon name="receipt" size={16} />Eksport</button>
        </>} />

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="user" label="Medlemmer" value={club.members} />
        <Kpi icon="coins" label="Livstidspoeng" value={nb(club.lifetime)} variant="accent" />
        <Kpi icon="share" label="Vervinger" value={club.refs} />
        <Kpi icon="heart" label="Faste givere" value={club.donors} />
      </div>

      <div className="adm-tabletop" style={{ padding: "0 2px", marginBottom: 12 }}>
        <h3 className="adm-section-title">Lag i {club.org}</h3>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk et lag for å åpne lagets side</span>
      </div>
      <div className="adm-card" style={{ overflow: "hidden" }}>
        {club.teams.map((t, ti) => {
          const init = t.team.replace(/[^A-Za-z0-9]/g, "").replace(/[a-z]/g, "").slice(0, 3) || "LAG";
          return (
            <button key={t.team} onClick={() => onSelectTeam(t.team)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", background: "#fff", border: "none", borderTop: ti > 0 ? "1px solid #f0eff5" : "none", cursor: "pointer", textAlign: "left" }}>
              <div className="adm-head-ic" style={{ width: 38, height: 38, borderRadius: 11, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none", flexShrink: 0, fontSize: 12, fontWeight: 700 }}>{init}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t-strong" style={{ fontSize: 15.5, letterSpacing: "-.01em" }}>{t.team}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                  <span className="adm-statchip"><Icon name="user" size={11} />{t.members.length} medlemmer</span>
                  <span className="adm-statchip"><Icon name="heart" size={11} fill />{t.donors} faste givere</span>
                  <span className="adm-statchip accent"><Icon name="coins" size={11} />{nb(t.lifetime)} poeng</span>
                </div>
              </div>
              <div style={{ marginRight: 8, textAlign: "right" }}><div className="adm-eyebrow">Snitt STØ</div><div style={{ marginTop: 3 }}><Sto n={Math.round(t.avgSto)} /></div></div>
              <div style={{ color: "var(--ae-gray-400)", display: "flex" }}><Icon name="chevRight" size={17} /></div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* Lag-side (poeng) — medlemmene i ÉT lag, klikk en bruker for STØ-kort. */
function PointsTeamDetail({ club, team: t, onSelectMember, onBackClub, onHome, toast }) {
  const init = t.team.replace(/[^A-Za-z0-9]/g, "").replace(/[a-z]/g, "").slice(0, 3) || "LAG";
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Poeng", onClick: onHome }, { label: club.org, onClick: onBackClub }, { label: t.team }]} />
      <div className="adm-wshead">
        <div className="adm-head-ic" style={{ width: 56, height: 56, borderRadius: 17 }}>{init}</div>
        <div className="meta">
          <h1>{t.team}</h1>
          <div className="loc"><span><Icon name="flag" size={13} />{club.org}</span><span>{t.members.length} medlemmer · {t.donors} faste givere</span><span>Snitt STØ <Sto n={Math.round(t.avgSto)} /></span></div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksport CSV · " + t.team)}><Icon name="receipt" size={15} />Eksport</button>
          <button className="adm-btn adm-btn--dark" onClick={onBackClub}><Icon name="chevLeft" size={15} />Til {club.org}</button>
        </div>
      </div>

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="user" label="Medlemmer" value={t.members.length} />
        <Kpi icon="coins" label="Livstidspoeng" value={nb(t.lifetime)} variant="accent" />
        <Kpi icon="share" label="Vervinger" value={t.refs} />
        <Kpi icon="heart" label="Faste givere" value={t.donors} />
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop"><h3 className="adm-section-title">Medlemmer — {t.team}</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk en bruker for STØ-kort</span></div>
        <table className="adm-table">
          <thead><tr><th>Bruker</th><th className="num">Kjøp</th><th>Abonnement</th><th className="num">Vervinger</th><th className="num">Livstid</th><th className="num">Sesong</th><th>Tier</th><th>STØ</th><th></th></tr></thead>
          <tbody>
            {t.members.map((m, i) => {
              const metal = window.ADM.metalOf(m.donAmount);
              return (
                <tr key={i} className="is-click" onClick={() => onSelectMember(m.orgId + "·" + m.name)}>
                  <td><div className="adm-cellflex"><Avatar name={m.name} size={32} /><span className="t-strong" style={{ fontSize: 13.5 }}>{m.name}</span></div></td>
                  <td className="num t-num">{m.buys}</td>
                  <td>{metal ? <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><Tier tier={metal.key} /><span className="adm-muted" style={{ fontSize: 12 }}>{m.donAmount} kr{m.donStatus === "paused" ? " · pauset" : ""}</span></span> : <span className="adm-muted" style={{ fontSize: 13 }}>—</span>}</td>
                  <td className="num t-num">{m.refs}</td>
                  <td className="num t-num" style={{ color: "var(--ae-purple-700)" }}>{nb(m.lifetime)}</td>
                  <td className="num t-num">{m.season}</td>
                  <td><Tier tier={m.tier} /></td>
                  <td><Sto n={m.sto} /></td>
                  <td><Icon name="chevRight" size={16} className="chev" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* STØ-kort-pilarer (delfaktorene som utgjør ratingen). */
const STO_PILLARS = [
  { key: "stotte", label: "Fast støtte", icon: "heart", hint: "Donasjonsnivå og varighet", w: 34 },
  { key: "verving", label: "Verving", icon: "share", hint: "Antall vervede medlemmer", w: 22 },
  { key: "kjop", label: "Kjøpsaktivitet", icon: "flame", hint: "Kampanjekjøp over tid", w: 22 },
  { key: "lojalitet", label: "Lojalitet", icon: "shield", hint: "Ansiennitet som medlem", w: 22 },
];

function Bar({ value }) {
  return (
    <div style={{ height: 8, borderRadius: 99, background: "var(--ae-gray-100)", overflow: "hidden" }}>
      <div style={{ width: value + "%", height: "100%", borderRadius: 99, background: "var(--ae-shiny-purple)" }}></div>
    </div>
  );
}

/* Side 3 — medlem: STØ-kort med rating-breakdown + donasjon/metall + poengkilder. */
function PointsMemberDetail({ member: m, onHome, onClub, onTeam, toast }) {
  const metal = window.ADM.metalOf(m.donAmount);
  const stoScore = Math.round(STO_PILLARS.reduce((a, p) => a + m.sb[p.key] * p.w / 100, 0));
  const subPts = m.subs * 30 * 6;             // illustrativ poengkilde fra abonnement
  const buyPts = m.buys * 60;                 // fra kjøp
  const refPts = m.refs * 100;                // fra verving
  const restPts = Math.max(0, m.lifetime - subPts - buyPts - refPts);
  const sources = [
    { label: "Kampanjekjøp", v: buyPts, color: "var(--ae-purple-600)" },
    { label: "Verving", v: refPts, color: "var(--ae-success)" },
    { label: "Abonnement", v: subPts, color: "var(--ae-midnight)" },
    { label: "Sesongbonus o.a.", v: restPts, color: "var(--ae-gray-400)" },
  ];
  const srcTotal = sources.reduce((a, s) => a + s.v, 0) || 1;
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Poeng", onClick: onHome }, { label: m.org, onClick: onClub }, { label: m.team, onClick: onTeam }, { label: m.name }]} />
      <div className="adm-wshead">
        <Avatar name={m.name} size={56} />
        <div className="meta">
          <h1>{m.name}</h1>
          <div className="loc"><span><Tier tier={m.tier} /></span><span><Icon name="shield" size={13} />{m.org} · {m.team}</span><span>STØ <Sto n={m.sto} /></span></div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={() => toast("Eksporterer STØ-kort · " + m.name)}><Icon name="receipt" size={15} />Eksport</button>
          <button className="adm-btn adm-btn--dark" onClick={onTeam}><Icon name="chevLeft" size={15} />Til {m.team}</button>
        </div>
      </div>

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="coins" label="Livstidspoeng" value={nb(m.lifetime)} variant="accent" />
        <Kpi icon="trophy" label="Sesongpoeng" value={m.season} />
        <Kpi icon="flame" label="Kampanjekjøp" value={m.buys} />
        <Kpi icon="share" label="Vervinger" value={m.refs} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
        {/* STØ-kort rating breakdown */}
        <div className="adm-card adm-card--pad">
          <div className="adm-section-head" style={{ marginBottom: 6 }}>
            <h3 className="adm-section-title">STØ-kort · rating</h3>
            <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 8 }}><Sto n={m.sto} /><span className="t-strong" style={{ fontSize: 14 }}>{m.sto} / 5</span></span>
          </div>
          <div className="adm-banner info" style={{ marginBottom: 16 }}><div className="ic"><Icon name="info" size={16} /></div>
            <div>STØ-kortet er et vektet snitt av fire pilarer (0–100). Fast støtte teller mest (34 %), deretter verving, kjøp og lojalitet (22 % hver). Snittet deles på 20 og avrundes til 1–5 stjerner.</div></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {STO_PILLARS.map((p) => (
              <div key={p.key}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 7 }}>
                  <div className="adm-head-ic" style={{ width: 28, height: 28, borderRadius: 8, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", boxShadow: "none" }}><Icon name={p.icon} size={14} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}><div className="t-strong" style={{ fontSize: 13.5 }}>{p.label} <span className="adm-muted" style={{ fontWeight: 700, fontSize: 11.5 }}>· {p.w} %</span></div><div className="t-sub">{p.hint}</div></div>
                  <div className="t-num" style={{ fontSize: 13.5, fontVariantNumeric: "tabular-nums" }}>{m.sb[p.key]}<span className="adm-muted" style={{ fontWeight: 600 }}> / 100</span></div>
                </div>
                <Bar value={m.sb[p.key]} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, padding: "14px 16px", background: "var(--ae-purple-50, #f4f1fd)", borderRadius: 14, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 130px", minWidth: 0 }}>
              <div className="adm-eyebrow" style={{ marginBottom: 2 }}>Vektet totalscore</div>
              <div className="t-sub">{stoScore} ÷ 20 → avrundet rating</div>
            </div>
            <span className="t-num" style={{ fontSize: 24, fontWeight: 800, color: "var(--ae-purple-700)", lineHeight: 1 }}>{stoScore}<span className="adm-muted" style={{ fontSize: 14, fontWeight: 700 }}> / 100</span></span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, paddingLeft: 14, borderLeft: "1px solid var(--ae-purple-100)" }}><Sto n={m.sto} /><span className="t-strong" style={{ fontSize: 14 }}>{m.sto} / 5</span></span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Donasjon / metall */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Donasjon · metall</h3>
            {metal ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className={"adm-tier " + metal.key} style={{ fontSize: 13, padding: "6px 12px" }}><Icon name="shield" size={13} fill />{metal.label}</div>
                  <div><div className="t-strong" style={{ fontSize: 16 }}>{m.donAmount} kr/mnd</div><div className="t-sub">{m.subs} aktivt abonnement</div></div>
                </div>
                <div className="adm-row" style={{ padding: "10px 0", borderTop: "1px solid var(--ae-gray-100)" }}>
                  <span className="t-sub">Status</span><span style={{ marginLeft: "auto" }}><Badge status={m.donStatus} /></span>
                </div>
                <div className="adm-muted" style={{ fontSize: 12.5 }}>Metall følger månedsbeløpet: Bronse &lt; 100 · Sølv 100 · Gull 150+ · Platina 250+.</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
                <span className="adm-badge adm-badge--gray" style={{ padding: "5px 11px" }}>Ingen fast støtte</span>
                <div className="adm-muted" style={{ fontSize: 12.5 }}>Medlemmet har ikke et aktivt donasjons-abonnement, og opptjener ikke metall.</div>
              </div>
            )}
          </div>

          {/* Poengkilder */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Poengkilder · livstid</h3>
            <div style={{ display: "flex", height: 12, borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
              {sources.map((s, i) => <div key={i} style={{ width: (s.v / srcTotal * 100) + "%", background: s.color }}></div>)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {sources.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }}></span>
                  <span style={{ flex: 1 }}>{s.label}</span>
                  <span className="t-num" style={{ fontVariantNumeric: "tabular-nums" }}>{nb(s.v)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Poengregler — rediger poeng per handling + lojalitetsbonus for sammenhengende fast støtte. */
function PointsRules({ onBack, toast }) {
  const [rules, setRules] = React.useState({ kjop: 60, verving: 100, monthly: 30, season: 60 });
  const setRule = (k) => (e) => setRules((r) => ({ ...r, [k]: e.target.value.replace(/[^\d]/g, "") }));
  const [tiers, setTiers] = React.useState([
    { months: 3, bonus: 10 }, { months: 6, bonus: 25 }, { months: 12, bonus: 50 }, { months: 24, bonus: 100 },
  ]);
  const setTier = (i, k, v) => setTiers((t) => t.map((row, j) => j === i ? { ...row, [k]: v.replace(/[^\d]/g, "") } : row));
  const addTier = () => setTiers((t) => [...t, { months: "", bonus: "" }]);
  const removeTier = (i) => setTiers((t) => t.filter((_, j) => j !== i));

  /* STØ-kort — hvert nivå har et metall, en klubbstatus, en poengterskel og en metallfarge. */
  const [cardTiers, setCardTiers] = React.useState([
    { metal: "Bronse",  status: "Supporter", min: 0,    color: "#a4632f" },
    { metal: "Sølv",    status: "Helt",      min: 300,  color: "#8995a3" },
    { metal: "Gull",    status: "Legende",   min: 600,  color: "#d8a92e" },
    { metal: "Platina", status: "Ikon",      min: 1000, color: "#8d9cc6" },
  ]);
  const setCard = (i, k, v) => setCardTiers((t) => t.map((row, j) => j === i ? { ...row, [k]: (k === "min" ? v.replace(/[^\d]/g, "") : v) } : row));
  const addCardTier = () => setCardTiers((t) => [...t, { metal: "", status: "", min: "", color: "#b8a06a" }]);
  const removeCardTier = (i) => setCardTiers((t) => t.filter((_, j) => j !== i));
  const cardGrad = (c) => `linear-gradient(135deg, color-mix(in srgb, ${c} 42%, #fff) 0%, ${c} 52%, color-mix(in srgb, ${c} 60%, #000) 100%)`;

  const ACTIONS = [
    { key: "kjop", icon: "flame", label: "Kampanjekjøp", hint: "Per fullført ordre i en kampanje.", bg: "rgba(217,119,87,.12)", fg: "#c2683f" },
    { key: "verving", icon: "share", label: "Verving", hint: "Per vervet medlem som blir aktiv.", bg: "rgba(34,167,105,.13)", fg: "var(--ae-success)" },
    { key: "monthly", icon: "heart", label: "Fast støtte — månedstrekk", hint: "Per måned med aktivt donasjons-abonnement.", bg: "rgba(180,80,150,.12)", fg: "#b4509c" },
    { key: "season", icon: "trophy", label: "Sesongbonus (topp 3)", hint: "Tildeles ved sesongslutt til topplagets givere.", bg: "var(--ae-purple-100)", fg: "var(--ae-purple-700)" },
  ];

  // Live-eksempel: fast giver i 14 sammenhengende måneder.
  const exMonths = 14;
  const base = Number(rules.monthly) || 0;
  const sorted = [...tiers].map((t) => ({ months: Number(t.months) || 0, bonus: Number(t.bonus) || 0 })).sort((a, b) => a.months - b.months);
  const active = sorted.filter((t) => t.months > 0 && t.months <= exMonths).pop();
  const pct = active ? active.bonus : 0;
  const perMonthNow = Math.round(base * (1 + pct / 100));
  let totalStreak = 0;
  for (let mo = 1; mo <= exMonths; mo++) {
    const tier = sorted.filter((t) => t.months > 0 && t.months <= mo).pop();
    totalStreak += Math.round(base * (1 + (tier ? tier.bonus : 0) / 100));
  }

  const num = { textAlign: "right", fontVariantNumeric: "tabular-nums" };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Poeng", onClick: onBack }, { label: "Poeng & STØ-kort" }]} />
      <PageHead icon="settings" title="Poeng & STØ-kort" sub="Slik tjener medlemmene poeng, og hvordan poengene bygger STØ-kortet. Rediger poeng per handling, lojalitetsbonusen og metall-/statusnivåene."
        actions={<button className="adm-btn adm-btn--ghost" onClick={onBack}><Icon name="chevLeft" size={16} />Tilbake</button>} />

      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Endringer gjelder <strong>fremover</strong> — allerede opptjente poeng røres ikke. Livstidspoeng = summen av alt et medlem har tjent; sesongpoeng nullstilles hver sesong.</div></div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start", marginBottom: 18 }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Poeng per handling</h3>
          <div className="t-sub" style={{ marginBottom: 16 }}>Hvor mange poeng hver handling gir medlemmet.</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ACTIONS.map((a) => (
              <div key={a.key} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 14, background: "#fbfafe", border: "1px solid var(--ae-gray-100)" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: a.bg, color: a.fg, display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name={a.icon} size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-strong" style={{ fontSize: 14 }}>{a.label}</div>
                  <div className="t-sub">{a.hint}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 0, flexShrink: 0, background: "#fff", border: "1.5px solid var(--ae-gray-200)", borderRadius: 11, overflow: "hidden" }}>
                  <input className="adm-pointsinput" style={{ width: 64, textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 800, fontSize: 15, color: "var(--ae-purple-700)", border: "none", background: "transparent", padding: "9px 4px 9px 10px", outline: "none" }} value={rules[a.key]} onChange={setRule(a.key)} inputMode="numeric" />
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--ae-gray-500)", padding: "0 11px 0 4px", letterSpacing: ".02em" }}>poeng</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Live-eksempel</h3>
          <div className="t-sub" style={{ marginBottom: 14 }}>Fast giver i <strong>{exMonths} sammenhengende måneder</strong> uten pause.</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 13.5 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Grunnpoeng / mnd</span><span className="t-num" style={num}>{nb(base)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Lojalitetsbonus nå</span><span className="adm-badge adm-badge--green" style={{ padding: "2px 9px" }}>+{pct}%</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Poeng / mnd nå</span><span className="t-num" style={{ ...num, fontWeight: 800, color: "var(--ae-purple-700)" }}>{nb(perMonthNow)}</span></div>
            <div className="adm-divider-h" style={{ margin: "2px 0" }}></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: 700, color: "var(--ae-midnight)" }}>Akkumulert fra fast støtte</span><span className="t-num" style={{ ...num, fontWeight: 800 }}>{nb(totalStreak)}</span></div>
          </div>
        </div>
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 4 }}>
          <div style={{ flex: 1 }}>
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Lojalitetsbonus — sammenhengende fast støtte</h3>
            <div className="t-sub" style={{ marginBottom: 0 }}>Jo lenger et medlem holder abonnementet aktivt uten å pause eller avslutte, jo høyere prosentbonus får de på de månedlige poengene. <strong>Pause eller avslutt nullstiller rekken.</strong></div>
          </div>
        </div>
        <div className="adm-banner" style={{ margin: "14px 0 16px", padding: "10px 13px", background: "rgba(201,138,26,.1)", color: "var(--ae-warning)" }}>
          <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.45)" }}><Icon name="refresh" size={15} /></div>
          <div style={{ fontSize: 12.5 }}>Rekken telles i ubrutte måneder. Settes abonnementet på pause, starter den på null igjen ved gjenopptak.</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 60px", gap: 12, padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Etter (måneder uten pause)</div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Bonus på månedspoeng</div>
          <div></div>
        </div>
        {sorted.length === 0 && <div className="t-sub" style={{ padding: "14px 2px" }}>Ingen bonustrinn. Legg til ett under.</div>}
        {tiers.map((t, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 60px", gap: 12, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={t.months} onChange={(e) => setTier(i, "months", e.target.value)} inputMode="numeric" />
              <span className="adm-muted" style={{ fontSize: 13 }}>mnd</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontWeight: 700, color: "var(--ae-success)" }}>+</span>
              <input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={t.bonus} onChange={(e) => setTier(i, "bonus", e.target.value)} inputMode="numeric" />
              <span className="adm-muted" style={{ fontSize: 13 }}>%</span>
            </div>
            <button className="adm-iconbtn" title="Fjern trinn" onClick={() => removeTier(i)}><Icon name="trash" size={15} /></button>
          </div>
        ))}
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 14 }} onClick={addTier}><Icon name="plus" size={15} />Legg til bonustrinn</button>
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 4 }}>STØ-kort — metall & klubbstatus</h3>
        <div className="t-sub" style={{ marginBottom: 6 }}>Hvert nivå på STØ-kortet har et metall, en klubbstatus og en poengterskel. Metallfargen styrer hvordan kortet ser ut i medlemmenes app.</div>
        <div className="adm-banner" style={{ margin: "12px 0 16px", padding: "10px 13px", background: "var(--ae-purple-100)", color: "var(--ae-purple-700)" }}>
          <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.5)" }}><Icon name="star" size={15} /></div>
          <div style={{ fontSize: 12.5 }}>Statusnavnet vises klubbprefikset i appen — f.eks. <strong>Fana-helt</strong>. Terskelen er livstidspoeng som kreves for å nå nivået.</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "128px 1.1fr 1.1fr 128px 132px 44px", gap: 12, alignItems: "center", padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          {["STØ-kort", "Metall", "Klubbstatus", "Fra (poeng)", "Metallfarge", ""].map((h, i) => (
            <div key={i} style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{h}</div>
          ))}
        </div>
        {cardTiers.map((c, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "128px 1.1fr 1.1fr 128px 132px 44px", gap: 12, alignItems: "center", padding: "14px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <div style={{ width: 116, height: 68, borderRadius: 12, background: cardGrad(c.color), boxShadow: "0 1px 1px rgba(255,255,255,.6) inset, 0 10px 20px -14px rgba(0,0,0,.55)", padding: "9px 11px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: c.color, boxShadow: "0 0 0 2px rgba(255,255,255,.6)" }}></span>
                <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: ".05em", color: "rgba(0,0,0,.55)", textTransform: "uppercase" }}>{c.metal || "—"}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "rgba(0,0,0,.74)", lineHeight: 1 }}>{c.status || "—"}</div>
              <span style={{ position: "absolute", top: 7, right: 9, color: "rgba(0,0,0,.4)" }}><Icon name="star" size={13} fill /></span>
            </div>
            <input className="adm-input" value={c.metal} onChange={(e) => setCard(i, "metal", e.target.value)} placeholder="Metall" />
            <input className="adm-input" value={c.status} onChange={(e) => setCard(i, "status", e.target.value)} placeholder="Klubbstatus" />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input className="adm-input" style={{ width: 80, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={c.min} onChange={(e) => setCard(i, "min", e.target.value)} inputMode="numeric" />
              <span className="adm-muted" style={{ fontSize: 12.5 }}>p</span>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer" }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: c.color, border: "2px solid #fff", boxShadow: "0 0 0 1px var(--ae-gray-200)", flexShrink: 0, position: "relative", display: "block" }}>
                <input type="color" value={c.color} onChange={(e) => setCard(i, "color", e.target.value)} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%", height: "100%" }} />
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ae-gray-500)", textTransform: "uppercase", fontVariantNumeric: "tabular-nums" }}>{c.color}</span>
            </label>
            <button className="adm-iconbtn" title="Fjern nivå" onClick={() => removeCardTier(i)}><Icon name="trash" size={15} /></button>
          </div>
        ))}
        {cardTiers.length === 0 && <div className="t-sub" style={{ padding: "14px 2px" }}>Ingen nivåer. Legg til ett under.</div>}
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 14 }} onClick={addCardTier}><Icon name="plus" size={15} />Legg til nivå</button>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={onBack}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={() => { toast("Poeng & STØ-kort lagret"); onBack(); }}><Icon name="check" size={16} />Lagre endringer</button>
      </div>
    </div>
  );
}

Object.assign(window, { GlobalPoints });
