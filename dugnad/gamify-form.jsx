/* Ærend Dugnad — GAMIFICATION+ · MODUL 1 (Form) & MODUL 2 (Ukens kamper).
   Form bygges KUN på aktivitet i appen (innlogging, oppdrag, verving, deling,
   streaks) — aldri på betaling. Medlemskap gir kun en POSITIV bonus (2x form),
   aldri straff. Reuses Icon, StatusBar, DGNav, LbHeader, dgHaptic, useCountUp,
   PointsReward, levelLabel, clubPrefix from earlier scripts. */

/* ============ FORM — felles modell ============ */
const DG_FORM = {
  up:   { id: "up",   label: "I form",      tone: "green", color: "var(--ae-success)",  desc: "Du bygger form — hold det gående!" },
  flat: { id: "flat", label: "Stabil",      tone: "muted", color: "#8a86a0",            desc: "Formen er stabil. Ett oppdrag løfter deg." },
  down: { id: "down", label: "Ute av form", tone: "amber", color: "var(--ae-warning)",  desc: "Formen faller. Fullfør et oppdrag for å snu den." },
};
const dgFormMeta = (s) => DG_FORM[s] || DG_FORM.up;

/* Formhistorikk gjennom sesongen (aktivitets-drevet, 0–100) — trend opp. */
const DG_FORM_HISTORY = [38, 44, 41, 52, 60, 57, 66, 72, 70, 78, 84, 88];

/* Diskret formpil — brukes på STØ-kortet ved siden av ratingen, og i seksjonen. */
function FormArrow({ status = "up", size = 16, label, chip }) {
  const m = dgFormMeta(status);
  const glyph = status === "up"
    ? <polyline points="5 14 12 6 19 14" />
    : status === "down"
      ? <polyline points="5 10 12 18 19 10" />
      : <React.Fragment><line x1="5" y1="12" x2="17" y2="12" /><polyline points="14 8 18 12 14 16" /></React.Fragment>;
  const arrow = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyph}</svg>
  );
  if (!chip) return <span className={"dg-formarrow tone-" + m.tone} style={{ color: m.color }}>{arrow}{label && <b>{label}</b>}</span>;
  return (
    <span className={"dg-formchip tone-" + m.tone}>
      <span className="ar">{arrow}</span>
      {label !== false && <span className="lb">{label || m.label}</span>}
    </span>
  );
}

/* Sparkline — formen gjennom sesongen. */
function FormSparkline({ data = DG_FORM_HISTORY, tone = "green" }) {
  const W = 300, H = 92, pad = 6;
  const max = Math.max(...data), min = Math.min(...data);
  const nx = (i) => pad + (i / (data.length - 1)) * (W - pad * 2);
  const ny = (v) => H - pad - ((v - min) / Math.max(1, max - min)) * (H - pad * 2);
  const pts = data.map((v, i) => [nx(i), ny(v)]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = line + " L" + (W - pad) + " " + (H - pad) + " L" + pad + " " + (H - pad) + " Z";
  const col = tone === "amber" ? "var(--ae-warning)" : tone === "muted" ? "#8a86a0" : "var(--ae-success)";
  const last = pts[pts.length - 1];
  return (
    <svg className="dg-spark" viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none">
      <defs>
        <linearGradient id="dg-spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity="0.28" /><stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="dg-spark-area" d={area} fill="url(#dg-spark-fill)" />
      <path className="dg-spark-line" d={line} pathLength="1" fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="dg-spark-halo" cx={last[0]} cy={last[1]} r="9" fill="none" stroke={col} strokeOpacity="0.3" strokeWidth="2" />
      <circle className="dg-spark-dot" cx={last[0]} cy={last[1]} r="5" fill={col} />
    </svg>
  );
}

/* ============ MODUL 1 — «Formen din» ============ */
function FormScreen({ club, isMember = true, onBack, onMissions, onMember, nav }) {
  const [preview, setPreview] = React.useState("up"); // forhåndsvis form-tilstander (samme idiom som nivåstigen)
  const m = dgFormMeta(preview);
  const short = clubPrefix ? clubPrefix(club) : ((club && club.short) || "Fana");
  const builders = [
    { ic: "check", t: "Daglig innlogging", s: "Åpne appen hver dag", pts: "+form" },
    { ic: "zap", t: "Delta i ukens oppdrag", s: "Ukens kamper gir mest form", pts: "+form", act: onMissions },
    { ic: "share", t: "Verv en venn", s: "Få flere ildsjeler med", pts: "+form" },
    { ic: "boot", t: "Del støttespiller-kortet", s: "Spre ordet om laget", pts: "+form" },
    { ic: "flame", t: "Hold streaken din", s: "Ikke bryt rekka av aktive uker", pts: "+form" },
  ];
  const states = ["up", "flat", "down"];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Formen din"} sub={"Bygges kun på aktivitet i appen"} onBack={onBack} club={club} />
        <div className="lb-feed">
          {/* form-status hero */}
          <div className={"dg-form-hero tone-" + m.tone}>
            <span className="fh-bg"></span>
            <div className="fh-top">
              <FormArrow status={preview} size={30} />
              <div className="fh-tx">
                <div className="lbl">{m.label}</div>
                <div className="desc">{m.desc}</div>
              </div>
            </div>
            <div className="fh-graph">
              <div className="gl">Formen gjennom sesongen</div>
              <FormSparkline key={preview} data={DG_FORM_HISTORY} tone={m.tone} />
            </div>
          </div>

          {/* preview-velger — samme «trykk for å forhåndsvise» som nivåstigen */}
          <div className="dg-form-preview">
            {states.map((s) => {
              const mm = dgFormMeta(s);
              return (
                <button key={s} className={"pv tone-" + mm.tone + (preview === s ? " on" : "")} onClick={() => setPreview(s)}>
                  <FormArrow status={s} size={15} />{mm.label}
                </button>
              );
            })}
          </div>
          <div className="lb-ladder-hint">Trykk for å forhåndsvise formtilstander</div>

          {/* mild advarsel — kun ved fallende/stabil form (aldri knyttet til betaling) */}
          {preview !== "up" && (
            <button className="dg-form-warn" onClick={onMissions}>
              <span className="ic"><Icon name="zap" size={18} /></span>
              <div className="tx">
                <div className="t">Formen din er i ferd med å falle ⚡</div>
                <div className="s">Fullfør et oppdrag denne uken for å snu den</div>
              </div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          )}

          {/* slik bygger du form */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Slik bygger du form</div>
            <div className="lb-ways">
              {builders.map((b) => (
                <button key={b.t} className="row" onClick={b.act || null} disabled={!b.act} style={{ cursor: b.act ? "pointer" : "default" }}>
                  <span className="ic"><Icon name={b.ic} size={17} fill={b.ic === "heart"} /></span>
                  <div className="bd"><div className="t">{b.t}</div><div className="s">{b.s}</div></div>
                  <span className="pts up"><Icon name="star" size={11} fill />{b.pts}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="dg-info" style={{ marginTop: 2 }}>
            <span className="ic"><Icon name="info" size={17} /></span>
            <p>Form, poeng og rating bygges kun på det du gjør i appen. Å avslutte et medlemskap påvirker aldri formen din.</p>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* Kompakt form-inngang (poeng-skjerm / hovedside) */
function FormEntry({ status = "up", onClick, sub }) {
  const m = dgFormMeta(status);
  return (
    <button className={"dg-form-entry tone-" + m.tone} onClick={onClick}>
      <FormArrow status={status} size={22} chip={false} />
      <div className="tx">
        <div className="t">Formen din · {m.label}</div>
        <div className="s">{sub || "Bygg form med daglig aktivitet og oppdrag"}</div>
      </div>
      <Icon name="chevRight" size={18} className="go" />
    </button>
  );
}

/* ============ MODUL 2 — UKENS KAMPER (oppdrag) ============ */
/* Sesongmål: langsiktige strekk-mål (progress / badge). Ukentlige oppdrag er
   fjernet — form og streaks følger av de eksisterende poeng-handlingene i appen. */
const DG_SEASON_MISSIONS = [
  { id: "s10", ic: "trophy", t: "Fullfør en aktiv uke ×10 i sesongen", s: "Ti uker med aktivitet", cur: 6, goal: 10, pts: 300, badge: "Sesongkriger" },
  { id: "campaigns", ic: "box", t: "Kjøp 4 kampanjer i sesongen", s: "Matkasser fra lagene", cur: 2, goal: 4, pts: 200 },
];

/* Ukeskamper: korte, roterende ukentlige utfordringer — innramminger over
   eksisterende poenggivende handlinger (innlogging, deling, verving), aldri nye
   poengkilder. Nullstilles hver mandag. Styres fra admin (type, mål, poeng). */
const DG_WEEKLY_CHALLENGES = [
  { id: "login5", ic: "check", t: "Logg inn 5 dager",        s: "Én innlogging hver dag", cur: 3, goal: 5, pts: 30, tempo: "I rute",       tone: "ok",  tempoIc: "arrowUpRight" },
  { id: "share",  ic: "share", t: "Del STØ-kortet",          s: "Vis frem laget ditt",    cur: 1, goal: 1, pts: 25, tempo: "Fullført",     tone: "ok",  tempoIc: "check" },
  { id: "refer",  ic: "boot",  t: "Verv en venn denne uken", s: "Få en ildsjel med",       cur: 0, goal: 1, pts: 50, tempo: "Ikke startet", tone: "neu", tempoIc: "clock" },
];

function MissionsScreen({ club, onBack, onForm, onCelebrate, onCard, toast, nav }) {
  const streak = 3; // uker på rad med aktivitet (minst én poenggivende handling)
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <LbHeader title={"Ukens kamper & Sesongmål"} sub={"Ukeskamper, form og sesongmål"} onBack={onBack} club={club} />
        <div className="lb-feed">
          {/* 1 — streak-kort (kom-tilbake-motoren) */}
          <div className="dg-streak">
            <span className="st-flame">🔥</span>
            <div className="tx">
              <div className="t">{streak} uker på rad med aktivitet</div>
              <div className="s">Hold streaken for å bygge form — én poenggivende handling i uka teller</div>
            </div>
          </div>

          {/* 2 — UKESKAMPER (korte, roterende ukentlige utfordringer) */}
          <div>
            <div className="dg-mission-head">
              <div className="dg-label" style={{ margin: 0 }}>Ukeskamper</div>
              <span className="dg-mission-reset"><Icon name="refresh" size={12} />Nullstilles mandag · 4 dager igjen</span>
            </div>
            <div className="dg-mission-list">
              {DG_WEEKLY_CHALLENGES.map((m) => {
                const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
                const done = m.cur >= m.goal;
                return (
                  <div className={"dg-mission" + (done ? " claimed" : "")} key={m.id}>
                    <span className="mi-ic"><Icon name={m.ic} size={18} /></span>
                    <div className="mi-bd">
                      <div className="mi-top">
                        <div className="mi-t">{m.t}</div>
                        <span className="mi-pts"><Icon name="star" size={11} fill />+{m.pts}</span>
                      </div>
                      <div className="mi-s">{m.s}<span className={"mi-form " + m.tone}><Icon name={m.tempoIc} size={11} />{m.tempo}</span></div>
                      <div className="mi-prog"><span style={{ width: pct + "%" }}></span></div>
                      <div className="mi-foot"><span className="mi-count">{m.cur} / {m.goal}</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 — Formen din (tempo-status — tapp åpner form-breakdown) */}
          {onForm && <FormEntry status="up" onClick={onForm} sub="Formen bygges av aktiviteten din i appen — kjøp, verving, deling og innlogging" />}

          {/* 4 — sesongmål (strekk-mål over hele sesongen) */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Sesongmål</div>
            <div className="dg-mission-list">
              {DG_SEASON_MISSIONS.map((m) => (
                <div className="dg-mission season" key={m.id}>
                  <span className="mi-ic"><Icon name={m.ic} size={18} /></span>
                  <div className="mi-bd">
                    <div className="mi-top">
                      <div className="mi-t">{m.t}</div>
                      <span className="mi-pts big"><Icon name="star" size={11} fill />+{m.pts}</span>
                    </div>
                    <div className="mi-s">{m.s}{m.badge && <span className="mi-badge"><Icon name="shield" size={11} />{m.badge}</span>}</div>
                    <div className="mi-prog"><span style={{ width: Math.round((m.cur / m.goal) * 100) + "%" }}></span></div>
                    <div className="mi-foot"><span className="mi-count">{m.cur} / {m.goal}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dg-info" style={{ marginTop: 2 }}>
            <span className="ic"><Icon name="info" size={17} /></span>
            <p>Aktivitet gir poeng og form — aldri koblet til medlemskap eller betaling, og det påvirker aldri klubbenes andel.</p>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="leaderboard" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* Kompakt oppdrag-inngang (poeng-skjerm / hovedside) */
function MissionsEntry({ onClick, count = 3 }) {
  return (
    <button className="dg-missions-entry" onClick={onClick}>
      <span className="me-bg"></span>
      <span className="ic"><Icon name="zap" size={20} /></span>
      <div className="tx">
        <div className="t">Ukens kamper</div>
        <div className="s">Streak, form og sesongmål</div>
      </div>
      <span className="go"><Icon name="chevRight" size={18} /></span>
    </button>
  );
}

Object.assign(window, {
  DG_FORM, dgFormMeta, DG_FORM_HISTORY, FormArrow, FormSparkline, FormScreen, FormEntry,
  DG_SEASON_MISSIONS, DG_WEEKLY_CHALLENGES, MissionsScreen, MissionsEntry,
});
