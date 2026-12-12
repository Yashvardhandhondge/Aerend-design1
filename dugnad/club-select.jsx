/* Ærend Dugnad — «Min klubb» add-on.
   New components layered on top of the existing customer-dugnad prototype:
     · ClubSheet      — reusable "Velg klubb" bottom sheet (search + all clubs)
     · ClubOnboarding — post-login flow: velg klubb → medlemsnummer (valgfritt)
     · DGClubHome     — dedicated home for the chosen club (never mixed)
     · MinKlubbRow    — slim row under the search field
     · MemberSheet    — add / edit medlemsnummer for the chosen club
   Everything reuses the .dg-* / .ae-* / .h-* / .mk-* token system already in
   colors_and_type.css + dugnad.css. Nothing here invents a colour. */

/* ---- Full club directory. The 6 "active" TEAMS plus the wider Bergen list
   so the search actually filters. Crest colours are existing tokens only. ---- */
const EXTRA_CLUBS = [
  { id: "aasane",   name: "Åsane Fotball",   short: "Åsane",   init: "Å",  crest: "var(--ae-error)",      area: "Åsane",        stores: 4, raised: "44 100" },
  { id: "lovham",   name: "Løv-Ham",         short: "Løv-Ham", init: "LH", crest: "var(--ae-purple-600)", area: "Fyllingsdalen",stores: 2, raised: "9 870" },
  { id: "sandviken",name: "Sandviken IL",    short: "Sandviken",init: "S", crest: "var(--ae-midnight)",   area: "Sandviken",    stores: 3, raised: "16 420" },
  { id: "tertnes",  name: "Tertnes IL",      short: "Tertnes", init: "T",  crest: "var(--ae-success)",    area: "Tertnes",      stores: 2, raised: "11 250" },
  { id: "lyngbo",   name: "Lyngbø SK",       short: "Lyngbø",  init: "L",  crest: "var(--ae-purple-700)", area: "Laksevåg",     stores: 2, raised: "7 640" },
  { id: "baune",    name: "Baune SK",        short: "Baune",   init: "BA", crest: "var(--ae-warning)",    area: "Loddefjord",   stores: 1, raised: "4 980" },
  { id: "smoras",   name: "Smørås IL",       short: "Smørås",  init: "SM", crest: "var(--ae-purple-500)", area: "Rådal",        stores: 3, raised: "21 300" },
  { id: "varegg",   name: "Varegg Fotball",  short: "Varegg",  init: "V",  crest: "var(--ae-error)",      area: "Sandviken",    stores: 2, raised: "13 110" },
  { id: "nymark",   name: "Nymark IL",       short: "Nymark",  init: "NY", crest: "var(--ae-midnight)",   area: "Landås",       stores: 2, raised: "10 050" },
  { id: "saedalen", name: "Sædalen IL",      short: "Sædalen", init: "SÆ", crest: "var(--ae-midnight)",   logo: "dugnad/assets/saedalen.png", area: "Sædalen", stores: 7, raised: "18 600" },
];
/* Sædalen vises rett over Fana Fotball i klubbvelgeren; resten følger etter. */
const ALL_CLUBS = (() => {
  const sae = EXTRA_CLUBS.find((c) => c.id === "saedalen");
  const rest = EXTRA_CLUBS.filter((c) => c.id !== "saedalen");
  return sae ? [sae, ...TEAMS, ...rest] : [...TEAMS, ...EXTRA_CLUBS];
})();

/* Shared sponsor pool — "Bergen stores that give a share back to your club".
   Same shops used on the existing Lagside, so taps route to the real screens. */
const CLUB_SPONSORS = [
  { nm: "McDonalds Laguneveien", meta: "Burger · 15–25 min", accent: "red",    deal: "Big Mac 2 for 1",   logo: "dugnad/assets/mcdonalds.png", screen: "store" },
  { nm: "Intersport Lagunen",    meta: "Sport & klær · 1–2 t", accent: "purple", deal: "−20 % fotballsko", logo: "dugnad/assets/intersport.png", screen: "sportstore" },
  { nm: "iSushi",                meta: "Sushi · 30–40 min", accent: "green",  deal: "Gratis edamame",   logo: "dugnad/assets/isushi.png", dark: true },
  { nm: "Egon",                  meta: "Familie · 35–45 min", accent: "amber",  deal: "Barn spiser gratis", logo: "dugnad/assets/egon.png", dark: true },
  { nm: "Lagunen Storsenter",    meta: "Kjøpesenter · 1–2 t", accent: "purple", ic: "bag" },
];

/* Per-club sponsor lists (fall back to the shared pool). */
const CLUB_SPONSORS_BY = {
  saedalen: [
    { nm: "REMA 1000 Nattland",  meta: "Dagligvare · 10–20 min", accent: "red",    deal: "Fast lav pris",       ic: "bag" },
    { nm: "Peppes Pizza",         meta: "Pizza · 25–35 min",      accent: "red",    deal: "2 for 1 tirsdager",   ic: "store" },
    { nm: "Burger King Nattland", meta: "Burger · 15–25 min",     accent: "amber",  deal: "Whopper-meny",        ic: "store" },
    { nm: "Kolonial",             meta: "Matlevering · 1–2 t",    accent: "green",  deal: "Gratis frakt",        ic: "bag" },
    { nm: "Torshov Sport",        meta: "Sport & klær · 1–2 t",   accent: "purple", deal: "−20 % på fotballsko", ic: "boot", screen: "sportstore" },
    { nm: "Nike",                 meta: "Sport · 1–2 t",          accent: "purple", deal: "Klubbpris draktsett", ic: "boot" },
    { nm: "Oris Dental",          meta: "Tannlege · Sædalen",     accent: "purple", ic: "heart" },
  ],
};
const sponsorsFor = (club) => (club && CLUB_SPONSORS_BY[club.id]) || CLUB_SPONSORS;

/* campaign for a club, if one is live */
const campaignFor = (club) => (window.MK_CAMPAIGNS || []).find((c) => c.club === club.name) || null;
/* every live campaign for a club */
const campaignsFor = (club) => (window.MK_CAMPAIGNS || []).filter((c) => c.club === club.name);

/* ============ Låst modul — vist før klubbvalg ============
   Innholdet gjøres uskarpt og utilgjengelig for tastatur og mus, og et lag over
   fanger trykket og fører til klubbvalget. Modulen blir stående så brukeren ser
   HVA som venter; den utgir seg bare ikke for å være noe brukeren har. */
/* Bygger etiketten og handlingen for en låst modul ut fra HVA som mangler.
   Samlet her og ikke per modul: to mangler × åtte moduler ville blitt seksten
   strenger som drifter fra hverandre. */
function dgGate({ noClub, noAccount, onSwitch, onCreateAccount }, tail) {
  if (noClub) return { locked: true, label: "Velg klubb for å " + tail, onUnlock: onSwitch };
  if (noAccount) return { locked: true, label: "Opprett konto for å " + tail, onUnlock: onCreateAccount };
  return { locked: false };
}

function DgLocked({ locked, onUnlock, label, children }) {
  if (!locked) return children;
  return (
    <div className="dg-locked">
      {/* inert + aria-hidden: uten det kan innholdet nås med tab, og en
          skjermleser ville lest opp en poengsum brukeren ikke har. */}
      <div className="dg-locked-in" aria-hidden="true">{children}</div>
      <button className="dg-locked-veil" onClick={onUnlock}>
        <span className="pill"><Icon name="lock" size={13} />{label}</span>
      </button>
    </div>
  );
}

/* ============ Slim "Min klubb" row (sits under the search field) ============ */
function MinKlubbRow({ club, onClick }) {
  const { t } = useLang();
  return (
    <button className={"dg-myklubb" + (club ? "" : " empty")} onClick={onClick}>
      <span className="lead">
        {club ? <Crest team={club} size={30} /> : <span className="ph"><Icon name="heart" size={15} fill /></span>}
      </span>
      <span className="tx">
        <span className="k">{t("club.mine")}</span>
        <span className="v">{club ? club.name : t("club.title")}</span>
      </span>
      <Icon name="chevDown" size={18} className="chev" />
    </button>
  );
}

/* ============ Reusable «Velg klubb» bottom sheet ============ */
function ClubSheet({ open, current, memberNo, onPick, onClose, onEditMember }) {
  const { t } = useLang();
  const [q, setQ] = React.useState("");
  /* Raden brukeren nettopp trykket — holder valget synlig mens arket lukkes. */
  const [picked, setPicked] = React.useState(null);
  const sheetRef = React.useRef(null);
  const choose = (c) => {
    if (picked) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { onPick(c); return; }
    setPicked(c.id);
    const ovl = sheetRef.current;
    /* Kvitteringen (dg-chk-pop, 340 ms) skal lande før lukkingen starter. */
    setTimeout(() => { if (ovl) ovl.classList.add("dg-sheet-closing"); }, 340);
    /* 340 + 300: onPick når dg-sheet-down og dg-ovl-out er ferdige. */
    setTimeout(() => { onPick(c); setPicked(null); }, 660);
  };
  const inputRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    setQ("");
    // Focus AFTER the sheet has slid up, and never let focus scroll the
    // background — autofocus on an element that starts at translateY(100%)
    // makes the browser lurch the screen behind the sheet into view.
    const t = setTimeout(() => inputRef.current && inputRef.current.focus({ preventScroll: true }), 360);
    return () => clearTimeout(t);
  }, [open]);
  if (!open) return null;
  const ql = q.trim().toLowerCase();
  const list = ALL_CLUBS.filter((c) => !ql || (c.name + " " + c.area).toLowerCase().includes(ql));
  return (
    <div className="dg-msheet-overlay" ref={sheetRef} onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>{current ? t("club.switch") : t("club.title")}</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
          {current && (
            <div className="dg-csheet-current">
              <Crest team={current} size={38} />
              <div className="tx">
                <div className="nm">{current.name}</div>
                <div className="s">{memberNo ? "Medlem #" + memberNo : "Støttespiller"}</div>
              </div>
            </div>
          )}
          <label className="dg-csheet-search">
            <Icon name="search" size={17} />
            <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk etter klubben din …" />
            {q && <button className="clr" onClick={() => setQ("")} aria-label="Tøm"><Icon name="x" size={14} /></button>}
          </label>
        </div>
        <div className="dg-csheet-list">
          {list.length === 0 && (
            <div className="dg-csheet-empty"><Icon name="search" size={22} /><p>Fant ingen klubb som matcher «{q}».</p></div>
          )}
          {list.map((c) => {
            const on = current && current.id === c.id;
            return (
              <button key={c.id} className={"dg-clubrow" + (on ? " on" : "") + (picked === c.id ? " picking" : "") + (picked && picked !== c.id ? " dimmed" : "")} onClick={() => choose(c)}>
                <Crest team={c} size={44} />
                <div className="tx">
                  <div className="nm">{c.name}</div>
                  <div className="meta"><Icon name="pin" size={11} />{c.area} · {c.stores} {c.stores === 1 ? t("club.store") : t("club.stores")}</div>
                </div>
                {(on || picked === c.id) ? <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span> : <Icon name="chevRight" size={18} className="go" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============ Add / edit medlemsnummer bottom sheet ============ */
function MemberSheet({ open, club, value, onSave, onClose }) {
  const [v, setV] = React.useState(value || "");
  React.useEffect(() => { if (open) setV(value || ""); }, [open, value]);
  if (!open || !club) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(e) => e.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <Crest team={club} size={40} />
          <div>
            <h2 style={{ margin: 0 }}>Medlem av {club.name}?</h2>
            <p>Skriv inn medlemsnummeret ditt for å låse opp rabattene dine hos klubbens sponsorer.</p>
          </div>
        </div>
        <div className="ae-field" style={{ marginTop: 6 }}>
          <label className="ae-flabel">Medlemsnummer {value ? "" : "(valgfritt)"}</label>
          <input className="ae-input" value={v} onChange={(e) => setV(e.target.value)} placeholder="f.eks. 10 4827" inputMode="numeric" />
        </div>
        <div className="dg-mem-acts">
          <button className="ae-btn ae-btn--primary" onClick={() => onSave(v.trim())} disabled={!v.trim()} style={{ opacity: v.trim() ? 1 : 0.55 }}>
            <Icon name="key" size={17} />{value ? "Lagre endring" : "Lås opp rabatter"}
          </button>
          {value
            ? <button className="ae-btn ae-btn--ghost" onClick={() => onSave("")}>Fjern medlemsnummer</button>
            : <button className="ae-btn ae-btn--ghost" onClick={onClose}>Ikke nå</button>}
        </div>
      </div>
    </div>
  );
}

/* ============ Onboarding — velg klubb → medlemsnummer (valgfritt) ============ */
function ClubOnboarding({ onComplete, onBrowse, onBack }) {
  const { t } = useLang();
  const [step, setStep] = React.useState(1);
  const [club, setClub] = React.useState(null);
  const [sheet, setSheet] = React.useState(false);
  const [member, setMember] = React.useState("");
  const [dir, setDir] = React.useState("fwd");

  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-onb" style={{ display: "flex", flexDirection: "column" }}>
        <button className="dg-onb-back" onClick={() => { if (step === 2) { setDir("back"); setStep(1); } else { onBack && onBack(); } }} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
        <div className="dg-onb-steps">
          <span className="dot on"></span>
        </div>

        {step === 1 ? (
          <div className={"dg-onb-body" + (dir === "back" ? " back" : "")} key="s1">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="heart" size={26} fill /></div>
              <h1>{t("club.title")}</h1>
              <p>{t("club.sub")}</p>
            </div>
            {club ? (
              <button className="dg-onb-picked" onClick={() => setSheet(true)}>
                <Crest team={club} size={46} />
                <div className="tx"><div className="nm">{club.name}</div><div className="s">{club.area} · {club.stores} {t("club.stores")}</div></div>
                <span className="chg">{t("common.change")}</span>
              </button>
            ) : (
              <button className="dg-onb-choose" onClick={() => setSheet(true)}>
                <span className="ic"><Icon name="search" size={19} /></span>
                <span className="lbl">{t("club.search")}</span>
                <Icon name="chevRight" size={18} />
              </button>
            )}
            <div className="dg-info" style={{ marginTop: 16 }}>
              <span className="ic"><Icon name="refresh" size={17} /></span>
              <p>{t("club.note")}</p>
            </div>
            <div style={{ marginTop: "auto", paddingTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              <button className="ae-btn ae-btn--primary" disabled={!club} onClick={() => onComplete(club, "")} style={{ opacity: club ? 1 : 0.55 }}>
                {t("common.next")}<Icon name="chevRight" size={18} />
              </button>
              <button className="dg-onb-skip" onClick={onBrowse}>{t("club.skip")}</button>
            </div>
          </div>
        ) : (
          <div className={"dg-onb-body" + (dir === "back" ? " back" : "")} key="s2">
            <div className="dg-onb-head">
              <div className="dg-onb-ic" style={{ overflow: "hidden", background: "#fff" }}><Crest team={club} size={58} /></div>
              <h1>Medlem av {club.name}?</h1>
              <p>Skriv inn medlemsnummeret ditt for å se rabattene dine hos klubbens sponsorer.</p>
            </div>
            <div className="ae-field">
              <label className="ae-flabel">Medlemsnummer (valgfritt)</label>
              <input className="ae-input" value={member} onChange={(e) => setMember(e.target.value)} placeholder="f.eks. 10 4827" inputMode="numeric" />
              <div className="dg-onb-hint"><Icon name="clock" size={13} />Du kan legge til medlemsnummeret når som helst.</div>
            </div>
            <div style={{ marginTop: "auto", paddingTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              <button className="ae-btn ae-btn--primary" disabled={!member.trim()} onClick={() => onComplete(club, member.trim())} style={{ opacity: member.trim() ? 1 : 0.55 }}>
                <Icon name="key" size={17} />Lås opp rabatter
              </button>
              <button className="dg-onb-skip strong" onClick={() => onComplete(club, "")}>Fortsett som støttespiller</button>
            </div>
          </div>
        )}
      </div>
      <div className="ae-home-indicator"></div>
      <ClubSheet open={sheet} current={club} onClose={() => setSheet(false)} onPick={(c) => { setClub(c); setSheet(false); }} />
    </React.Fragment>
  );
}

/* ============ Dedicated home — one club, never mixed ============ */
/* Kampanje-kort i «event»-format (bilde-banner + chip + tittel + pris/status),
   brukt i forsidens kampanje-karusell så alt får plass uten å scrolle. */
function DgCampMiniCard({ c, onOpen, showClub }) {
  const minPrice = Math.min.apply(null, c.boxes.map((b) => b.price));
  const expired = (typeof campState !== "undefined") && campState(c).state === "expired";
  return (
    <button className={"dg-evcard" + (expired ? " is-expired" : "")} onClick={() => onOpen(c)}>
      <div className="dg-evcard-banner" style={{ background: `linear-gradient(150deg, ${c.accent}, var(--ae-purple-700))` }}>
        <image-slot id={`mkslot-${c.id}-hero`} shape="rect" placeholder="Dra inn kampanjebilde"></image-slot>
        <span className="dg-evcard-grad"></span>
        {!expired && <span className="dg-evcard-timewrap"><CampaignCountdown campaign={c} variant="chip" /></span>}
        {expired && <span className="dg-evcard-time closed"><Icon name="x" size={12} strokeWidth={2.6} />Stengt</span>}
        <span className="dg-evcard-cat"><Icon name="shield" size={12} />{showClub ? c.club : c.team}</span>
      </div>
      <div className="dg-evcard-body">
        <div className="dg-evcard-ttl">{c.title}</div>
        <div className="dg-evcard-meta"><Icon name="box" size={13} /><span className="note">{c.note}</span><span className="dg-pts-pill"><Icon name="star" size={11} fill />+50 poeng</span></div>
        {!expired && typeof DgShareBadge !== "undefined" && <DgShareBadge inline />}
        <div className="dg-evcard-foot">
          <span className="price">fra <b>{minPrice} kr</b></span>
          <span className="stat">{c.goalPct} % av målet</span>
        </div>
      </div>
    </button>
  );
}

/* Kampanje-karusell — «centered peek» snap-karusell (JS-drevet translateX). */
function DgCampCarousel({ club, camps, onOpen, onSeeAll, crossClub }) {
  const { t } = useLang();
  const CARD = 230, GAP = 14, STEP = CARD + GAP; // 244
  const n = camps.length;
  const vpRef = React.useRef(null);
  const [idx, setIdx] = React.useState(0);
  const [vw, setVw] = React.useState(0);
  const dirRef = React.useRef(1);
  const playRef = React.useRef(null);
  const idleRef = React.useRef(null);
  const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.22,.61,.36,1)";

  React.useEffect(() => {
    const el = vpRef.current; if (!el) return;
    const measure = () => setVw(el.clientWidth);
    measure();
    let ro; if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(measure); ro.observe(el); }
    window.addEventListener("resize", measure);
    return () => { if (ro) ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const startAuto = React.useCallback(() => {
    if (reduce || n <= 1) return;
    clearInterval(playRef.current);
    playRef.current = setInterval(() => {
      setIdx((i) => {
        let next = i + dirRef.current;
        if (next >= n) { dirRef.current = -1; next = i - 1; }
        else if (next < 0) { dirRef.current = 1; next = i + 1; }
        return Math.max(0, Math.min(n - 1, next));
      });
    }, 5400);
  }, [n, reduce]);

  React.useEffect(() => { startAuto(); return () => { clearInterval(playRef.current); clearTimeout(idleRef.current); }; }, [startAuto]);

  const pause = () => { clearInterval(playRef.current); clearTimeout(idleRef.current); idleRef.current = setTimeout(startAuto, 9000); };
  const goTo = (i) => { const c = Math.max(0, Math.min(n - 1, i)); dirRef.current = c >= idx ? 1 : -1; setIdx(c); pause(); };

  if (!n) return null;
  const offset = vw ? (vw - CARD) / 2 - idx * STEP : 0;
  const atStart = idx === 0, atEnd = idx === n - 1;

  return (
    <div className="dg-pcar">
      <div className="dg-pcar-head">
        <span className="ttl">{crossClub ? "Aktive kampanjer" : "Kampanjer fra " + (club.short || club.name)}</span>
        <div className="acts">
          {onSeeAll && <button className="see" onClick={onSeeAll}>{t("common.seeAll")}</button>}
          {n > 1 && (
            <React.Fragment>
              <button className="arr" disabled={atStart} onClick={() => goTo(idx - 1)} aria-label="Forrige"><Icon name="chevLeft" size={16} /></button>
              <button className="arr" disabled={atEnd} onClick={() => goTo(idx + 1)} aria-label="Neste"><Icon name="chevRight" size={16} /></button>
            </React.Fragment>
          )}
        </div>
      </div>
      <div className="dg-pcar-vp" ref={vpRef} onPointerDown={pause}>
        <div className="dg-pcar-track" style={{ transform: "translateX(" + offset + "px)", transition: reduce ? "none" : "transform 1100ms " + EASE }}>
          {camps.map((c, i) => (
            <div key={c.id} className={"dg-pcar-cell" + (i === idx ? " on" : "")}
              style={{ transform: reduce ? "none" : (i === idx ? "scale(1)" : "scale(.935)"), opacity: reduce ? 1 : (i === idx ? 1 : .58), transition: reduce ? "none" : "transform 1100ms " + EASE + ", opacity 1100ms " + EASE }}>
              <DgCampMiniCard c={c} onOpen={onOpen} showClub={crossClub} />
            </div>
          ))}
        </div>
      </div>
      {n > 1 && (
        <div className="dg-pcar-dots">
          {camps.map((_, i) => <button key={i} className={"dot" + (i === idx ? " on" : "")} onClick={() => goTo(i)} aria-label={"Gå til kampanje " + (i + 1)}></button>)}
        </div>
      )}
    </div>
  );
}

/* Dine poeng \u2014 gamifisert oversikt p\u00e5 hjem-skjermen. H\u00e5ndterer b\u00e5de tomt (ingen poeng enda)\n   og populert (poeng + niv\u00e5 + progresjon). Trykk \u00e5pner full \u00abDine poeng\u00bb-skjerm. */
/* Ruller et tall fra forrige verdi til ny. Egen hook og ikke useCountUp:
   useCountUp starter på 0, som ville telt hele poengsummen opp fra null hver
   gang kortet monteres. Her skal bare SELVE ØKNINGEN vises. */
function dgUseRoll(target, ms) {
  const [n, setN] = React.useState(target);
  const from = React.useRef(target);
  React.useEffect(() => {
    const a = from.current, b = target;
    if (a === b) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = b; setN(b); return; }
    const dur = ms || 900, t0 = performance.now();
    let raf = 0, done = false;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setN(Math.round(a + (b - a) * e));
      if (p < 1) raf = requestAnimationFrame(step); else { done = true; from.current = b; }
    };
    raf = requestAnimationFrame(step);
    /* Sikkerhetsnett: står rAF stille (fanen i bakgrunnen) blir tallet ellers
       hengende midt i rullingen. */
    const guard = setTimeout(() => { if (!done) { cancelAnimationFrame(raf); from.current = b; setN(b); } }, dur + 400);
    return () => { cancelAnimationFrame(raf); clearTimeout(guard); };
  }, [target]);
  return n;
}

function DGPointsCard({ points, club, myTeam, onLeaderboard, onConnect, onPlayerCard, showCarryover }) {
  const fmt = (n) => (typeof lbNok === "function" ? lbNok(n) : String(n));
  const lvls = (typeof LB_LEVELS !== "undefined" && LB_LEVELS) || [{ id: "supporter", min: 0, metal: "bronse" }];
  const lvl = lvls.reduce((a, l) => points >= l.min ? l : a, lvls[0]);
  const next = lvls.find((l) => l.min > points);
  const METAL_TONE = { bronse: "bronze", solv: "silver", gull: "gold", platina: "platina" };
  const METAL_NAME = { bronse: "Bronse", solv: "S\u00f8lv", gull: "Gull", platina: "Platina" };
  const tone = METAL_TONE[lvl.metal] || "bronze";
  const metalName = METAL_NAME[lvl.metal] || "Bronse";
  const lvlNm = (typeof levelLabel !== "undefined") ? levelLabel(club, lvl.id) : ((club && club.short) || "Fana") + "-" + lvl.id;
  // STØ-rating som vises på STØ-kort-pillen — samme kilde som selve kortet (metall → rating).
  const RATING_BY_TONE = { bronze: 74, silver: 84, gold: 93, platina: 99 };
  const stoRating = RATING_BY_TONE[tone] || 84;
  // Progresjon mot neste STØ-rating — samme format som «Dine poeng» (poeng-ledet, STØ i parentes).
  const STO_BY_METAL = { bronse: 74, solv: 84, gull: 93, platina: 99 };
  const nextNm = next ? ((typeof levelLabel !== "undefined") ? levelLabel(club, next.id) : ((club && club.short) || "Fana") + "-" + next.id) : null;
  const toNext = next ? Math.max(0, next.min - (points || 0)) : 0;
  const nextSto = next ? (STO_BY_METAL[next.metal] || null) : null;
  const prog = next ? Math.min(100, Math.max(5, Math.round((((points || 0) - lvl.min) / (next.min - lvl.min)) * 100))) : 100;
  // Sesong-carryover-forsprang for gjeldende metall (poeng → rating → metall → carryover).
  const co = (typeof dgCarryover === "function") ? dgCarryover(stoRating) : { applied: 250, metalLabel: metalName };
  const empty = !points || points <= 0;
  /* Poeng-økning: tallet ruller fra gammel til ny verdi, en «+X» stiger og
     fader, og kortkanten glør kort i klubbens aksentfarge. Økningen kommer som
     et event, så poenglogikken er urørt — dette er ren visning. */
  const [gain, setGain] = React.useState(0);
  const [last, setLast] = React.useState(0);
  const [gaining, setGaining] = React.useState(false);
  React.useEffect(() => {
    const onGain = (e) => {
      const n = (e.detail && e.detail.points) || 0;
      if (n <= 0) return;
      setGain((g) => g + n); setLast(n); setGaining(false);
      requestAnimationFrame(() => setGaining(true));
      setTimeout(() => setGaining(false), 1500);
    };
    window.addEventListener("dg:pointsgain", onGain);
    return () => window.removeEventListener("dg:pointsgain", onGain);
  }, []);
  const shownPts = dgUseRoll((points || 0) + gain, 1000);
  /* Metallpaletten — samme fire sett som CSS-en (--m1/--m2/--mi) og STØ-oppgang-
     poppen. Kortet styles inline, så paletten må finnes her; ÉN kilde per
     metall i stedet for fem parallelle kart. */
  const M_PAL = {
    bronze:  { m1: "#f0d5ba", m2: "#c08a4e", mi: "#7a4a1f", ink: "#4a2c12", sub: "rgba(74,44,18,.7)", sh: "96,56,14" },
    silver:  { m1: "#eef1f5", m2: "#b4bdc9", mi: "#3f4a57", ink: "#3f4a57", sub: "rgba(63,74,87,.68)", sh: "62,74,90" },
    gold:    { m1: "#f9e7ae", m2: "#d9a72f", mi: "#7a5a12", ink: "#2a1d08", sub: "rgba(42,29,8,.68)", sh: "120,84,12" },
    platina: { m1: "#eaf0fb", m2: "#a9b6d8", mi: "#38426b", ink: "#38426b", sub: "rgba(56,66,107,.66)", sh: "56,66,107" },
  };
  const pal = M_PAL[tone] || M_PAL.silver;
  /* Lagene: spekulært felt oppe til venstre, varm refleks nederst, og metallet
     lyst → mettet → mørkere. Samme oppskrift som .dg-playercard. */
  const metalBg = (p) => "radial-gradient(130% 95% at 16% -14%, rgba(255,255,255,.95), rgba(255,255,255,0) 48%),"
    + "radial-gradient(120% 70% at 84% 118%, color-mix(in srgb, " + p.m1 + " 88%, #fff), transparent 60%),"
    + "linear-gradient(158deg, " + p.m1 + " 0%, color-mix(in srgb, " + p.m2 + " 74%, " + p.m1 + ") 48%, " + p.m2 + " 82%, color-mix(in srgb, " + p.m2 + " 84%, #000) 100%)";
  const metalShadow = (p) => "0 2px 1px rgba(255,255,255,.85) inset, 0 -10px 16px -10px rgba(" + p.sh + ",.3) inset,"
    + "0 0 0 1px color-mix(in srgb, " + p.m2 + " 46%, transparent) inset,"
    + "0 2px 3px rgba(" + p.sh + ",.2), 0 20px 36px -18px rgba(" + p.sh + ",.62)";
  /* ink, ikke mi: teksten ligger over det mettede båndet, ikke over myntens
     lyse midtfelt — mi der gir 2,5–3,4:1 på gull og bronse. */
  const txtCol = empty ? "var(--ae-midnight, #221a3d)" : pal.ink;
  const subCol = empty ? "var(--ae-gray-500, #8a86a0)" : pal.sub;
  const dot = empty ? "#cfd1d7" : pal.m2;
  const divider = empty ? "1px solid #e6e7ec" : "1px solid rgba(255,255,255,.5)";
  // Koblet lag — vis lag-rad (samme oppsett som i Profil)
  const teamObj = myTeam && typeof lbTeam === "function" ? lbTeam(myTeam) : null;
  const teamName = teamObj ? teamObj.name : null;
  const teamRk = (myTeam && typeof lbRank === "function") ? lbRank(myTeam) : null;
  const teamTot = (typeof LB_TEAMS !== "undefined" && LB_TEAMS) ? LB_TEAMS.length : null;
  const crestObj = (club && (club.logo || club.crest || club.init)) ? club : { init: "\u00c6", crest: "var(--ae-purple-600)" };
  return (
    <div className={"dg-pcard" + (gaining ? " gaining" : "")} style={{ position: "relative", overflow: "hidden", borderRadius: 16, border: empty ? "1px solid #e6e7ec" : "none", background: empty ? "linear-gradient(140deg,#f6f7f9,#eceef2)" : metalBg(pal), boxShadow: empty ? "none" : metalShadow(pal) }}>
      {gaining && <React.Fragment>
        {/* Lyssveip over hele kortet — kortet «kvitterer» før tallet ruller. */}
        <span className="dg-pcsweep" key={"sw" + gain} aria-hidden="true"></span>
        {/* Gnister ut fra emblemet, i klubbens aksentfarge. */}
        <span className="dg-pcspark" key={"sp" + gain} aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => <i key={i} style={{ "--r": (i * 40) + "deg", "--d": (i % 3) * 40 + "ms" }}></i>)}
        </span>
        {/* Mynter som flyr fra emblemet opp mot poengtallet — de kobler
            belønningen til tallet i stedet for bare å pynte. */}
        <span className="dg-pccoins" key={"co" + gain} aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => <i key={i} style={{ "--i": i, "--d": i * 70 + "ms" }}><Icon name="star" size={9} fill /></i>)}
        </span>
        <span className="dg-pcgain" key={last + "-" + gain}><Icon name="star" size={11} fill />+{last}</span>
      </React.Fragment>}
      {!empty && <span style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, background: "linear-gradient(125deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%)", transform: "translateX(-100%)", animation: "pc-sheen 20s ease-in-out infinite" }}></span>}
      <button onClick={onPlayerCard}
        style={{ position: "relative", zIndex: 1, width: "100%", textAlign: "left", cursor: "pointer", border: "none", background: "transparent", padding: "12px 14px", display: "flex", alignItems: "center", gap: 13 }}>
        <span className="dg-pc-badge" style={{ flexShrink: 0, borderRadius: "50%" }}>
          <BadgeEmblem icon="star" tone={empty ? "locked" : tone} size={42} />
          {!empty && <span className="sheen"></span>}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 800, letterSpacing: ".07em", textTransform: "uppercase", color: txtCol }}>
            {!empty && <span style={{ width: 7, height: 7, borderRadius: "50%", background: dot, flexShrink: 0 }}></span>}
            {empty ? "Dine poeng" : metalName}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 2 }}>
            <span className="dg-pcnum" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.02em", color: txtCol, lineHeight: 1 }}>{fmt(shownPts)}</span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: subCol }}>poeng</span>
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: subCol, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{empty ? "Du har ikke tjent poeng enda" : (lvlNm + (myTeam ? "" : " · ikke koblet til et lag"))}</div>
        </div>
        <span style={{ flexShrink: 0, alignSelf: "center", display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 9px 6px 10px", borderRadius: 12, border: empty ? "1px solid #e6e7ec" : "1px solid rgba(255,255,255,.7)", background: empty ? "#fff" : "linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.6))", boxShadow: empty ? "none" : "0 1px 1px rgba(255,255,255,.75) inset, 0 4px 11px -5px rgba(45,27,91,.3)", color: txtCol, fontSize: 11.5, fontWeight: 800, letterSpacing: "-.01em", whiteSpace: "nowrap" }}>
          <Icon name="shield" size={12} fill style={{ flexShrink: 0 }} />STØ-kort{!empty && <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 21, height: 17, padding: "0 5px", borderRadius: 999, background: "rgba(45,27,91,.1)", color: txtCol, fontSize: 12, fontWeight: 900, letterSpacing: 0, lineHeight: 1 }}>{stoRating}</span>}<Icon name="chevRight" size={13} style={{ opacity: .55, flexShrink: 0, marginLeft: -1 }} />
        </span>
      </button>
      {!empty && next && (
        <div style={{ position: "relative", zIndex: 1, borderTop: divider, padding: "10px 14px 12px" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: txtCol, letterSpacing: "-.01em", textWrap: "pretty", lineHeight: 1.3 }}>
            <b style={{ fontWeight: 900 }}>{toNext} poeng</b> til {nextNm} <span style={{ fontWeight: 800, color: subCol }}>({nextSto} STØ)</span>
          </div>
          <div style={{ marginTop: 7, height: 9, borderRadius: 999, overflow: "hidden",
            background: "linear-gradient(180deg, rgba(255,255,255,.72), rgba(255,255,255,.4))",
            boxShadow: "inset 0 2px 3px rgba(" + pal.sh + ",.24), inset 0 -1px 0 rgba(255,255,255,.85)" }}>
            <span className="dg-mprog-fill" style={{ display: "block", height: "100%", width: prog + "%", borderRadius: 999,
              background: "linear-gradient(180deg, rgba(255,255,255,.8), rgba(255,255,255,.1) 44%, rgba(" + pal.sh + ",.24)), linear-gradient(90deg, color-mix(in srgb, " + pal.m2 + " 58%, #fff), " + pal.m2 + ")",
              boxShadow: "0 1px 0 rgba(255,255,255,.55) inset" }}></span>
          </div>
        </div>
      )}
      {myTeam && teamName && (
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 10, borderTop: divider, padding: "11px 14px 12px" }}>
          {typeof Crest === "function" ? <Crest team={crestObj} size={30} /> : null}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: "-.01em", color: txtCol, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{teamName}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 700, color: subCol, marginTop: 1 }}>
              <Icon name="heart" size={11} fill style={{ color: dot, flexShrink: 0 }} />{(club && club.name) || "Klubben din"}
            </div>
          </div>
          {teamRk ? (
            <span style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: 64, padding: "5px 10px 6px", borderRadius: 13, border: "1px solid rgba(255,255,255,.7)", background: "linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.62))", boxShadow: "0 1px 1px rgba(255,255,255,.75) inset, 0 4px 11px -4px rgba(45,27,91,.34)", color: txtCol }}>
              <span style={{ fontSize: 8, fontWeight: 900, letterSpacing: ".05em", textTransform: "uppercase", opacity: .72, lineHeight: 1, whiteSpace: "nowrap" }}>Din plass</span>
              <span style={{ fontSize: 17, fontWeight: 900, letterSpacing: "-.02em", lineHeight: 1.25, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>#{teamRk}<em style={{ fontStyle: "normal", fontSize: 11, fontWeight: 800, opacity: .55 }}> / {teamTot}</em></span>
            </span>
          ) : null}
        </div>
      )}
      {!myTeam && onConnect && (
        <button onClick={onConnect}
          style={{ position: "relative", zIndex: 1, width: "100%", cursor: "pointer", border: "none", borderTop: divider, background: "rgba(255,255,255,.42)", padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, color: "var(--ae-purple-700, #5b3ea6)", fontWeight: 800, fontSize: 13 }}>
          <Icon name="shield" size={15} />Koble poeng til lag
        </button>
      )}
      {!empty && showCarryover && (
        <div style={{ position: "relative", zIndex: 1, borderTop: divider, padding: "9px 14px 11px", display: "flex", alignItems: "center", gap: 11 }}>
          <span className="dg-co-mini" aria-hidden="true">
            <span className="line"></span>
            <span className="node a" style={{ background: dot }}><Icon name="star" size={10} fill style={{ color: "#fff" }} /></span>
            <span className="coin"><Icon name="star" size={8} fill /></span>
            <span className="node b"><Icon name="sparkle" size={11} fill style={{ color: "#fff" }} /></span>
          </span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 700, color: subCol, textWrap: "pretty", lineHeight: 1.35 }}>
            Tar med <b style={{ fontWeight: 900, color: txtCol }}>{fmt(co.applied)} poeng</b> til neste sesong
          </span>
          <span style={{ flexShrink: 0, fontSize: 10.5, fontWeight: 800, color: txtCol, background: "rgba(255,255,255,.55)", borderRadius: 999, padding: "3px 8px", whiteSpace: "nowrap" }}>Nå {co.metalLabel}</span>
        </div>
      )}
    </div>
  );
}

/* Slik tjener du poeng — slide-up (bottom sheet) som forklarer poeng per aktivitet og hvorfor. */
function DGEarnSheet({ open, club, onClose, onCampaigns, onLeaderboard, onDonate, onRefer }) {
  if (!open) return null;
  const cname = (club && club.short) || (club && club.name) || "klubben";
  const acts = [
    { ic: "box", tone: "linear-gradient(135deg,#8b6fd6,#6B4EBC)", title: "Kjøp i en kampanje", desc: "Støtt et lag ved å handle varer", pts: "+50", onClick: onCampaigns },
    { ic: "share", tone: "linear-gradient(135deg,#7fd0c4,#2f9c8a)", title: "Verv en venn", desc: "Få noen til å støtte " + cname, pts: "+100", onClick: onRefer },
    { ic: "heart", tone: "linear-gradient(135deg,#e89bb8,#b8557e)", title: "Fast månedlig støtte", desc: "Tjen medlemspoeng hver måned automatisk", pts: "+10/mnd", onClick: onDonate },
    { ic: "trophy", tone: "linear-gradient(135deg,#f4d06a,#d8a93a)", title: "Bli med i lagkonkurransen", desc: "Bidra til at laget ditt klatrer", pts: "Lag-poeng", onClick: onLeaderboard },
  ];
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Slik tjener du poeng</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ae-gray-500, #8a86a0)", padding: "0 2px 2px", fontWeight: 600 }}>Poeng løfter deg i nivå, låser opp merker og hjelper {cname}</div>
        </div>
        <div className="dg-csheet-list" style={{ padding: "2px 16px 22px" }}>
          <div style={{ display: "flex", gap: 11, padding: "13px 14px", borderRadius: 15, background: "linear-gradient(140deg, #f6f2fe, #ece6fb)", border: "1px solid var(--ae-purple-100, #e7defb)", marginBottom: 14, boxShadow: "0 1px 0 rgba(255,255,255,.7) inset, 0 1px 2px rgba(20,12,40,.06), 0 8px 18px -12px rgba(20,12,40,.3)" }}>
            <Icon name="sparkle" size={18} fill style={{ color: "var(--ae-purple-600, #6B4EBC)", flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ae-gray-600, #5a5470)" }}>Jo mer du bidrar, jo flere poeng samler du. Poeng gir deg høyere nivå og merker — og løfter laget ditt på sesongtabellen mot premiene.</div>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--ae-purple-700, #5b3ea6)", margin: "4px 0 10px", display: "flex", alignItems: "center", gap: 7 }}><Icon name="star" size={14} fill />Poeng per aktivitet</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {acts.map((a, i) => (
              <button key={i} onClick={() => { onClose(); if (a.onClick) a.onClick(); }}
                className="dg-earnrow"
                style={{ width: "100%", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, padding: "12px 13px", borderRadius: 16 }}>
                <span style={{ width: 46, height: 46, borderRadius: 13, flexShrink: 0, background: a.tone, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 1px 0 rgba(255,255,255,.3) inset, 0 2px 4px rgba(20,12,40,.2), 0 8px 16px -8px rgba(20,12,40,.5)" }}><Icon name={a.ic} size={20} fill={a.ic === "heart"} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: "var(--ae-midnight, #221a3d)" }}>{a.title}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ae-gray-500, #8a86a0)", marginTop: 2 }}>{a.desc}</div>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--ae-purple-700, #5b3ea6)", background: "var(--ae-purple-50, #f4f1fd)", padding: "5px 9px", borderRadius: 9, whiteSpace: "nowrap", flexShrink: 0 }}><Icon name="star" size={11} fill />{a.pts}</span>
              </button>
            ))}
          </div>
          <div style={{ marginTop: 16, fontSize: 11.5, color: "var(--ae-gray-500, #8a86a0)", textAlign: "center" }}>Trykk en aktivitet for å komme i gang.</div>
        </div>
      </div>
    </div>
  );
}

function DGClubHome({ reenMode, noAccount, onCreateAccount, onShop, club, memberNo, onSwitch, onStore, onMatkasse, onCampaign, onUnlock, onNotifs, notifCount = 0, onSveip, onLeaderboard, onDonate, onRefer, onClubGoal, onPlayerCard, onPickTeam, onMissions, onTransfer, subs, myTeam, nav }) {
  /* Én port for hele skjermen: mangler klubb ELLER konto.
     Klubb først — poeng kan ikke knyttes til en klubb som ikke er valgt. */
  const gate = (tail) => dgGate({ noClub: reenMode, noAccount: noAccount, onSwitch: onSwitch, onCreateAccount: onCreateAccount }, tail);
  const camp = campaignFor(club);
  /* reenMode: alle aktive kampanjer, ikke bare én klubbs. */
  const clubCamps = reenMode ? (window.MK_CAMPAIGNS || []) : campaignsFor(club);
  const subList = subs || [];
  const subActiveTotal = subList.filter((s) => s.status !== "paused").reduce((n, s) => n + s.amount, 0);
  /* user metal badge (from level/points) for the header-left medallion */
  const DG_PTS = 320;
  const _lvls = (typeof LB_LEVELS !== "undefined" && LB_LEVELS) || [{ metal: "solv" }];
  const _lvl = _lvls.reduce((a, l) => DG_PTS >= l.min ? l : a, _lvls[0]);
  const profTone = ({ bronse: "bronze", solv: "silver", gull: "gold", platina: "platina" })[_lvl.metal] || "silver";
  /* saved delivery addresses — persisted for future deliveries */
  const DG_ADDR_KEY = "dg_addr_list_v1", DG_ADDR_SEL_KEY = "dg_addr_sel_v1";
  const DG_ADDR_SEED = [
    { id: "hjem", nm: "Hjem", ic: "home", line: "Vestre Strømkaien 7, 5012 Bergen" },
    { id: "jobb", nm: "Jobb", ic: "bag", line: "Lars Hilles gate 30, 5008 Bergen" },
  ];
  const [addrs, setAddrs] = React.useState(() => {
    try { const s = JSON.parse(localStorage.getItem(DG_ADDR_KEY)); return Array.isArray(s) && s.length ? s : DG_ADDR_SEED; } catch (e) { return DG_ADDR_SEED; }
  });
  const [addrSel, setAddrSel] = React.useState(() => { try { return localStorage.getItem(DG_ADDR_SEL_KEY) || "hjem"; } catch (e) { return "hjem"; } });
  const [addrOpen, setAddrOpen] = React.useState(false);
  const [earnOpen, setEarnOpen] = React.useState(false);
  /* Sesongslutt-modulene (sesonginnspurt + åpent overgangsvindu) styres av én
     tweak i prototypen — window.__dgSeasonFinale settes av App. */
  const finale = window.__dgSeasonFinale !== false;
  React.useEffect(() => { try { localStorage.setItem(DG_ADDR_KEY, JSON.stringify(addrs)); } catch (e) {} }, [addrs]);
  React.useEffect(() => { try { localStorage.setItem(DG_ADDR_SEL_KEY, addrSel); } catch (e) {} }, [addrSel]);
  const curAddr = addrs.find((a) => a.id === addrSel) || addrs[0];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="h-hero" style={{ padding: "10px 20px 34px" }}>
          <div className="h-hero-top">
            {!reenMode && (
              <button className="h-addr" data-tour="addr" onClick={() => setAddrOpen(true)} aria-label="Velg leveringsadresse">
                <span className="lbl">Leverer til</span>
                <span className="place"><Icon name="pin" size={13} /><span className="nm">{curAddr.line.split(",")[0]}</span><Icon name="chevDown" size={14} /></span>
              </button>
            )}
            {reenMode && <div className="h-reenmark"><img src="website/assets/reen-logo-white.svg" alt="Reen Dugnad" /></div>}
            {!reenMode && !noAccount && (
              <button className="dg-prof-bell on-hero" onClick={onNotifs} aria-label={"Varsler" + (notifCount ? " (" + notifCount + " uleste)" : "")}>
                <Icon name="bell" size={19} />
                <span className={"dot" + (notifCount > 0 ? " on" : "")}></span>
              </button>
            )}
          </div>
          {!reenMode && <MinKlubbRow club={club} onClick={onSwitch} />}
        </div>

        <div className="h-feed" style={{ paddingBottom: 132, gap: 14 }}>
          {/* Klubbvalget er hele hensikten med denne midlertidige skjermen, så det
              står først og som eneste oppfordring. Resten av siden viser hva som
              venter — den ber ikke om noe. */}
          {reenMode && (
            <div className="dg-pickclub">
              <span className="ic"><Icon name="heart" size={22} fill /></span>
              <div className="tx">
                <div className="t">Velg klubben din</div>
                <div className="s">Da går en andel av hver bestilling rett i klubbkassa — og appen får klubbens farger.</div>
              </div>
              <button className="ae-btn ae-btn--primary" onClick={onSwitch}>Velg klubb<Icon name="chevRight" size={17} /></button>
            </div>
          )}

          {/* Dine poeng — gamifisert oversikt øverst, fra første øyeblikk.
              Uten klubb er tallene et forhåndsvarsel og ikke en status, så kortet
              låses i stedet for å presentere en poengsum brukeren ikke har. */}
          <DgLocked {...gate("samle poeng")}>
          <div data-tour="points">
          <DGPointsCard points={DG_PTS} club={club} myTeam={myTeam} onLeaderboard={onLeaderboard} onConnect={reenMode ? null : onPickTeam} onPlayerCard={onPlayerCard} showCarryover={finale && typeof SeasonCarryoverCard !== "undefined" && !!onTransfer} />
          </div>
          </DgLocked>

          {/* Sesonginnspurt — dra med deg poeng inn i neste sesong (aktiv ved sesongslutt) */}
          {finale && typeof SeasonCarryoverCard !== "undefined" && onTransfer && <SeasonCarryoverCard rating={84} seasonPts={DG_PTS} seasonEnd={(typeof ORG !== "undefined" && ORG.seasonEnd) || "30. juni"} onOpen={onTransfer} />}

          {/* Slik tjener du poeng — CTA som åpner slide-up med poeng per aktivitet */}
          <button data-tour="earn" onClick={() => setEarnOpen(true)} style={{ width: "100%", textAlign: "left", cursor: "pointer", border: "none", background: "transparent", padding: "4px 4px 0", marginTop: 2, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Icon name="sparkle" size={15} fill style={{ color: "var(--ae-purple-600, #6B4EBC)" }} />
                <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-.01em", color: "var(--ae-midnight, #221a3d)" }}>Slik tjener du flest poeng</span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ae-gray-500, #8a86a0)", fontWeight: 600, marginTop: 3, marginLeft: 22 }}>{reenMode ? "Hver bestilling gir poeng til laget du velger" : "Hver handling for " + (club.short || club.name) + " gir poeng"}</div>
            </div>
            <span style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--ae-purple-100, #ece7fb)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--ae-purple-700, #5b3ea6)" }}><Icon name="chevRight" size={16} /></span>
          </button>

          {/* Klubbshop — over kampanjene, der den blir sett. Kun i prototypen som
              har shop-modulen lastet: uten onShop rendres ingenting, så de andre
              prototypene er urørt. */}
          {onShop && !reenMode && !noAccount && (
            <button className="sh-entry" onClick={onShop}>
              <span className="ic">
                {club.logo ? <img src={club.logo} alt="" /> : <span className="init">{club.init}</span>}
              </span>
              <div className="tx">
                <div className="t">Klubbshop</div>
                <div className="s">{club.short || club.name}-kolleksjonen til medlemspris</div>
              </div>
              <span className="chev"><Icon name="chevRight" size={18} /></span>
            </button>
          )}

          {/* Kampanjer — karusell øverst (det viktigste, mest personlige).
              Tom liste ⇒ ingen wrapper og ingen tur-anker: en null-høy boks ville
              blitt uthevet av gjennomgangen. */}
          {clubCamps.length > 0 && (
          <DgLocked {...gate("kjøpe og tjene poeng")}>
          <div data-tour="camps">
          <DgCampCarousel club={club} camps={clubCamps} onOpen={onCampaign} onSeeAll={onMatkasse} crossClub={reenMode} />
          </div>
          </DgLocked>
          )}

          {/* Lagkonkurranse */}
          <DgLocked {...gate("delta")}>
          <div data-tour="comp">
          <CompEntryBanner myTeamId={myTeam} onOpen={onLeaderboard} club={club} />
          </div>
          </DgLocked>

          {/* Ukens kamper — oppdrag */}
          {typeof MissionsEntry !== "undefined" && onMissions && (
            <DgLocked {...gate("få oppdrag")}>
              <MissionsEntry onClick={onMissions} count={3} />
            </DgLocked>
          )}

          {/* Overgangsvinduet — aktiv ved sesongslutt (Deadline Day) */}
          {finale && typeof TransferBanner !== "undefined" && onTransfer && <TransferBanner onOpen={onTransfer} />}

          {/* Fast støtte — matcher de andre modulene (dg-ref-banner-geometri, lys variant) */}
          <DgLocked {...gate("støtte fast")}>
          <button className="dg-ref-banner heart" data-tour="donate" onClick={onDonate}>
            <span className="ic"><Icon name="heart" size={20} fill /></span>
            <div className="tx">
              <div className="t">{subList.length ? "Administrer fast støtte" : reenMode ? "Støtt et lag fast" : "Støtt " + (club.short || club.name) + " fast"}</div>
              <div className="s">Månedlig støtte — tjen poeng</div>
            </div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>
          </DgLocked>

          {/* Verv venner — krever en klubb å verve til */}
          {!reenMode && !noAccount && (
          <button className="dg-ref-banner" data-tour="refer" onClick={onRefer}>
            <span className="dg-ref-banner-bg"></span>
            <span className="ic"><Icon name="share" size={20} /></span>
            <div className="tx">
              <div className="t">Verv venner til {club.short || club.name}</div>
              <div className="s">Få flere til å støtte klubben — mer i klubbkassa</div>
            </div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>
          )}
        </div>
      </div>
      <DGNav active="home" {...nav} />
      <div className="ae-home-indicator"></div>
      <AddressSheet open={addrOpen} addrs={addrs} sel={addrSel} onClose={() => setAddrOpen(false)}
        onSelect={(id) => setAddrSel(id)}
        onDelete={(id) => { setAddrs((prev) => { const next = prev.filter((a) => a.id !== id); if (id === addrSel && next.length) setAddrSel(next[0].id); return next; }); }}
        onAdd={(a) => { setAddrs((prev) => [...prev, a]); setAddrSel(a.id); }} />
      <DGEarnSheet open={earnOpen} club={club} onClose={() => setEarnOpen(false)}
        onCampaigns={onMatkasse} onLeaderboard={onLeaderboard} onDonate={onDonate} onRefer={onRefer} />
    </React.Fragment>
  );
}

/* ============ Velg leveringsadresse — bottom sheet with save flow ============ */
/* Mock stedssøk (Google Places-stil) — prototypen har ingen nett-tilgang, så vi
   filtrerer et lokalt sett med Bergens-adresser og viser dem som forslag. */
const DG_ADDR_SUGGEST = [
  "Birkelundsbakken 1, 5057 Bergen", "Birkelundsbakken 24, 5057 Bergen", "Birkelundstoppen 8, 5057 Bergen",
  "Vestre Str\u00f8mkaien 7, 5012 Bergen", "Vestre Torggaten 11, 5015 Bergen",
  "Lars Hilles gate 30, 5008 Bergen", "Lars Hilles gate 12, 5008 Bergen",
  "Nesttunvegen 94, 5221 Nesttun", "Nesttunbrekka 95, 5221 Nesttun",
  "Fantoftvegen 14, 5075 Bergen", "Fj\u00f8sangervegen 50, 5054 Bergen",
  "Kong Oscars gate 22, 5017 Bergen", "Bryggen 4, 5003 Bergen",
  "S\u00e6dalsvegen 120, 5099 Bergen", "S\u00e6dalsl\u00eden 3, 5099 Bergen",
  "Marken 15, 5017 Bergen", "Torgallmenningen 8, 5014 Bergen",
  "\u00c5sane senter 30, 5116 Ulset", "Landdsvegen 10, 5150 Straumsgrend",
];
function dgAddrSuggest(q) {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return [];
  const starts = [], has = [];
  DG_ADDR_SUGGEST.forEach((a) => {
    const l = a.toLowerCase();
    if (l.startsWith(s)) starts.push(a);
    else if (l.includes(s)) has.push(a);
  });
  return starts.concat(has).slice(0, 5);
}

function AddressSheet({ open, addrs, sel, onSelect, onAdd, onDelete, onClose }) {
  const [adding, setAdding] = React.useState(false);
  const [line, setLine] = React.useState("");
  const [savedId, setSavedId] = React.useState(null);
  const [savedFlash, setSavedFlash] = React.useState(false);
  const [confirmDel, setConfirmDel] = React.useState(null);
  const lineRef = React.useRef(null);
  const flashT = React.useRef(null);
  React.useEffect(() => { if (!open) { setAdding(false); setLine(""); setSavedFlash(false); setSavedId(null); setConfirmDel(null); } }, [open]);
  React.useEffect(() => { if (adding) { const t = setTimeout(() => lineRef.current && lineRef.current.focus({ preventScroll: true }), 80); return () => clearTimeout(t); } }, [adding]);
  React.useEffect(() => () => clearTimeout(flashT.current), []);
  if (!open) return null;
  const valid = line.trim();
  const suggestions = dgAddrSuggest(line);
  const save = (raw) => {
    const v = (raw != null ? raw : line).trim();
    if (!v) return;
    const id = "a" + Date.now();
    onAdd({ id, nm: v.split(",")[0], ic: "pin", line: v });
    setLine(""); setAdding(false);
    setSavedId(id); setSavedFlash(true);
    if (typeof dgHaptic === "function") dgHaptic("light");
    clearTimeout(flashT.current);
    flashT.current = setTimeout(() => setSavedFlash(false), 1900);
  };
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-csheet" onClick={(e) => e.stopPropagation()}>
        <div className={"adr-saved-toast" + (savedFlash ? " show" : "")} aria-hidden={!savedFlash}><span className="tick"><Icon name="check" size={14} strokeWidth={3} /></span>Adresse lagret</div>
        <div className="dg-csheet-top">
          <div className="dg-msheet-grab"></div>
          <div className="hd">
            <h2>Velg leveringsadresse</h2>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="dg-csheet-list" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {addrs.map((a, i) => (
            <div className={"adr-card" + (sel === a.id ? " on" : "") + (a.id === savedId ? " just-added" : "")} key={a.id}>
              <button className="pick" onClick={() => { onSelect(a.id); onClose(); }}>
                <span className="ic"><Icon name="pin" size={20} /></span>
                <div className="bd">
                  <div className="nm">{a.line}{i === 0 && <span className="def">Standard</span>}</div>
                </div>
                {sel === a.id ? <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span> : <span style={{ width: 22 }}></span>}
              </button>
              {addrs.length > 1 && (
                <button className="del" aria-label={"Slett " + a.line} onClick={() => setConfirmDel(a.id)}><Icon name="trash" size={17} /></button>
              )}
            </div>
          ))}
          {adding ? (
            <div className="dg-addr-form">
              <input ref={lineRef} value={line} onChange={(e) => setLine(e.target.value)} placeholder="Søk etter gate og nummer" onKeyDown={(e) => { if (e.key === "Enter") save(suggestions.length ? suggestions[0] : null); }} />
              {suggestions.length > 0 && (
                <div className="adr-sugg">
                  {suggestions.map((s) => {
                    const street = s.split(",")[0], rest = s.slice(street.length + 1).trim();
                    return (
                      <button className="adr-sugg-row" key={s} onClick={() => save(s)}>
                        <span className="ic"><Icon name="pin" size={15} /></span>
                        <span className="tx"><span className="st">{street}</span><span className="ct">{rest}</span></span>
                        <Icon name="arrowUpRight" size={15} className="go" />
                      </button>
                    );
                  })}
                  <div className="adr-sugg-foot"><Icon name="search" size={12} />Forslag fra stedssøk</div>
                </div>
              )}
              <div className="row">
                <button className="ghost" onClick={() => { setAdding(false); setLine(""); }}>Avbryt</button>
                <button className="save" disabled={!valid} onClick={() => save()}><Icon name="check" size={16} strokeWidth={2.6} />Lagre adresse</button>
              </div>
            </div>
          ) : (
            <button className="dn-addteam" onClick={() => setAdding(true)}>
              <span className="ic"><Icon name="plus" size={19} /></span>
              <div className="tx"><div className="t">Legg til adresse</div><div className="s">Lever til flere steder</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          )}
          <div className="dg-info" style={{ marginTop: 2 }}>
            <span className="ic"><Icon name="truck" size={17} /></span>
            <p>Adressen lagres for fremtidige leveringer. Du kan endre den når som helst.</p>
          </div>
        </div>
        <DGConfirmSheet open={!!confirmDel} tone="danger" icon="trash" title="Slett adressen?"
          message="Adressen fjernes fra listen. Du kan legge den til igjen senere."
          confirmLabel="Slett adresse" cancelLabel="Behold"
          onConfirm={() => { const id = confirmDel; setConfirmDel(null); if (id) onDelete(id); }}
          onClose={() => setConfirmDel(null)} />
      </div>
    </div>
  );
}

/* ============ Club-level referral — recruit new supporters to the club ============ */
function ClubReferral({ club, count = 3, goal = 5, raised = "1 240", onBack, onShare, onCopy, nav }) {
  const code = (club.short || club.name).toUpperCase().replace(/\s/g, "") + "-4827";
  const link = "aerend.no/k/" + (club.short || club.name).toLowerCase().replace(/\s/g, "") + "?v=didrik";
  const pct = Math.min(100, Math.round((count / goal) * 100));
  const left = Math.max(0, goal - count);
  const steps = [
    { t: "Del lenken din", s: "Send til familie, naboer og kjente" },
    { t: "De blir med i klubben", s: "Registrerer seg og velger " + club.name },
    { t: "Klubben tjener — for alltid", s: club.name + " får en andel av alt de handler" },
  ];
  const recruits = [
    { nm: "Marte H.", when: "støtter nå", on: true },
    { nm: "Ola B.", when: "støtter nå", on: true },
    { nm: "Kari S.", when: "støtter nå", on: true },
    { nm: "Invitert · venter", when: "ikke registrert", on: false },
  ];
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org"><Crest team={club} size={34} />{club.name}</span>
            <span style={{ width: 38 }}></span>
          </div>
          <h1 className="lb-hero-title">Verv til klubben</h1>
          <div className="lb-hero-sub"><Icon name="heart" size={13} fill />Flere støttespillere = mer i klubbkassa</div>
        </div>
        <div className="dn-feed">
          {/* share / code card */}
          <div className="dg-ref-card">
            <span className="dg-ref-card-bg"></span>
            <div className="dg-ref-eyebrow"><Icon name="share" size={13} />Din vervelenke</div>
            <div className="dg-ref-code">{code}</div>
            <div className="dg-ref-link"><Icon name="link" size={13} />{link}</div>
            <div className="dg-ref-actions">
              <button className="copy" onClick={onCopy}><Icon name="copy" size={16} />Kopier lenke</button>
              <button className="share" onClick={onShare}><Icon name="share" size={16} />Del</button>
            </div>
          </div>

          {/* points per referral */}
          <PointsEarn points={dgReferPoints()}
            title="Du tjener poeng for hver venn"
            sub="Poengene legges til når vennen registrerer seg og velger klubben" />

          {/* impact stats */}
          <div className="dg-ref-stats">
            <div className="st"><div className="v">{count}</div><div className="k">vervet til klubben</div></div>
            <div className="st"><div className="v">{raised} kr</div><div className="k">samlet inn via deg</div></div>
          </div>

          {/* ambassador progress */}
          <div className="dg-ref-prog">
            <div className="hd">
              <span className="ic"><Icon name="star" size={16} fill /></span>
              <div className="tx"><div className="t">Klubbambassadør</div><div className="s">{left > 0 ? "Verv " + left + " til for å låse opp badgen" : "Du er klubbambassadør 🎉"}</div></div>
              <span className="v">{count}/{goal}</span>
            </div>
            <div className="bar"><span style={{ width: pct + "%" }}></span></div>
          </div>

          {/* how it works */}
          <div className="dg-ref-steps">
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Slik fungerer det</div>
            {steps.map((s, i) => (
              <div className="row" key={i}>
                <span className="num">{i + 1}</span>
                <div className="bd"><div className="t">{s.t}</div><div className="s">{s.s}</div></div>
              </div>
            ))}
          </div>

          {/* recruits */}
          <div>
            <div className="dg-label" style={{ margin: "2px 2px 10px" }}>Dine vervinger</div>
            <div className="dg-ref-list">
              {recruits.map((r, i) => (
                <div className={"row" + (r.on ? "" : " pending")} key={i}>
                  <span className="av"><Icon name="user" size={16} /></span>
                  <div className="bd"><div className="nm">{r.nm}</div>{!r.on && <div className="s">{r.when}</div>}</div>
                  {r.on ? <span className="ok"><Icon name="check" size={14} strokeWidth={3} /></span> : <span className="wait"><Icon name="clock" size={14} /></span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { dgGate, DgLocked, ALL_CLUBS, CLUB_SPONSORS, CLUB_SPONSORS_BY, sponsorsFor, campaignFor, MinKlubbRow, ClubSheet, MemberSheet, ClubOnboarding, DGClubHome, ClubReferral, AddressSheet });
