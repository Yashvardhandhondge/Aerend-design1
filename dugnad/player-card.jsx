/* Ærend Dugnad — STØTTESPILLER-KORT, badges/kaptein, sesong-recap.
   FIFA-style collectible card + football-flavoured badges. Reuses Icon,
   Crest, StatusBar, lbTeam, lbRank, LB_TEAMS, ShareCard, dgHaptic,
   Confetti from earlier scripts. Football tone: mål / assist / kaptein. */

/* ---- Badge → STØ-rating config ----
   Serveres av admin config-API (Gamification → STØ-rating); appen leser ved oppstart.
   Badge-bidraget er ADDITIVT og innenfor et samlet tak. Opptjente merker er
   permanente — mistes ALDRI ved avslutt/pause/feilet trekk. Rating-tap kobles
   kun til form (aktivitet), aldri til betaling. */
const DG_BADGE_STO = { support: 2, ambassador: 3, lagspiller: 2, veteran: 4, hattrick: 2, assistkonge: 3, first: 2, loyal: 3, hopper: 1,
  /* sesongmerker — aktivitet/lokalitet, gjenopptjenes hver sesong */
  sesongambassador: 3, formuke: 2, oppdragsmester: 2, klubbengasjert: 2, sesongtopp: 3 };
const DG_BADGE_STO_CAP = 15;          // samlet tak for badge-bidrag (av 99)
const DG_BADGE_STO_STRATEGY = "hard"; // "hard" = kapp ved tak · "scale" = proporsjonal skalering
const dgBadgeSto = (id) => (DG_BADGE_STO && DG_BADGE_STO[id] != null ? DG_BADGE_STO[id] : 2);
/* Samlet badge-bidrag til ratingen (respekterer tak + kapp-strategi). */
function dgBadgeContribution(badges, cap, strategy) {
  cap = cap != null ? cap : DG_BADGE_STO_CAP;
  strategy = strategy || DG_BADGE_STO_STRATEGY;
  const list = badges || dgBadges();
  const raw = list.filter((b) => b.earned).reduce((s, b) => s + (b.sto != null ? b.sto : dgBadgeSto(b.id)), 0);
  const applied = Math.min(raw, cap);
  return { raw, applied, capped: raw > cap, scaled: raw > cap && strategy === "scale" };
}

/* ---- STØ-modell: poeng → rating → metall → carryover ----------------------
   Kjernemekanikk: brukeren farmer poeng gjennom aktivitet. Sesongpoengene
   bestemmer STØ-ratingen (40–99) via redigerbare terskler (interpolert). Metall
   følger ratingen. Ved sesongslutt bestemmer SLUTTMETALLET hvor mange poeng man
   tar med seg inn i neste sesong — et fast forsprang per metall. Form er kun en
   tempo-indikator og påvirker ikke ratingen. Verdiene speiler admin/config-API
   (STØ-terskler + Carryover). Lifetime-poeng er alltid urørt. Abonnement/betaling
   kobles ALDRI til poeng i denne modellen. */

/* Poeng → STØ-rating (sto_rating_thresholds). Rating interpoleres lineært
   mellom punktene. Redigerbart i admin. */
const DG_RATING_THRESHOLDS = [
  { pts: 0,    rating: 40 },   // Bronse start
  { pts: 500,  rating: 60 },   // Sølv
  { pts: 1500, rating: 75 },   // Gull
  { pts: 3000, rating: 90 },   // Platina
  { pts: 5000, rating: 99 },   // maks
];
function dgRatingForPts(pts, thr) {
  thr = thr || DG_RATING_THRESHOLDS;
  pts = Math.max(0, pts || 0);
  if (pts >= thr[thr.length - 1].pts) return thr[thr.length - 1].rating;
  for (let i = 0; i < thr.length - 1; i++) {
    const a = thr[i], b = thr[i + 1];
    if (pts >= a.pts && pts < b.pts) {
      const f = (pts - a.pts) / (b.pts - a.pts);
      return Math.round(a.rating + f * (b.rating - a.rating));
    }
  }
  return thr[0].rating;
}

/* Metall følger ratingen (sto_tier_thresholds) — samme metall→rating-kilde som
   resten av appen bruker. */
function dgMetalForRating(rating) {
  return rating >= 99 ? "platina" : rating >= 93 ? "gull" : rating >= 84 ? "solv" : "bronse";
}
const DG_METAL_ORDER = ["bronse", "solv", "gull", "platina"];
const DG_METAL_LABEL = { bronse: "Bronse", solv: "Sølv", gull: "Gull", platina: "Platina" };
/* Laveste STØ-rating som gir hvert metall — for «Nå STØ X for [metall]»-hint. */
const DG_METAL_MIN_RATING = { bronse: 40, solv: 84, gull: 93, platina: 99 };

/* Carryover per METALL (metal_carryover_config) — sluttmetallet bestemmer
   poeng-forspranget inn i neste sesong. Fast per metall, ikke prosent.
   Konfigureres i admin (Sesong-carryover). Verdiene speiler config-API. */
const DG_CARRYOVER = {
  enabled: true,
  metals: { bronse: 100, solv: 250, gull: 500, platina: 1000 },
  rookieBoost: 50,      // startbonus for helt nye brukere
  newToClubBoost: 25,   // startbonus for ny i en klubb
};
/* Carryover for en rating: finn metall → fast forsprang. Returnerer også neste
   metall-mål for motivasjons-hint. `seasonPts` beholdes for bakoverkompat. */
function dgCarryover(rating, seasonPts, cfg) {
  cfg = cfg || DG_CARRYOVER;
  const metal = dgMetalForRating(rating);
  const applied = (cfg.metals && cfg.metals[metal] != null) ? cfg.metals[metal] : 0;
  const mi = DG_METAL_ORDER.indexOf(metal);
  const nextMetal = (mi >= 0 && mi < DG_METAL_ORDER.length - 1) ? DG_METAL_ORDER[mi + 1] : null;
  return {
    metal, metalLabel: DG_METAL_LABEL[metal], applied,
    next: nextMetal, nextLabel: nextMetal ? DG_METAL_LABEL[nextMetal] : null,
    nextPts: nextMetal ? cfg.metals[nextMetal] : null,
    nextAt: nextMetal ? DG_METAL_MIN_RATING[nextMetal] : null,
    top: !nextMetal,
  };
}

/* ---- To badge-typer — TYDELIG ADSKILT (jf. sesongovergangs-spec) --------
   1) PERMANENTE merker: opptjenes én gang, står for alltid, mistes ALDRI ved
      sesongskifte/pause/avslutning. Omfatter alle varighets-/medlemskapsbaserte
      merker + varige milepæler (Første overgang, Hat-trick, Trofast).
   2) SESONGMERKER: nullstilles ved sesongskifte og må gjenopptjenes. Bygger
      KUN på aktivitet og lokalitet — ALDRI på ren varighet/medlemskap. Ved
      sesongslutt arkiveres de i historikken.
   Håndhevingsregel: et varighets-/medlemskapsutløst merke (trigger "tenure")
   kan ALDRI være et sesongmerke — det ville koblet ratingtap til avsluttet
   betaling. dgEnforceBadgeType speiler admin-blokkeringen. */
function dgEnforceBadgeType(trigger, requestedType) {
  return trigger === "tenure" ? "permanent" : requestedType;
}
const dgMkBadge = (b) => Object.assign({}, b, { sto: b.sto != null ? b.sto : dgBadgeSto(b.id), type: dgEnforceBadgeType(b.trigger, b.type) });

/* Permanente merker — grunnmuren og minnene. */
function dgPermanentBadges({ referrals = 3, subMonths = 4, hasSub = true } = {}) {
  return [
    { id: "support",    name: "Fast medlem",       sub: "Sett opp medlemskap",   ic: "heart",   tone: "purple", trigger: "tenure",   type: "permanent", earned: hasSub, date: "mars 2024", prog: "Sett opp medlemskap" },
    { id: "lagspiller", name: "Lagspiller",         sub: "3 mnd som medlem",      ic: "shield",  tone: "green",  trigger: "tenure",   type: "permanent", earned: hasSub && subMonths >= 3, date: "juni 2024", prog: (hasSub ? subMonths : 0) + "/3 mnd" },
    { id: "first",      name: "Første overgang",    sub: "Gjennomfør en overgang", ic: "boot",   tone: "purple", trigger: "activity", type: "permanent", earned: true, date: "aug. 2024" },
    { id: "hattrick",   name: "Hat-trick",          sub: "3 vervinger",           ic: "flame",   tone: "gold",   trigger: "activity", type: "permanent", earned: referrals >= 3, date: "sep. 2024", prog: referrals + "/3 vervinger" },
    { id: "veteran",    name: "Veteran · 12 mnd",   sub: "1 år som medlem",       ic: "star",    tone: "silver", trigger: "tenure",   type: "permanent", earned: subMonths >= 12, prog: subMonths + "/12 mnd" },
    { id: "loyal",      name: "Trofast",            sub: "5 sesonger i én klubb",  ic: "shield", tone: "gold",   trigger: "tenure",   type: "permanent", earned: false, prog: "3/5 sesonger" },
  ].map(dgMkBadge);
}

/* Sesongmerker (inneværende sesong) — kun aktivitet/lokalitet, fornyes hver
   sesong. Medlemskap kan aldri være et krav her. */
function dgSeasonalBadges({ referrals = 3 } = {}) {
  return [
    { id: "sesongambassador", name: "Sesongens ambassadør", sub: "Verv 5 i sesongen",     ic: "share",  tone: "gold",   trigger: "activity", type: "seasonal", earned: referrals >= 3, prog: referrals + "/5 vervet" },
    { id: "oppdragsmester",   name: "Oppdragsmester",        sub: "Fullfør 8 ukesoppdrag",  ic: "zap",   tone: "purple", trigger: "activity", type: "seasonal", earned: true,  prog: "8/8 oppdrag" },
    { id: "klubbengasjert",   name: "Klubbengasjert",        sub: "Aktiv for klubben din",  ic: "flag",   tone: "purple", trigger: "locality", type: "seasonal", earned: true },
    { id: "formuke",          name: "Full form-uke ×10",     sub: "10 uker i form",         ic: "flame",  tone: "green",  trigger: "activity", type: "seasonal", earned: false, prog: "7/10 uker" },
    { id: "sesongtopp",       name: "Sesongtopp",            sub: "Topp 3 på laget",        ic: "trophy", tone: "gold",   trigger: "activity", type: "seasonal", earned: false, prog: "#4 · to plasser opp" },
  ].map(dgMkBadge);
}

/* ---- Badge catalogue (bakoverkompatibel: permanente + sesong samlet) ---- */
function dgBadges(opts) {
  return dgPermanentBadges(opts).concat(dgSeasonalBadges(opts));
}

/* ---- Hvordan oppnå hvert merke — vises i slide-up ---- */
const DG_BADGE_HOWTO = {
  support:          { how: "Sett opp et fast medlemskap i klubben din. Merket låses opp med en gang medlemskapet er aktivt.", steps: ["Velg klubb og lag", "Sett opp fast støtte", "Merket er ditt for alltid"] },
  lagspiller:       { how: "Vær aktivt medlem i 3 måneder på rad. Teller så lenge medlemskapet ikke pauses.", steps: ["Ha aktivt medlemskap", "Hold det i 3 måneder", "Låses opp automatisk"] },
  first:            { how: "Gjennomfør din første overgang mellom to klubber i appen.", steps: ["Bytt til en ny klubb", "Fullfør overgangen", "Minnemerke — mistes aldri"] },
  hattrick:         { how: "Verv 3 venner som blir medlem. Hver venn som fullfører teller.", steps: ["Del vervelenken din", "3 venner blir medlem", "Merket låses opp"] },
  veteran:          { how: "Vær sammenhengende medlem i 12 måneder. Et lojalitetsmerke som står for alltid.", steps: ["Hold medlemskapet aktivt", "12 måneder på rad", "Gir ekstra STØ-rating"] },
  loyal:            { how: "Vær medlem i samme klubb i 5 hele sesonger. Klubbens mest trofaste.", steps: ["Bli i klubben din", "5 sesonger på rad", "Sjeldent merke"] },
  sesongambassador: { how: "Verv 5 nye medlemmer i løpet av inneværende sesong. Nullstilles ved sesongslutt.", steps: ["Del vervelenken", "5 vervinger denne sesongen", "Fornyes hver sesong"] },
  oppdragsmester:   { how: "Fullfør 8 ukesoppdrag i løpet av sesongen. Nye oppdrag hver uke.", steps: ["Åpne Ukens oppdrag", "Fullfør 8 stk", "Fornyes hver sesong"] },
  klubbengasjert:   { how: "Vær aktiv for klubben din gjennom sesongen — logg inn, delta og støtt opp.", steps: ["Vær jevnlig aktiv", "Støtt klubben din", "Fornyes hver sesong"] },
  formuke:          { how: "Hold full form i 10 uker i løpet av sesongen. Full form bygges med daglig aktivitet.", steps: ["Vær aktiv hver uke", "10 uker i full form", "Fornyes hver sesong"] },
  sesongtopp:       { how: "Bli topp 3 på laget ditt på sesongtabellen. Konkurrer med lagkameratene.", steps: ["Samle sesongpoeng", "Klatre til topp 3", "Fornyes hver sesong"] },
};
function dgBadgeHowTo(id) { return DG_BADGE_HOWTO[id] || { how: "Fortsett å være aktiv for å låse opp dette merket.", steps: [] }; }

/* ---- Merke-detalj — slide-up med hvordan man oppnår merket ---- */
function BadgeSheet({ badge, season, onClose }) {
  if (!badge) return null;
  const b = badge;
  const info = dgBadgeHowTo(b.id);
  const val = b.sto != null ? b.sto : dgBadgeSto(b.id);
  const statusLabel = b.earned
    ? (season ? "Aktiv nå" : (b.date ? "Opptjent " + b.date : "Låst opp"))
    : "Ikke låst opp ennå";
  const typeLabel = b.type === "seasonal" ? "Sesongmerke · fornyes hver sesong" : "Permanent merke · mistes aldri";
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Merke</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="dg-csheet-list" style={{ gap: 18, paddingTop: 4 }}>
          <div className={"dg-badgesheet-hero" + (b.earned ? " earned" : " locked")}>
            <BadgeEmblem icon={b.ic} tone={b.tone} size={78} locked={!b.earned} />
            <div className="dg-bsh-name">{b.name}</div>
            <div className="dg-bsh-type">{typeLabel}</div>
            <span className={"dg-bsh-status" + (b.earned ? " on" : "")}>
              <Icon name={b.earned ? "check" : "shield"} size={12} />{statusLabel}
            </span>
          </div>

          {b.prog && !b.earned && (
            <div className="dg-bsh-prog">
              <div className="lbl"><span>Fremgang</span><b>{b.prog}</b></div>
            </div>
          )}

          <div>
            <div className="dg-label" style={{ margin: "0 2px 8px" }}>Slik oppnår du merket</div>
            <p className="dg-bsh-how">{info.how}</p>
            {info.steps.length > 0 && (
              <div className="dg-bsh-steps">
                {info.steps.map((s, i) => (
                  <div className="step" key={i}>
                    <span className="n">{i + 1}</span>
                    <span className="tx">{s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dg-bsh-reward">
            <span className="ic"><Icon name="star" size={16} fill /></span>
            <div className="tx">
              <div className="t">{b.earned ? "Gir deg" : "Låser opp"} +{val} STØ-rating</div>
              <div className="s">{b.earned ? "Allerede lagt til ratingen din" : "Legges til når merket er oppnådd"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Circular badge emblem (medallion) ---- */
function BadgeEmblem({ icon = "star", tone = "purple", size = 46, iconSize, locked }) {
  return (
    <span className={"dg-emblem tone-" + (locked ? "locked" : tone)} style={{ width: size, height: size }}>
      <span className="ring"></span>
      <span className="core"><Icon name={icon} size={iconSize || Math.round(size * 0.42)} fill={icon === "heart" || icon === "star"} /></span>
      <span className="gloss"></span>
    </span>
  );
}

/* ---- Badge grid (Dine poeng) — hver badge viser sitt STØ-bidrag ---- */
function BadgeGrid({ badges, season, onPick }) {
  const list = badges || dgBadges();
  return (
    <div className="dg-badgegrid">
      {list.map((b) => {
        const val = b.sto != null ? b.sto : dgBadgeSto(b.id);
        const earnedLabel = season ? "Aktiv nå" : (b.date ? "Opptjent " + b.date : "Låst opp");
        return (
          <button type="button" key={b.id} className={"dg-badge " + (b.earned ? "earned" : "locked") + (season ? " season" : "")}
            onClick={() => { if (typeof dgHaptic !== "undefined") dgHaptic("light"); onPick && onPick(b); }}>
            <BadgeEmblem icon={b.ic} tone={b.tone} size={42} locked={!b.earned} />
            <div className="tx">
              <div className="t">{b.name}</div>
              <div className="s">{b.earned ? earnedLabel : (b.prog || b.sub)}</div>
              <span className={"dg-badge-sto" + (b.earned ? " on" : "")}>{b.earned ? "+" + val + " STØ" : "Lås opp +" + val + " STØ"}</span>
            </div>
            <span className="dg-badge-chev"><Icon name="chevRight" size={16} /></span>
          </button>
        );
      })}
    </div>
  );
}

/* ---- Dine merker — to tydelig adskilte grupper: Permanente + Sesong ---- */
function DineMerker({ hasSub = true, referrals = 3, subMonths = 4 }) {
  const perm = dgPermanentBadges({ hasSub, referrals, subMonths });
  const seas = dgSeasonalBadges({ referrals });
  const permN = perm.filter((b) => b.earned).length;
  const seasN = seas.filter((b) => b.earned).length;
  const [picked, setPicked] = React.useState(null);
  const rootRef = React.useRef(null);
  const [portalEl, setPortalEl] = React.useState(null);
  React.useEffect(() => {
    if (rootRef.current) setPortalEl(rootRef.current.closest(".dg-screen") || document.body);
  }, []);
  const sheet = picked ? <BadgeSheet badge={picked.badge} season={picked.season} onClose={() => setPicked(null)} /> : null;
  return (
    <div ref={rootRef} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div className="dg-merke-head">
          <div className="tx">
            <div className="dg-merke-t">Permanente merker</div>
            <div className="dg-merke-s">Står for alltid — mistes aldri</div>
          </div>
          <span className="dg-merke-count">{permN}/{perm.length}</span>
        </div>
        <BadgeGrid badges={perm} onPick={(b) => setPicked({ badge: b, season: false })} />
      </div>
      <div>
        <div className="dg-merke-head">
          <div className="tx">
            <div className="dg-merke-t">Sesongmerker <span className="dg-season-tag">25/26</span></div>
            <div className="dg-merke-s"><Icon name="refresh" size={11} />Fornyes hver sesong · nullstilles ved sesongslutt</div>
          </div>
          <span className="dg-merke-count">{seasN}/{seas.length}</span>
        </div>
        <BadgeGrid badges={seas} season onPick={(b) => setPicked({ badge: b, season: true })} />
      </div>
      {sheet && (portalEl ? ReactDOM.createPortal(sheet, portalEl) : sheet)}
    </div>
  );
}

/* ---- Kaptein marker — top contributor on the team ---- */
function KapteinChip({ team }) {
  return (
    <div className="dg-kaptein">
      <span className="ic">🏅</span>
      <div className="tx">
        <div className="t">Du er kaptein for {team ? team.name : "laget"}</div>
        <div className="s">Lagets toppbidragsyter denne sesongen</div>
      </div>
      <span className="arm">© Kaptein</span>
    </div>
  );
}

/* ---- The collectible card itself ---- */
const PC_RATING = { supporter: 74, helt: 84, legende: 93, ikon: 99 };
const PC_METAL = { supporter: "bronse", helt: "solv", legende: "gull", ikon: "platina" };
/* nivånavn fra valgt klubb sitt prefiks (felles kilde i leaderboard.jsx, med fallback) */
const pcLevelName = (club, lvlId) => (typeof levelLabel !== "undefined" ? levelLabel(club, lvlId) : ((club && club.short) || "Fana") + "-" + lvlId);
function PlayerCard({ name = "Didrik Eide", team, club, lvlId = "helt", points = 320, mal = 6, assist = 3, captain, form = "up", onInfo, onFormClick, rating: ratingOverride, metal: metalOverride, seasonStamp, frozen }) {
  const rating = ratingOverride != null ? ratingOverride : (PC_RATING[lvlId] || 80);
  const metal = metalOverride || PC_METAL[lvlId] || "solv";
  const crest = team && (team.logo || team.crest || team.init) ? team : (club && (club.logo || club.crest || club.init) ? club : { init: "F", crest: "var(--ae-purple-600)" });
  const badges = dgBadges().filter((b) => b.earned).slice(0, 3);
  return (
    <div className={"dg-playercard lvl-" + metal + (frozen ? " frozen" : "")}>
      <span className="pc-sheen"></span>
      {seasonStamp && <span className="pc-season-stamp">{seasonStamp}</span>}
      <div className="pc-head">
        <div className="pc-head-left">
          <div className="pc-rating"><div className="num">{rating}</div><div className="pos">{captain ? "KAP" : "STØ"}</div>{onInfo && <button className="pc-rating-i" onClick={(e) => { e.stopPropagation(); if (typeof dgHaptic !== "undefined") dgHaptic("light"); onInfo(); }} aria-label="Hva gir ratingen"><Icon name="info" size={12} /></button>}</div>
          {form && typeof FormArrow !== "undefined" && (onFormClick
            ? <button type="button" className="pc-formbtn" onClick={(e) => { e.stopPropagation(); if (typeof dgHaptic !== "undefined") dgHaptic("light"); onFormClick(); }} aria-label="Hvorfor endrer ratingen seg?"><FormArrow status={form} size={15} chip label={false} /><Icon name="info" size={10} className="pc-formbtn-i" /></button>
            : <FormArrow status={form} size={15} chip label={false} />)}
        </div>
        <span className="pc-crest"><Crest team={crest} size={42} /></span>
      </div>
      <div className="pc-avatar"><Icon name="user" size={42} /></div>
      <div className="pc-name">{name}</div>
      <div className="pc-level">{pcLevelName(club, lvlId)}</div>
      <div className="pc-stats">
        <div className="pc-stat"><div className="v">{points}</div><div className="k">Poeng</div></div>
        <div className="pc-stat"><div className="v">{mal}</div><div className="k">Mål · kjøp</div></div>
        <div className="pc-stat"><div className="v">{assist}</div><div className="k">Assist · verv</div></div>
      </div>
      <div className="pc-badges">
        {badges.length ? badges.map((b) => <span className="b" key={b.id}><Icon name={b.ic} size={16} fill={b.ic === "heart"} /></span>)
          : <span className="b"><Icon name="star" size={16} fill /></span>}
      </div>
    </div>
  );
}

/* ---- Form-forklaring: slide-up som viser HVORFOR pilen (formen) stiger/faller ---- */
function PcFormSheet({ open, status = "up", club, onClose }) {
  if (!open) return null;
  const m = (typeof dgFormMeta === "function") ? dgFormMeta(status) : { label: "I form", desc: "Du bygger form — hold det gående!", tone: "green", color: "var(--ae-success)" };
  const hist = (typeof DG_FORM_HISTORY !== "undefined") ? DG_FORM_HISTORY : null;
  const title = status === "down" ? "Hvorfor faller ratingen?" : status === "flat" ? "Hvorfor står ratingen stille?" : "Hvorfor stiger ratingen?";
  const builders = [
    { ic: "check", t: "Daglig innlogging", s: "Åpne appen hver dag" },
    { ic: "zap", t: "Ukens oppdrag", s: "Gir mest form" },
    { ic: "share", t: "Verv en venn", s: "Få flere ildsjeler med" },
    { ic: "flame", t: "Hold streaken", s: "Ikke bryt rekka av aktive uker" },
  ];
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>{title}</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="dg-csheet-list" style={{ gap: 16, paddingTop: 6 }}>
          <div className={"dg-form-hero tone-" + m.tone}>
            <span className="fh-bg"></span>
            <div className="fh-top">
              {typeof FormArrow !== "undefined" && <FormArrow status={status} size={30} />}
              <div className="fh-tx">
                <div className="lbl">{m.label}</div>
                <div className="desc">{m.desc}</div>
              </div>
            </div>
            {hist && typeof FormSparkline !== "undefined" && (
              <div className="fh-graph">
                <div className="gl">Formen gjennom sesongen</div>
                <FormSparkline key={status} data={hist} tone={m.tone} />
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "12px 13px", background: "var(--ae-purple-100)", borderRadius: 14 }}>
            <span style={{ flexShrink: 0, marginTop: 1, color: "var(--ae-purple-700)" }}><Icon name="shield" size={15} /></span>
            <span style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.5, color: "var(--ae-purple-700)", textWrap: "pretty" }}>Pilen viser <b>formen din</b> — den delen av STØ-ratingen som beveger seg. Den stiger med aktivitet i appen og faller sakte i stille perioder. Betaling og medlemskap påvirker den aldri.</span>
          </div>
          <div>
            <div className="dg-label" style={{ margin: "0 2px 10px" }}>Slik løfter du formen</div>
            <div className="lb-ways">
              {builders.map((b) => (
                <div key={b.t} className="row" style={{ cursor: "default" }}>
                  <span className="ic"><Icon name={b.ic} size={17} /></span>
                  <div className="bd"><div className="t">{b.t}</div><div className="s">{b.s}</div></div>
                  <span className="pts up"><Icon name="star" size={11} fill />+form</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- «Dette bygger ratingen din» — poeng-kildene som summerer til sesong-
   poengene, med ratingen som resultat. Delt av STØ-arket og «Dine poeng».
   Samme kilde-split overalt. ---- */
function StoSourceBreakdown({ points = 320, rating = 84, isMember = true }) {
  const badges = dgBadges({ referrals: 3, subMonths: 4, hasSub: isMember });
  const earned = badges.filter((b) => b.earned).length;
  const pMerker = Math.round(points * 0.15);
  const pKamp = Math.round(points * 0.35);
  const pAkt = Math.max(0, points - pKamp - pMerker);
  const rows = [
    { ic: "share", tone: "purple", t: "Aktivitet & verving", s: "Verving, deltakelse og deling", val: pAkt },
    { ic: "box", tone: "gold", t: "Kampanjekjøp", s: "Kjøp av kampanjer og produkter", val: pKamp },
    { ic: "star", tone: "green", t: "Bonus fra merker", s: earned + " merker låst opp", val: pMerker },
  ];
  return (
    <div>
      <div className="dg-label" style={{ margin: "0 2px 9px" }}>Dette bygger ratingen din</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {rows.map((r) => (
          <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 14, padding: "11px 13px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
            <BadgeEmblem icon={r.ic} tone={r.tone} size={38} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-.01em" }}>{r.t}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ae-gray-500)", marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.s}</div>
            </div>
            <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "baseline", gap: 2, fontSize: 13.5, fontWeight: 900, letterSpacing: "-.01em", color: "var(--ae-purple-700)", fontVariantNumeric: "tabular-nums" }}>+{r.val}<i style={{ fontStyle: "normal", fontSize: 10.5, fontWeight: 800, opacity: .6 }}>p</i></span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 6px 0" }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>Sesongpoeng i år</span>
          <span style={{ fontSize: 15, fontWeight: 900, color: "var(--ae-midnight)", letterSpacing: "-.01em", fontVariantNumeric: "tabular-nums" }}>= {points}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 2, padding: "12px 14px", borderRadius: 14, background: "var(--ae-purple-600)", color: "#fff", boxShadow: "0 6px 16px -8px rgba(107,78,188,.6)" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: "-.01em" }}>Din STØ-rating</div>
            <div style={{ fontSize: 11, fontWeight: 600, opacity: .82, marginTop: 1 }}>Poengsummen bestemmer ratingen</div>
          </div>
          <span style={{ flexShrink: 0, fontSize: 26, fontWeight: 900, letterSpacing: "-.03em", fontVariantNumeric: "tabular-nums" }}>{rating}</span>
        </div>
      </div>
    </div>
  );
}

/* ---- STØ-rating breakdown sheet: bakgrunnen for ratingen + hvordan øke den ---- */
function PcStatsSheet({ open, onClose, club, lvlId = "helt", points = 320, mal = 6, assist = 3, isMember, onRefer, onMatkasse, onDonate, onForm, toast }) {
  const targetRating = (typeof PC_RATING !== "undefined" && PC_RATING[lvlId]) || 84;
  const [dispRating, setDispRating] = React.useState(targetRating);
  React.useEffect(() => {
    if (!open) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDispRating(targetRating); return; }
    let raf; const from = Math.max(0, targetRating - 18); const dur = 900; const t0 = performance.now();
    setDispRating(from);
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDispRating(Math.round(from + (targetRating - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, targetRating]);
  if (!open) return null;
  const LV = (typeof LB_LEVELS !== "undefined" && LB_LEVELS) || [{ id: "supporter", min: 0 }, { id: "helt", min: 300 }, { id: "legende", min: 600 }, { id: "ikon", min: 1000 }];
  const idx = Math.max(0, LV.findIndex((l) => l.id === lvlId));
  const lvl = LV[idx] || LV[0];
  const next = LV[idx + 1] || null;
  const rating = (typeof PC_RATING !== "undefined" && PC_RATING[lvlId]) || 84;
  const nextRating = next && typeof PC_RATING !== "undefined" ? PC_RATING[next.id] : null;
  const lvlName = pcLevelName(club, lvlId);
  const nextName = next ? pcLevelName(club, next.id) : null;
  const toNext = next ? Math.max(0, next.min - points) : 0;
  const pct = next ? Math.min(100, Math.max(4, Math.round(((points - lvl.min) / (next.min - lvl.min)) * 100))) : 100;
  const verv = assist != null ? assist : 3;
  const kjop = mal != null ? mal : 6;
  const badges = dgBadges({ referrals: verv, subMonths: 4, hasSub: isMember });
  const earnedBadges = badges.filter((b) => b.earned);
  /* NY MODELL: ratingen ER sesongpoengene du har farmet. Poeng-kildene vises som
     bidrag (poeng, ikke egne rating-komponenter) og summerer til sesongpoengene. */
  const pMerker = Math.round(points * 0.15);
  const pKamp = Math.round(points * 0.35);
  const pAkt = Math.max(0, points - pKamp - pMerker);
  const srcRows = [
    { ic: "share", tone: "purple", t: "Aktivitet & verving", s: "Verving, deltakelse og deling", val: pAkt },
    { ic: "box", tone: "gold", t: "Kampanjekjøp", s: "Kjøp av kampanjer og produkter", val: pKamp },
    { ic: "star", tone: "green", t: "Bonus fra merker", s: earnedBadges.length + " merker låst opp", val: pMerker },
  ];
  const co = dgCarryover(rating);
  const METAL_ACCENT = {
    bronse: { bg: "#f4e6d6", tx: "#7a4a1f", dot: "#a4632f" },
    solv: { bg: "#eef1f5", tx: "#3f4a57", dot: "#8995a3" },
    gull: { bg: "#fbf1d8", tx: "#7a5a12", dot: "#c2871c" },
    platina: { bg: "#eef2fb", tx: "#38426b", dot: "#7d8caf" },
  };
  const go = (fn) => { if (typeof dgHaptic !== "undefined") dgHaptic("light"); onClose(); if (fn) fn(); else toast && toast("Kommer snart"); };
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Slik regnes STØ-ratingen</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="dg-csheet-list" style={{ gap: 17, paddingTop: 6 }}>
          {/* Rating-hero — samme metall som STØ-kortet */}
          <div className={"pc-rating-hero metal-" + ((PC_METAL[lvlId]) || (typeof dgMetalForLevel !== "undefined" ? dgMetalForLevel(lvlId).id : "solv"))}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
              <span style={{ fontSize: 44, fontWeight: 900, letterSpacing: "-.03em", lineHeight: .85, fontVariantNumeric: "tabular-nums" }}>{dispRating}</span>
              <span style={{ fontSize: 13.5, fontWeight: 800, opacity: .72, marginBottom: 5 }}>STØ · {lvlName}</span>
            </div>
            {next ? (
              <div style={{ marginTop: 14 }}>
                <div className="pc-rating-track">
                  <span style={{ width: pct + "%" }}></span>
                </div>
                <div style={{ marginTop: 9, fontSize: 13, fontWeight: 800, letterSpacing: "-.01em", textWrap: "pretty" }}>
                  <b style={{ fontSize: 15.5, fontWeight: 900 }}>{toNext} poeng</b> til {nextName} <span style={{ opacity: .72, fontWeight: 800 }}>({nextRating} STØ)</span>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 11, fontSize: 12.5, fontWeight: 700, opacity: .85 }}>Høyeste nivå nådd — hold ratingen med jevn aktivitet.</div>
            )}
          </div>

          {/* Dette bygger ratingen din — poeng-kildene summerer til sesongpoengene */}
          <div>
            <div className="dg-label" style={{ margin: "0 2px 9px" }}>Dette bygger ratingen din</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {srcRows.map((r) => (
                <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 14, padding: "11px 13px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
                  <BadgeEmblem icon={r.ic} tone={r.tone} size={38} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-.01em" }}>{r.t}</div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ae-gray-500)", marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.s}</div>
                  </div>
                  <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "baseline", gap: 2, fontSize: 13.5, fontWeight: 900, letterSpacing: "-.01em", color: "var(--ae-purple-700)", fontVariantNumeric: "tabular-nums" }}>+{r.val}<i style={{ fontStyle: "normal", fontSize: 10.5, fontWeight: 800, opacity: .6 }}>p</i></span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 6px 0" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>Sesongpoeng i år</span>
                <span style={{ fontSize: 15, fontWeight: 900, color: "var(--ae-midnight)", letterSpacing: "-.01em", fontVariantNumeric: "tabular-nums" }}>= {points}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 2, padding: "12px 14px", borderRadius: 14, background: "var(--ae-purple-600)", color: "#fff", boxShadow: "0 6px 16px -8px rgba(107,78,188,.6)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: "-.01em" }}>Din STØ-rating</div>
                  <div style={{ fontSize: 11, fontWeight: 600, opacity: .82, marginTop: 1 }}>Poengsummen bestemmer ratingen</div>
                </div>
                <span style={{ flexShrink: 0, fontSize: 26, fontWeight: 900, letterSpacing: "-.03em", fontVariantNumeric: "tabular-nums" }}>{rating}</span>
              </div>

              {/* Form = ren tempo-indikator — påvirker ikke ratingen */}
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 6, padding: "10px 12px", background: "var(--ae-gray-50, #f7f6fb)", borderRadius: 12 }}>
                {typeof FormArrow !== "undefined" ? <FormArrow status="up" size={15} chip label={false} /> : <span style={{ fontWeight: 900, color: "var(--ae-success)" }}>↑</span>}
                <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.45, color: "var(--ae-gray-600, #5a5470)", textWrap: "pretty" }}><b style={{ fontWeight: 800, color: "var(--ae-midnight)" }}>Tempo:</b> i god form — hvor raskt du samler poeng nå. Dette er bare et tempo-mål og påvirker ikke ratingen.</span>
              </div>

              {/* Sesong-forklaring */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 7, marginTop: 6, padding: "10px 12px", background: "var(--ae-purple-100)", borderRadius: 12 }}>
                <span style={{ flexShrink: 0, marginTop: 1, color: "var(--ae-purple-700)" }}><Icon name="refresh" size={14} /></span>
                <span style={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1.5, color: "var(--ae-purple-700)", textWrap: "pretty" }}>Ratingen viser poengene du har farmet <b style={{ fontWeight: 800 }}>denne sesongen</b> og bygges opp på nytt hver sesong. Metallnivået ditt ved sesongslutt bestemmer hvor mange poeng du tar med deg videre.</span>
              </div>
            </div>
          </div>

          {/* Carryover per nivå — hva hvert metall gir i forsprang neste sesong */}
          <div>
            <div className="dg-label" style={{ margin: "0 2px 4px" }}>Carryover per nivå</div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ae-gray-500)", margin: "0 2px 10px", textWrap: "pretty" }}>Metallnivået ved sesongslutt bestemmer poeng-forspranget ditt inn i neste sesong.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {DG_METAL_ORDER.map((m) => {
                const a = METAL_ACCENT[m]; const cur = m === co.metal;
                return (
                  <div key={m} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 13, background: cur ? a.bg : "#fff", border: cur ? "1.5px solid " + a.dot : "1px solid var(--ae-gray-100, #eeecf5)", boxShadow: cur ? "none" : "0 1px 2px rgba(45,27,91,.04)" }}>
                    <span style={{ flexShrink: 0, width: 12, height: 12, borderRadius: "50%", background: a.dot, boxShadow: "0 1px 1px rgba(255,255,255,.6) inset" }}></span>
                    <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 800, color: cur ? a.tx : "var(--ae-midnight)", letterSpacing: "-.01em" }}>{DG_METAL_LABEL[m]}{cur && <span style={{ marginLeft: 7, fontSize: 10.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".05em", background: "#fff", color: a.tx, borderRadius: 999, padding: "2px 7px" }}>Din nå</span>}</span>
                    <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "baseline", gap: 3, fontSize: 14, fontWeight: 900, color: cur ? a.tx : "var(--ae-purple-700)", fontVariantNumeric: "tabular-nums" }}>{DG_CARRYOVER.metals[m]}<i style={{ fontStyle: "normal", fontSize: 10.5, fontWeight: 800, opacity: .62 }}>poeng</i></span>
                  </div>
                );
              })}
            </div>
            {co.next ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9, padding: "10px 12px", background: "var(--ae-purple-600)", color: "#fff", borderRadius: 12, boxShadow: "0 6px 16px -9px rgba(107,78,188,.6)" }}>
                <Icon name="star" size={14} fill />
                <span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.4, textWrap: "pretty" }}>Nå <b style={{ fontWeight: 900 }}>{co.nextLabel}</b> (STØ {co.nextAt}) → ta med <b style={{ fontWeight: 900 }}>{co.nextPts} poeng</b> til neste sesong 🚀</span>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9, padding: "10px 12px", background: "var(--ae-purple-600)", color: "#fff", borderRadius: 12 }}>
                <Icon name="star" size={14} fill />
                <span style={{ fontSize: 12, fontWeight: 700 }}>Platina nådd — maks forsprang på <b style={{ fontWeight: 900 }}>{DG_CARRYOVER.metals.platina} poeng</b> 🚀</span>
              </div>
            )}
          </div>

          {/* Slik øker du ratingen */}
          <div>
            <div className="dg-label" style={{ margin: "0 2px 9px" }}>Slik øker du ratingen</div>
            <div className="lb-ways">
              <button className="row strong" onClick={() => go(onRefer)}>
                <span className="ic"><Icon name="share" size={17} /></span>
                <div className="bd"><div className="t">Verv en ildsjel</div><div className="s">Hver verving løfter kortet mest</div></div>
                <span className="pts"><Icon name="star" size={11} fill />+100</span>
              </button>
              <button className="row strong" onClick={() => go(onMatkasse)}>
                <span className="ic"><Icon name="box" size={17} /></span>
                <div className="bd"><div className="t">Kjøp en matkasse</div><div className="s">Støtt et lag direkte</div></div>
                <span className="pts"><Icon name="star" size={11} fill />+50</span>
              </button>
              <button className="row strong" onClick={() => go(onDonate)}>
                <span className="ic"><Icon name="heart" size={17} fill /></span>
                <div className="bd"><div className="t">{isMember ? "Din faste støtte" : "Sett opp medlemskap"}</div><div className="s">{isMember ? "Administrer medlemskapet" : "Låser «Fast medlem»-merket"}</div></div>
                <span className="pts"><Icon name="star" size={11} fill />+20</span>
              </button>
              <button className="row strong" onClick={() => go(onForm)}>
                <span className="ic"><Icon name="flame" size={17} /></span>
                <div className="bd"><div className="t">Hold formen oppe</div><div className="s">Ukens oppdrag holder ratingen stigende</div></div>
                {typeof FormArrow !== "undefined" ? <FormArrow status="up" size={13} chip label={false} /> : <span className="pts">↑</span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Slide-up sheet: STØ-kort for en støttespiller (fra topplista) ---- */
function ScorerCardSheet({ scorer, club, myTeamId, onClose, onFullCard, toast }) {
  const rootRef = React.useRef(null);
  const [portalEl, setPortalEl] = React.useState(null);
  React.useEffect(() => {
    if (rootRef.current) setPortalEl(rootRef.current.closest(".dg-screen") || document.body);
  }, []);
  if (!scorer) return null;
  const s = scorer;
  const teamId = s.teamId || myTeamId;
  const team = teamId ? lbTeam(teamId) : (club || null);
  const isMe = !!s.me;
  const mal = s.goals;
  const assist = s.assists;
  const share = () => {
    if (typeof dgHaptic !== "undefined") dgHaptic("light");
    const msg = (isMe ? "Mitt" : s.name + " sitt") + " Ærend støttespiller-kort 💜";
    if (navigator.share) navigator.share({ text: msg }).catch(() => {});
    else toast && toast("Deler støttespiller-kortet …");
  };
  const sheet = (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Støttespiller-kort</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="dg-csheet-list" style={{ gap: 16, paddingTop: 4, alignItems: "center" }}>
          <PlayerCard name={s.name} team={team} club={club} lvlId={s.lvl} points={s.pts} mal={mal} assist={assist} captain={isMe && !!myTeamId} />
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ae-gray-500)", fontWeight: 600, textAlign: "center", maxWidth: 260, margin: "2px 0 0" }}>
            {isMe
              ? "Kortet stiger i verdi når du tjener poeng, verver ildsjeler og støtter laget gjennom sesongen."
              : s.name + " bidrar med " + (mal || 0) + " mål og " + (assist || 0) + " assist for " + (team ? team.name : "laget") + " denne sesongen."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", alignItems: "center" }}>
            {isMe && onFullCard && (
              <button className="ae-btn ae-btn--secondary" onClick={() => { if (typeof dgHaptic !== "undefined") dgHaptic("light"); onFullCard(); }} style={{ maxWidth: 270, justifyContent: "center", gap: 8, color: "var(--ae-purple-700)", border: "1px solid var(--ae-purple-200,#d9cef0)", fontWeight: 800 }}>
                <Icon name="shield" size={16} />Se hele kortet ditt
              </button>
            )}
            <button className="ae-btn ae-btn--primary" onClick={share} style={{ maxWidth: 270, justifyContent: "center", gap: 8 }}><Icon name="share" size={17} />{isMe ? "Del kortet ditt" : "Del kortet"}</button>
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div ref={rootRef} style={{ display: "contents" }}>
      {portalEl ? ReactDOM.createPortal(sheet, portalEl) : sheet}
    </div>
  );
}

/* ---- Full screen for the card ---- */
function PlayerCardScreen({ club, myTeamId, scorer, name = "Didrik Eide", lvlId = "helt", points = 320, isMember, onRefer, onMatkasse, onDonate, onForm, onBack, toast, nav }) {
  const [statsOpen, setStatsOpen] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);
  const s = scorer || null;
  const dName = s ? s.name : name;
  const dLvl = s ? s.lvl : lvlId;
  const dPoints = s ? s.pts : points;
  const teamId = s ? s.teamId : myTeamId;
  const team = teamId ? lbTeam(teamId) : (club || null);
  const isMe = s ? !!s.me : true;
  const mal = s ? s.goals : undefined;
  const assist = s ? s.assists : undefined;
  const rank = (s && s.rank) || null;
  const share = () => { dgHaptic("light"); if (navigator.share) navigator.share({ text: (isMe ? "Mitt" : dName + " sitt") + " Ærend støttespiller-kort 💜" }).catch(() => {}); else toast && toast("Deler støttespiller-kortet …"); };
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org">Støttespiller-kort</span>
            <span style={{ width: 38 }}></span>
          </div>
        </div>
        <div className="lb-feed" style={{ background: "var(--ae-lavender)", borderRadius: "22px 22px 0 0", marginTop: -12 }}>
          <div className="pc-stage">
            <PlayerCard name={dName} team={team} club={club} lvlId={dLvl} points={dPoints} mal={mal} assist={assist} captain={isMe && !!myTeamId} onInfo={isMe ? () => { setStatsOpen(true); } : null} onFormClick={isMe ? () => { setFormOpen(true); } : null} />
            {isMe && (
              <button className="ae-btn ae-btn--secondary" onClick={() => { dgHaptic("light"); setStatsOpen(true); }} style={{ maxWidth: 270, justifyContent: "center", gap: 9, color: "var(--ae-purple-700)", border: "1px solid var(--ae-purple-200,#d9cef0)", fontWeight: 800 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="20" x2="6" y2="13" /><line x1="12" y1="20" x2="12" y2="8" /><line x1="18" y1="20" x2="18" y2="4" /></svg>
                Se hva som gir ratingen
              </button>
            )}
            <button className="ae-btn ae-btn--primary" onClick={share} style={{ maxWidth: 270, justifyContent: "center", gap: 8 }}><Icon name="share" size={17} />{isMe ? "Del kortet ditt" : "Del kortet"}</button>
            <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ae-gray-500)", fontWeight: 600, textAlign: "center", maxWidth: 260, margin: 0 }}>
              {isMe
                ? "Kortet stiger i verdi når du tjener poeng, verver ildsjeler og støtter laget gjennom sesongen."
                : dName + " bidrar med " + (mal || 0) + " mål og " + (assist || 0) + " assist for " + (team ? team.name : "laget") + " denne sesongen."}
            </p>
          </div>
        </div>
      </div>
      {isMe ? <PcStatsSheet open={statsOpen} onClose={() => setStatsOpen(false)} club={club} lvlId={dLvl} points={dPoints} mal={mal} assist={assist} isMember={isMember} onRefer={onRefer} onMatkasse={onMatkasse} onDonate={onDonate} onForm={onForm} toast={toast} /> : null}
      {isMe ? <PcFormSheet open={formOpen} status="up" club={club} onClose={() => setFormOpen(false)} /> : null}
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- Sesong-recap (shown at season end) ---- */
function SeasonRecapScreen({ club, myTeamId, name = "Didrik", points = 320, contributed = "1 480", referrals = 3, campaigns = 4, onBack, onShare, onPlayerCard, toast, nav }) {
  const team = myTeamId ? lbTeam(myTeamId) : null;
  const rank = myTeamId ? lbRank(myTeamId) : 2;
  const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "🎽";
  const teamName = team ? team.name : "laget ditt";
  const share = () => { dgHaptic("light"); if (onShare) onShare(); else if (navigator.share) navigator.share({ text: "Min Ærend-sesong 💜" }).catch(() => {}); else toast && toast("Deler sesongen din …"); };
  const stats = [
    { ic: "heart", v: contributed + " kr", k: "Du bidro med" },
    { ic: "share", v: referrals, k: "Ildsjeler du vervet" },
    { ic: "box", v: campaigns, k: "Kampanjer kjøpt" },
    { ic: "star", v: points, k: "Poeng samlet" },
  ];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org"><Crest team={club || { init: "F", crest: "var(--ae-purple-600)" }} size={34} />{(club && club.name) || "Fana Fotball"}</span>
            <span style={{ width: 38 }}></span>
          </div>
        </div>
        <div className="rc-feed">
          <div className="rc-hero">
            <span className="rc-bg"></span>
            <div className="eyebrow">Sesongen 2025/26</div>
            <div className="ttl">Din sesong, {name} 💜</div>
            <div className="sub">Takk for at du heiet fram laget hele veien. Her er sesongen din i tall.</div>
          </div>

          <div className="rc-stats">
            {stats.map((s) => (
              <div className="rc-stat" key={s.k}>
                <span className="ic"><Icon name={s.ic} size={18} fill={s.ic === "heart" || s.ic === "star"} /></span>
                <div className="v">{s.v}</div>
                <div className="k">{s.k}</div>
              </div>
            ))}
          </div>

          <div className="rc-finish">
            <span className="pos">#{rank}</span>
            <div className="tx">
              <div className="t">{teamName} endte på {rank}. plass</div>
              <div className="s">av {LB_TEAMS.length} lag i {(club && club.name) || "Fana Fotball"}</div>
            </div>
            <span className="medal">{medal}</span>
          </div>

          <button className={"dg-pc-entry metal-" + (typeof dgMetalForPts !== "undefined" ? dgMetalForPts(points).id : "solv")} onClick={onPlayerCard}>
            <span className="ic"><Icon name="shield" size={20} /></span>
            <div className="tx"><div className="t">Se støttespiller-kortet ditt</div><div className="s">Sesongens samlekort</div></div>
            <Icon name="chevRight" size={18} />
          </button>

          <button className="ae-btn ae-btn--primary" onClick={share} style={{ justifyContent: "center", gap: 8 }}><Icon name="share" size={17} />Del sesongen din</button>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { dgBadges, dgPermanentBadges, dgSeasonalBadges, dgEnforceBadgeType, dgBadgeSto, dgBadgeContribution, DG_BADGE_STO, DG_BADGE_STO_CAP, DG_BADGE_STO_STRATEGY, DG_CARRYOVER, DG_RATING_THRESHOLDS, dgRatingForPts, dgMetalForRating, DG_METAL_ORDER, DG_METAL_LABEL, dgCarryover, BadgeEmblem, BadgeGrid, DineMerker, KapteinChip, StoSourceBreakdown, PlayerCard, ScorerCardSheet, PcStatsSheet, PcFormSheet, PlayerCardScreen, SeasonRecapScreen });
