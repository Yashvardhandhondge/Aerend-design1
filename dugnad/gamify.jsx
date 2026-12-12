/* Ærend Dugnad — GAMIFICATION foundations.
   Confetti + celebration overlay, shareable result card, animated
   hourglass + honest campaign countdown, felles klubbmål bar, and the
   light/heavy haptic helper. Reuses Icon, Crest, MkCrest, subTierFor,
   TierChip, lbNok from the scripts loaded before this one. */

/* ---- Haptics: heavy for the big moments, light for small wins ---- */
function dgHaptic(kind) {
  if (!navigator.vibrate) return;
  try {
    if (kind === "big") navigator.vibrate([22, 40, 22, 40, 60]);
    else if (kind === "win") navigator.vibrate([18, 30, 30]);
    else navigator.vibrate(10); // light
  } catch (e) {}
}

/* Klubbens farger, lest fra tokens på skjermen — club-theme.js setter dem der,
   så konfetti og feiringer følger klubben uten å kjenne den. */
function dgClubColors() {
  const el = document.querySelector(".ae-screen") || document.documentElement;
  const cs = getComputedStyle(el);
  const v = (n) => ((cs.getPropertyValue(n) || "").trim() || "");
  const p600 = v("--ae-purple-600") || "#7f5fc4";
  const p700 = v("--ae-purple-700") || p600;
  const p400 = v("--ae-purple-400") || p600;
  /* Aksenten faller til merkefargen, ikke til en fast farge: klubber uten
     --club-accent skal få SIN primærfarge i konfettien. */
  const accent = v("--club-accent") || p600;
  return [accent, p600, p700, p400, "#f7cf6b", "#ffffff"];
}

/* ---- Confetti — canvas burst scoped to the phone screen ---- */
const DG_CONFETTI_COLORS = ["#7f5fc4", "#9b7fd4", "#f7cf6b", "#e0a93a", "#22a769", "#ffffff", "#2d1b5b"];
function Confetti({ count = 130, duration = 7200, colors }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parent = cv.parentElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = parent.clientWidth, H = parent.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    const PAL = (colors && colors.length) ? colors
      : (typeof dgClubColors === "function" ? dgClubColors() : DG_CONFETTI_COLORS);
    const N = reduce ? Math.round(count * 0.4) : count;
    const pieces = Array.from({ length: N }, () => {
      const float = Math.random() < 0.22;
      return {
        x: W * (0.5 + (Math.random() - 0.5) * 0.62), y: H * 0.3 + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 3.4, vy: Math.random() * -3.2 - 1.1,
        g: (float ? 0.014 : 0.026) + Math.random() * 0.018,
        vmax: (float ? 0.85 : 1.35) + Math.random() * 0.55,
        drag: 0.991 + Math.random() * 0.005,
        w: 5 + Math.random() * 7, h: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.055,
        flipT: Math.random() * 6.3, flipSpd: 0.026 + Math.random() * 0.042,
        sway: 0.9 + Math.random() * 1.5, swayT: Math.random() * 6.3, swaySpd: 0.007 + Math.random() * 0.011,
        c: PAL[(Math.random() * PAL.length) | 0], sw: Math.random() > 0.42,
      };
    });
    let raf = 0; const t0 = performance.now();
    const FADE = Math.min(2400, duration * 0.42);
    const frame = (t) => {
      const el = t - t0; const fade = el > duration - FADE ? Math.max(0, (duration - el) / FADE) : 1;
      ctx.clearRect(0, 0, W, H);
      pieces.forEach((p) => {
        p.vy += p.g; if (p.vy > p.vmax) p.vy = p.vmax;
        p.swayT += p.swaySpd; p.flipT += p.flipSpd;
        p.x += p.vx + Math.sin(p.swayT) * p.sway; p.y += p.vy;
        p.vx *= p.drag; p.rot += p.vr;
        /* Nær bunnen toner biten ut i stedet for å bli klippet av kanten. */
        const edge = p.y > H - 90 ? Math.max(0, (H - p.y) / 90) : 1;
        const a = fade * edge;
        if (a <= 0.01) return;
        /* Vippingen: bredden krymper mot null og tilbake, som et papirstykke som
           snur seg i luften. Uten den leser bitene som faste flekker. */
        const flip = Math.cos(p.flipT);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.scale(Math.max(0.12, Math.abs(flip)), 1);
        ctx.globalAlpha = a;
        /* Baksiden er mørkere, så vippen blir synlig og ikke bare en krymping. */
        ctx.fillStyle = p.c;
        if (flip < 0) { ctx.globalAlpha = a * 0.72; }
        if (p.sw) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 1.5) : ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.fill(); }
        else { ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, 7); ctx.fill(); }
        ctx.restore();
      });
      if (el < duration) raf = requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="dg-confetti"></canvas>;
}

/* ---- Confetti that fires after a delay (e.g. timed to the level-up flip payoff) ---- */
function DelayedConfetti(props) {
  const { delay = 800 } = props;
  const [show, setShow] = React.useState(false);
  React.useEffect(() => { setShow(false); const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t); }, [delay]);
  return show ? <Confetti count={props.count} duration={props.duration} /> : null;
}

/* ---- Shareable result card («Jeg støtter nettopp Gutter 16 💜») ---- */
function ShareCard({ team, message, tierAmount, eyebrow, onShare }) {
  const crest = team && (team.logo || team.crest || team.init) ? team : { init: "F", crest: "var(--ae-purple-600)" };
  return (
    <div className="dg-sharecard">
      <span className="sc-bg"></span>
      <div className="sc-top">
        <span className="sc-crest"><Crest team={crest} size={40} /></span>
        <div>
          <div className="sc-eyebrow">{eyebrow || "Støttespiller"}</div>
          <div className="sc-team">{team ? team.name : "Fana Fotball"}</div>
        </div>
      </div>
      <div className="sc-msg">{message}</div>
      <div className="sc-foot">
        <span className="sc-brand"><img src="assets/aerend-mark.svg" alt="Ærend" />Ærend</span>
        {typeof tierAmount === "number" && subTierFor(tierAmount) ? <TierChip amount={tierAmount} small /> : <span className="sc-tier">💜</span>}
      </div>
    </div>
  );
}

/* ---- Slide-up share sheet with a points reward ---- */
function ShareSheet({ open, onClose, team, message, points = 20, onReward }) {
  const [done, setDone] = React.useState(false);
  React.useEffect(() => { if (open) setDone(false); }, [open]);
  if (!open) return null;
  const targets = [
    { id: "vipps", nm: "Vipps", img: "dugnad/assets/vipps-mark.png" },
    { id: "msg", nm: "Meldinger", ic: "message" },
    { id: "copy", nm: "Kopier", ic: "copy" },
    { id: "more", nm: "Mer", ic: "share" },
  ];
  const pick = (t) => {
    dgHaptic("win");
    if (t.id === "more" && navigator.share) navigator.share({ text: message }).catch(() => {});
    setDone(true);
    if (onReward) onReward(points);
    setTimeout(onClose, 1600);
  };
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet dg-sharesheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        {done ? (
          <div className="dg-share-done">
            <div className="burst"><Icon name="check" size={34} strokeWidth={2.6} /></div>
            <h2>Du tjente {points} poeng! 💜</h2>
            <p>Takk for at du sprer ordet om laget.</p>
          </div>
        ) : (
          <React.Fragment>
            <div className="dg-share-head">
              <h2>Del at du støtter laget</h2>
              <p>Få flere ildsjeler med — laget tjener på hver som blir med.</p>
            </div>
            <div className="dg-share-reward-banner">
              <span className="ic"><Icon name="star" size={16} fill /></span>
              <div className="tx"><div className="t">Tjen {points} poeng</div><div className="s">når du deler med en venn</div></div>
              <span className="pts">+{points}</span>
            </div>
            <div className="dg-share-targets">
              {targets.map((t) => (
                <button key={t.id} onClick={() => pick(t)}>
                  <span className="ic">{t.img ? <img src={t.img} alt="" /> : <Icon name={t.ic} size={22} />}</span>
                  <span className="nm">{t.nm}</span>
                </button>
              ))}
            </div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

/* ---- POENG-ØKONOMI — single source of truth for "tjen poeng" amounts ----
   Matches the «Tjen flere poeng» rows: matkasse = 50/kasse, fast støtte = 20. */
function dgBoxPoints(qty) { return Math.max(1, qty || 1) * 50; }
function dgCartPoints(cart) { return (cart || []).reduce((s, it) => s + (it.qty || 0) * 50, 0); }
/* Medlemspoeng — GRUNNSTRØM: poeng per 100 kr trukket (konfigureres i admin «Medlemspoeng»).
   Moderat standard 10 poeng / 100 kr. Aktivitet + kampanjekjøp kan realistisk overstige dette,
   så STØ-rating ikke blir rent kjøpbar. Poeng tildeles kun ved gjennomført trekk. */
const DG_MEMBERSHIP_POINTS = { per100: 10, rounding: "nearest" };
function dgMemberPoints(amount) {
  const raw = (Math.max(0, amount || 0) / 100) * DG_MEMBERSHIP_POINTS.per100;
  const r = DG_MEMBERSHIP_POINTS.rounding;
  return Math.max(0, r === "floor" ? Math.floor(raw) : r === "ceil" ? Math.ceil(raw) : Math.round(raw));
}
/* Bakoverkompat: eldre kall uten beløp antar et 100 kr/mnd-medlemskap. */
function dgSubPoints(amount) { return dgMemberPoints(amount == null ? 100 : amount); }
function dgReferPoints() { return 100; }

/* ---- Animated count-up (eases 0 → target; re-animates between values) ---- */
function useCountUp(target, run, duration) {
  if (typeof run === "undefined") run = true;
  if (typeof duration === "undefined") duration = 900;
  const [val, setVal] = React.useState(run ? 0 : target);
  const fromRef = React.useRef(0);
  React.useEffect(() => {
    if (!run) { setVal(target); fromRef.current = target; return; }
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setVal(target); fromRef.current = target; return; }
    const from = fromRef.current;
    if (from === target) { setVal(target); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setVal(Math.round(from + (target - from) * e));
      if (p < 1) raf = requestAnimationFrame(tick);
      else { fromRef.current = target; setVal(target); }
    };
    raf = requestAnimationFrame(tick);
    // safety net: if rAF is throttled (hidden tab), still land on target
    const done = setTimeout(() => { fromRef.current = target; setVal(target); }, duration + 120);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
  }, [target, run, duration]);
  return val;
}

/* ---- Small inline points pill (product cards, list rows) ---- */
function PointsChip({ points, size, plus = true }) {
  return (
    <span className={"dg-ptschip" + (size === "sm" ? " sm" : "")}>
      <span className="ic"><Icon name="star" size={size === "sm" ? 10 : 12} fill /></span>
      {plus ? "+" : ""}{points} poeng
    </span>
  );
}

/* ---- Buy-area "Du tjener N poeng" card — number eases when qty/amount changes ---- */
function PointsEarn({ points, title, sub, animate = true, variant }) {
  const val = useCountUp(points, animate, 600);
  const [bump, setBump] = React.useState(false);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    dgHaptic("light");
    setBump(true);
    const id = setTimeout(() => setBump(false), 380);
    return () => clearTimeout(id);
  }, [points]);
  return (
    <div className={"dg-ptsearn" + (variant ? " " + variant : "") + (bump ? " bump" : "")}>
      <span className="coin"><Icon name="star" size={19} fill /></span>
      <div className="tx">
        <div className="t">{title || "Du tjener poeng på dette"}</div>
        <div className="s">{sub || "Legges til kontoen din når kjøpet er bekreftet"}</div>
      </div>
      <span className="amt">+{val}<i>poeng</i></span>
    </div>
  );
}

/* ---- Big celebratory points count-up (confirmation screens) ---- */
function PointsReward({ points, label, run = true, celebrate = true, reason }) {
  const val = useCountUp(points, run, 1100);
  React.useEffect(() => { if (run) dgHaptic("win"); }, [run]);
  /* Poeng-poppen utløses herfra, ikke fra hver enkelt bekreftelsesskjerm:
     PointsReward rendres nøyaktig der poeng faktisk deles ut, så koblingen
     kan ikke gå ut av synk med poenglogikken.
     celebrate={false} for steder som bare gjentar en tidligere tildeling —
     en ordre man åpner på nytt, for eksempel. */
  React.useEffect(() => {
    if (!run || !celebrate || !points || points <= 0) return;
    const id = setTimeout(() => {
      if (typeof window.dgAwardPoints === "function") window.dgAwardPoints(points, { reason: reason, unit: label });
    }, 420);
    return () => clearTimeout(id);
  }, [run, celebrate, points, reason]);
  return (
    <div className="dg-ptsreward">
      <span className="medal">
        <Icon name="star" size={30} fill />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className={"coin c" + i}><Icon name="star" size={11} fill /></span>
        ))}
      </span>
      <div className="amt">+{val}</div>
      <div className="lbl">{label || "poeng lagt til kontoen din"}</div>
    </div>
  );
}

/* ---- Rating-up dial — metal STØ disc that counts from `from` up to `to` ---- */
function CelRatingDial({ from = 82, to = 84, metal = "solv" }) {
  const [n, setN] = React.useState(from);
  React.useEffect(() => {
    let raf, t0; const dur = 950;
    const tick = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setN(Math.round(from + (to - from) * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setN(from);
    const d = setTimeout(() => { raf = requestAnimationFrame(tick); }, 300);
    return () => { clearTimeout(d); cancelAnimationFrame(raf); };
  }, [from, to]);
  const delta = to - from;
  return (
    <div className="cel-ratingdial">
      <div className={"cel-burst metal-" + metal} style={{ width: 116, height: 116 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
          <span style={{ fontSize: 46, fontWeight: 900, letterSpacing: "-.03em", fontVariantNumeric: "tabular-nums" }}>{n}</span>
          <span style={{ fontSize: 12, fontWeight: 800, opacity: .68, marginTop: 4, letterSpacing: ".04em" }}>STØ</span>
        </div>
      </div>
      {delta > 0 && <span className="cel-delta"><Icon name="arrowUpRight" size={13} strokeWidth={2.6} />{delta}</span>}
    </div>
  );
}

/* ---- Sesong-carryover-animasjon: metall ved sesongslutt → poeng-forsprang
   inn i ny sesong. Mynter reiser fra sesongslutt-disken til «ny sesong»-froet,
   forsprangs-baren fylles og tallet teller opp. ---- */
function CarryoverAnim({ points = 250, metal = "solv", from = "25/26", to = "Ny sesong", run = true }) {
  const val = useCountUp(points, run, 1250);
  React.useEffect(() => { if (run && typeof dgHaptic !== "undefined") dgHaptic("win"); }, [run]);
  return (
    <div className="cel-carryanim" data-run={run ? "1" : "0"}>
      <div className="cca-flow">
        <div className={"cca-node metal-" + metal}>
          <span className="cca-disc"><Icon name="flag" size={20} fill /></span>
          <span className="cca-lbl">Sesong {from}</span>
        </div>
        <div className="cca-track">
          <span className="cca-line"></span>
          {[0, 1, 2, 3, 4].map((i) => <span key={i} className={"cca-coin c" + i}><Icon name="star" size={11} fill /></span>)}
          <span className="cca-arrow"><Icon name="arrowUpRight" size={16} strokeWidth={2.6} /></span>
        </div>
        <div className="cca-node to">
          <span className="cca-seed"><Icon name="sparkle" size={20} fill /></span>
          <span className="cca-lbl">{to}</span>
        </div>
      </div>
      <div className="cca-amt">+{val}<i>poeng i forsprang</i></div>
      <div className="cca-bar"><span className="fill"></span></div>
    </div>
  );
}

/* ---- Level-opp: animert overgang fra gammelt metall → nytt metall, vist som
   et vippende STØ-kort. Kortet holder det gamle metallet et øyeblikk, vipper
   rundt til det nye metallet, og STØ-ratingen teller opp på den nye siden. ---- */
const CMU_META = {
  bronse:  { name: "Bronse",  label: "supporter" },
  solv:    { name: "Sølv",    label: "helt" },
  gull:    { name: "Gull",    label: "legende" },
  platina: { name: "Platina", label: "ikon" },
};
const CMU_LVLID = { bronse: "supporter", solv: "helt", gull: "legende", platina: "ikon" };
function CelMetalUp({ from = { metal: "bronse", rating: 74 }, to = { metal: "solv", rating: 84 }, run = true, club, card }) {
  const [flipped, setFlipped] = React.useState(false);
  const [n, setN] = React.useState(from.rating);
  React.useEffect(() => {
    if (!run) return;
    setFlipped(false); setN(from.rating);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setFlipped(true); setN(to.rating); return; }
    let raf = 0, settle = 0;
    const flipT = setTimeout(() => {
      setFlipped(true);
      if (typeof dgHaptic !== "undefined") dgHaptic("win");
      const t0 = performance.now(), dur = 900;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        setN(Math.round(from.rating + (to.rating - from.rating) * e));
        if (p < 1) raf = requestAnimationFrame(tick); else setN(to.rating);
      };
      raf = requestAnimationFrame(tick);
      // safety net: if rAF is throttled (hidden tab), still land on the target
      settle = setTimeout(() => setN(to.rating), dur + 150);
    }, 780);
    return () => { clearTimeout(flipT); clearTimeout(settle); cancelAnimationFrame(raf); };
  }, [run, from.rating, to.rating, from.metal, to.metal]);
  const PC = window.PlayerCard;
  const c = card || {};
  const nm = c.name || "Didrik Eide";
  const pts = (c.points != null) ? c.points : 320;
  const mal = (c.mal != null) ? c.mal : 6;
  const assist = (c.assist != null) ? c.assist : 3;
  const fromLvl = from.lvlId || CMU_LVLID[from.metal] || "supporter";
  const toLvl = to.lvlId || CMU_LVLID[to.metal] || "helt";
  const tName = (CMU_META[to.metal] || CMU_META.solv).name;
  const delta = to.rating - from.rating;
  const face = (metal, lvlId, ratingVal) => (PC
    ? <PC club={club} team={club} name={nm} lvlId={lvlId} metal={metal} rating={ratingVal} points={pts} mal={mal} assist={assist} form="up" />
    : null);
  return (
    <div className="cel-metalup cel-metalup--pc" data-flipped={flipped ? "1" : "0"}>
      <span className="cmu-glow" aria-hidden="true"></span>
      <div className={"cmu-card" + (flipped ? " flip" : "")}>
        <div className="cmu-face front">{face(from.metal, fromLvl, from.rating)}</div>
        <div className="cmu-face back">{face(to.metal, toLvl, n)}</div>
      </div>
      <span className={"cmu-delta" + (flipped ? " on" : "")}><Icon name="arrowUpRight" size={13} strokeWidth={2.7} />+{delta} STØ · {tName}</span>
    </div>
  );
}

/* ---- Full-screen celebration (welcome / level-up / rating-up / milestone / goal) ---- */
function CelebrationOverlay({ open, onClose, title, message, icon = "heart", gold, metal, team, shareMsg, tierAmount, rating, levelUp, carry, seasonBadges, onCard, cardLabel = "Se STØ-kortet", doneLabel = "Fortsett", toast }) {
  const [shareOpen, setShareOpen] = React.useState(false);
  React.useEffect(() => { if (open) { dgHaptic("big"); setShareOpen(false); } }, [open]);
  if (!open) return null;
  return (
    <div className="cel-overlay">
      <Confetti />
      {levelUp && <DelayedConfetti delay={850} count={95} duration={4600} />}
      <button className="cel-close" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
      {rating
        ? <CelRatingDial from={rating.from} to={rating.to} metal={rating.metal || metal || "solv"} />
        : levelUp
        ? <CelMetalUp from={levelUp.from} to={levelUp.to} run={open} club={team} card={levelUp.card} />
        : <div className={"cel-burst" + (metal ? " metal-" + metal : (gold ? " gold" : ""))}><Icon name={icon} size={42} fill={icon === "heart" || icon === "star"} /></div>}
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {carry && (
        <div className="cel-carry">
          {carry.animated
            ? <CarryoverAnim points={carry.points} metal={carry.metal || metal || "solv"} from={carry.from} to={carry.to} run={open} />
            : /* celebrate={false}: feiringsoverlegget ER allerede det gamifiserte
                 øyeblikket, med sin egen belønningsblokk. En pop oppå ville feire
                 samme hendelse to ganger og dekke overskriften. */
              <PointsReward points={carry.points} label={carry.label || "poeng inn i ny sesong"} run={open} celebrate={false} />}
          {carry.note && (
            <div className="cel-carry-note">
              <Icon name="shield" size={14} />
              <span>{carry.note}</span>
            </div>
          )}
        </div>
      )}
      {seasonBadges && seasonBadges.length > 0 && (
        <div className="cel-seasonbadges">
          <div className="csb-head"><span>🏅</span>{seasonBadges.length} sesongmerker låst inn i historikken</div>
          <div className="csb-chips">
            {seasonBadges.map((n, i) => <span key={i} className="csb-chip">{n}</span>)}
          </div>
        </div>
      )}
      <div className="cel-actions">
        {shareMsg && <ShareCard team={team} message={shareMsg} tierAmount={tierAmount} />}
        {shareMsg && <button className="ae-btn ae-btn--secondary dg-sharebtn" onClick={() => setShareOpen(true)} style={{ justifyContent: "center", gap: 8 }}><Icon name="share" size={17} />Del resultatet<span className="dg-share-reward">+20 poeng</span></button>}
        {onCard && <button className="ae-btn ae-btn--secondary" onClick={onCard} style={{ justifyContent: "center", gap: 8 }}><Icon name="shield" size={17} />{cardLabel}</button>}
        <button className="ae-btn ae-btn--primary" onClick={onClose} style={{ justifyContent: "center" }}>{doneLabel}</button>
      </div>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} team={team} message={shareMsg} points={20} onReward={() => toast && toast("+20 poeng — takk for delingen! 💜")} />
    </div>
  );
}

/* ---- Animated hourglass (SVG) ---- */
function Hourglass({ size = 18, fast, tone = "purple", spin = true }) {
  const col = tone === "red" ? "var(--ae-error)" : tone === "muted" ? "var(--ae-gray-400, #9890a8)" : "currentColor";
  const sand = tone === "red" ? "var(--ae-error)" : tone === "muted" ? "var(--ae-gray-300)" : "currentColor";
  return (
    <span className={"dg-hourglass" + (spin ? " spin" : "") + (fast ? " fast" : "")} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M6 3h12M6 21h12" stroke={col} strokeWidth="2" strokeLinecap="round" />
        <path d="M6 3c0 5 6 6 6 9 0-3 6-4 6-9M6 21c0-5 6-6 6-9 0 3 6 4 6 9" stroke={col} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path className="dg-hg-sand-top" d="M8.4 5.2h7.2C15 8 12 8.7 12 10.4 12 8.7 9 8 8.4 5.2Z" fill={sand} opacity="0.55" />
        <path d="M9 18.6c.6-2 2.2-2.6 3-2.6s2.4.6 3 2.6Z" fill={sand} opacity="0.85" />
        <line className="dg-hg-stream" x1="12" y1="11.4" x2="12" y2="14.6" stroke={sand} strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
      </svg>
    </span>
  );
}

/* ---- Campaign deadline state. Offsets from load time keep the demo
        states stable (active / last-day / expired) on every open. ---- */
const DG_LOAD = Date.now();
function campDeadline(c) {
  const hrs = (c && typeof c.hrsLeft === "number") ? c.hrsLeft : 24 * 30; // default: comfortably active
  return DG_LOAD + hrs * 3600 * 1000;
}
function campState(c) {
  const ms = campDeadline(c) - Date.now();
  const state = ms <= 0 ? "expired" : ms < 24 * 3600 * 1000 ? "last" : "active";
  return { ms, state };
}
const dgDateStr = (ms) => new Date(ms).toLocaleDateString("nb-NO", { day: "numeric", month: "long" });
function dgParts(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/* honest countdown — variant "chip" (card preview) or "panel" (detail) */
function CampaignCountdown({ campaign, variant = "chip", onTick }) {
  const [, force] = React.useReducer((x) => x + 1, 0);
  React.useEffect(() => { const id = setInterval(force, 1000); return () => clearInterval(id); }, []);
  const { ms, state } = campState(campaign);
  const p = dgParts(ms);
  const deadline = campDeadline(campaign);
  const urgent = state === "last", expired = state === "expired";

  if (variant === "chip") {
    const seg = (v, u, cls) => <span className={"seg" + (cls ? " " + cls : "")}><b>{v}</b><i>{u}</i></span>;
    let time;
    if (expired) time = <span className="seg"><b>Stengt</b></span>;
    else if (p.d >= 1) time = <React.Fragment>{seg(p.d, "d")}{seg(p.h, "t")}{seg(p.m, "m")}</React.Fragment>;
    else if (p.h >= 1) time = <React.Fragment>{seg(p.h, "t")}{seg(p.m, "m")}{seg(p.s, "s", "sec")}</React.Fragment>;
    else time = <React.Fragment>{seg(p.m, "m")}{seg(p.s, "s", "sec")}</React.Fragment>;
    return (
      <span className={"dg-cd-chip" + (urgent ? " urgent" : "") + (expired ? " expired" : "")}>
        {expired ? <Icon name="x" size={13} strokeWidth={2.6} /> : <Hourglass size={15} fast={urgent} spin />}
        <span className="cd-time">{time}</span>
        {!expired && <span className="lbl">igjen</span>}
      </span>
    );
  }

  // panel
  let big;
  if (expired) big = <React.Fragment>Stengt</React.Fragment>;
  else if (p.d >= 1) big = <React.Fragment>{p.d}<span className="unit">d</span> {p.h}<span className="unit">t</span> {p.m}<span className="unit">m</span></React.Fragment>;
  else if (p.h >= 1) big = <React.Fragment>{p.h}<span className="unit">t</span> {p.m}<span className="unit">m</span> {p.s}<span className="unit">s</span></React.Fragment>;
  else big = <React.Fragment>{p.m}<span className="unit">m</span> {String(p.s).padStart(2, "0")}<span className="unit">s</span></React.Fragment>;
  return (
    <div className={"dg-cd-panel" + (urgent ? " urgent" : "") + (expired ? " expired" : "")}>
      <span className="hg">{expired ? <Icon name="clock" size={22} /> : <Hourglass size={26} fast={urgent} />}</span>
      <div className="tx">
        <div className="lbl">{expired ? "Bestillingsfristen er ute" : urgent ? "Siste døgn — bestill nå" : "Tid igjen til bestillingsfrist"}</div>
        <div className="big">{big}</div>
        <div className="date">{expired ? "Stengte " + dgDateStr(deadline) : "Bestill innen " + dgDateStr(deadline)}</div>
      </div>
    </div>
  );
}

/* ---- Felles klubbmål — collective fundraising progress ---- */
function ClubGoalBar({ club, raised = 250000, goal = 300000, prevGoal = 200000, reached = false, onCelebrate }) {
  const short = (club && club.short) || (club && club.name) || "Klubben";
  const pct = Math.min(100, Math.round(((raised - prevGoal) / (goal - prevGoal)) * 100));
  const milestones = [
    { v: 100000, l: "100k" }, { v: 200000, l: "200k" }, { v: 300000, l: "300k" }, { v: 400000, l: "400k" },
  ];
  return (
    <button className="dg-clubgoal" onClick={onCelebrate} style={{ width: "100%", appearance: "none", border: 0, cursor: onCelebrate ? "pointer" : "default", textAlign: "left", font: "inherit" }}>
      <div className="cg-head">
        <span className="cg-ic"><Icon name="flag" size={19} /></span>
        <div className="cg-tx">
          <div className="cg-eyebrow">Felles klubbmål · {short}</div>
          <div className="cg-amt">{lbNok(raised)} kr <span>samlet i år</span></div>
        </div>
      </div>
      <div className="cg-bar"><span style={{ width: pct + "%" }}></span></div>
      <div className="cg-foot"><span>{pct}% mot neste mål</span><span><b>{lbNok(goal)} kr</b></span></div>
      <div className="cg-milestones">
        {milestones.map((m) => <span key={m.v} className={"cg-ms" + (raised >= m.v ? " hit" : "")}>{m.l}</span>)}
      </div>
    </button>
  );
}

Object.assign(window, {
  dgHaptic, Confetti, dgClubColors, ShareCard, CelRatingDial, CarryoverAnim, CelMetalUp, CelebrationOverlay, Hourglass,
  campDeadline, campState, dgDateStr, dgParts, CampaignCountdown, ClubGoalBar,
  dgBoxPoints, dgCartPoints, dgSubPoints, dgMemberPoints, DG_MEMBERSHIP_POINTS, dgReferPoints, useCountUp, PointsChip, PointsEarn, PointsReward,
});
