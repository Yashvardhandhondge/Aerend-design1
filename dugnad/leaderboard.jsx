/* Ærend Dugnad — Intern lagkonkurranse & poeng.
   Konkurransen er INTERN mellom lagene i samme organisasjon (Fana Fotball).
   Lagpoeng > beløp: vi belønner bredde (ildsjeler aktive), ikke overforbruk.
   Screens: LeaderboardScreen · YourTeamScreen · YourPointsScreen · TeamPickerScreen
   Entry:   CompEntryBanner (hovedside) · profil-rad.
   Reuses Icon, StatusBar, DGNav from the other dugnad scripts. */

const ORG = { name: "Fana Fotball", short: "Fana", logo: "dugnad/assets/fana-fotball.png", seasonEnd: "30. juni" };

/* Premier settes i admin-panelet (Premier-seksjonen) og deles via window.AerendPrizes.
   Nøkles på klubb-id (samme id som i admin). */
const lbClubPrizes = (club) => (window.AerendPrizes ? window.AerendPrizes.of((club && club.id) || "fana") : null);

/* Ranked teams in the organisation. points is the headline metric;
   kr + families are supporting numbers. */
const LB_TEAMS = [
  { id: "g16", name: "Gutter 16",    points: 4820, kr: "9 400", families: 38, move: 0 },
  { id: "ds",  name: "Damer senior", points: 3910, kr: "7 100", families: 29, move: 1 },
  { id: "g14", name: "Gutter 14",    points: 3200, kr: "5 600", families: 24, move: -1 },
  { id: "g19", name: "Gutter 19",    points: 2450, kr: "4 300", families: 19, move: 2 },
  { id: "j15", name: "Jenter 15",    points: 1980, kr: "3 400", families: 16, move: -1 },
  { id: "g12", name: "Gutter 12",    points: 1240, kr: "2 100", families: 11, move: 0 },
];
const lbTeam = (id) => LB_TEAMS.find((t) => t.id === id) || null;
const lbRank = (id) => LB_TEAMS.findIndex((t) => t.id === id) + 1;
const lbNok = (n) => n.toLocaleString("nb-NO");

/* Individual contributors. Mål = kampanjekjøp · Assist = verving.
   Voksne: fullt navn. Mindreårige: fornavn + initial (personvern). */
const LB_SCORERS = [
  { id: "me",  name: "Didrik Eide",   teamId: "g16", lvl: "helt",     goals: 14, assists: 10, pts: 320, mv: 1500, kamper: 6,  me: true, visible: true },
  { id: "s1",  name: "Markus Tveit",  teamId: "g16", lvl: "legende",  goals: 19, assists: 5,  pts: 640, mv: 2400, kamper: 8,  visible: true },
  { id: "s2",  name: "Ingrid Hauge",  teamId: "ds",  lvl: "legende",  goals: 16, assists: 8,  pts: 620, mv: 2100, kamper: 10, visible: true },
  { id: "s3",  name: "Jonas Berg",    teamId: "g14", lvl: "helt",     goals: 15, assists: 6,  pts: 430, mv: 950,  kamper: 5,  visible: true },
  { id: "s4",  name: "Sofie L.",      teamId: "j15", lvl: "helt",     goals: 12, assists: 4,  pts: 360, mv: 700,  kamper: 4,  minor: true, visible: true },
  { id: "s5",  name: "Emil R.",       teamId: "g16", lvl: "helt",     goals: 11, assists: 7,  pts: 350, mv: 600,  kamper: 7,  minor: true, visible: true },
  { id: "s6",  name: "Nora Sand",     teamId: "ds",  lvl: "helt",     goals: 9,  assists: 13, pts: 480, mv: 1800, kamper: 7,  visible: true },
  { id: "s7",  name: "Petter Vik",    teamId: "g14", lvl: "helt",     goals: 8,  assists: 12, pts: 440, mv: 1200, kamper: 9,  visible: true },
  { id: "s8",  name: "Mia K.",        teamId: "j15", lvl: "supporter",goals: 7,  assists: 9,  pts: 240, mv: 480,  kamper: 3,  minor: true, visible: true },
  { id: "s9",  name: "Henrik Aas",    teamId: "g19", lvl: "supporter",goals: 6,  assists: 3,  pts: 150, mv: 300,  kamper: 2,  visible: true },
  /* flere bidragsytere per lag (for troppen) */
  { id: "s10", name: "Kari Moen",     teamId: "ds",  lvl: "helt",     goals: 6,  assists: 4,  pts: 330, mv: 1100, kamper: 6,  visible: true },
  { id: "s11", name: "Ola Nilsen",    teamId: "g14", lvl: "helt",     goals: 6,  assists: 3,  pts: 330, mv: 540,  kamper: 4,  visible: true },
  { id: "s12", name: "Thea B.",       teamId: "j15", lvl: "supporter",goals: 5,  assists: 4,  pts: 230, mv: 360,  kamper: 3,  minor: true, visible: true },
  { id: "s13", name: "Sander Holm",   teamId: "g19", lvl: "helt",     goals: 6,  assists: 4,  pts: 340, mv: 820,  kamper: 5,  visible: true },
  { id: "s14", name: "Live R.",       teamId: "g19", lvl: "supporter",goals: 5,  assists: 3,  pts: 200, mv: 280,  kamper: 2,  minor: true, visible: true },
  { id: "s15", name: "Storm A.",      teamId: "g12", lvl: "supporter",goals: 6,  assists: 3,  pts: 180, mv: 240,  kamper: 2,  minor: true, visible: true },
  { id: "s16", name: "Liam S.",       teamId: "g12", lvl: "supporter",goals: 4,  assists: 4,  pts: 160, mv: 200,  kamper: 2,  minor: true, visible: true },
  { id: "s17", name: "Jakob V.",      teamId: "g12", lvl: "supporter",goals: 3,  assists: 2,  pts: 120, mv: 150,  kamper: 1,  minor: true, visible: false },
];
/* ÉN kilde til metall i hele appen — nøkles på nivå-ID (stabil), ikke på klubb-prefikset.
   bronse → supporter, sølv → helt, gull → legende, platina → ikon. */
const DG_LVL_METAL = {
  supporter: { id: "bronse",  label: "Bronse"  },
  helt:      { id: "solv",    label: "Sølv"    },
  legende:   { id: "gull",    label: "Gull"    },
  ikon:      { id: "platina", label: "Platina" },
};
const dgMetalForLevel = (lvlId) => DG_LVL_METAL[lvlId] || DG_LVL_METAL.supporter;
const dgMetalForPts = (pts) => { const l = (typeof LB_LEVELS !== "undefined" ? LB_LEVELS : []).reduce((a, x) => pts >= x.min ? x : a, null); return (l && DG_LVL_METAL[l.id]) || DG_LVL_METAL.supporter; };
/* STØ-rating — samme metall→rating-kilde som STØ-kortet, delt av alle leaderboard-flater. */
const DG_STO_RATING = { bronse: 74, solv: 84, gull: 93, platina: 99 };
const DG_STO_CHIP = { bronse: { bg: "#f4e6d6", tx: "#7a4a1f" }, solv: { bg: "#eef1f5", tx: "#3f4a57" }, gull: { bg: "#fbf1d8", tx: "#7a5a12" }, platina: { bg: "#eef2fb", tx: "#38426b" } };
const dgStoForLevel = (lvlId) => DG_STO_RATING[dgMetalForLevel(lvlId).id] || 84;
const dgStoMetal = (rating) => rating >= 99 ? "platina" : rating >= 93 ? "gull" : rating >= 84 ? "solv" : "bronse";
/* nivå-prikk = metallfarge (nøkles på nivå-ID) */
const LB_LVL_DOT = { supporter: "#a4632f", helt: "#8995a3", legende: "#d8a92e", ikon: "#8d9cc6" };
/* ---- Klubb-prefiks + nivånavn: ÉN kilde, drevet av valgt klubb ----
   prefiks = club.short (eget felt, ikke utledet av fullt navn) → «Sædalen-helt», ikke «Sædalen IL-helt». */
const clubPrefix = (club) => (club && club.short) || ORG.short;
const levelLabel = (club, lvlId) => clubPrefix(club) + "-" + lvlId;
/* (eldre alias — beholdt for bakoverkomp.) */
const dgTier = (mv) => mv >= 2000 ? "Platina" : mv >= 1000 ? "Gull" : "Sølv";
const dgTierClass = (t) => t === "Platina" ? "platina" : t === "Gull" ? "gull" : "solv";

/* ---- Synlighet / personvern — hvordan «me» vises på offentlige flater ---- */
const DG_VIS_DEFAULT = { nameMode: "initial", visible: true, nickname: "", minor: false }; // voksen-standard = fornavn + initial
function dgInitialName(full) { const p = (full || "").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1][0] + "." : full; }
function dgVisName(scorer, vis) {
  if (!scorer || !scorer.me) return scorer ? scorer.name : "";
  vis = vis || DG_VIS_DEFAULT;
  if (!vis.visible || vis.nameMode === "anon") return "Anonym støttespiller";
  if (vis.nameMode === "full") return scorer.name;
  if (vis.nameMode === "nick") return (vis.nickname && vis.nickname.trim()) || dgInitialName(scorer.name);
  return dgInitialName(scorer.name);
}
function dgVisAnon(scorer, vis) { vis = vis || DG_VIS_DEFAULT; return !!(scorer && scorer.me && (!vis.visible || vis.nameMode === "anon")); }
/* lag → aktiv Fana-kampanje (de øvrige lagene har ingen aktiv kampanje akkurat nå) */
const LB_TEAM_CAMPAIGN = { g16: "fana-g1617", g12: "fana-g1213" };
const teamCampaign = (teamId) => { const id = LB_TEAM_CAMPAIGN[teamId]; return (id && window.MK_CAMPAIGNS) ? window.MK_CAMPAIGNS.find((c) => c.id === id) : null; };

/* Points breakdown for "ditt lag" (sums to team.points). */
const lbBreakdown = (t) => {
  const k = Math.round(t.points * 0.5), h = Math.round(t.points * 0.34), d = t.points - k - h;
  return [
    { id: "kampanjer", label: "Kampanjer", sub: "Innsamlet via matkasser", val: k, ic: "box", color: "var(--ae-purple-600)" },
    { id: "hverdag", label: "Hverdagskjøp", sub: "Engasjement hos sponsorene", val: h, ic: "store", color: "var(--ae-success)" },
    { id: "deltakelse", label: "Deltakelse", sub: t.families + " ildsjeler aktive", val: d, ic: "user", color: "var(--ae-warning)" },
  ];
};

/* ---------- Shared org header (purple hero top) ---------- */
function LbHeader({ title, sub, onBack, club, action, wordmark }) {
  const c = club || { name: ORG.name, logo: ORG.logo, crest: "var(--ae-purple-600)", init: "Æ" };
  return (
    <div className="lb-hero">
      <div className="lb-hero-top">
        <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
        {wordmark
          ? <span className="lb-org lb-org--mark"><img src="website/assets/reen-logo-white.svg" alt="Reen Dugnad" /></span>
          : <span className="lb-org"><Crest team={c} size={34} />{c.name}</span>}
        {action || <span style={{ width: 38 }}></span>}
      </div>
      <h1 className="lb-hero-title">{title}</h1>
      {sub && <div className="lb-hero-sub"><Icon name="clock" size={13} />{sub}</div>}
    </div>
  );
}

/* movement arrow (↑2 / ↓1 / –) */
function LbMove({ n }) {
  const dir = n > 0 ? "up" : n < 0 ? "down" : "same";
  if (dir === "same") return <span className="lb-move same">–</span>;
  return (
    <span className={"lb-move " + dir}>
      <svg viewBox="0 0 12 12" fill="currentColor">{dir === "up" ? <path d="M6 2 11 9.5H1z" /> : <path d="M6 10 1 2.5h10z" />}</svg>{Math.abs(n)}
    </span>
  );
}

/* mini player-card avatar with crest badge (uses the club crest — LB_TEAMS have no logo) */
function ScorerAva({ teamId, club, anon }) {
  if (anon) return <span className="scl-ava anon"><span className="face"><Icon name="user" size={20} /></span></span>;
  const crest = (club && (club.logo || club.crest || club.init)) ? club : { init: "F", crest: "var(--ae-purple-600)" };
  return (
    <span className="scl-ava">
      <span className="face"><Icon name="user" size={20} /></span>
      <span className="crest"><Crest team={crest} size={17} /></span>
    </span>
  );
}

/* ============ TOPPSCORER / ASSISTKONGE / VERDI — individuelle bidragsytere ============ */
function ScorerTab({ metric, club, myTeamId, mineOnly, onMineOnly, onOpenScorer, onOpenPrizes, lockTeamId, vis }) {
  const meScorer = LB_SCORERS.find((s) => s.me);
  const locked = !!lockTeamId;
  const teamFilterId = lockTeamId || myTeamId || meScorer.teamId;
  const N = 8;
  const isValue = metric === "value";
  const unit = metric === "goals" ? "mål" : metric === "assists" ? "assist" : "STØ";
  // STØ-rangering: primært på STØ-rating, sekundært (ved likhet) på sesong-poeng. Ingen penge-/markedsverdi.
  const ranked = LB_SCORERS.slice().sort((a, b) => isValue
    ? (dgStoForLevel(b.lvl) - dgStoForLevel(a.lvl)) || (b.pts - a.pts)
    : b[metric] - a[metric]);
  const pool = (locked || mineOnly) ? ranked.filter((s) => s.teamId === teamFilterId) : ranked;
  let shown = pool.slice(0, N);
  const meIdx = pool.findIndex((s) => s.me);
  const meDropped = meIdx >= N;
  const tName = lbTeam(teamFilterId) ? lbTeam(teamFilterId).name : "Mitt lag";

  const card = (s, rank, isHero) => {
    const lvlDot = LB_LVL_DOT[s.lvl] || "var(--ae-gray-300)";
    const anon = dgVisAnon(s, vis);
    const dname = dgVisName(s, vis);
    const tnm = lbTeam(s.teamId) ? lbTeam(s.teamId).name : "";
    const tier = isValue ? dgMetalForLevel(s.lvl) : null;
    const tierBadge = isValue ? <span className={"scl-tier " + tier.id}>{tier.label}</span> : null;
    const meTag = s.me ? <span className="scl-me-tag">Deg</span> : null;
    // STØ-rating på hvert kort — samme metall→rating-kilde som STØ-kortet. Skjult når støttespilleren er anonym.
    const sclMetal = dgMetalForLevel(s.lvl);
    const sclStoC = DG_STO_CHIP[sclMetal.id] || DG_STO_CHIP.solv;
    const stoBadge = (anon || isValue) ? null : (
      <span className="scl-sto" style={{ background: sclStoC.bg, color: sclStoC.tx }}>
        <Icon name="shield" size={10} fill /><b>STØ {DG_STO_RATING[sclMetal.id] || 84}</b>
      </span>
    );
    let lvlLine;
    if (isValue) {
      lvlLine = anon
        ? <React.Fragment><span className="dot" style={{ background: "var(--ae-gray-300)" }}></span><span className="t">Skjult</span></React.Fragment>
        : <React.Fragment><span className="dot" style={{ background: lvlDot }}></span><span className="t">{levelLabel(club, s.lvl)}</span></React.Fragment>;
    } else {
      lvlLine = anon
        ? <React.Fragment><span className="dot" style={{ background: "var(--ae-gray-300)" }}></span><span className="t">Skjult · {tnm}</span></React.Fragment>
        : <React.Fragment><span className="dot" style={{ background: lvlDot }}></span><span className="t">{levelLabel(club, s.lvl)} · {tnm}</span></React.Fragment>;
    }
    const statBig = isValue ? dgStoForLevel(s.lvl) : s[metric];
    if (isHero) {
      return (
        <button className="scl-hero" key={s.id} onClick={() => onOpenScorer(s, rank)}>
          <span className="scl-sheen"></span>
          <span className="crown">🥇</span>
          <ScorerAva teamId={s.teamId} club={club} anon={anon} />
          <div className="scl-id">
            <div className="scl-nm">{dname}{stoBadge}{tierBadge}{meTag}</div>
            <div className="scl-lvl">{lvlLine}</div>
          </div>
          <div className="scl-stat"><b>{statBig}</b><small>{unit}</small></div>
        </button>
      );
    }
    return (
      <button className={"scl-row" + (s.me ? " me" : "")} key={s.id} onClick={() => onOpenScorer(s, rank)} style={{ animationDelay: (rank * 30) + "ms" }}>
        <span className="pos">{rank <= 3 ? <span className="medal">{["🥇", "🥈", "🥉"][rank - 1]}</span> : rank}</span>
        <ScorerAva teamId={s.teamId} club={club} anon={anon} />
        <div className="scl-id">
          <div className="scl-nm">{dname}{stoBadge}{tierBadge}{meTag}</div>
          <div className="scl-lvl">{lvlLine}</div>
        </div>
        <div className="scl-stat"><b>{statBig}</b><small>{unit}</small></div>
      </button>
    );
  };

  const capIcon = metric === "goals" ? "box" : metric === "assists" ? "share" : "shield";
  const capText = metric === "goals" ? "Rangert på mål — kampanjekjøp" : metric === "assists" ? "Rangert på assist — verving" : "Markedsverdi basert på STØ-rangering";
  return (
    <React.Fragment>
      {onOpenPrizes && <PrizeBanner club={club} onClick={onOpenPrizes} />}
      {!locked && (
        <div className="scl-filter">
          <button className={mineOnly ? "" : "on"} onClick={() => onMineOnly(false)}><Icon name="shield" size={14} />Hele klubben</button>
          <button className={mineOnly ? "on" : ""} onClick={() => onMineOnly(true)}><Icon name="user" size={14} />Mitt lag</button>
        </div>
      )}
      <div className="scl-cap">
        <Icon name={capIcon} size={13} fill={metric === "value"} />
        {capText}
        {(locked || mineOnly) && " · " + tName}
      </div>
      {shown.length === 0 ? (
        <div className="scl-empty"><Icon name="user" size={24} /><p>Ingen bidragsytere i {tName} ennå.</p></div>
      ) : (
        <div className="scl-list">
          {shown.map((s, i) => card(s, i + 1, i === 0))}
          {meDropped && (
            <React.Fragment>
              <div className="scl-divider"><span className="ln"></span>Din plassering<span className="ln"></span></div>
              {card(meScorer, meIdx + 1, false)}
            </React.Fragment>
          )}
        </div>
      )}
    </React.Fragment>
  );
}

/* ============ SEGMENTERT TOGGLE med glidende pille ============ */
function LbTabs({ items, value, onChange, variant, style }) {
  const ref = React.useRef(null);
  const first = React.useRef(true);
  const [ind, setInd] = React.useState({ x: 0, y: 0, w: 0, h: 0, ready: false, anim: false });
  const idx = Math.max(0, items.findIndex((it) => it.id === value));
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const btn = el.querySelectorAll("button")[idx];
      if (!btn) return;
      const wasFirst = first.current;
      first.current = false;
      setInd({ x: btn.offsetLeft, y: btn.offsetTop, w: btn.offsetWidth, h: btn.offsetHeight, ready: true, anim: !wasFirst });
      if (wasFirst) requestAnimationFrame(() => setInd((p) => ({ ...p, anim: true })));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [idx, items.length]);
  return (
    <div className={"lb-tabs " + (variant || "")} ref={ref} style={style}>
      <span className={"lb-tabs-ind" + (ind.anim ? " anim" : "")} aria-hidden="true"
        style={{ transform: "translate(" + ind.x + "px," + ind.y + "px)", width: ind.w, height: ind.h, opacity: ind.ready ? 1 : 0 }}></span>
      {items.map((it) => (
        <button key={it.id} className={value === it.id ? "on" : ""} onClick={() => onChange(it.id)}>{it.label}</button>
      ))}
    </div>
  );
}

/* ============ 1) SERIETABELL — «Fana Fotball-tabellen» ============ */
/* Premie-banner — samme knapp i alle faner; åpner det fulle premie-arket. */
function PrizeBanner({ club, onClick }) {
  const pz = lbClubPrizes(club);
  const league = pz ? pz.league.filter((p) => p.show) : [];
  const awardN = pz ? ["scorer", "assist", "mvp"].filter((k) => pz.awards[k] && pz.awards[k].show).length : 0;
  const total = league.length + awardN;
  const top = league[0];
  if (!total) return null;
  return (
    <button onClick={onClick}
      style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", borderRadius: 18, marginBottom: 10, boxShadow: "0 12px 26px -16px rgba(45,27,91,.55)", background: "linear-gradient(135deg, var(--ae-purple-600, #6B4EBC), var(--ae-purple-500, #8b6fd6))", color: "#fff", padding: "15px 17px", display: "flex", alignItems: "center", gap: 13 }}>
      <span style={{ fontSize: 26, lineHeight: 1 }}>🏆</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, opacity: .82, textTransform: "uppercase", letterSpacing: ".07em" }}>Sesongpremier</div>
        <div style={{ fontSize: 15.5, fontWeight: 800, letterSpacing: "-.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{top ? top.title : "Premier i sesongen"}</div>
        <div style={{ fontSize: 12, opacity: .85, marginTop: 1 }}>Trykk for å se alle {total} premier — fra Ærend</div>
      </div>
      <span style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name="chevRight" size={18} /></span>
    </button>
  );
}

/* Premie-ark (bottom sheet) — viser ALLE premier; trykk en premie for detalj + bilde. */
function PrizeSheet({ open, club, onClose }) {
  const [sel, setSel] = React.useState(null);
  const close = () => { setSel(null); onClose(); };
  if (!open) return null;
  const pz = lbClubPrizes(club);
  if (!pz) return null;
  const cname = (club && club.name) || ORG.name;
  const medals = ["🥇", "🥈", "🥉"];
  const fallbackImg = "linear-gradient(135deg,#b69ee8,#7f5fc4)";
  const leagueEntries = pz.league.filter((p) => p.show).map((p, i) => ({
    ...p, _key: "L" + p.place, _label: p.place + ". plass i ligaen", _emoji: medals[i], _ic: "trophy", _fill: false,
  }));
  const awardMeta = [
    { key: "scorer", label: "Toppscorer", ic: "box" },
    { key: "assist", label: "Assistkonge", ic: "share" },
    { key: "mvp", label: "Mest verdifulle spiller", ic: "shield" },
  ];
  const awardEntries = awardMeta.filter((a) => pz.awards[a.key] && pz.awards[a.key].show).map((a) => ({
    ...pz.awards[a.key], _key: "A" + a.key, _label: a.label, _emoji: null, _ic: a.ic, _fill: a.key === "mvp",
  }));
  const secHd = (ic, fill, text) => (
    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--ae-purple-700, #5b3ea6)", margin: "16px 0 10px", display: "flex", alignItems: "center", gap: 7 }}><Icon name={ic} size={14} fill={fill} />{text}</div>
  );
  const prizeRow = (e) => (
    <button key={e._key} onClick={() => setSel(e)}
      style={{ width: "100%", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 15, background: "var(--ae-gray-50, #f7f6fb)", border: "1px solid var(--ae-gray-100, #ededf2)" }}>
      <span style={{ position: "relative", width: 48, height: 48, borderRadius: 12, flexShrink: 0, background: e.img || fallbackImg, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,.9)" }}>
        <Icon name="gift" size={20} />
        {e._emoji && <span style={{ position: "absolute", top: -6, left: -6, fontSize: 16, lineHeight: 1 }}>{e._emoji}</span>}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 14.5, color: "var(--ae-midnight, #221a3d)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</div>
        <div style={{ fontSize: 11.5, color: "var(--ae-gray-500, #8a86a0)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e._label}</div>
      </div>
      {e.value > 0 && <span style={{ fontWeight: 800, fontSize: 13, color: "var(--ae-purple-700, #5b3ea6)", whiteSpace: "nowrap" }}>{lbNok(e.value)} kr</span>}
      <Icon name="chevRight" size={17} style={{ color: "var(--ae-gray-300, #cfd1d7)", flexShrink: 0 }} />
    </button>
  );

  if (sel) {
    return (
      <div className="dg-msheet-overlay" onClick={close}>
        <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
          <div className="dg-csheet-top">
            <div className="dg-msheet-grab"></div>
            <div className="hd" style={{ alignItems: "center", gap: 8 }}>
              <button className="x" onClick={() => setSel(null)} aria-label="Tilbake"><Icon name="chevLeft" size={18} /></button>
              <h2 style={{ flex: 1 }}>Premie</h2>
              <button className="x" onClick={close} aria-label="Lukk"><Icon name="x" size={18} /></button>
            </div>
          </div>
          <div className="dg-csheet-list" style={{ padding: "4px 16px 24px" }}>
            <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", aspectRatio: "16 / 10", background: sel.img || fallbackImg, display: "grid", placeItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 60, lineHeight: 1, filter: "drop-shadow(0 6px 14px rgba(45,27,91,.35))" }}>{sel._emoji || "🎁"}</span>
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".05em", color: "var(--ae-purple-700, #5b3ea6)", background: "var(--ae-purple-100, #ece7fb)", padding: "4px 11px", borderRadius: 999, marginBottom: 11 }}><Icon name={sel._ic} size={13} fill={sel._fill} />{sel._label}</div>
            <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: "-.01em", color: "var(--ae-midnight, #221a3d)", lineHeight: 1.2 }}>{sel.title}</div>
            {sel.value > 0 && <div style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 14, color: "var(--ae-purple-700, #5b3ea6)", background: "var(--ae-purple-50, #f4f1fd)", padding: "6px 12px", borderRadius: 10 }}><Icon name="coins" size={14} />Verdi {lbNok(sel.value)} kr</div>}
            {sel.desc && <p style={{ marginTop: 14, marginBottom: 0, fontSize: 14, lineHeight: 1.5, color: "var(--ae-gray-600, #5a5470)" }}>{sel.desc}</p>}
            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", background: "var(--ae-gray-50, #f7f6fb)", borderRadius: 13 }}>
              <Icon name="info" size={15} style={{ color: "var(--ae-purple-600, #6B4EBC)", flexShrink: 0 }} />
              <div style={{ fontSize: 12, color: "var(--ae-gray-500, #8a86a0)" }}>Deles ut til {cname} ved sesongslutt. Premien settes av klubben i Ærend-panelet.</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dg-msheet-overlay" onClick={close}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Sesongpremier</h2>
            <button className="x" onClick={close} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ae-gray-500, #8a86a0)", padding: "0 2px 2px", fontWeight: 600 }}>{cname} · trykk en premie for bilde og detaljer — fra Ærend</div>
        </div>
        <div className="dg-csheet-list" style={{ padding: "2px 16px 22px" }}>
          {leagueEntries.length > 0 && secHd("trophy", false, "Ligaen — lagpremier")}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {leagueEntries.map(prizeRow)}
          </div>
          {awardEntries.length > 0 && secHd("star", true, "Individuelle kåringer")}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {awardEntries.map(prizeRow)}
          </div>
          <div style={{ marginTop: 16, fontSize: 11.5, color: "var(--ae-gray-500, #8a86a0)", textAlign: "center" }}>Premiene settes av klubben i Ærend-panelet.</div>
        </div>
      </div>
    </div>
  );
}

function LeaderboardScreen({ initialTab, tabNonce, noClub, noAccount, onCreateAccount, onSwitch, myTeamId, club, onBack, onPickTeam, onYourTeam, onYourPoints, onOpenScorer, onOpenTeam, vis, nav }) {
  const [tab, setTab] = React.useState(initialTab || "tabell");
  React.useEffect(() => { if (initialTab) setTab(initialTab); }, [tabNonce]);
  const [mineOnly, setMineOnly] = React.useState(false);
  const [prizeSheet, setPrizeSheet] = React.useState(false);
  const myRank = myTeamId ? lbRank(myTeamId) : null;
  const c = club || { name: ORG.name, logo: ORG.logo, crest: "var(--ae-purple-600)", init: "F" };
  const cname = c.name;
  const ZONE = 3; // premie-sone = topp 3
  const cutoff = LB_TEAMS[ZONE - 1].points; // siste lag i sonen
  const headInfo = {
    tabell: { ttl: cname + "-tabellen", ic: "shield", sub: LB_TEAMS.length + " lag · intern serie" },
    goals: { ttl: "Toppscorer", ic: "box", sub: "Flest mål — kampanjekjøp" },
    assists: { ttl: "Assistkonge", ic: "share", sub: "Flest assist — verving" },
    value: { ttl: "Markedsverdi", ic: "shield", sub: "Markedsverdien er basert på STØ-rangering" },
  }[tab];
  const TblRow = (t, rank) => {
    const mine = t.id === myTeamId;
    const inzone = rank <= ZONE;
    const gap = !inzone ? (cutoff - t.points + 1) : 0;
    const showGap = !inzone && (rank === ZONE + 1 || mine);
    return (
      <React.Fragment key={t.id}>
        <button className={"lb-trow" + (inzone ? " inzone" : "") + (mine ? " mine" : "")} onClick={() => onOpenTeam(t.id)} style={{ animationDelay: (rank * 35) + "ms", cursor: "pointer" }}>
          <span className="pos">{rank <= 3 ? <span className="medal">{["🥇", "🥈", "🥉"][rank - 1]}</span> : rank}</span>
          <div className="bd">
            <div className="nm">{t.name}{mine && <span className="mine-tag">Ditt lag</span>}</div>
            <div className="meta"><span><Icon name="star" size={11} fill />{lbNok(t.points)} poeng</span><span className="dot">·</span><span><Icon name="user" size={11} />{t.families} ildsjeler</span></div>
          </div>
          <div className="lb-trow-end"><LbMove n={t.move} /><div className="pts"><b>{lbNok(t.points)}</b><small>poeng</small></div></div>
        </button>
        {showGap && <div className="lb-gap"><Icon name="arrowUpRight" size={13} />{lbNok(gap)} poeng unna premie-sonen<span className="ln"></span></div>}
      </React.Fragment>
    );
  };
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Lagkonkurranse"} sub={noClub ? "Velg klubb for å se lagene" : noAccount ? "Opprett konto for å være med" : "Sesongen avsluttes " + ORG.seasonEnd} onBack={onBack} club={club} wordmark={!!noClub} />
        {(noClub || noAccount) ? (
          <div className="lb-feed">
            <div className="lb-empty">
              <span className="ic"><Icon name="trophy" size={30} /></span>
              <h2>{noClub ? "Lagkonkurransen starter med klubben din" : "Poengene dine følger kontoen din"}</h2>
              <p>{noClub
                ? "Hvert lag i klubben samler poeng gjennom sesongen. Velg klubb for å se tabellen, følge laget ditt og være med i kampen om premiene."
                : "Lagene i klubben kjemper om premier gjennom sesongen. Med en konto teller kjøpene dine for laget ditt på tabellen."}</p>
              <div className="lb-empty-rows">
                {noClub
                  ? <div className="r"><span className="n">1</span><div className="tx"><b>Velg klubb</b><span>Da får du klubbens egen tabell</span></div></div>
                  : <div className="r"><span className="n">1</span><div className="tx"><b>Opprett konto</b><span>Poengene dine lagres på kontoen</span></div></div>}
                <div className="r"><span className="n">2</span><div className="tx"><b>Velg laget ditt</b><span>Poengene dine går til det laget</span></div></div>
                <div className="r"><span className="n">3</span><div className="tx"><b>Følg sesongen</b><span>Toppscorer, assist og premie-sone</span></div></div>
              </div>
              <button className="ae-btn ae-btn--primary" onClick={noClub ? (onSwitch || onPickTeam) : onCreateAccount}>{noClub ? "Velg klubb" : "Opprett konto"}<Icon name="chevRight" size={17} /></button>
            </div>
          </div>
        ) : (
        <div className="lb-feed">
          {/* identity (adapts per tab) */}
          <div className="lb-tablehead">
            <span className="crest-wrap"><Crest team={c} size={50} /></span>
            <div className="ttl">{headInfo.ttl}</div>
            <div className="sub"><Icon name={headInfo.ic} size={13} />{headInfo.sub}</div>
          </div>

          {/* toggle */}
          <LbTabs variant="four" value={tab} onChange={setTab} items={[
            { id: "tabell", label: "Tabell" },
            { id: "goals", label: "Toppscorer" },
            { id: "assists", label: "Assistkonge" },
            { id: "value", label: "Verdi" },
          ]} />

          {tab !== "tabell" ? (
            <ScorerTab metric={tab} club={c} myTeamId={myTeamId} mineOnly={mineOnly} onMineOnly={setMineOnly} onOpenScorer={onOpenScorer} onOpenPrizes={() => setPrizeSheet(true)} vis={vis} />
          ) : (
          <React.Fragment>
          {/* prize banner — samme knapp i alle faner; åpner det fulle premie-arket */}
          <PrizeBanner club={c} onClick={() => setPrizeSheet(true)} />

          {/* choose-team CTA when none picked */}
          {!myTeamId && (
            <button className="lb-pick-cta" onClick={onPickTeam}>
              <span className="ic"><Icon name="shield" size={20} /></span>
              <div className="tx"><div className="t">Velg ditt lag i {cname}</div><div className="s">Følg lagets plassering og samle poeng</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          )}

          {/* column header */}
          <div className="lb-tbl-cols"><span>#</span><span></span><span>Lag</span><span className="c-pts">Poeng</span></div>

          {/* premie-sone (topp 3, gull) */}
          <div className="lb-zone">
            <div className="lb-zone-tag"><span className="t">🏆 Premie-sone</span><span className="line"></span><span>Topp {ZONE}</span></div>
            {LB_TEAMS.slice(0, ZONE).map((t, i) => TblRow(t, i + 1))}
          </div>

          {/* resten av tabellen */}
          <div className="lb-list">
            {LB_TEAMS.slice(ZONE).map((t, i) => TblRow(t, ZONE + i + 1))}
          </div>
          </React.Fragment>
          )}

          {/* CTA cards (alle faner) */}
          <div className="lb-cta-grid">
            <button className="lb-cta" onClick={myTeamId ? onYourTeam : onPickTeam}>
              <span className="ic purple"><Icon name="shield" size={19} /></span>
              <div className="tx"><div className="t">Ditt lag</div><div className="s">{myTeamId ? lbTeam(myTeamId).name + " · #" + myRank + " av " + LB_TEAMS.length : "Velg lag"}</div></div>
              <Icon name="chevRight" size={17} className="go" />
            </button>
            <button className="lb-cta" onClick={onYourPoints}>
              <span className="ic amber"><Icon name="star" size={19} fill /></span>
              <div className="tx"><div className="t">Dine poeng</div><div className="s">320 · {levelLabel(club, "helt")}</div></div>
              <Icon name="chevRight" size={17} className="go" />
            </button>
          </div>
        </div>
        )}
      </div>
      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
      <PrizeSheet open={prizeSheet} club={c} onClose={() => setPrizeSheet(false)} />
    </React.Fragment>
  );
}

/* ============ LAG-DETALJ — «troppen» ============ */
function TeamSquadCard({ s, club, isCaptain, vis, onOpen }) {
  const dot = LB_LVL_DOT[s.lvl] || "var(--ae-gray-300)";
  const anon = dgVisAnon(s, vis);
  const dname = dgVisName(s, vis);
  return (
    <button className={"sq-card" + (isCaptain ? " cap" : (s.me ? " me" : ""))} onClick={() => onOpen(s)}>
      {isCaptain ? <span className="sq-captag">🏅 Kaptein</span> : (s.me ? <span className="sq-metag">Deg</span> : null)}
      <ScorerAva teamId={s.teamId} club={club} anon={anon} />
      <div className="sq-nm">{dname}</div>
      <div className="sq-lvl"><span className="dot" style={{ background: anon ? "var(--ae-gray-300)" : dot }}></span>{anon ? "Skjult" : s.lvl}</div>
    </button>
  );
}

function TeamDetailScreen({ teamId, club, myTeamId, subs, vis, onBack, onDonateTeam, onManage, onOpenCampaign, onOpenMatkasser, onOpenScorer, nav }) {
  const [sup, setSup] = React.useState(false);
  const [squadSheet, setSquadSheet] = React.useState(false);
  const [tab, setTab] = React.useState("goals");
  const [stoTip, setStoTip] = React.useState(false);
  const t = lbTeam(teamId);
  const c = club || { name: ORG.name, logo: ORG.logo, crest: "var(--ae-purple-600)", init: "F" };
  if (!t) return null;
  const rank = lbRank(teamId), ZONE = 3, inzone = rank <= ZONE;
  const camp = teamCampaign(teamId);
  const subList = subs || [];
  const teamSub = subList.find((s) => s.status === "active" && s.kind === "team" && s.team === teamId);
  const orgSub = subList.find((s) => s.status === "active" && s.kind === "org");
  const supportsThis = !!teamSub || !!orgSub;
  // troppen: synlige bidragsytere, sortert på bidrag (pts)
  const squad = LB_SCORERS.filter((s) => s.teamId === teamId && (s.me ? (vis || DG_VIS_DEFAULT).visible : s.visible !== false)).sort((a, b) => b.pts - a.pts);
  // Kaptein = høyest STØ-rating (tie-break på poeng)
  const capMember = squad.reduce((best, s) => {
    if (!best) return s;
    const ss = dgStoForLevel(s.lvl), bs = dgStoForLevel(best.lvl);
    return (ss > bs || (ss === bs && s.pts > best.pts)) ? s : best;
  }, null);
  const capId = capMember ? capMember.id : null;
  // kapteinen vises først, resten etter poeng
  const orderedSquad = capMember ? [capMember].concat(squad.filter((s) => s.id !== capId)) : squad;
  const shownSquad = orderedSquad.slice(0, 5);
  const moreCount = Math.max(0, t.families - shownSquad.length);
  // Lag-STØ = snittet av troppens STØ-ratinger (alle medlemmer, ikke bare synlige — aggregatet lekker ingen navn).
  const teamRoster = LB_SCORERS.filter((s) => s.teamId === teamId);
  const teamSto = teamRoster.length ? Math.round(teamRoster.reduce((a, s) => a + dgStoForLevel(s.lvl), 0) / teamRoster.length) : 84;
  const teamStoC = DG_STO_CHIP[dgStoMetal(teamSto)] || DG_STO_CHIP.solv;
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={t.name} sub={null} onBack={onBack} club={c} />
        <div className="lb-feed">
          {/* standing */}
          <div className={"lb-standing" + (rank <= 3 ? " podium " + ["gold", "silver", "bronze"][rank - 1] : "")}>
            <span className="rank">{rank <= 3 ? <span className="medal">{["🥇", "🥈", "🥉"][rank - 1]}</span> : "#" + rank}</span>
            <div className="tx">
              <div className="nm">{t.name}</div>
              <div className="sub">#{rank} av {LB_TEAMS.length} i {c.name}{rank <= 3 ? " · " + ["Gull", "Sølv", "Bronse"][rank - 1] + "-plass" : ""}</div>
            </div>
            <button type="button" className={"td-sto" + (stoTip ? " open" : "")} style={{ background: teamStoC.bg, color: teamStoC.tx }} onClick={() => setStoTip((v) => !v)} aria-expanded={stoTip} aria-label="Hva er STØ-rating?">
              <Icon name="shield" size={13} fill /><b>{teamSto}</b><small>Snitt-STØ</small><Icon name="info" size={11} className="td-sto-i" />
            </button>
            <LbMove n={t.move} />
            {stoTip && (
              <React.Fragment>
                <div className="td-sto-tip-scrim" onClick={() => setStoTip(false)}></div>
                <div className="td-sto-tip" role="dialog">
                  <div className="td-sto-tip-arw"></div>
                  <div className="h"><Icon name="shield" size={14} fill />STØ-rating</div>
                  <p><b>STØ</b> står for <b>støttespiller-rating</b> — et tall fra 0–99 som viser hvor sterk laget står blant støttespillerne akkurat nå.</p>
                  <p>Lagets STØ er snittet av troppens ratinger. Hver enkelt bygger sin egen rating ved å støtte fast, verve venner og handle gjennom sponsorene.</p>
                  <div className="tiers">
                    <span style={{ background: DG_STO_CHIP.bronse.bg, color: DG_STO_CHIP.bronse.tx }}>Bronse 74+</span>
                    <span style={{ background: DG_STO_CHIP.solv.bg, color: DG_STO_CHIP.solv.tx }}>Sølv 84+</span>
                    <span style={{ background: DG_STO_CHIP.gull.bg, color: DG_STO_CHIP.gull.tx }}>Gull 93+</span>
                    <span style={{ background: DG_STO_CHIP.platina.bg, color: DG_STO_CHIP.platina.tx }}>Platina 99</span>
                  </div>
                </div>
              </React.Fragment>
            )}
          </div>

          {inzone && <span className="td-zone-badge">🏆 I premie-sonen</span>}

          {/* stats */}
          <div className="td-stats">
            <div className="td-stat"><div className="v">{lbNok(t.points)}</div><div className="k"><Icon name="star" size={12} fill />Lagpoeng</div></div>
            <div className="td-stat"><div className="v">{t.families} <small>ildsjeler</small></div><div className="k"><Icon name="user" size={12} />Aktive støttespillere</div></div>
          </div>

          {/* STØTT DETTE LAGET — eller bekreftelse på at du allerede gjør det */}
          {supportsThis ? (
            <button className="td-supported" onClick={() => (onManage ? onManage() : setSup(true))}>
              <span className="ic"><Icon name="heart" size={19} fill /></span>
              <div className="tx">
                <div className="t">Du støtter dette laget 💜</div>
                <div className="s">{teamSub ? subNok(teamSub.amount) + " kr/mnd · administrer" : "Via fast støtte til hele " + c.name + " · administrer"}</div>
              </div>
              <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span>
            </button>
          ) : (
            <button className="td-support" onClick={() => setSup(true)}><Icon name="heart" size={18} fill />Støtt dette laget</button>
          )}

          {/* aktiv kampanje (hvis finnes) */}
          {camp ? (
            <div>
              <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Aktiv kampanje</div>
              <MkCampCard c={camp} onOpen={onOpenCampaign} />
            </div>
          ) : (
            <div className="dg-info">
              <span className="ic"><Icon name="box" size={17} /></span>
              <p>{t.name} har ingen aktiv matkasse-kampanje akkurat nå. Du kan fortsatt støtte laget fast.</p>
            </div>
          )}

          {/* TROPPEN */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Troppen</div>
            <div className="td-squad-agg">
              <span className="ic"><Icon name="heart" size={18} fill /></span>
              <div className="tx"><b>{t.families} ildsjeler</b> støtter {t.name}</div>
            </div>
            <div className="sq-rail">
              {shownSquad.map((s) => <TeamSquadCard key={s.id} s={s} club={c} isCaptain={s.id === capId} vis={vis} onOpen={(sc) => onOpenScorer(sc, null)} />)}
              {moreCount > 0 && <button type="button" className="sq-more" onClick={() => setSquadSheet(true)}><span className="n">+{moreCount}</span><span className="l">flere<br />støttespillere</span></button>}
            </div>
            <div className="td-privacy">
              <Icon name="shield" size={15} />
              <span>Vi viser kun støttespillere som har valgt å være synlige. Mindreårige vises med fornavn og initial.</span>
            </div>
          </div>

          {/* TOPPSCORER & ASSISTKONGE — lagets egne */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Lagets toppliste</div>
            <LbTabs variant="two" value={tab} onChange={setTab} style={{ marginBottom: 12 }} items={[
              { id: "goals", label: "Toppscorer" },
              { id: "assists", label: "Assistkonge" },
            ]} />
            <ScorerTab metric={tab} club={c} myTeamId={myTeamId} lockTeamId={teamId} onOpenScorer={onOpenScorer} vis={vis} />
          </div>
        </div>
      </div>

      {/* Støtt dette laget — valg-ark */}
      {sup && (
        <div className="dg-msheet-overlay" onClick={() => setSup(false)}>
          <div className="dg-msheet" onClick={(e) => e.stopPropagation()}>
            <div className="dg-msheet-grab"></div>
            <div className="dg-share-head" style={{ marginBottom: 14 }}>
              <h2 style={{ margin: "0 2px 5px" }}>Støtt {t.name}</h2>
              <p style={{ margin: "0 2px", fontSize: 13, fontWeight: 600, color: "var(--ae-gray-500)" }}>Velg hvordan du vil bidra til laget.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="dn-entry" onClick={() => { setSup(false); onDonateTeam(teamId); }}>
                <span className="ic"><Icon name="heart" size={19} fill /></span>
                <div className="tx"><div className="t">Fast støtte</div><div className="s">Fast månedlig beløp til laget</div></div>
                <span className="go"><Icon name="chevRight" size={18} /></span>
              </button>
              <button className="dn-entry" onClick={() => { setSup(false); camp ? onOpenCampaign(camp) : onOpenMatkasser(); }} style={{ background: "var(--ae-purple-100)" }}>
                <span className="ic" style={{ background: "#fff", color: "var(--ae-purple-700)" }}><Icon name="box" size={19} /></span>
                <div className="tx"><div className="t" style={{ color: "var(--ae-midnight)" }}>Kjøp kampanje</div><div className="s" style={{ color: "var(--ae-gray-600, #6b6478)" }}>{camp ? camp.title + " — en andel går til laget" : "Se matkasser fra klubben"}</div></div>
                <span className="go" style={{ color: "var(--ae-purple-700)" }}><Icon name="chevRight" size={18} /></span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Troppen — full liste over ildsjeler */}
      {squadSheet && (
        <div className="dg-msheet-overlay" onClick={() => setSquadSheet(false)}>
          <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
            <div className="dg-csheet-top">
              <div className="dg-msheet-grab"></div>
              <div className="hd">
                <h2>Troppen</h2>
                <button className="x" onClick={() => setSquadSheet(false)} aria-label="Lukk"><Icon name="x" size={18} /></button>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ae-gray-500, #8a86a0)", padding: "0 2px 2px", fontWeight: 600 }}><b style={{ color: "var(--ae-purple-700)" }}>{t.families} ildsjeler</b> støtter {t.name}</div>
            </div>
            <div className="dg-csheet-list" style={{ padding: "2px 16px 22px" }}>
              <div className="sq-list">
                {squad.map((s) => {
                  const anon = dgVisAnon(s, vis);
                  const dname = dgVisName(s, vis);
                  const dot = LB_LVL_DOT[s.lvl] || "var(--ae-gray-300)";
                  const sto = dgStoForLevel(s.lvl);
                  const stoC = DG_STO_CHIP[dgStoMetal(sto)] || DG_STO_CHIP.solv;
                  return (
                    <button key={s.id} className="sq-listrow" onClick={() => { setSquadSheet(false); onOpenScorer(s, null); }}>
                      <ScorerAva teamId={s.teamId} club={c} anon={anon} />
                      <div className="bd">
                        <div className="nm">{dname}{s.id === capId && <span className="cap-badge">🏅 Kaptein</span>}{s.me && <span className="me-badge">Deg</span>}</div>
                        <div className="lv"><span className="dot" style={{ background: anon ? "var(--ae-gray-300)" : dot }}></span>{anon ? "Skjult" : s.lvl}</div>
                      </div>
                      <span className="sto" style={{ background: stoC.bg, color: stoC.tx }}><Icon name="shield" size={11} fill /><b>{sto}</b></span>
                      <Icon name="chevRight" size={16} className="chev" />
                    </button>
                  );
                })}
                {Array.from({ length: Math.max(0, t.families - squad.length) }).map((_, i) => (
                  <div key={"anon" + i} className="sq-listrow is-anon">
                    <span className="sq-anon-av"><Icon name="user" size={18} /></span>
                    <div className="bd">
                      <div className="nm">Anonym støttespiller</div>
                      <div className="lv"><span className="dot" style={{ background: "var(--ae-gray-300)" }}></span>Skjult profil</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="td-privacy" style={{ marginTop: 14 }}>
                <Icon name="shield" size={15} />
                <span>Vi viser kun støttespillere som har valgt å være synlige. Mindreårige vises med fornavn og initial.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ 4) TEAM PICKER (uten valgt lag) ============ */
function TeamPickerScreen({ myTeamId, club, onPick, onBack }) {
  const [q, setQ] = React.useState("");
  const [picking, setPicking] = React.useState(null);
  const cname = (club && club.name) || ORG.name;
  const ql = q.trim().toLowerCase();
  const list = LB_TEAMS.filter((t) => !ql || t.name.toLowerCase().includes(ql));
  const choose = (id) => {
    if (picking) return;
    if (typeof dgHaptic === "function") dgHaptic("light");
    setPicking(id);
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => onPick(id), reduced ? 0 : 440);
  };
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Velg ditt lag"} sub={"Hvilket lag i " + cname + " hører du til?"} onBack={onBack} club={club} />
        <div className="lb-feed">
          <label className="lb-search">
            <Icon name="search" size={17} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk etter laget ditt …" />
            {q && <button className="clr" onClick={() => setQ("")} aria-label="Tøm"><Icon name="x" size={14} /></button>}
          </label>
          <div className="lb-list" style={{ gap: 10 }}>
            {list.length === 0 && (
              <div className="lb-pick-empty"><Icon name="search" size={22} /><p>Fant ingen lag som matcher «{q}».</p></div>
            )}
            {list.map((t) => (
              <button key={t.id} className={"lb-pickrow" + (t.id === myTeamId ? " on" : "") + (t.id === picking ? " picking" : "")} onClick={() => choose(t.id)}>
                <span className="ic"><Icon name="shield" size={20} /></span>
                <div className="bd">
                  <div className="nm">{t.name}</div>
                  <div className="meta">{t.families} ildsjeler aktive · #{lbRank(t.id)} i konkurransen</div>
                </div>
                {(t.id === myTeamId || t.id === picking) ? <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span> : <Icon name="chevRight" size={18} className="go" />}
              </button>
            ))}
          </div>
          <p className="lb-pick-note">Du kan bytte lag når som helst. Engasjementspoeng fra hverdagskjøpene dine tilskrives laget du velger.</p>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ 2) DITT LAG — detalj/standing ============ */
function YourTeamScreen({ myTeamId, club, subs, onBack, onBytt, onYourPoints, onDonate, nav }) {
  const t = lbTeam(myTeamId), rank = lbRank(myTeamId), goal = 6000;
  const cname = (club && club.name) || ORG.name;
  const subList = subs || [];
  const supportsThis = subList.some((s) => s.status === "active" && (s.kind === "org" || s.team === myTeamId));
  const mySub = subList.find((s) => s.kind === "team" && s.team === myTeamId);
  const pct = Math.min(100, Math.round((t.points / goal) * 100));
  const parts = lbBreakdown(t);
  const tips = [
    { ic: "share", t: "Verv ildsjeler", s: "Flere aktive ildsjeler = mer bredde-poeng" },
    { ic: "store", t: "Kjøp gjennom sponsorene", s: "Hverdagskjøp gir engasjementspoeng til laget" },
    { ic: "box", t: "Delta i kampanjer", s: "Matkasser gir mest lagpoeng" },
  ];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Ditt lag"} sub={null} onBack={onBack} club={club} />
        <div className="lb-feed">
          {/* standing */}
          <div className="lb-standing">
            <span className="rank">#{rank}</span>
            <div className="tx">
              <div className="nm">{t.name}</div>
              <div className="sub">#{rank} av {LB_TEAMS.length} i {cname}</div>
            </div>
            <button className="bytt" onClick={onBytt}>Bytt</button>
          </div>

          {supportsThis && <div className="dn-marker"><Icon name="heart" size={12} fill />Du støtter dette laget fast 💜</div>}

          {/* fast støtte entry */}
          <button className="dn-entry" onClick={onDonate}>
            <span className="ic"><Icon name="heart" size={19} fill /></span>
            <div className="tx">
              <div className="t">{subList.length ? "Din faste støtte" : "Støtt fast"}</div>
              <div className="s">{mySub ? subNok(mySub.amount) + " kr/mnd · administrer" : (subList.length ? "Administrer fast støtte" : "Fast månedlig støtte til laget")}</div>
            </div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>

          {/* season goal */}
          <div className="lb-card">
            <div className="lb-card-head"><div className="t">Mot sesongmålet</div><div className="v">{lbNok(t.points)} / {lbNok(goal)}</div></div>
            <div className="lb-prog"><span style={{ width: pct + "%" }}></span></div>
            <div className="lb-card-foot"><span>{pct}% av målet</span><span>Avsluttes {ORG.seasonEnd}</span></div>
          </div>

          {/* breakdown */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Slik bygges lagpoengene</div>
            <div className="lb-seg">
              {parts.map((p) => <span key={p.id} style={{ width: (p.val / t.points * 100) + "%", background: p.color }}></span>)}
            </div>
            <div className="lb-break">
              {parts.map((p) => (
                <div className="row" key={p.id}>
                  <span className="ic" style={{ background: p.color }}><Icon name={p.ic} size={16} /></span>
                  <div className="bd"><div className="t">{p.label}</div><div className="s">{p.sub}</div></div>
                  <div className="val">{lbNok(p.val)}<small>poeng</small></div>
                </div>
              ))}
            </div>
          </div>

          {/* how to climb */}
          <div className="lb-climb">
            <div className="lb-climb-head"><Icon name="zap" size={15} fill />Slik klatrer dere</div>
            {tips.map((tp) => (
              <div className="row" key={tp.t}>
                <span className="ic"><Icon name={tp.ic} size={15} /></span>
                <div className="bd"><div className="t">{tp.t}</div><div className="s">{tp.s}</div></div>
              </div>
            ))}
          </div>

          <button className="lb-points-link" onClick={onYourPoints}>
            <span className="ic"><Icon name="star" size={18} fill /></span>
            <div className="tx"><div className="t">Dine egne poeng</div><div className="s">Se nivå og hvordan du bidrar</div></div>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        </div>
      </div>
      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ 3) DINE POENG & NIVÅ (individuelt) ============ */
const LB_LEVELS = [
  { id: "supporter", min: 0,    metal: "bronse"  },
  { id: "helt",      min: 300,  metal: "solv"    },
  { id: "legende",   min: 600,  metal: "gull"    },
  { id: "ikon",      min: 1000, metal: "platina" },
];
function YourPointsScreen({ myTeamId, club, points = 320, hasSub, onBack, onRefer, onPickTeam, onPlayerCard, onForm, onMissions, onCelebrate, nav }) {
  /* demo: representativt poeng per nivå — banner + kort kan forhåndsvises ved å trykke på et nivå */
  const DEMO_PTS = [150, points, 760, 1180];
  const [demoI, setDemoI] = React.useState(1); /* start på sølv (Fana-helt) = brukerens nåværende nivå */
  const pts = DEMO_PTS[demoI];
  const lvlIdx = LB_LEVELS.reduce((acc, l, i) => pts >= l.min ? i : acc, 0);
  const lvl = LB_LEVELS[lvlIdx], next = LB_LEVELS[lvlIdx + 1];
  const pct = next ? Math.round(((pts - lvl.min) / (next.min - lvl.min)) * 100) : 100;
  const stoRating = DG_STO_RATING[lvl.metal] || 84;
  const METAL_LABEL = { bronse: "Bronse", solv: "Sølv", gull: "Gull", platina: "Platina" };
  /* Tapp et nivå: forhåndsvis det i heltekortet OG spill av oppgraderings-feiringen
     (animert metall-overgang fra nivået under + konfetti) slik at alle oppgraderingene kan ses. */
  const previewLevel = (i) => {
    setDemoI(i);
    if (typeof onCelebrate !== "function") return;
    const to = LB_LEVELS[i], from = LB_LEVELS[i - 1], up = LB_LEVELS[i + 1];
    const toName = levelLabel(club, to.id);
    if (!from) {
      onCelebrate({ title: "Du er " + toName + "! \uD83D\uDC9C", message: "Reisen starter her. Neste niv\u00e5: " + levelLabel(club, LB_LEVELS[1].id) + ".", icon: "star", metal: to.metal, doneLabel: "Heia!", team: club, shareMsg: "Jeg er " + toName + " p\u00e5 \u00c6rend \uD83D\uDC9C" });
      return;
    }
    onCelebrate({
      title: "Level opp \u2014 du er n\u00e5 " + toName + "! \uD83D\uDC9C",
      message: up ? ("Takk for alt du bidrar med. Neste niv\u00e5: " + levelLabel(club, up.id) + ".") : "H\u00f8yeste niv\u00e5 n\u00e5dd \u2014 du er p\u00e5 topp! \uD83C\uDFC6",
      icon: "star", metal: to.metal, doneLabel: "Heia!", team: club,
      levelUp: { from: { metal: from.metal, rating: DG_STO_RATING[from.metal] || 74, lvlId: from.id }, to: { metal: to.metal, rating: DG_STO_RATING[to.metal] || 84, lvlId: to.id } },
      shareMsg: "Jeg er n\u00e5 " + toName + " p\u00e5 \u00c6rend \uD83D\uDC9C",
    });
  };
  const t = myTeamId ? lbTeam(myTeamId) : null;
  const ways = [
    { ic: "share", t: "Verv en venn", s: "Få ildsjeler med i laget", pts: "+100", strong: true, act: onRefer },
    { ic: "box", t: "Kjøp en kampanje", s: "Matkasser fra laget", pts: "+50" },
    { ic: "heart", t: "Fast støtte", s: "Medlemspoeng hver måned", pts: "+10/mnd" },
  ];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Dine poeng og merker"} sub={null} onBack={onBack} club={club} />
        <div className="lb-feed">
          {/* level hero card — bærer brukerens nåværende metall */}
          <div className={"lb-level metal-" + lvl.metal}>
            <span className="lb-level-bg"></span>
            <span className="lb-level-shine"></span>
            <div className="lb-level-top">
              <span className="badge"><Icon name="star" size={26} fill /></span>
              <div className="tx"><div className="pts">{pts}<small>poeng</small></div><div className="lvl">{levelLabel(club, lvl.id)} · STØ {stoRating}</div></div>
            </div>
            <div className="lb-level-prog"><span style={{ width: pct + "%" }}></span></div>
            <div className="lb-level-foot">
              {next ? <span>{next.min - pts} poeng til {levelLabel(club, next.id)} ({DG_STO_RATING[next.metal] || ""} STØ)</span> : <span>Høyeste nivå nådd 🎉</span>}
              <span className="steps">{LB_LEVELS.map((l, i) => <em key={l.id} className={i === lvlIdx ? "on" : ""}></em>)}</span>
            </div>
          </div>

          {/* level ladder — hvert kort bærer sin metallfarge */}
          <div className="lb-ladder">
            {LB_LEVELS.map((l, i) => (
              <button type="button" key={l.id} className={"step metal-" + l.metal + (i === lvlIdx ? " on" : i < lvlIdx ? " done" : " locked")} onClick={() => previewLevel(i)}>
                <span className="dot">{i < lvlIdx ? <Icon name="check" size={12} strokeWidth={3} /> : i === lvlIdx ? <Icon name="star" size={11} fill /> : null}</span>
                <div className="nm">{levelLabel(club, l.id)}</div>
                <div className="sto">STØ {DG_STO_RATING[l.metal] || 84}</div>
                <div className="min">{l.min} p</div>
              </button>
            ))}
          </div>
          <div className="lb-ladder-hint">Trykk på et nivå for å se oppgraderingen</div>

          {/* Dette bygger ratingen din — poeng-kildene bak STØ-ratingen */}
          {typeof StoSourceBreakdown !== "undefined" && <StoSourceBreakdown points={pts} rating={stoRating} isMember={hasSub} />}

          {/* STØ-kort — den andre bærebjelken ved siden av poeng-nivået */}
          <button className={"dg-pc-entry pillar metal-" + lvl.metal} onClick={onPlayerCard}>
            <span className="pc-pill-rating"><span className="num">{stoRating}</span><span className="pos">STØ</span></span>
            <div className="tx">
              <div className="t">STØ-kortet ditt</div>
              <div className="s">{levelLabel(club, lvl.id)} · {METAL_LABEL[lvl.metal]} · delbart</div>
            </div>
            <Icon name="chevRight" size={18} />
          </button>

          {/* Ditt lag — koble til / bytt */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Ditt lag</div>
            <button className="lb-pick-cta" onClick={onPickTeam}>
              <span className="ic"><Icon name="shield" size={20} /></span>
              <div className="tx">
                <div className="t">{t ? t.name : "Koble poengene til et lag"}</div>
                <div className="s">{t ? "#" + lbRank(myTeamId) + " av " + LB_TEAMS.length + " · poengene dine teller her" : "Velg laget ditt så poengene teller i lagkonkurransen"}</div>
              </div>
              {t ? <span className="lb-pick-chg">Bytt</span> : <Icon name="chevRight" size={18} className="go" />}
            </button>
          </div>

          {hasSub && (
            <div className="lb-rank-line" style={{ background: "var(--ae-purple-100)" }}><Icon name="heart" size={15} fill />Status: <b>Fast støttespiller</b> 💜</div>
          )}

          {/* Formen din + Ukens kamper — aktivitetsdrevet gamification */}
          {typeof FormEntry !== "undefined" && onForm && <FormEntry status="up" onClick={onForm} />}
          {typeof MissionsEntry !== "undefined" && onMissions && <MissionsEntry onClick={onMissions} count={3} />}

          {/* kaptein — toppbidragsyter på laget */}
          {myTeamId && <KapteinChip team={lbTeam(myTeamId)} />}

          {/* badges — permanente + sesong, tydelig adskilt */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 12px" }}>Dine merker</div>
            <DineMerker hasSub={hasSub} referrals={3} subMonths={4} />
          </div>

          {/* ways to earn */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Slik tjener du poeng</div>
            <div className="lb-ways">
              {ways.map((w) => (
                <button key={w.t} className={"row" + (w.strong ? " strong" : "")} onClick={w.act || null} disabled={!w.act}>
                  <span className="ic"><Icon name={w.ic} size={17} /></span>
                  <div className="bd"><div className="t">{w.t}</div><div className="s">{w.s}</div></div>
                  <span className="pts"><Icon name="star" size={11} fill />{w.pts}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ HOME ENTRY BANNER ============ */
function CompEntryBanner({ myTeamId, onOpen, club }) {
  const rank = myTeamId ? lbRank(myTeamId) : null;
  const t = myTeamId ? lbTeam(myTeamId) : null;
  const cname = (club && club.name) || ORG.name;
  return (
    <button className="lb-entry" onClick={onOpen}>
      <span className="lb-entry-bg"></span>
      <span className="trophy">🏆</span>
      <div className="tx">
        {myTeamId
          ? <React.Fragment><div className="t">{t.name} ligger #{rank}</div><div className="s">Lagkonkurranse · {cname}</div></React.Fragment>
          : <React.Fragment><div className="t">Bli med i lagkonkurransen</div><div className="s">Se hvordan lagene ligger an</div></React.Fragment>}
      </div>
      <span className="go"><Icon name="arrowUpRight" size={18} /></span>
      <span className="lb-entry-shine"></span>
    </button>
  );
}

Object.assign(window, {
  ORG, LB_TEAMS, lbTeam, lbRank, LB_LEVELS, DG_STO_RATING, LB_SCORERS, teamCampaign,
  DG_VIS_DEFAULT, dgVisName, dgVisAnon, dgInitialName, ScorerAva, LB_LVL_DOT,
  DG_LVL_METAL, dgMetalForLevel, dgMetalForPts, clubPrefix, levelLabel,
  LeaderboardScreen, TeamDetailScreen, TeamPickerScreen, YourTeamScreen, YourPointsScreen, CompEntryBanner,
});
