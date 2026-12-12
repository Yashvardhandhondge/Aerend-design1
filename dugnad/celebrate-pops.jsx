/* Reen Dugnad — feiringspopper: merke låst opp, ukeskamp/sesongmål nådd,
   form-endring. Bygger på poeng-poppens bevegelsesspråk (.dgpp) og gjenbruker
   dens keyframes, så de fire feiringene leser som ett vokabular.

   Fargene kommer fra --ae-purple-tokenene og --club-accent, som club-theme.js overstyrer
   per klubb — ingen Ærend-lilla her. Form-tilstandene får en tilstandsaksent
   (grønn/nøytral/oransje) OPPÅ klubbdesignet, ikke i stedet for det.

   Utløses globalt:
     window.dgUnlockBadge("Ildsjel", { sub: "…", sto: 6 })
     window.dgGoalReached({ kind: "weekly"|"season", title: "…", points: 30 })
     window.dgFormChanged("up"|"flat"|"down")
   Flere kall køes, så ukeskamp og sesongmål nådd samtidig spilles i rekkefølge
   i stedet for å overlappe. */

const DGCP_FORM = {
  up:   { tone: "up",   rot: 0,  title: "Du er i form! 🔥",     msg: "Du samler poeng raskere enn før — hold tempoet oppe.",       eyebrow: "Tempoet ditt har steget" },
  flat: { tone: "flat", rot: 45, title: "Formen din er stabil", msg: "Du holder jevnt tempo. Ett oppdrag løfter deg videre.",      eyebrow: "Tempoet ditt holder seg" },
  down: { tone: "down", rot: 90, title: "Formen din har falt",  msg: "Tempoet har roet seg — fullfør et oppdrag og kom tilbake ⚡", eyebrow: "Tempoet ditt har roet seg" },
};

/* Trone-erobringer i sesongen og kåringene ved sesongslutt. Sesongvariantene
   er samme oppbygning, men høytideligere: pokalplate, sesongstempel og mer
   konfetti — det er et sluttresultat, ikke en midlertidig ledelse. */
const DGCP_THRONE = {
  "tabelltopp":   { eyebrow: "Ny tabelltopp",     title: "Laget ditt er på topp! 🏆", msg: "Laget ditt leder klubbtabellen akkurat nå. Hold forspranget ut sesongen.", ic: "trophy", go: "tabell",  conf: 150 },
  "premiesone":   { eyebrow: "Premiesonen",       title: "Laget ditt er i premiesonen", msg: "Topp 3 ved sesongslutt gir premie. Dere er inne — nå gjelder det å bli der.", ic: "shield", go: "tabell", conf: 70, calm: true },
  "høyest STØ":   { eyebrow: "Ny trone",          title: "Du har klubbens høyeste STØ! 👑", msg: "Ingen i klubben har høyere STØ-rating enn deg akkurat nå.", ic: "shield", go: "value", conf: 150 },
  "toppscorer":   { eyebrow: "Ny toppscorer",     title: "Du er toppscorer! ⚽", msg: "Du har flest mål i klubben — flest kampanjekjøp denne sesongen.", ic: "box", go: "goals", conf: 150 },
  "assistkonge":  { eyebrow: "Ny assistkonge",    title: "Du er assistkonge! 🅰️", msg: "Du har flest assist i klubben — flest vervede venner.", ic: "share", go: "assists", conf: 150 },
  "tabellvinner": { season: true, title: "Laget ditt vant sesongen! 🏆", msg: "Laget ditt endte øverst på klubbtabellen. Det står i historiebøkene nå.", ic: "trophy", go: "tabell", conf: 230 },
  "sesongsølv":  { season: true, medal: "🥈", place: 2, title: "Laget ditt tok andreplassen! 🥈", msg: "Laget ditt endte i premiesonen. Sølv i klubbtabellen for sesongen.", ic: "shield", go: "tabell", conf: 190 },
  "sesongbronse": { season: true, medal: "🥉", place: 3, title: "Laget ditt tok tredjeplassen! 🥉", msg: "Laget ditt endte i premiesonen. Bronse i klubbtabellen for sesongen.", ic: "shield", go: "tabell", conf: 190 },
  "sesongtoppscorer":  { season: true, glyph: "⚽", title: "Du ble sesongens toppscorer! ⚽", msg: "Ingen i klubben kjøpte flere kampanjer enn deg denne sesongen.", ic: "box", go: "goals", conf: 230 },
  "sesongassistkonge": { season: true, glyph: "🅰️", title: "Du ble sesongens assistkonge! 🅰️", msg: "Ingen i klubben vervet flere enn deg denne sesongen.", ic: "share", go: "assists", conf: 230 },
  "sesongSTØ":         { season: true, glyph: "👑", title: "Du hadde sesongens høyeste STØ! 👑", msg: "Du avsluttet sesongen med klubbens høyeste STØ-rating.", ic: "shield", go: "value", conf: 230 },
};
const DGCP_GOLABEL = { tabell: "Se tabellen", goals: "Se toppscorer", assists: "Se assistkonge", value: "Se STØ-rangeringen" };

/* Metallgrensene — samme kilde som STØ-kortet, med lokal reserve i tilfelle
   player-card.jsx ikke er lastet ennå. */
const DGCP_MIN = { bronse: 40, solv: 84, gull: 93, platina: 99 };
const DGCP_METALS = ["bronse", "solv", "gull", "platina"];
const DGCP_MLABEL = { bronse: "Bronse", solv: "Sølv", gull: "Gull", platina: "Platina" };
function DgcpRoll({ value, pad }) {
  const s = String(value).padStart(pad, "0").split("");
  return (
    <span className="dgcp-roll">
      <span className="dgcp-sr">{value}</span>
      {s.map((d, i) => (
        <span className="d" key={i} aria-hidden="true">
          {/* Kolonnen med 0–9 skyves oppover til riktig siffer står i vinduet. */}
          <i style={{ transform: "translateY(" + (-Number(d) * 10) + "%)", transitionDelay: (i * 90) + "ms" }}>
            {Array.from({ length: 10 }).map((_, n) => <em key={n}>{n}</em>)}
          </i>
        </span>
      ))}
    </span>
  );
}

const dgcpMetal = (r) => (typeof dgMetalForRating === "function" ? dgMetalForRating(r) : (r >= 99 ? "platina" : r >= 93 ? "gull" : r >= 84 ? "solv" : "bronse"));

function DgCelebratePops({ onBadges, onMissions, onForm, onLeaderboard, onRecap, onCard, onCampaign, onShareCampaign, season = "25/26" }) {
  const [queue, setQueue] = React.useState([]);
  const [cur, setCur] = React.useState(null);
  const [phase, setPhase] = React.useState("in");
  /* Porten (betaling/onboarding) endres av verten — tikk for å prøve køen på nytt. */
  const [gate, gateTick] = React.useReducer((x) => x + 1, 0);
  React.useEffect(() => { window.addEventListener("dg:popgate", gateTick); return () => window.removeEventListener("dg:popgate", gateTick); }, []);

  React.useEffect(() => {
    const push = (p) => setQueue((q) => [...q, { ...p, id: Math.random() }]);
    const off = (k) => window.DG_ANIM && window.DG_ANIM[k] === false;
    /* T16 — ny kampanje er live. Server-bekreftet hendelse; fyrer én gang per
       kampanje per bruker (force = demo-avspilling). Plasseres på kampanje-/
       oppdragsnivå: bak troner i køen, foran resten. */
    window.dgCampaignLive = (camp, o) => {
      const S = window.DG_SHARE;
      if (!camp || !S || !S.cfg().enabled || off("campaign")) return;
      const first = S.markLiveSeen(camp.id);
      if (!first && !(o && o.force)) return;
      if (first) window.dispatchEvent(new CustomEvent("dg:notif", { detail: {
        id: "sh-live-" + camp.id, cat: "kampanje", ic: "box", t: S.t("notifCampTitle"),
        s: S.t("notifCampBody", { lag: camp.team, kampanje: camp.title }), when: "nå", day: "I dag", unread: true, go: "campaign", campId: camp.id } }));
      setQueue((q) => {
        let at = 0; q.forEach((x, i) => { if (x.kind === "throne") at = i + 1; });
        const next = q.slice(); next.splice(at, 0, { kind: "campaign", camp: camp, id: Math.random() }); return next;
      });
    };
    window.dgUnlockBadge = (name, o) => { if (off("badge")) return; push({ kind: "badge", name: name, ...(o || {}) }); };
    window.dgGoalReached = (o) => { if (off("goal")) return; push({ kind: "goal", ...(o || {}) }); };
    window.dgFormChanged = (state, o) => { if (off("form")) return; push({ kind: "form", state: state || "up", ...(o || {}) }); };
    /* STØ-ratingen har steget: window.dgRatingUp(50, 56, { reason: "…" }) */
    window.dgRatingUp = (from, to, o) => {
      if (off("rating")) return;
      const f = Math.max(0, Math.round(from || 0)), t = Math.round(to || 0);
      if (t <= f) return;
      push({ kind: "rating", from: f, to: t, ...(o || {}) });
    };

    /* Poeng er den eneste veien ratingen stiger, så vi henger på tildelingen i
       stedet for å kreve at hvert kjøpssted husker å kalle dgRatingUp.
       Grunntallet er «meg» i leaderboarden (320 poeng), som er det STØ-kortet
       viser. */
    const onPoints = (e) => {
      const add = (e.detail || {}).points || 0;
      if (add <= 0 || typeof dgRatingForPts !== "function") return;
      const before = window.__dgPointsTotal == null ? 320 : window.__dgPointsTotal;
      const after = before + add;
      window.__dgPointsTotal = after;
      const r0 = Math.round(dgRatingForPts(before)), r1 = Math.round(dgRatingForPts(after));
      if (r1 <= r0) return;
      /* Etter poeng-poppen: den holder scenen i 4,2 s pluss utgang. */
      setTimeout(() => window.dgRatingUp && window.dgRatingUp(r0, r1, { reason: (e.detail || {}).reason }), 5100);
    };
    window.addEventListener("dg:points", onPoints);
    window.dgThrone = (id, o) => {
      const cfg = DGCP_THRONE[id]; if (!cfg) return;
      /* Sesongkåringene eier hele skjermen (DgTransitions) — de er et
         sluttresultat, ikke en beskjed oppå appen. */
      if (cfg.season) { if (window.dgSeasonFinal) window.dgSeasonFinal(id, (o || {}).done); return; }
      if (off("throne")) return;
      push({ kind: "throne", cfg: cfg, ...(o || {}) });
    };
    return () => window.removeEventListener("dg:points", onPoints);
  }, []);

  /* Klatringen: fra gammel til ny rating i ÉN overgang, ikke en rAF-løkke.
     Sifrene, buen og båndet flytter seg alle på samme signal, så bevegelsen er
     én sammenhengende stigning i stedet for seks små hopp. */
  const [grown, setGrown] = React.useState(false);
  React.useEffect(() => {
    if (!cur || cur.kind !== "rating") { setGrown(false); return; }
    setGrown(false);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setGrown(true), reduce ? 0 : 520);
    return () => clearTimeout(t);
  }, [cur]);

  /* Verten holder andre modaler (gjennomgangen) unna mens en kampanje-pop vises. */
  React.useEffect(() => {
    const on = !!(cur && cur.kind === "campaign");
    if (window.__dgPopActive !== on) { window.__dgPopActive = on; window.dispatchEvent(new CustomEvent("dg:popactive", { detail: on })); }
  }, [cur]);

  React.useEffect(() => {
    if (cur || !queue.length) return;
    if (queue[0].kind === "campaign" && window.__dgPopHold) return;
    setCur(queue[0]); setQueue((q) => q.slice(1)); setPhase("in");
    if (typeof dgHaptic === "function") dgHaptic("big");
  }, [queue, cur, gate]);

  /* Ingen auto-lukking: disse har en handling, og en feiring som forsvinner av
     seg selv tar knappen med seg. Poeng-poppen har ingen handling og lukkes
     derfor selv — det er forskjellen. */
  React.useEffect(() => {
    if (phase !== "out") return;
    const t = setTimeout(() => { setCur(null); setPhase("in"); }, 680);
    return () => clearTimeout(t);
  }, [phase]);

  if (!cur) return null;
  const close = () => setPhase("out");
  const act = (fn) => { setPhase("out"); if (fn) setTimeout(fn, 560); };

  let variant = cur.kind, body = null, cta = null;
  if (cur.kind === "badge") {
    body = (
      <React.Fragment>
        <div className="dgcp-emblem">
          <span className="glow" aria-hidden="true"></span>
          <span className="spark" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => <i key={i} style={{ "--r": (i * 45) + "deg" }}></i>)}
          </span>
          <span className="disc">
            {typeof BadgeEmblem !== "undefined"
              ? <BadgeEmblem icon={cur.icon || "shield"} tone={cur.tone || "gold"} size={78} />
              : <Icon name={cur.icon || "shield"} size={34} fill />}
            <span className="sheen" aria-hidden="true"></span>
          </span>
        </div>
        <div className="dgcp-eyebrow">Nytt merke låst opp</div>
        <div className="dgcp-title">{cur.name || "Nytt merke"}</div>
        {cur.sub && <div className="dgcp-msg">{cur.sub}</div>}
        {cur.sto ? <div className="dgcp-chips"><span className="chip"><Icon name="shield" size={12} fill />+{cur.sto} STØ</span></div> : null}
      </React.Fragment>
    );
    cta = <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => act(onBadges)}>Se merket</button>;
  } else if (cur.kind === "goal") {
    const season = cur.kind === "goal" && cur.type === "season";
    body = (
      <React.Fragment>
        <div className="dgcp-orb">
          <span className="ring" aria-hidden="true"></span>
          <span className="disc"><Icon name={season ? "trophy" : "flag"} size={32} /></span>
        </div>
        <div className="dgcp-eyebrow">{season ? "Sesongmål nådd!" : "Ukeskamp fullført!"}</div>
        <div className="dgcp-title">{cur.title || (season ? "Sesongmål" : "Ukeskamp")}</div>
        {cur.sub && <div className="dgcp-msg">{cur.sub}</div>}
        <div className="dgcp-bar"><span></span></div>
        <div className="dgcp-chips">
          {cur.points ? <span className="chip"><Icon name="star" size={12} fill />+{cur.points} poeng</span> : null}
          {cur.badge ? <span className="chip"><Icon name="shield" size={12} fill />{cur.badge}</span> : null}
        </div>
      </React.Fragment>
    );
    cta = <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => act(onMissions)}>Se oppdrag</button>;
  } else if (cur.kind === "rating") {
    const metal = dgcpMetal(cur.to);
    const wasMetal = dgcpMetal(cur.from);
    const crossed = metal !== wasMetal;
    const mi = DGCP_METALS.indexOf(metal);
    const next = mi >= 0 && mi < DGCP_METALS.length - 1 ? DGCP_METALS[mi + 1] : null;
    const lo = DGCP_MIN[metal] || 0, hi = next ? DGCP_MIN[next] : 100;
    /* Båndet starter der den gamle ratingen sto — også når den lå i forrige
       metallbånd, som da leses som «helt fra bunnen av det nye». */
    const pctOf = (v) => next ? Math.max(0, Math.min(100, ((v - lo) / Math.max(1, hi - lo)) * 100)) : 100;
    const pct = grown ? pctOf(cur.to) : pctOf(cur.from);
    const shown = grown ? cur.to : cur.from;
    variant = "rating m-" + metal + (crossed ? " crossed" : "") + (grown ? " grown" : "");
    body = (
      <React.Fragment>
        <div className="dgcp-sto">
          <span className="glow" aria-hidden="true"></span>
          {/* Trinnene stiger bak skiven: ratingen klatrer, den skifter ikke bare tall. */}
          <span className="steps" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => <i key={i} style={{ "--i": i }}></i>)}
          </span>
          <span className="disc">
            <span className="arc" style={{ "--p": pct / 100 }} aria-hidden="true"></span>
            <span className="num"><DgcpRoll value={shown} pad={String(cur.to).length} /></span>
            <span className="lbl">STØ</span>
            <span className="sheen" aria-hidden="true"></span>
          </span>
          {/* Den gamle ratingen stiger og forsvinner — den er forbi. */}
          <span className="was" aria-hidden="true">{cur.from}</span>
          {/* Piler som stiger langs kanten mens tallet ruller — retningen skal
              være tydelig før tallet er ferdig. */}
          <span className="lift" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, i) => <i key={i} style={{ "--i": i }}></i>)}
          </span>
          <span className="delta"><Icon name="arrowUpRight" size={12} strokeWidth={3} />+{cur.to - cur.from}</span>
        </div>
        <div className="dgcp-eyebrow">{crossed ? "Nytt metallnivå: " + (DGCP_MLABEL[metal] || metal) : "STØ-ratingen din steg"}</div>
        <div className="dgcp-title">{cur.from} → {cur.to} STØ</div>
        <div className="dgcp-msg">{cur.reason || "Handlingene dine denne uken løftet ratingen din."}</div>
        <div className="dgcp-stobar">
          <i className="fill" style={{ width: pct + "%" }}></i>
        </div>
        <div className="dgcp-stonext">
          {next
            ? <React.Fragment><b>{Math.max(0, hi - cur.to)} STØ</b> igjen til {DGCP_MLABEL[next]}</React.Fragment>
            : <React.Fragment>Du er på <b>høyeste metallnivå</b></React.Fragment>}
        </div>
      </React.Fragment>
    );
    cta = <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => act(onCard || onLeaderboard && (() => onLeaderboard("value")))}>Se STØ-kortet</button>;
  } else if (cur.kind === "throne") {
    const k = cur.cfg;
    variant = "throne" + (k.season ? " dgcp-throne--season" : "") + (k.calm ? " dgcp-throne--calm" : "") + (k.place ? " dgcp-throne--p" + k.place : "");
    body = (
      <React.Fragment>
        <div className={"dgcp-crown" + (k.season ? " season" : "")}>
          <span className="beam" aria-hidden="true"></span>
          <span className="ring" aria-hidden="true"></span>
          <span className="disc">{k.medal ? <span className="medal">{k.medal}</span> : <Icon name={k.ic} size={k.season ? 36 : 32} />}</span>
          {k.season && <span className="laurel" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => <i key={i} style={{ "--r": (i * 30) + "deg" }}></i>)}
          </span>}
        </div>
        {k.season
          ? <div className="dgcp-stamp">Sesong {season} · endelig</div>
          : <div className="dgcp-eyebrow">{k.eyebrow}</div>}
        <div className="dgcp-title">{k.title}</div>
        {k.msg && <div className="dgcp-msg">{k.msg}</div>}
      </React.Fragment>
    );
    cta = (
      <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }}
        onClick={() => act(k.season ? onRecap : (onLeaderboard ? () => onLeaderboard(k.go) : null))}>
        {k.season ? "Se sesongoppsummeringen" : (DGCP_GOLABEL[k.go] || "Se tabellen")}
      </button>
    );
  } else if (cur.kind === "campaign") {
    const S = window.DG_SHARE, c = cur.camp;
    const link = S.linkFor(c);
    body = (
      <React.Fragment>
        <div className="dgcp-live">
          <span className="glow" aria-hidden="true"></span>
          <span className="frame">
            <image-slot id={"mkslot-" + c.id + "-hero"} shape="rect" placeholder=""></image-slot>
            <span className="shade" aria-hidden="true"></span>
            <span className="crest">{typeof MkCrest !== "undefined" ? <MkCrest c={c} size={30} /> : null}</span>
            <span className="live"><i></i>Live</span>
            <span className="nm">{c.title}</span>
            <span className="sheen" aria-hidden="true"></span>
          </span>
          <span className="link"><Icon name="link" size={12} strokeWidth={2.6} />{link.url}</span>
        </div>
        <div className="dgcp-eyebrow">{c.club} · {c.team}</div>
        <div className="dgcp-title">{S.t("popTitle")}</div>
        <div className="dgcp-msg">{S.t("popBody")}</div>
        <div className="dgcp-livesub"><Icon name="star" size={12} fill />{S.t("popSub")}</div>
      </React.Fragment>
    );
    cta = (
      <React.Fragment>
        <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => act(onCampaign ? () => onCampaign(c) : null)}>Se kampanjen</button>
        <button className="ae-btn ae-btn--secondary dgcp-alt" style={{ justifyContent: "center" }} onClick={() => act(onShareCampaign ? () => onShareCampaign(c) : null)}><Icon name="share" size={16} />Del linken</button>
      </React.Fragment>
    );
  } else {
    const f = DGCP_FORM[cur.state] || DGCP_FORM.up;
    variant = "form dgcp-form--" + f.tone;
    body = (
      <React.Fragment>
        <div className="dgcp-orb dgcp-orb--form">
          <span className="trail" aria-hidden="true"></span>
          <span className="disc"><Icon name="arrowUpRight" size={30} style={{ transform: "rotate(" + f.rot + "deg)" }} /></span>
        </div>
        <div className="dgcp-eyebrow">{f.eyebrow}</div>
        <div className="dgcp-title">{f.title}</div>
        <div className="dgcp-msg">{f.msg}</div>
      </React.Fragment>
    );
    cta = <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => act(onForm)}>Se formen din</button>;
  }

  return (
    <div className={"dgcp " + phase} onClick={close} role="status" aria-live="polite">
      {/* Konfettien ligger på bakteppet, ikke i kortet: lerretet måler forelderen,
          og inne i kortet ble den 288 px bred. */}
      {cur.kind !== "form" && phase === "in" && typeof Confetti !== "undefined" &&
        <Confetti count={(cur.cfg && cur.cfg.conf) || 110} duration={cur.cfg && cur.cfg.season ? 8600 : 6800}
          colors={typeof dgClubColors === "function" ? dgClubColors() : null} />}
      <div className={"dgcp-card dgcp-" + variant} onClick={(e) => e.stopPropagation()}>
        <button className="dgpp-x" onClick={close} aria-label="Lukk"><Icon name="x" size={18} /></button>
        {body}
        <div className="dgcp-cta">{cta}</div>
        <span className="dgpp-confetti" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => <i key={i} className={"c" + (i % 4)} style={{ "--i": i }}></i>)}
        </span>
      </div>
    </div>
  );
}

/* Lagvalg-overgangen (13) og velkomsten i klubben (14). Ikke pop-ups: de er
   overganger som fører brukeren videre, så de har ingen CTA og går selv videre
   når sekvensen er ferdig — eller ved trykk, for den som har sett den før.

   Callbacken sendes med ved utløsning i stedet for som prop, så verten kan
   bestemme hvor sekvensen fører hen på stedet:
     window.dgClubWelcome(club, () => go("clubhome"))
     window.dgTeamPicked(teamName, () => go("leaderboard")) */
function DgTransitions({ onRecap, onLeaderboard, season = "25/26" }) {
  const [seq, setSeq] = React.useState(null);
  const [out, setOut] = React.useState(false);
  const doneRef = React.useRef(null);
  /* Token per sekvens, så en avgang ikke rydder bort sekvensen som kom etter. */
  const tokenRef = React.useRef(0);

  React.useEffect(() => {
    const off = (k) => window.DG_ANIM && window.DG_ANIM[k] === false;
    const start = (kind, data, done, key) => {
      if (off(key)) { if (done) done(); return; }
      doneRef.current = done || null;
      tokenRef.current += 1;
      setOut(false); setSeq({ kind: kind, ...data });
      if (typeof dgHaptic === "function") dgHaptic("big");
    };
    window.dgClubWelcome = (club, done) => start("welcome", { club: club }, done, "welcome");
    window.dgSeasonFinal = (id, done) => {
      const cfg = DGCP_THRONE[id]; if (!cfg || !cfg.season) return;
      start("final", { cfg: cfg }, done, "season");
    };
    window.dgTeamPicked = (team, done, o) => {
      const nm = team || "";
      let hash = 0; for (let i = 0; i < nm.length; i++) hash = (hash * 31 + nm.charCodeAt(i)) >>> 0;
      start("team", { team: team, number: 2 + (hash % 28), ...(o || {}) }, done, "team");
    };
  }, []);

  const finish = React.useCallback(() => {
    const mine = tokenRef.current;
    setOut(true);
    setTimeout(() => {
      /* Er en ny sekvens startet i mellomtiden, eier den scenen — ikke rydd den bort. */
      if (tokenRef.current !== mine) return;
      const d = doneRef.current; doneRef.current = null;
      setSeq(null); setOut(false); if (d) d();
    }, 580);
  }, []);

  React.useEffect(() => {
    if (!seq || out) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* Kåringene har CTA og X, så de venter på brukeren. Overgangene fører
       videre selv. */
    if (seq.kind === "final") return;
    const t = setTimeout(finish, reduce ? 700 : (seq.kind === "welcome" ? 3600 : 2900));
    return () => clearTimeout(t);
  }, [seq, out, finish]);

  if (!seq) return null;
  const club = seq.club || window.__dgClub || {};
  const logo = club.logo || null;
  const init = club.init || ((club.name || "K").trim()[0]);

  const k = seq.cfg || null;
  const individual = !!(k && !k.place && k.go !== "tabell");

  return (
    <div className={"dgseq dgseq--" + seq.kind + (k && k.place ? " dgseq--p" + k.place : "") + (out ? " out" : " in")}
      onClick={finish} role="status" aria-live="polite">
      {typeof Confetti !== "undefined" && !out &&
        <Confetti count={seq.kind === "final" ? 210 : seq.kind === "welcome" ? 130 : 90}
          duration={seq.kind === "final" ? 9600 : 7200}
          colors={typeof dgClubColors === "function" ? dgClubColors() : null} />}
      <div className="dgseq-in" onClick={seq.kind === "final" ? (e) => e.stopPropagation() : undefined}>
        {seq.kind === "final" ? (
          <React.Fragment>
            <button className="dgseq-x" onClick={finish} aria-label="Lukk"><Icon name="x" size={19} /></button>
            {/* Lysstrålene roterer bak hele scenen — sesongslutt er den ene
                gangen feiringen får ta hele rommet. */}
            <span className="dgseq-rays" aria-hidden="true"></span>
            {individual
              ? <span className="dgseq-finalcard">
                  {typeof PlayerCard !== "undefined"
                    ? <PlayerCard team={window.__dgTeamObj || null} club={club} seasonStamp={season} frozen />
                    : null}
                  <span className="ribbon" aria-hidden="true">{k.glyph || k.medal || "🏆"}</span>
                </span>
              : <span className={"dgseq-cup" + (k.place ? " p" + k.place : "")}>
                  <span className="laurel" aria-hidden="true">
                    {Array.from({ length: 14 }).map((_, i) => <i key={i} style={{ "--r": (i * 25.7) + "deg" }}></i>)}
                  </span>
                  <span className="disc">{k.medal ? <span className="medal">{k.medal}</span> : <Icon name="trophy" size={44} />}</span>
                </span>}
            <div className="dgseq-stamp">Sesong {season} · endelig</div>
            <div className="dgseq-name">{k.title}</div>
            <div className="dgseq-sub">{k.msg}</div>
            <div className="dgseq-cta">
              <button className="ae-btn ae-btn--primary" onClick={() => { const go = onRecap; finish(); if (go) setTimeout(go, 540); }}>Se sesongoppsummeringen</button>
              {onLeaderboard && <button className="dgseq-alt" onClick={() => { const go = () => onLeaderboard(k.go); finish(); setTimeout(go, 540); }}>{DGCP_GOLABEL[k.go] || "Se tabellen"}</button>}
            </div>
          </React.Fragment>
        ) : seq.kind === "welcome" ? (
          <React.Fragment>
            <div className="dgseq-contract-card">
              <span className="beam" aria-hidden="true"></span>
              <span className="card">
                <span className="band" aria-hidden="true"></span>
                <span className="hd"><b>Spillerkontrakt</b><i>{seq.season || "25/26"}</i></span>
                <span className="crest">{logo ? <img src={logo} alt="" /> : <b>{init}</b>}</span>
                <span className="cname">{club.name || "Klubben din"}</span>
                <span className="rows">
                  <span className="r"><em>Spiller</em><b>{seq.player || "Didrik Eide"}</b></span>
                  <span className="r"><em>Rolle</em><b>Støttespiller</b></span>
                </span>
                {/* Signaturen skrives foran brukeren — kontrakten inngås nå, den er
                    ikke ferdig utfylt når kortet kommer inn. SVG og ikke en CSS-bue:
                    en strek med retningsendringer leser som håndskrift. */}
                <span className="sig">
                  <svg viewBox="0 0 124 34" aria-hidden="true">
                    <path d="M3 27C9 11 15 5 19 12c4 7-2 13 2 16 5 3 12-9 18-18 4-6 8-2 6 6-2 7-6 11 0 11 8 0 17-8 30-15 9-5 15-2 21 5" />
                    <path className="flick" d="M92 8c8-3 15-1 20 4" />
                  </svg>
                  <i className="ln" aria-hidden="true"></i>
                </span>
                <span className="sigl">Signert av deg</span>
                <span className="sweep" aria-hidden="true"></span>
              </span>
              <span className="stamp" aria-hidden="true">Signert</span>
            </div>
            <div className="dgseq-kicker">Velkommen i klubben</div>
            <div className="dgseq-name">{club.name || "Klubben din"}</div>
            <div className="dgseq-sub">Klubben vil vokse seg stor med en spiller som deg på laget</div>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <div className="dgseq-sign">
              <span className="beam" aria-hidden="true"></span>
              <span className="cardwrap">
                {typeof PlayerCard !== "undefined"
                  ? <PlayerCard team={seq.teamObj || null} club={club} seasonStamp="25/26" />
                  : <span className="plate"><span className="num">{seq.number}</span></span>}
                <span className="sweep" aria-hidden="true"></span>
              </span>
              <span className="stamp" aria-hidden="true">Signert</span>
            </div>
            <div className="dgseq-kicker">Du er hentet av</div>
            <div className="dgseq-name">{seq.team || "Laget ditt"}</div>
            <div className="dgseq-sub">Fra nå av spiller du for dette laget — poengene dine løfter dem på tabellen</div>
            <div className="dgseq-contract"><Icon name="check" size={12} strokeWidth={3} />Kontrakt bekreftet · sesong 25/26</div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { DgCelebratePops, DgTransitions, DGCP_FORM, DGCP_THRONE });
