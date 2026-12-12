/* Ærend Dugnad — Synlighet / personvern (profil).
   Styrer hvordan brukeren vises på offentlige flater: Tabell, Toppscorer,
   Assistkonge, troppen og delbare kort. Reuses Icon, StatusBar, DGNav,
   ScorerAva, dgVisName, dgVisAnon, dgInitialName, LB_SCORERS, lbTeam,
   LB_LVL_DOT from earlier scripts. */

function VisibilityScreen({ vis, onChange, club, name = "Didrik Eide", onBack, nav }) {
  const v = vis || DG_VIS_DEFAULT;
  const me = LB_SCORERS.find((s) => s.me) || { teamId: "g16", lvl: "helt", goals: 14, name };
  const set = (patch) => onChange({ ...v, ...patch });
  const setMinor = (minor) => set({ minor, nameMode: minor && (v.nameMode === "full") ? "anon" : v.nameMode });

  const goalsRank = LB_SCORERS.slice().sort((a, b) => b.goals - a.goals).findIndex((s) => s.me) + 1;
  const anon = dgVisAnon(me, v);
  const dname = dgVisName(me, v);
  const teamName = lbTeam(me.teamId) ? lbTeam(me.teamId).name : "";

  const nameOpts = [
    { id: "full", t: "Fullt navn", s: "Synlig for alle", ex: name },
    { id: "initial", t: "Fornavn + initial", s: "Litt mer privat", ex: dgInitialName(name) },
    { id: "nick", t: "Kallenavn", s: "Velg ditt eget", ex: (v.nickname && v.nickname.trim()) || "—" },
    { id: "anon", t: "Anonym støttespiller", s: "Skjul navnet ditt helt", ex: "Anonym" },
  ];
  const shownOpts = v.minor ? nameOpts.filter((o) => o.id !== "full") : nameOpts;

  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Synlighet</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="vis-intro">
          <Icon name="shield" size={17} />
          <span>Slik styrer du hvor du vises: <b style={{ color: "var(--ae-midnight)" }}>Tabell, Toppscorer, Assistkonge, troppen</b> og delte kort.</span>
        </div>

        {/* demo: voksen / mindreårig */}
        <div className="vis-demo">
          <span className="lbl">Forhåndsvis som</span>
          <span className={"seg" + (v.minor ? " on-1" : " on-0")}>
            <button className={v.minor ? "" : "on"} onClick={() => setMinor(false)}>Voksen</button>
            <button className={v.minor ? "on" : ""} onClick={() => setMinor(true)}>Under 18</button>
          </span>
        </div>

        {/* VISNINGSNAVN */}
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Visningsnavn</div>

          {v.minor && (
            <div className="vis-note" style={{ marginBottom: 11 }}>
              <span className="ic"><Icon name="shield" size={17} /></span>
              <div className="tx">
                <div className="t">Du er under 18</div>
                <div className="s">Av personvernhensyn er du anonym eller maskert som standard. «Fullt navn» krever samtykke fra en foresatt.</div>
                <button className="consent" onClick={() => nav && nav.onProfile && null}>Be om foreldresamtykke</button>
              </div>
            </div>
          )}

          <div className="vis-optlist">
            {shownOpts.map((o) => (
              <React.Fragment key={o.id}>
                <button className={"vis-opt" + (v.nameMode === o.id ? " on" : "")} onClick={() => set({ nameMode: o.id })}>
                  <span className="vis-radio"></span>
                  <div className="tx"><div className="t">{o.t}</div><div className="s">{o.s}</div></div>
                  <span className="ex">{o.ex}</span>
                </button>
                {o.id === "nick" && v.nameMode === "nick" && (
                  <div className="vis-nick">
                    <input value={v.nickname} maxLength={20} onChange={(e) => set({ nickname: e.target.value })} placeholder="Skriv kallenavnet ditt …" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* SYNLIGHET */}
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Synlighet</div>
          <div className="vis-switch">
            <div className="body">
              <div className="t">{v.visible ? "Vis meg på tabeller og i troppen" : "Skjult (anonym)"}</div>
              <div className="s">Bidraget ditt teller for laget uansett — du forsvinner bare fra navnelistene.</div>
            </div>
            <button className="dg-sw" data-on={v.visible} onClick={() => set({ visible: !v.visible })} aria-label="Synlighet"></button>
          </div>
        </div>

        {/* LIVE PREVIEW */}
        <div className="vis-preview">
          <div className="cap">Slik vises du på topplistene</div>
          <div className="scl-row me">
            <span className="pos">{goalsRank}</span>
            <ScorerAva teamId={me.teamId} anon={anon} />
            <div className="scl-id">
              <div className="scl-nm">{dname}<span className="scl-me-tag">Deg</span></div>
              <div className="scl-lvl"><span className="dot" style={{ background: anon ? "var(--ae-gray-300)" : (LB_LVL_DOT[me.lvl] || "var(--ae-gray-300)") }}></span>{anon ? "Skjult · " + teamName : levelLabel(club, me.lvl) + " · " + teamName}</div>
            </div>
            <div className="scl-stat"><b>{me.goals}</b><small>mål</small></div>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { VisibilityScreen });
