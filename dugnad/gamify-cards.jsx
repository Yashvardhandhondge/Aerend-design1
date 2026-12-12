/* Ærend Dugnad — GAMIFICATION+ · MODUL 3 (Spesialkort / kortsamling) &
   MODUL 4 (Overgangsvinduet + karriere). Reuses Icon, Crest, StatusBar,
   DGNav, LbHeader, PlayerCard, ShareSheet, dgHaptic, lbTeam, LB_TEAMS,
   levelLabel, dgDateStr from earlier scripts. Alt bygges på aktivitet —
   overgang/medlemskap gir aldri rating-tap. */

/* ============ MODUL 4 — OVERGANGSVINDUET ============ */
/* Neste lag utledes ved å øke alderstrinnet i lagnavnet (Gutter 14 → Gutter 15). */
function dgNextTeamName(name) {
  const n = name || "Gutter 14";
  return n.replace(/(\d+)/, (d) => String(parseInt(d, 10) + 1));
}
const dgTransferDate = () => new Date().toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" });

/* «Signert for» delekort */
function TransferCard({ name = "Didrik Eide", fromTeam, toClub }) {
  const from = fromTeam || { init: "S", crest: "#2f7cd6", name: "Sædalen IL" };
  const to = toClub || { init: "F", crest: "var(--ae-purple-600)", name: "Fana Fotball" };
  return (
    <div className="dg-transfercard">
      <span className="tc-sheen"></span>
      <div className="tc-badge"><Icon name="check" size={12} strokeWidth={3} />Fri overgang</div>
      <div className="tc-eyebrow">Signert for</div>
      <div className="tc-club">{to.name}</div>
      <div className="tc-move">
        <span className="tc-crest"><Crest team={from} size={38} /></span>
        <span className="tc-arrow"><Icon name="arrowUpRight" size={20} /></span>
        <span className="tc-crest big"><Crest team={to} size={46} /></span>
      </div>
      <div className="tc-name">{name}</div>
      <div className="tc-date"><Icon name="clock" size={12} />{dgTransferDate()}</div>
      <div className="tc-brand"><img src="assets/aerend-mark.svg" alt="Ærend" />Ærend</div>
    </div>
  );
}

function TransferScreen({ club, myTeam, onBack, onCelebrate, onCareer, onCommit, toast, nav }) {
  const [step, setStep] = React.useState("home"); // home | moveup | stay | teamswitch | switch | signed
  const [target, setTarget] = React.useState(null); // valgt ny klubb
  const [teamTarget, setTeamTarget] = React.useState(null); // valgt nytt lag i klubben
  const [msg, setMsg] = React.useState("Takk for tre fine sesonger, Sædalen 💙");
  const [shareOpen, setShareOpen] = React.useState(false);
  const curTeam = myTeam ? lbTeam(myTeam) : { name: "Gutter 14" };
  const curName = curTeam ? curTeam.name : "Gutter 14";
  const nextName = dgNextTeamName(curName);
  const hasAgeMap = nextName !== curName; // aldersmapping finnes (f.eks. Gutter 14 → Gutter 15)
  const clubShort = (club && (club.short || club.name)) || "klubben";
  const clubTeams = (typeof LB_TEAMS !== "undefined" ? LB_TEAMS : []).filter((t) => !myTeam || t.id !== myTeam);
  const days = 4;
  const archived = (typeof dgSeasonalBadges === "function") ? dgSeasonalBadges().filter((b) => b.earned).map((b) => b.name) : [];
  const otherClubs = (window.ALL_CLUBS || []).filter((c) => !club || c.id !== club.id).slice(0, 5);

  const info = (
    <div className="dg-transfer-info">
      <Icon name="shield" size={15} />
      <span>Ved sesongslutt bestemmer metallnivået ditt hvor mange poeng du tar med deg videre. Ratingen bygges opp på nytt gjennom aktivitet; lifetime-poengene dine er alltid trygge.</span>
    </div>
  );

  const confirmMoveUp = () => {
    dgHaptic && dgHaptic("big");
    const co = (typeof dgCarryover === "function") ? dgCarryover(84, 320) : { applied: 250, metal: "solv", metalLabel: "Sølv" };
    if (onCelebrate) onCelebrate({
      title: "Sesong 26/27 er over! 🏁",
      icon: "flag", metal: co.metal, doneLabel: "Heia laget!", team: club,
      message: "Du endte sesongen på STØ 84 · " + co.metalLabel + ". Sesongtellerne og sesongmerkene nullstilles nå — men de permanente merkene og sesongbragdene dine er trygge i historikken.",
      carry: { points: co.applied, animated: true, metal: co.metal, from: "26/27", to: "Ny sesong", note: "STØ-ratingen din bygges opp på nytt gjennom aktivitet denne sesongen — men forspranget ditt er trygt." },
      seasonBadges: archived,
      shareMsg: "Jeg fortsetter med " + nextName + " på Ærend 💜",
    });
    setStep("home");
    toast && toast("Du er med videre til " + nextName + " 💜");
  };

  const confirmStay = () => {
    dgHaptic && dgHaptic("win");
    const co = (typeof dgCarryover === "function") ? dgCarryover(84, 320) : { applied: 250, metal: "solv", metalLabel: "Sølv" };
    if (onCelebrate) onCelebrate({
      title: "Sesong 26/27 er over! 🏁",
      message: "Du endte sesongen på STØ 84 · " + co.metalLabel + ". Du fortsetter å følge " + curName + " (ny årgang). Sesongmerkene nullstilles — men de permanente merkene og sesongbragdene dine er trygge i historikken.",
      icon: "shield", metal: co.metal, doneLabel: "Heia laget!", team: club,
      carry: { points: co.applied, animated: true, metal: co.metal, from: "26/27", to: "Ny sesong", note: "STØ-ratingen din bygges opp på nytt gjennom aktivitet denne sesongen — men forspranget ditt er trygt." },
      seasonBadges: archived,
    });
    setStep("home");
    toast && toast("Du fortsetter med " + curName + " 💜");
  };

  const confirmTeamSwitch = () => {
    if (!teamTarget) return;
    dgHaptic && dgHaptic("big");
    const co = (typeof dgCarryover === "function") ? dgCarryover(84, 320) : { applied: 250, metal: "solv", metalLabel: "Sølv" };
    if (onCommit) onCommit(teamTarget.id);
    if (onCelebrate) onCelebrate({
      title: "Du følger nå " + teamTarget.name + " 💜",
      message: "Nytt lag i " + clubShort + ". Sesongtellerne starter på nytt — men forspranget ditt følger med, og de permanente merkene dine er trygge.",
      icon: "refresh", doneLabel: "Heia laget!", team: club,
      carry: { points: co.applied, animated: true, metal: co.metal, from: "26/27", to: "Nytt lag", note: "STØ-ratingen din bygges opp på nytt gjennom aktivitet denne sesongen — men forspranget ditt er trygt." },
      seasonBadges: archived,
      shareMsg: "Jeg følger nå " + teamTarget.name + " i " + clubShort + " på Ærend 💜",
    });
    const t = teamTarget; setTeamTarget(null); setStep("home");
    toast && toast("Du følger nå " + t.name + " 💜");
  };

  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="lb-hero" style={{ paddingBottom: 18 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={step === "home" ? onBack : () => setStep("home")} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org">Overgangsvinduet</span>
            <span style={{ width: 38 }}></span>
          </div>
          {/* Deadline Day-nedtelling */}
          <div className="dg-deadline">
            <span className="dl-hg"><Hourglass size={22} fast /></span>
            <div className="dl-tx">
              <div className="dl-t">Overgangsvinduet stenger om {days} dager ⏳</div>
              <div className="dl-s">Sesongslutt · gjør valget ditt før fristen</div>
            </div>
          </div>
        </div>

        <div className="lb-feed">
          {step === "home" && (
            <React.Fragment>
              <div className="dg-label" style={{ margin: "0 2px 10px" }}>Hva skjer med laget ditt neste sesong?</div>
              {hasAgeMap && (
                <button className="dg-transfer-opt moveup" onClick={() => setStep("moveup")}>
                  <span className="ic"><Icon name="arrowUpRight" size={20} /></span>
                  <div className="tx"><div className="t">Rykk opp med laget <span className="rec">Anbefalt</span></div><div className="s">{curName} blir {nextName} — bli med videre</div></div>
                  <span className="go"><Icon name="chevRight" size={18} /></span>
                </button>
              )}
              <button className="dg-transfer-opt stay" onClick={() => setStep("stay")}>
                <span className="ic"><Icon name="shield" size={20} /></span>
                <div className="tx"><div className="t">Bli på samme trinn</div><div className="s">Fortsett å følge {curName} (ny årgang)</div></div>
                <span className="go"><Icon name="chevRight" size={18} /></span>
              </button>
              <button className="dg-transfer-opt teamswitch" onClick={() => setStep("teamswitch")}>
                <span className="ic"><Icon name="refresh" size={20} /></span>
                <div className="tx"><div className="t">Bytt til et annet lag i klubben</div><div className="s">Følg et annet lag i {clubShort}</div></div>
                <span className="go"><Icon name="chevRight" size={18} /></span>
              </button>
              <button className="dg-transfer-opt switch" onClick={() => setStep("switch")}>
                <span className="ic"><Icon name="boot" size={20} /></span>
                <div className="tx"><div className="t">Bytt klubb</div><div className="s">Signer for en ny klubb — «Signert for»-kort</div></div>
                <span className="go"><Icon name="chevRight" size={18} /></span>
              </button>
              <button className="dg-transfer-opt later" onClick={() => { toast && toast("Du kan velge senere fra profilen 💜"); onBack && onBack(); }}>
                <span className="ic"><Icon name="clock" size={20} /></span>
                <div className="tx"><div className="t">Ikke nå</div><div className="s">Behold laget ditt — velg senere fra profilen</div></div>
                <span className="go"><Icon name="chevRight" size={18} /></span>
              </button>
              {info}
              <div className="dg-transfer-extra"><Icon name="star" size={14} fill /><span>Du kan bytte lag når som helst — i overgangsvinduet får overgangen ekstra stas ✨</span></div>
              {onCareer && (
                <button className="dg-career-entry" onClick={onCareer}>
                  <span className="ic"><Icon name="flag" size={19} /></span>
                  <div className="tx"><div className="t">Karrieren din</div><div className="s">Tidslinje over lagtilhørighet</div></div>
                  <Icon name="chevRight" size={18} className="go" />
                </button>
              )}
            </React.Fragment>
          )}

          {step === "stay" && (
            <React.Fragment>
              <div className="dg-moveup-card">
                <div className="mu-move">
                  <span className="mu-team next"><span className="crest"><Icon name="shield" size={20} /></span>{curName}</span>
                </div>
                <div className="mu-q">Bli på {curName} neste sesong?</div>
                <p className="mu-s">Du fortsetter å følge {curName} (ny årgang). Kort bekreftelse — du beholder rating, poeng og nivå.</p>
              </div>
              {info}
              <button className="ae-btn ae-btn--primary" onClick={confirmStay} style={{ justifyContent: "center", gap: 8 }}><Icon name="check" size={18} strokeWidth={2.6} />Ja, bli på {curName}</button>
              <button className="ae-btn ae-btn--secondary" onClick={() => setStep("home")} style={{ justifyContent: "center" }}>Tilbake</button>
            </React.Fragment>
          )}

          {step === "teamswitch" && (
            <React.Fragment>
              <div className="dg-label" style={{ margin: "0 2px 10px" }}>Velg lag i {clubShort}</div>
              <div className="lb-list" style={{ gap: 10 }}>
                {clubTeams.map((t) => (
                  <button key={t.id} className={"lb-pickrow" + (teamTarget && teamTarget.id === t.id ? " on" : "")} onClick={() => setTeamTarget(t)}>
                    <span className="ic"><Icon name="shield" size={20} /></span>
                    <div className="bd"><div className="nm">{t.name}</div><div className="meta">{clubShort}</div></div>
                    {teamTarget && teamTarget.id === t.id ? <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span> : <Icon name="chevRight" size={18} className="go" />}
                  </button>
                ))}
              </div>
              {info}
              <button className="ae-btn ae-btn--primary" disabled={!teamTarget} onClick={confirmTeamSwitch} style={{ justifyContent: "center", gap: 8 }}><Icon name="check" size={18} strokeWidth={2.6} />Følg {teamTarget ? teamTarget.name : "nytt lag"}</button>
              <button className="ae-btn ae-btn--secondary" onClick={() => setStep("home")} style={{ justifyContent: "center" }}>Tilbake</button>
            </React.Fragment>
          )}

          {step === "moveup" && (
            <React.Fragment>
              <div className="dg-moveup-card">
                <div className="mu-move">
                  <span className="mu-team"><span className="crest"><Icon name="shield" size={20} /></span>{curName}</span>
                  <span className="mu-arrow"><Icon name="arrowUpRight" size={22} /></span>
                  <span className="mu-team next"><span className="crest"><Icon name="shield" size={20} /></span>{nextName}</span>
                </div>
                <div className="mu-q">{curName} blir {nextName} — blir du med videre?</div>
                <p className="mu-s">Laget rykker opp et alderstrinn til ny sesong. Du beholder rating, poeng og nivå.</p>
              </div>
              {info}
              <button className="ae-btn ae-btn--primary" onClick={confirmMoveUp} style={{ justifyContent: "center", gap: 8 }}><Icon name="check" size={18} strokeWidth={2.6} />Ja, bli med til {nextName}</button>
              <button className="ae-btn ae-btn--secondary" onClick={() => setStep("home")} style={{ justifyContent: "center" }}>Ikke nå</button>
            </React.Fragment>
          )}

          {step === "switch" && (
            <React.Fragment>
              <div className="dg-label" style={{ margin: "0 2px 10px" }}>Velg ny klubb</div>
              <div className="lb-list" style={{ gap: 10 }}>
                {otherClubs.map((c) => (
                  <button key={c.id} className={"lb-pickrow" + (target && target.id === c.id ? " on" : "")} onClick={() => setTarget(c)}>
                    <span className="ic" style={{ overflow: "hidden" }}><Crest team={c} size={26} /></span>
                    <div className="bd"><div className="nm">{c.name}</div><div className="meta">{c.area || "Bergen"}</div></div>
                    {target && target.id === c.id ? <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span> : <Icon name="chevRight" size={18} className="go" />}
                  </button>
                ))}
              </div>
              {info}
              <button className="ae-btn ae-btn--primary" disabled={!target} onClick={() => setStep("signed")} style={{ justifyContent: "center", gap: 8 }}><Icon name="boot" size={18} />Signer for {target ? (target.short || target.name) : "ny klubb"}</button>
            </React.Fragment>
          )}

          {step === "signed" && (
            <React.Fragment>
              <div className="pc-stage" style={{ padding: "6px 0 4px" }}>
                <TransferCard fromTeam={club} toClub={target} />
              </div>
              <div>
                <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Overgangsmelding (valgfri)</div>
                <textarea className="dg-transfer-msg" value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} maxLength={120} />
              </div>
              <button className="ae-btn ae-btn--primary" onClick={() => setShareOpen(true)} style={{ justifyContent: "center", gap: 8 }}><Icon name="share" size={17} />Del overgangen</button>
              <div className="dg-transfer-extra"><Icon name="check" size={14} strokeWidth={3} /><span>Deadline Day-overgang — spesialramme på kortet og synlig i {clubShort}s feed ✨</span></div>
              {info}
            </React.Fragment>
          )}
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} team={target} message={msg + " — signert for " + (target ? target.name : "ny klubb") + " på Ærend 💜"} points={20} onReward={() => toast && toast("+20 poeng — takk for delingen! 💜")} />
    </React.Fragment>
  );
}

/* Overgangs-banner (hovedside — Deadline Day-følelse, aktiv ved sesongslutt) */
function TransferBanner({ onOpen }) {
  return (
    <button className="dg-transfer-banner" onClick={onOpen}>
      <span className="tb-bg"></span>
      <span className="tb-hg"><Hourglass size={20} fast /></span>
      <div className="tx"><div className="t">Overgangsvinduet er åpent ⏳</div><div className="s">Stenger om 4 dager · rykk opp eller bytt klubb</div></div>
      <span className="go"><Icon name="chevRight" size={18} /></span>
      <span className="tb-shine"></span>
    </button>
  );
}

/* Sesonginnspurt — vises når sesongen nærmer seg slutt. Viser hvor mye av
   sesongpoengene brukeren ligger an til å ta med seg inn i neste sesong, skalert
   av STØ-ratingen. Insentiv til å pushe ratingen i innspurten. */
function SeasonCarryoverCard({ rating = 84, seasonPts = 320, seasonEnd = "30. juni", seasonBadges, onOpen, onDismiss }) {
  const co = (typeof dgCarryover === "function") ? dgCarryover(rating, seasonPts) : { applied: 0, pct: 0, next: null, nextAt: null, nextPct: null };
  if (seasonBadges == null) seasonBadges = (typeof dgSeasonalBadges === "function") ? dgSeasonalBadges().filter((b) => b.earned).length : 3;
  const fmt = (n) => (typeof lbNok === "function" ? lbNok(n) : String(n));
  return (
    <button onClick={onOpen} style={{ position: "relative", overflow: "hidden", width: "100%", textAlign: "left", cursor: onOpen ? "pointer" : "default", appearance: "none", border: "1px solid var(--ae-purple-100, #e7defb)", background: "linear-gradient(150deg, #fbf9ff, #f3eefe)", borderRadius: 18, padding: "15px 16px", font: "inherit", boxShadow: "0 2px 6px rgba(45,27,91,.05)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: 9, background: "var(--ae-purple-100, #ece7fb)", color: "var(--ae-purple-700, #5b3ea6)", flexShrink: 0 }}><Hourglass size={17} spin /></span>
        <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".05em", color: "var(--ae-purple-700, #5b3ea6)" }}>Sesongen slutter snart</span>
        <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 800, color: "var(--ae-gray-500, #8a86a0)", background: "#fff", borderRadius: 999, padding: "3px 9px", boxShadow: "0 1px 2px rgba(45,27,91,.06)" }}>{seasonEnd}</span>
        {onDismiss && (
          <span role="button" tabIndex={0} aria-label="Skjul" onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDismiss(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); e.preventDefault(); onDismiss(); } }} style={{ flexShrink: 0, display: "grid", placeItems: "center", width: 24, height: 24, borderRadius: "50%", background: "#fff", color: "var(--ae-gray-500, #8a86a0)", cursor: "pointer", boxShadow: "0 1px 2px rgba(45,27,91,.06)" }}><Icon name="x" size={13} strokeWidth={2.6} /></span>
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: 15, fontWeight: 700, lineHeight: 1.42, letterSpacing: "-.01em", color: "var(--ae-midnight, #221a3d)", textWrap: "pretty" }}>
        Med <b style={{ fontWeight: 900 }}>STØ {rating}</b> tar du med deg <span style={{ display: "inline-flex", alignItems: "baseline", gap: 3, fontWeight: 900, color: "var(--ae-purple-700, #5b3ea6)" }}><span style={{ fontSize: 19, letterSpacing: "-.02em" }}>{fmt(co.applied)}</span> poeng</span> inn i neste sesong.
      </div>
      <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "var(--ae-gray-500, #8a86a0)" }}>
        <Icon name="star" size={12} fill style={{ color: "var(--ae-gold, #d9a441)" }} />Høyere metall = større forsprang
      </div>

      {co.next ? (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, background: "#fff", borderRadius: 12, padding: "9px 11px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
          <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 900, color: "var(--ae-purple-700, #5b3ea6)" }}>Nå {co.metalLabel}</span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 700, color: "var(--ae-gray-600, #5a5470)", textWrap: "pretty" }}>Nå {co.nextLabel} (STØ {co.nextAt}) → {co.nextPts} poeng carryover 🚀</span>
        </div>
      ) : (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, background: "#fff", borderRadius: 12, padding: "9px 11px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
          <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 900, color: "var(--ae-purple-700, #5b3ea6)" }}>Platina</span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 700, color: "var(--ae-gray-600, #5a5470)" }}>Maks forsprang for carryover nådd 🚀</span>
        </div>
      )}

      {/* Sesongmerker låst inn i historikken denne sesongen */}
      {seasonBadges > 0 && (
        <div style={{ marginTop: 9, display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700, #5b3ea6)", textWrap: "pretty" }}>
          <span style={{ flexShrink: 0 }}>🏅</span>
          <span><b style={{ fontWeight: 900 }}>{seasonBadges} sesongmerker</b> låst inn i historikken din denne sesongen</span>
        </div>
      )}
    </button>
  );
}

/* ============ KARRIERE — tidslinje (spiller-CV) ============ */
const DG_CAREER = [
  { club: "Fana Fotball", role: "Nåværende klubb", seasons: "Sesong 2025/26", now: true, init: "F", crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png" },
  { club: "Sædalen IL", role: "Fri overgang", seasons: "3 sesonger · 2022–2025", init: "S", crest: "#2f7cd6", logo: "dugnad/assets/saedalen.png" },
];
const DG_TRANSFER_BADGES = [
  { id: "first", name: "Første overgang", sub: "Gjennomfør din første overgang", ic: "boot", tone: "purple", earned: true, sto: 2, trigger: "activity" },
  { id: "loyal", name: "Trofast", sub: "5 sesonger i samme klubb", ic: "shield", tone: "gold", earned: false, prog: "3/5 sesonger", sto: 3, trigger: "tenure" },
  { id: "hopper", name: "Klubbhopper", sub: "Vær innom 3+ klubber", ic: "refresh", tone: "silver", earned: false, prog: "2/3 klubber", sto: 1, trigger: "activity" },
];

/* ---- KARRIEREN DIN — kuratert, permanent historikk (5 deler) ----
   Lifetime-poeng akkumuleres for alltid; sesongkort + sesongmerker arkiveres
   ved hvert sesongskifte med FROSNE klubb-/lagnavn (endres aldri om klubb/lag
   senere gir nytt navn). Speiler admin season_card_archive / user_seasonal_badges. */
const DG_LIFETIME = { total: 4820, since: "mars 2024" };

/* Sesongmerke-arkiv — faktiske merker og meritter brukeren/laget oppnådde per
   sesong. Hver merit har en tier (gold/silver/bronze/purple) som styrer medaljen. */
const DG_SEASON_BADGE_ARCHIVE = [
  { season: "24/25", tier: "gull", tierLabel: "Gull-sesong", merits: [
    { name: "Seriemester", tier: "gold", ic: "trophy" },
    { name: "Toppscorer", tier: "gold", ic: "boot" },
    { name: "Sesongens ambassadør", tier: "purple", ic: "star" },
    { name: "Full form-uke ×10", tier: "purple", ic: "flame" },
  ] },
  { season: "23/24", tier: "solv", tierLabel: "Sølv-sesong", merits: [
    { name: "2. plass i serien", tier: "silver", ic: "trophy" },
    { name: "Assistkonge", tier: "silver", ic: "share" },
    { name: "Oppdragsmester", tier: "purple", ic: "zap" },
  ] },
  { season: "22/23", tier: "bronse", tierLabel: "Bronse-sesong", merits: [
    { name: "3. plass i serien", tier: "bronze", ic: "trophy" },
    { name: "Klubbengasjert", tier: "purple", ic: "flag" },
  ] },
];

/* Glossy medalje-merit-brikke — pop-in når den scrolles i syne + medalje-glimt */
function MeritChip({ m, delay = 0 }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    // scroll-container as root — the phone frame is transform-scaled, so the
    // default viewport root miscomputes intersection.
    let root = el.parentElement;
    while (root && root !== document.body) {
      const oy = getComputedStyle(root).overflowY;
      if ((oy === "auto" || oy === "scroll") && root.scrollHeight > root.clientHeight + 4) break;
      root = root.parentElement;
    }
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { root: (root && root !== document.body) ? root : null, rootMargin: "0px 0px -8% 0px", threshold: 0.25 });
    io.observe(el);
    // safety net: if IntersectionObserver never delivers, reveal anyway
    const t = setTimeout(() => el.classList.add("in"), 1600);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <span ref={ref} className={"dg-merit reveal " + (m.tier || "purple")} style={{ animationDelay: delay + "ms" }}>
      <span className="disc"><Icon name={m.ic || "star"} size={14} fill /></span>
      <span className="lbl">{m.name}</span>
    </span>
  );
}

/* Sesongkort-arkiv (FIFA-årganger) — ett frosset STØ-kort per sesong.
   `teams` (valgfri) lister lagbytte midt i sesong; hovedvisning = laget ved
   sesongslutt, detalj kan liste begge. */
const DG_SEASON_ARCHIVE = [
  { season: "24/25", club: "Sædalen IL", clubInit: "S", clubCrest: "#2f7cd6", logo: "dugnad/assets/saedalen.png", team: "Gutter 14", lvlId: "legende", rating: 82, tier: "Gull", metal: "gull", pts: 940, mal: 12, assist: 8, highlights: [{ name: "Seriemester", tier: "gold", ic: "trophy" }, { name: "Toppscorer", tier: "gold", ic: "boot" }] },
  { season: "23/24", club: "Sædalen IL", clubInit: "S", clubCrest: "#2f7cd6", logo: "dugnad/assets/saedalen.png", team: "Gutter 13", lvlId: "helt", rating: 74, tier: "Sølv", metal: "solv", pts: 620, mal: 7, assist: 5, highlights: [{ name: "2. plass i serien", tier: "silver", ic: "trophy" }, { name: "Assistkonge", tier: "silver", ic: "share" }], teams: ["Sædalen IL – Gutter 12", "Sædalen IL – Gutter 13"] },
  { season: "22/23", club: "Fana Fotball", clubInit: "F", clubCrest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png", team: "Gutter 12", lvlId: "supporter", rating: 66, tier: "Bronse", metal: "bronse", pts: 300, mal: 4, assist: 2, highlights: [{ name: "3. plass i serien", tier: "bronze", ic: "trophy" }] },
];

/* Muted årgang-flis (sesongkort-arkiv) */
function SeasonCardTile({ s, onOpen }) {
  const crest = { init: s.clubInit, crest: s.clubCrest, logo: s.logo, name: s.club };
  return (
    <button className={"dg-seasoncard metal-" + s.metal} onClick={() => onOpen(s)}>
      <span className="sc-stamp">{"Sesong " + s.season}</span>
      <div className="sc-rating"><span className="num">{s.rating}</span><span className="lbl">STØ · {s.tier}</span></div>
      <div className="sc-foot">
        <span className="sc-crest"><Crest team={crest} size={22} /></span>
        <div className="sc-tx"><div className="sc-club">{s.club}</div><div className="sc-team">{s.team}{s.teams ? " ·2 lag" : ""}</div></div>
      </div>
    </button>
  );
}

/* Detalj for et arkivert sesongkort */
function SeasonCardSheet({ s, onClose }) {
  if (!s) return null;
  const crest = { init: s.clubInit, crest: s.clubCrest, logo: s.logo, name: s.club };
  const arch = (typeof DG_SEASON_BADGE_ARCHIVE !== "undefined") ? DG_SEASON_BADGE_ARCHIVE.find((a) => a.season === s.season) : null;
  const merits = (arch && arch.merits) ? arch.merits : (s.highlights || []);
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd"><h2>Sesong {s.season}</h2><button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button></div>
        </div>
        <div className="dg-csheet-list dg-scard-list" style={{ gap: 15, paddingTop: 4, paddingBottom: 22 }}>
          <div className="dg-scard-card" style={{ display: "flex", justifyContent: "center" }}>
            <PlayerCard
              club={{ name: s.club, short: (s.club || "").split(" ")[0] }}
              team={{ init: s.clubInit, crest: s.clubCrest, logo: s.logo, name: s.club }}
              lvlId={s.lvlId}
              rating={s.rating}
              metal={s.metal}
              points={s.pts}
              mal={s.mal}
              assist={s.assist}
              form={null}
              frozen
              seasonStamp={"Sesong " + s.season}
            />
          </div>
          <div className="dg-scard-reveal" style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: 12, padding: "11px 13px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>Sluttrating</span>
              <span style={{ fontSize: 15, fontWeight: 900, color: "var(--ae-midnight)" }}>STØ {s.rating} · {s.tier}</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, background: "#fff", borderRadius: 12, padding: "11px 13px", boxShadow: "0 1px 2px rgba(45,27,91,.05)" }}>
              <span style={{ flexShrink: 0, fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>{s.teams ? "Lag (byttet i sesong)" : "Klubb og lag"}</span>
              <span style={{ textAlign: "right", fontSize: 13, fontWeight: 800, color: "var(--ae-midnight)", textWrap: "pretty" }}>
                {s.teams ? s.teams.map((t, i) => <div key={i}>{t}</div>) : (s.club + " – " + s.team)}
              </span>
            </div>
          </div>
          {merits && merits.length > 0 && (
            <div className="dg-scard-reveal">
              <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Sesongmerker <span style={{ fontWeight: 700, color: "var(--ae-gray-400)" }}>· {merits.length}</span></div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {merits.map((h, i) => <MeritChip key={i} m={h} delay={i * 90} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CareerScreen({ club, onBack, onTransfer, onShare, nav }) {
  const [seasonCard, setSeasonCard] = React.useState(null);
  const [ltVal, setLtVal] = React.useState(0);
  React.useEffect(() => {
    const total = DG_LIFETIME.total;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setLtVal(total); return; }
    let raf, start;
    const dur = 1100, ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / dur);
      setLtVal(Math.round(ease(p) * total));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  const fmt = (n) => (typeof lbNok === "function" ? lbNok(n) : String(n));
  const perm = (typeof dgPermanentBadges === "function") ? dgPermanentBadges({ hasSub: true, referrals: 3, subMonths: 4 }) : [];
  const permN = perm.filter((b) => b.earned).length;
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Karrieren din"} sub={"Din permanente historikk på Ærend"} onBack={onBack} club={club}
          action={onShare ? <button className="lb-share" onClick={onShare} aria-label="Del karrieren din"><Icon name="share" size={18} /></button> : null} />
        <div className="lb-feed">

          {/* 1 — Lifetime-poeng (anker) */}
          <div className="dg-lifetime">
            <span className="lt-bg"></span>
            <span className="lt-shine" aria-hidden="true"></span>
            <div className="lt-top">
              <span className="lt-ic"><Icon name="star" size={17} fill /></span>
              <span className="lt-eyebrow">Lifetime-poeng</span>
              <span className="lt-perm">Permanent</span>
            </div>
            <div className="lt-num">{fmt(ltVal)}</div>
            <div className="lt-sub">Opptjent siden {DG_LIFETIME.since} · vokser for alltid, nullstilles aldri</div>
          </div>

          {/* Sesongkort-arkiv (FIFA-årganger) — sesongmerker vises inne i hvert kort */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Sesongkort-arkiv</div>
            {DG_SEASON_ARCHIVE.length > 0 ? (
              <div className="dg-seasoncard-grid">
                {DG_SEASON_ARCHIVE.map((s) => <SeasonCardTile key={s.season} s={s} onOpen={setSeasonCard} />)}
              </div>
            ) : (
              <div className="dg-arch-empty">
                <span className="ic"><Icon name="shield" size={22} /></span>
                <div className="t">Ingen sesonger arkivert ennå</div>
                <p className="s">STØ-kortet ditt fryses her når den første sesongen er over — med sluttrating, klubb og sesongmerker. Da starter kortsamlingen din.</p>
              </div>
            )}
          </div>

          {/* Permanente merker */}
          <div>
            <div className="dg-merke-head">
              <div className="tx">
                <div className="dg-merke-t">Permanente merker</div>
                <div className="dg-merke-s">Med opptjeningsdato og STØ-verdi · mistes aldri</div>
              </div>
              <span className="dg-merke-count">{permN}/{perm.length}</span>
            </div>
            <BadgeGrid badges={perm} />
          </div>

          {/* 5 — Tilhørighets-tidslinje */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 12px" }}>Tilhørighets-tidslinje</div>
            <div className="dg-career">
              {DG_CAREER.map((c, i) => (
                <div className={"dg-career-row" + (c.now ? " now" : "")} key={i}>
                  <span className="cr-line" aria-hidden="true"></span>
                  <span className="cr-crest"><Crest team={{ init: c.init, crest: c.crest, logo: c.logo, name: c.club }} size={38} /></span>
                  <div className="cr-tx">
                    <div className="cr-club">{c.club}{c.now && <span className="cr-now">Nå</span>}</div>
                    <div className="cr-role">{c.role}</div>
                    <div className="cr-seasons">{c.seasons}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {onTransfer && (
            <button className="dg-transfer-opt moveup" onClick={onTransfer}>
              <span className="ic"><Icon name="refresh" size={20} /></span>
              <div className="tx"><div className="t">Overgangsvinduet</div><div className="s">Rykk opp med laget eller bytt klubb</div></div>
              <span className="go"><Icon name="chevRight" size={18} /></span>
            </button>
          )}

          <div className="dg-info" style={{ marginTop: 2 }}>
            <span className="ic"><Icon name="info" size={17} /></span>
            <p>Lifetime-poeng og permanente merker består for alltid. Sesongmerker og sesongkort arkiveres her ved hvert sesongskifte — med klubb- og lagnavn frosset slik de var den sesongen.</p>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
      <SeasonCardSheet s={seasonCard} onClose={() => setSeasonCard(null)} />
    </React.Fragment>
  );
}

/* ============ BYTT LAG ELLER KLUBB — enkel flyt, alltid tilgjengelig (uten seremoni/nedtelling) ============ */
function SwitchScreen({ club, myTeam, onBack, onCelebrate, onCommit, toast, nav }) {
  const [step, setStep] = React.useState("pickclub"); // pickclub | pickteam | confirm
  const [clubTarget, setClubTarget] = React.useState(club || null);
  const [teamTarget, setTeamTarget] = React.useState(null);
  const curTeam = (myTeam && typeof lbTeam === "function") ? lbTeam(myTeam) : null;
  const curName = curTeam ? curTeam.name : "laget ditt";
  const clubShort = (club && (club.short || club.name)) || "klubben";
  const allClubs = (window.ALL_CLUBS || []);
  const clubList = club ? [club, ...allClubs.filter((c) => c.id !== club.id)] : allClubs;
  const teams = (typeof LB_TEAMS !== "undefined" ? LB_TEAMS : []);
  const targetShort = clubTarget ? (clubTarget.short || clubTarget.name) : clubShort;
  const crossClub = clubTarget && club && clubTarget.id !== club.id;

  const info = (
    <div className="dg-transfer-info">
      <Icon name="shield" size={15} />
      <span>STØ-ratingen, poengene og nivået ditt følger deg. Sesongtellerne starter på nytt for det nye laget.</span>
    </div>
  );

  const pickClub = (c) => { setClubTarget(c); setTeamTarget(null); setStep("pickteam"); };
  const pickTeam = (t) => { setTeamTarget(t); setStep("confirm"); };
  const confirmSwitch = () => {
    dgHaptic && dgHaptic("big");
    const toClub = clubTarget || club;
    if (onCommit) onCommit(teamTarget ? teamTarget.id : null, toClub);
    const where = (teamTarget ? teamTarget.name : "nytt lag") + (toClub ? " i " + (toClub.short || toClub.name) : "");
    if (onCelebrate) onCelebrate({
      title: "Byttet er bekreftet 💜",
      message: "Du følger nå " + where + ". Ratingen, poengene og nivået ditt følger deg — sesongtellerne starter på nytt.",
      icon: "refresh", doneLabel: "Ferdig", team: toClub,
      shareMsg: "Jeg følger nå " + where + " på Ærend 💜",
    });
    toast && toast("Bytte bekreftet 💜");
    onBack && onBack();
  };

  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Bytt lag eller klubb"} sub={"Bytt når som helst — uten å vente på vinduet"} onBack={step === "pickclub" ? onBack : () => setStep(step === "confirm" ? "pickteam" : "pickclub")} club={club} />
        <div className="lb-feed">
          {step === "pickclub" && (
            <React.Fragment>
              <div className="dg-label" style={{ margin: "0 2px 10px" }}>Velg klubb</div>
              <div className="lb-list" style={{ gap: 10 }}>
                {clubList.map((c) => (
                  <button key={c.id} className={"lb-pickrow" + (clubTarget && clubTarget.id === c.id ? " on" : "")} onClick={() => pickClub(c)}>
                    <span className="ic" style={{ overflow: "hidden" }}><Crest team={c} size={26} /></span>
                    <div className="bd"><div className="nm">{c.name}</div><div className="meta">{club && c.id === club.id ? "Nåværende klubb" : (c.area || "Bergen")}</div></div>
                    <Icon name="chevRight" size={18} className="go" />
                  </button>
                ))}
              </div>
              {info}
            </React.Fragment>
          )}

          {step === "pickteam" && (
            <React.Fragment>
              <div className="dg-label" style={{ margin: "0 2px 10px" }}>Velg lag i {targetShort}</div>
              <div className="lb-list" style={{ gap: 10 }}>
                {teams.map((t) => {
                  const isCurrent = myTeam && t.id === myTeam && !crossClub;
                  return (
                    <button key={t.id} className={"lb-pickrow" + (teamTarget && teamTarget.id === t.id ? " on" : "")} onClick={() => pickTeam(t)}>
                      <span className="ic"><Icon name="shield" size={20} /></span>
                      <div className="bd"><div className="nm">{t.name}</div><div className="meta">{isCurrent ? "Laget ditt nå" : targetShort}</div></div>
                      <Icon name="chevRight" size={18} className="go" />
                    </button>
                  );
                })}
              </div>
              {info}
            </React.Fragment>
          )}

          {step === "confirm" && (
            <React.Fragment>
              <div className="dg-moveup-card">
                <div className="mu-move">
                  <span className="mu-team"><span className="crest"><Icon name="shield" size={20} /></span>{curName}</span>
                  <span className="mu-arrow"><Icon name="arrowUpRight" size={22} /></span>
                  <span className="mu-team next"><span className="crest"><Icon name="shield" size={20} /></span>{teamTarget ? teamTarget.name : "nytt lag"}</span>
                </div>
                <div className="mu-q">Bekreft bytte til {teamTarget ? teamTarget.name : "nytt lag"}{crossClub ? " i " + targetShort : ""}</div>
                <p className="mu-s">Standard bytte — ingen nedtelling. Du beholder rating, poeng og nivå.</p>
              </div>
              {info}
              <button className="ae-btn ae-btn--primary" onClick={confirmSwitch} style={{ justifyContent: "center", gap: 8 }}><Icon name="check" size={18} strokeWidth={2.6} />Bekreft bytte</button>
              <button className="ae-btn ae-btn--secondary" onClick={() => setStep("pickteam")} style={{ justifyContent: "center" }}>Tilbake</button>
            </React.Fragment>
          )}
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, {
  dgNextTeamName, TransferCard, TransferScreen, SwitchScreen, TransferBanner, SeasonCarryoverCard, CareerScreen, DG_CAREER, DG_TRANSFER_BADGES,
  DG_LIFETIME, DG_SEASON_ARCHIVE, DG_SEASON_BADGE_ARCHIVE, MeritChip, SeasonCardTile, SeasonCardSheet,
});
