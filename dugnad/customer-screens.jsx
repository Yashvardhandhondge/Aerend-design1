/* Ærend Dugnad — Kundeapp screens (5-step flow).
   Built entirely from the existing customer kit classes (.h-*, .sd-*, .co-*,
   .tk-*) + the additive .dg-* layer. Exposes screen components on window. */

/* Shared club data — real Bergen clubs from the brief. Crest colours are all
   existing semantic tokens (no invented hex). */
const TEAMS = [
  { id: "fana",    name: "Fana Fotball",    short: "Fana",          init: "F",  crest: "var(--ae-purple-600)", logo: "dugnad/assets/fana-fotball.png", area: "Nesttun / Fana", stores: 5, raised: "24 850" },
  { id: "brann",   name: "SK Brann",       short: "Brann",         init: "B",  crest: "var(--ae-error)",      area: "Kniksen / Møhlenpris", stores: 4, raised: "61 200" },
  { id: "fyll",    name: "Fyllingsdalen IL", short: "Fyllingsdln", init: "FY", crest: "var(--ae-success)",    area: "Fyllingsdalen", stores: 3, raised: "38 200" },
  { id: "nordnes", name: "Nordnes UIL",    short: "Nordnes",       init: "N",  crest: "var(--ae-midnight)",   area: "Nordnes", stores: 3, raised: "12 540" },
  { id: "gneist",  name: "IL Gneist",      short: "Gneist",        init: "G",  crest: "var(--ae-warning)",    area: "Søreide", stores: 4, raised: "19 980" },
  { id: "bjarg",   name: "Bjarg IL",       short: "Bjarg",         init: "BJ", crest: "var(--ae-purple-700)", area: "Loddefjord", stores: 2, raised: "8 320" },
];

/* Crest badge — the club "logo". Real PNG crest when the club has one,
   else an initials badge. size px, optional ball glyph. */
function Crest({ team, size = 28, fontSize }) {
  if (team.logo) return <span className="mk-logo" style={{ width: size, height: size, backgroundImage: `url(${team.logo})` }}></span>;
  return (
    <span className="dg-crest" style={{ width: size, height: size, background: team.crest, fontSize: fontSize || Math.round(size * 0.4) }}>
      {team.init}
    </span>
  );
}

/* ---- Bottom pill nav (verbatim from ConsumerNav, static "home" active) ---- */
function DGNav({ active = "home", onHome, onTilbud, onKampanje, onCart, onLeaderboard, onProfile, onShop, cartCount = 0 }) {
  const { t } = useLang();
  const [lit, setLit] = React.useState(false);
  React.useEffect(() => { const t = setTimeout(() => setLit(true), 20); return () => clearTimeout(t); }, []);
  /* Klubbshop legges inn KUN når onShop er sendt — de andre prototypene har
     ikke shopen, og ville fått en fane som ikke førte noe sted. */
  const items = [
    { name: "home", label: t("nav.home"), ic: "home", act: onHome },
    { name: "kampanje", label: t("nav.campaigns"), ic: "box", act: onKampanje },
    ...(onShop ? [{ name: "shop", label: t("nav.shop"), ic: "jacket", act: onShop }] : []),
    { name: "leaderboard", label: t("nav.leaderboard"), ic: "trophy", act: onLeaderboard },
    { name: "profile", label: t("nav.profile"), ic: "user", act: onProfile },
  ];
  return (
    <div className="ae-pillnav">
      <div className="pill"><div className="pn-track">
        {items.map((it) => {
          const on = lit && active === it.name;
          return (
            <button key={it.name} className={"pn-item" + (on ? " on" : "")} aria-label={it.label} onClick={it.act}>
              <span className="pn-ico">
                <Icon name={it.ic} size={23} fill={it.fill && on} />
                {it.badge && cartCount > 0 && <span className="pn-badge">{cartCount}</span>}
              </span>
              <span className="pn-label">{it.label}</span>
            </button>
          );
        })}
      </div></div>
    </div>
  );
}

/* ============ SCREEN 1 — Hjem / velg lag ============ */
function DGHome({ onTeam, onCart, onMode, onMatkasse, onPickClub, onSveip, nav }) {
  useLang();
  // radial team menu — drag to spin (momentum + snap), one smooth intro revolution
  const R = 104, SEG = 360 / TEAMS.length;
  const wheelRef = React.useRef(null);
  const rot = React.useRef(0);
  const vel = React.useRef(0);
  const raf = React.useRef(0);
  const drag = React.useRef(null);
  const moved = React.useRef(0);
  const justDragged = React.useRef(false);
  const apply = () => {
    const w = wheelRef.current; if (!w) return;
    w.querySelectorAll(".chip").forEach((c, i) => {
      const A = i * SEG + rot.current;
      c.style.transform = "rotate(" + A + "deg) translateY(" + (-R) + "px) rotate(" + (-A) + "deg)";
    });
  };
  const center = () => { const r = wheelRef.current.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const angleAt = (e) => { const c = center(); const p = e.touches && e.touches[0] ? e.touches[0] : e; return Math.atan2(p.clientY - c.y, p.clientX - c.x) * 180 / Math.PI; };
  const onDown = (e) => { cancelAnimationFrame(raf.current); drag.current = { last: angleAt(e) }; moved.current = 0; vel.current = 0; wheelRef.current.classList.add("dragging"); };
  const onMove = (e) => {
    if (!drag.current) return;
    if (e.cancelable && e.touches) e.preventDefault();
    const a = angleAt(e); let d = a - drag.current.last;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.current.last = a; moved.current += Math.abs(d); rot.current += d; vel.current = d; apply();
  };
  const snap = () => {
    const target = Math.round(rot.current / SEG) * SEG, start = rot.current, t0 = performance.now(), dur = 420;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); rot.current = start + (target - start) * ease(k); apply(); if (k < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null; justDragged.current = moved.current > 8;
    wheelRef.current && wheelRef.current.classList.remove("dragging");
    const glide = () => { rot.current += vel.current; vel.current *= 0.95; apply(); if (Math.abs(vel.current) > 0.15) raf.current = requestAnimationFrame(glide); else snap(); };
    if (Math.abs(vel.current) > 0.4) raf.current = requestAnimationFrame(glide); else snap();
  };
  React.useLayoutEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const playIntro = !window.__dgWheelSpun && !reduce;
    rot.current = playIntro ? -360 : 0; apply();
    const id = requestAnimationFrame(() => wheelRef.current && wheelRef.current.setAttribute("data-anim", ""));
    let introRaf = 0, kickTimer = 0;
    if (playIntro) {
      window.__dgWheelSpun = true;
      const start = -360, dur = 1300, delay = 160, ease = (x) => 1 - Math.pow(1 - x, 3); let t0 = 0;
      const spin = (t) => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / dur); rot.current = start + (0 - start) * ease(k); apply(); if (k < 1) introRaf = requestAnimationFrame(spin); };
      kickTimer = setTimeout(() => { introRaf = requestAnimationFrame(spin); }, delay);
    }
    const mv = (e) => onMove(e), up = () => onUp();
    window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", mv, { passive: false }); window.addEventListener("touchend", up);
    return () => { cancelAnimationFrame(id); cancelAnimationFrame(raf.current); if (introRaf) cancelAnimationFrame(introRaf); if (kickTimer) clearTimeout(kickTimer); window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); window.removeEventListener("touchmove", mv); window.removeEventListener("touchend", up); };
  }, []);
  const clickChip = (t) => { if (justDragged.current) { justDragged.current = false; return; } onTeam && onTeam(t); };
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="h-hero" style={{ padding: "10px 20px 40px" }}>
          <div className="h-hero-top">
            <div className="h-circle-btn acid" onClick={onSveip} style={{ cursor: "pointer" }}><Icon name="layers" size={19} /><span>Sveip</span></div>
            <div className="h-loc">
              <div className="label">Leverer til</div>
              <div className="place"><Icon name="pin" size={13} /> Bergen, Hordaland</div>
            </div>
            <ModeChip light onClick={onMode} />
          </div>
          <div className="h-search">
            <Icon name="search" size={16} style={{ color: "var(--ae-purple-600)" }} />
            <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Søk i lag eller butikker</span>
            <span className="spark"><Icon name="sparkle" size={16} fill /></span>
          </div>
          <MinKlubbRow club={null} onClick={onPickClub} />
          <div className="h-wheel" ref={wheelRef} style={{ width: 250, height: 250, margin: "26px auto 2px" }} onMouseDown={onDown} onTouchStart={onDown}>
            <div className="ring-bg"></div>
            {TEAMS.map((t) => (
              <div key={t.id} className="chip" onClick={() => clickChip(t)} style={{ gap: 4 }}>
                <Crest team={t} size={30} />
                <span style={{ fontSize: 9.5 }}>{t.short}</span>
              </div>
            ))}
            <div className="orb"><img src="assets/aerend-mark.svg" alt="Ærend" /></div>
          </div>
        </div>
        <div className="h-feed" style={{ paddingBottom: 110 }}>
          <button className="mk-entry" onClick={onMatkasse}>
            <span className="ic mk-logo-ic"><img src="dugnad/assets/fana-kjott.png" alt="Fana Kjøtt" /></span>
            <span className="tx">
              <span className="nm">Matkasser</span>
              <span className="s">Støtt en lokal klubb og få premium kjøtt</span>
            </span>
            <Icon name="chevRight" size={20} className="chev" />
          </button>
          <div>
            <div className="h-section-head"><h3 style={{ whiteSpace: "nowrap" }}>Aktive lag i Bergen</h3><a className="h-see-all">{aeT("common.seeAll")}</a></div>
            <div className="h-scroll-row">
              {TEAMS.slice(0, 4).map((t) => (
                <div className="dg-teamcard" key={t.id} onClick={() => onTeam && onTeam(t)}>
                  <div className="row">
                    <Crest team={t} size={42} />
                    <div><div className="nm">{t.name}</div><div className="sub">{t.stores} {t.stores === 1 ? aeT("club.store") : aeT("club.stores")}</div></div>
                  </div>
                  <div className="raise">
                    <div className="v">{t.raised} kr samlet inn i år</div>
                    <div className="dg-prog"><span style={{ width: (40 + (t.id.length * 7) % 50) + "%" }}></span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="dg-info">
            <span className="ic"><Icon name="heart" size={17} fill /></span>
            <p>Velg laget du vil støtte. Hver bestilling gir en andel tilbake til klubben.</p>
          </div>
        </div>
      </div>
      <DGNav active="home" {...nav} />
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 2 — Lagside (Fana IL) ============ */
const FANA = TEAMS[0];
const FANA_SPONSORS = [
  { nm: "McDonalds Laguneveien", meta: "Burger · 15–25 min", accent: "red",    deal: "Big Mac 2 for 1",   logo: "dugnad/assets/mcdonalds.png", screen: "store" },
  { nm: "Intersport Lagunen", meta: "Sport & klær · 1–2 t", accent: "purple", deal: "−20 % fotballsko", logo: "dugnad/assets/intersport.png", screen: "sportstore" },
  { nm: "iSushi",             meta: "Sushi · 30–40 min", accent: "green",  deal: "Gratis edamame",   logo: "dugnad/assets/isushi.png", dark: true },
  { nm: "Egon",               meta: "Familie · 35–45 min", accent: "amber",  deal: "Barn spiser gratis", logo: "dugnad/assets/egon.png", dark: true },
  { nm: "Lagunen Storsenter", meta: "Kjøpesenter · 1–2 t", accent: "purple", ic: "bag" },
];
function DGTeam({ onStore, onBack }) {
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Lagside</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 18px", gap: 14, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 2px 4px" }}>
          <Crest team={FANA} size={60} fontSize={26} />
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-0.02em" }}>{FANA.name}</div>
            <div className="dg-ctx-pill" style={{ marginTop: 6 }}><Icon name="heart" size={12} fill />Du støtter {FANA.name}</div>
            <div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 6, display: "flex", alignItems: "center", gap: 5 }}><Icon name="pin" size={12} />{FANA.area}</div>
          </div>
        </div>

        <div className="dg-green-banner">
          <span className="ic"><Icon name="heart" size={19} fill /></span>
          <div>
            <div className="t">Klubben har samlet inn {FANA.raised} kr i år</div>
            <div className="s">Heia {FANA.name}! 💜</div>
          </div>
        </div>

        <div>
          <div className="dg-label" style={{ marginBottom: 12 }}>Butikker som støtter {FANA.name}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FANA_SPONSORS.map((s, i) => (
              <button className={"dg-store2 accent-" + (s.accent || "purple")} key={s.nm} style={{ animationDelay: (i * 60) + "ms" }} onClick={() => onStore && onStore(s)}>
                <div className="dg-store2-banner">
                  <image-slot id={"storeslot-" + s.nm.toLowerCase().replace(/[^a-z0-9]+/g, "-")} shape="rect" placeholder="Dra inn butikkbilde"></image-slot>
                  <span className="grad"></span>
                  {s.deal && <span className="deal"><Icon name="tag" size={11} />{s.deal}</span>}
                  <div className="dg-store2-brand">
                    <span className={"logo" + (s.dark ? " dark" : "")}>{s.logo ? <img src={s.logo} alt={s.nm} /> : <Icon name={s.ic} size={24} />}</span>
                    <div className="tx">
                      <div className="nm">{s.nm}</div>
                      <div className="meta">{s.meta}</div>
                    </div>
                  </div>
                </div>
                <div className="dg-store2-info">
                  <span className="andel"><Icon name="heart" size={11} fill />Andel til klubben</span>
                  <span className="go">Handle<span className="chev"><Icon name="chevRight" size={17} /></span></span>
                </div>
                <span className="dg-store2-shine"></span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="dg-foot">
        <button className="dg-foot-pill">
          <Crest team={FANA} size={22} fontSize={11} />
          Bestiller gjennom {FANA.name}
          <Icon name="chevDown" size={16} />
        </button>
      </div>
    </React.Fragment>
  );
}

/* ============ SCREEN 3 — Butikkmeny (Pizzabakeren) ============ */
const PB_DRINKS = [
  { nm: "Coca-Cola Classic", pr: 45 },
  { nm: "Coca-Cola Uten Sukker", pr: 45 },
  { nm: "Sprite", pr: 45 },
  { nm: "Fanta Appelsin", pr: 45 },
  { nm: "Farris Naturell", pr: 45 },
];
const PB_MENU = [
  { nm: "Big Mac", desc: "To biffer, salat, ost, sylteagurk, løk og Big Mac-saus.", price: 89, ph: "img-restaur", drinks: PB_DRINKS },
  { nm: "Quarter Pounder med ost", desc: "100 % storfekjøtt, dobbel ost, løk og sylteagurk.", price: 99, ph: "img-cake", drinks: PB_DRINKS },
  { nm: "McNuggets 9 stk", desc: "Sprø kyllingnuggets med valgfri dipp.", price: 79, ph: "img-bowl", drinks: PB_DRINKS },
  { nm: "McFeast", desc: "Storfekjøtt, frisk salat, tomat, ost og McFeast-dressing.", price: 95, ph: "img-cafe", drinks: PB_DRINKS },
];
function DGStore({ onCart, onBack, onProduct, foodCart, addFood, setFoodQty, team = FANA }) {
  const qtyOf = (nm) => { const it = foodCart.find((x) => x.nm === nm); return it ? it.qty : 0; };
  const count = foodCart.reduce((s, i) => s + i.qty, 0);
  const total = foodCart.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 5 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="sd-hero" style={{ height: 168, background: "linear-gradient(135deg,#e23744 0%,#a30d18 100%)" }}>
          <div className="top">
            <button className="sd-icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
            <button className="sd-icon-btn"><Icon name="share" size={16} /></button>
          </div>
          <span style={{ position: "absolute", bottom: 40, right: 16, background: "var(--ae-success)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 7 }}>Åpen</span>
          <div className="sd-logo"><img src="dugnad/assets/mcdonalds.png" alt="McDonalds" /></div>
        </div>
        <div className="sd-head" style={{ paddingBottom: 10 }}>
          <h1>McDonalds Laguneveien</h1>
          <div className="sd-rating"><span className="stars">★★★★★</span><b>4,3</b> <span>(3,2K)</span> · <span>Burger · 15–25 min</span></div>
        </div>
        <div style={{ padding: "0 20px 6px" }}>
          <div className="dg-green-banner" style={{ padding: "11px 13px" }}>
            <span className="ic"><Crest team={team} size={30} fontSize={13} /></span>
            <div className="t">Du støtter {team.name} — klubben får en andel av kjøpet</div>
          </div>
        </div>
        <div className="sd-list" style={{ paddingTop: 12, paddingBottom: 24 }}>
          <div className="co-label" style={{ marginBottom: 0 }}>Meny</div>
          {PB_MENU.map((p) => {
            const q = qtyOf(p.nm);
            return (
              <div className="sd-prod dg-foodrow" key={p.nm} onClick={() => onProduct && onProduct(p)} style={{ cursor: "pointer" }}>
                <div className={"ph " + (p.ph || "img-pizza")}></div>
                <div>
                  <div className="nm">{p.nm}</div>
                  <div className="desc">{p.desc}</div>
                  <div className="row"><span className="star">★ 4,7</span><span>(3,2K)</span><span>·</span><span><Icon name="clock" size={11} style={{ display: "inline", verticalAlign: "-2px" }} /> 30 min</span></div>
                </div>
                <div className="price">NOK {p.price}</div>
                {q > 0
                  ? <div className="dg-foodstep" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setFoodQty(p.nm, q - 1)} aria-label="Færre"><Icon name="minus" size={15} /></button>
                      <span>{q}</span>
                      <button onClick={() => setFoodQty(p.nm, q + 1)} aria-label="Flere"><Icon name="plus" size={15} /></button>
                    </div>
                  : <button className="add" onClick={(e) => { e.stopPropagation(); onProduct && onProduct(p); }} aria-label="Velg"><Icon name="plus" size={18} strokeWidth={2.4} /></button>}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "sticky", bottom: 0, marginTop: "auto", padding: "0 18px 22px", background: "none" }}>
        <button className="ae-btn ae-btn--primary" onClick={() => count > 0 && onCart()} disabled={count === 0} style={{ justifyContent: "space-between", opacity: count === 0 ? 0.55 : 1 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 9, whiteSpace: "nowrap" }}><Icon name="cart" size={19} />{count > 0 ? `Til handlekurv · ${count} ${count === 1 ? "vare" : "varer"}` : "Legg til varer"}</span>
          {count > 0 && <span style={{ background: "rgba(255,255,255,0.22)", borderRadius: 999, padding: "2px 12px", fontSize: 14, whiteSpace: "nowrap" }}>{total} kr</span>}
        </button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 3b — Sportsbutikk (Intersport Lagunen, mote & sport) ============ */
const IS_TABS = ["Fotball", "Herre", "Dame", "Barn"];
const IS_SUBCATS = {
  Fotball: [["Fotballsko", "boot"], ["Fotball T-skjorter", "shirt"], ["Leggskinn", "shield"]],
  Herre: [["T-skjorter", "shirt"], ["Jakker", "jacket"]],
  Dame: [["Jakker", "jacket"], ["Tights", "shirt"]],
  Barn: [["Sko", "boot"], ["Drakter", "shirt"]],
};
const IS_PRODUCTS = [
  { nm: "Nike Phantom GX II Elite AG-Pro (Mad Voltage)", desc: "Toppmodellen fra Nikes Phantom-linje. Konstruert for kontroll og presisjon på kunstgress.", price: 3299, ph: "img-cake", tab: "Fotball", subcat: "Fotballsko", sizes: ["38", "39", "40", "41", "42", "42.5", "43"] },
  { nm: "Nike Mercurial Zoom Vapor 16 Elite AG-Pro", desc: "Mercurial Zoom Vapor 16 Elite gir eksplosiv fart og presis touch på kunstgress.", price: 3399, ph: "img-udon", tab: "Fotball", subcat: "Fotballsko", sizes: ["39", "40", "41", "42", "43", "44"] },
  { nm: "Nike Tiempo Legend 10 Elite AG-Pro", desc: "Tiempo Legend 10 Elite i mykt skinn for suveren komfort og ballkontroll.", price: 3149, ph: "img-restaur", tab: "Fotball", subcat: "Fotballsko", sizes: ["40", "41", "42", "43"] },
  { nm: "Nike Park Derby III Fotballdrakt", desc: "Lett og pustende fotballdrakt i Dri-FIT for kamp og trening.", price: 449, ph: "img-bowl", tab: "Fotball", subcat: "Fotball T-skjorter", sizes: ["S", "M", "L", "XL"], colors: ["Rød", "Blå", "Hvit"] },
  { nm: "Nike Dri-FIT T-skjorte Herre", desc: "Lett og pustende treningstrøye i Dri-FIT som holder deg tørr.", price: 399, ph: "img-cafe", tab: "Herre", subcat: "T-skjorter", sizes: ["S", "M", "L", "XL"], colors: ["Sort", "Hvit", "Blå"] },
  { nm: "Nike Windrunner Jakke Herre", desc: "Klassisk, vindtett løpejakke med ikonisk chevron-design.", price: 1199, ph: "img-restaur", tab: "Herre", subcat: "Jakker", sizes: ["M", "L", "XL"], colors: ["Sort", "Marine"] },
  { nm: "Nike Running Division Løpejakke Dame", desc: "Romslig løpejakke med refleks for trygg løping i mørket.", price: 1499, ph: "img-bowl", tab: "Dame", subcat: "Jakker", sizes: ["S", "M", "L"], colors: ["Grå", "Sort"] },
  { nm: "Umbro Mini-draktsett Barn", desc: "Lett og komfortabelt draktsett for de minste supporterne.", price: 549, ph: "img-cake", tab: "Barn", subcat: "Drakter", sizes: ["110", "120", "130", "140"], colors: ["Rød", "Blå"] },
];

function DGSportStore({ onCart, onBack, foodCart, addFood, toast, team = FANA }) {
  const [tab, setTab] = React.useState("Fotball");
  const [subcat, setSubcat] = React.useState(null);
  const [modal, setModal] = React.useState(null);
  const [searching, setSearching] = React.useState(false);
  const [query, setQuery] = React.useState("");
  React.useEffect(() => { setSubcat(null); }, [tab]);
  const count = foodCart.reduce((s, i) => s + i.qty, 0);
  const subcats = IS_SUBCATS[tab] || [];
  const filtered = IS_PRODUCTS.filter((p) => {
    const byQ = !query.trim() || (p.nm + " " + p.desc).toLowerCase().includes(query.toLowerCase());
    return p.tab === tab && (!subcat || p.subcat === subcat) && byQ;
  });
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 5 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="sd-hero" style={{ height: 168, background: "linear-gradient(135deg,#324b9e 0%,#16235c 100%)" }}>
          <div className="top">
            <button className="sd-icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
            <button className="sd-icon-btn" onClick={() => toast && toast("Lenke kopiert")}><Icon name="share" size={16} /></button>
          </div>
          <span style={{ position: "absolute", bottom: 40, right: 16, background: "var(--ae-success)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 7 }}>Åpen</span>
          <div className="sd-logo"><img src="dugnad/assets/intersport.png" alt="Intersport" /></div>
        </div>
        <div className="sd-head" style={{ paddingBottom: 8 }}>
          <h1>Intersport Lagunen</h1>
          <div className="sd-rating"><span className="stars">★★★★★</span><b>4,6</b> <span>(2,1K vurderinger)</span> · <span>NOK</span></div>
          <div className="sd-actions">
            <button className="sd-pill info" onClick={() => toast && toast("Mer informasjon — kommer snart")}><Icon name="info" size={14} />Mer informasjon</button>
            <button className="sd-pill share" onClick={() => toast && toast("Lenke kopiert")}><Icon name="share" size={13} />Del</button>
          </div>
        </div>
        <div style={{ padding: "0 20px 6px" }}>
          <div className="dg-green-banner" style={{ padding: "11px 13px" }}>
            <span className="ic"><Crest team={team} size={30} fontSize={13} /></span>
            <div className="t">Du støtter {team.name} — klubben får en andel av kjøpet</div>
          </div>
        </div>
        <div className="sd-search" onClick={() => setSearching(true)} style={{ marginTop: 4 }}>
          <Icon name="search" size={16} />
          {searching
            ? <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Søk i Intersport Lagunen" style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14, color: "var(--ae-midnight)" }} />
            : <span>Søk i Intersport Lagunen</span>}
        </div>
        <div className="sd-rtabs">
          {IS_TABS.map((t) => <div key={t} className={"sd-rtab" + (t === tab ? " on" : "")} onClick={() => setTab(t)}>{t}</div>)}
        </div>
        {subcats.length > 0 && (
          <div className="sd-subcats">
            {subcats.map(([nm, ic]) => (
              <button key={nm} className="sd-subcat" data-on={subcat === nm} onClick={() => setSubcat((v) => v === nm ? null : nm)}><Icon name={ic} size={16} />{nm}</button>
            ))}
          </div>
        )}
        <div style={{ paddingTop: 8, paddingBottom: 24 }}>
          {filtered.length === 0 && <div style={{ padding: "24px 20px", color: "var(--ae-gray-500)", fontSize: 13.5 }}>Ingen produkter i denne kategorien ennå.</div>}
          {filtered.map((p) => (
            <div className="sd-rprod" key={p.nm} onClick={() => setModal(p)}>
              <div className={"ph " + p.ph}></div>
              <div className="body">
                <div className="nm">{p.nm}</div>
                <div className="desc">{p.desc}</div>
                <div className="meta"><span className="star">★ 0,0</span> (0 vurderinger) · <Icon name="clock" size={11} style={{ display: "inline", verticalAlign: "-2px" }} /> 60 min</div>
              </div>
              <div className="price">NOK {p.price}</div>
            </div>
          ))}
        </div>
      </div>
      {count > 0 && (
        <div style={{ position: "sticky", bottom: 0, marginTop: "auto", padding: "0 18px 22px", background: "none" }}>
          <button className="ae-btn ae-btn--primary" onClick={onCart} style={{ justifyContent: "center" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9, whiteSpace: "nowrap" }}><Icon name="cart" size={19} />Til handlekurv · {count} {count === 1 ? "vare" : "varer"}</span>
          </button>
        </div>
      )}
      <div className="ae-home-indicator"></div>
      {modal && <ProductModal product={modal} store={{ nm: "Intersport Lagunen", kind: "retail" }} onClose={() => setModal(null)} onOrder={(item) => { for (let i = 0; i < item.q; i++) addFood(item); setModal(null); toast && toast(item.q + "× " + item.nm + " lagt i kurven"); }} toast={toast} />}
    </React.Fragment>
  );
}

/* ============ SCREEN 4 — Handlekurv / kasse ============ */
function DGCheckout({ onPlace, onBack, foodCart, setFoodQty, team = FANA, payMethod, onChangePay, onChangeAddress }) {
  const [mode, setMode] = React.useState("delivery");
  const subtotal = foodCart.reduce((s, i) => s + i.price * i.qty, 0);
  const club = Math.round(subtotal * 0.08);
  const levering = mode === "delivery" ? 39 : 0;
  const total = subtotal + levering;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="co-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Til kassen</h1>
        <span></span>
      </div>
      <div className="ae-body co-body">
        <div className="dg-donate">
          <Crest team={team} size={42} fontSize={18} />
          <div className="body">
            <div className="t">Av denne bestillingen går <b>{club} kr</b> til {team.name}</div>
            <div className="s">Andelen trekkes fra butikkens margin — du betaler ikke mer</div>
          </div>
        </div>

        <div className="co-card">
          <div className="co-seg">
            <button aria-selected={mode === "delivery"} onClick={() => setMode("delivery")}><Icon name="truck" size={16} />Levering</button>
            <button aria-selected={mode === "pickup"} onClick={() => setMode("pickup")}><Icon name="bag" size={16} />Hent selv</button>
          </div>
          <div className="co-row">
            <div className="ic"><Icon name={mode === "delivery" ? "pin" : "store"} size={18} /></div>
            {mode === "delivery"
              ? <div className="body"><div className="t">Hjemme · Vestre Strømkaien 7</div><div className="s">5012 Bergen</div></div>
              : <div className="body"><div className="t">McDonalds Laguneveien</div><div className="s">Nesttunvegen 94 · klar om 15–20 min</div></div>}
            {mode === "delivery" && <button className="edit" onClick={onChangeAddress}>Endre</button>}
          </div>
        </div>

        <div className="co-card">
          <div className="co-label">Din bestilling</div>
          {foodCart.map((i) => (
            <div className="co-item" key={i.nm}>
              <div className={"ph " + (i.ph || "img-pizza")}></div>
              <div>
                <div className="nm">{i.nm}</div>
                <div className="dg-foodstep sm">
                  <button onClick={() => setFoodQty(i.nm, i.qty - 1)} aria-label="Færre"><Icon name="minus" size={14} /></button>
                  <span>{i.qty}</span>
                  <button onClick={() => setFoodQty(i.nm, i.qty + 1)} aria-label="Flere"><Icon name="plus" size={14} /></button>
                </div>
              </div>
              <div className="pr" style={{ whiteSpace: "nowrap" }}>{i.price * i.qty} NOK</div>
            </div>
          ))}
        </div>

        <div className="co-card">
          <div className="co-label">Betaling</div>
          <div className="co-row">
            {payMethod && payMethod.kind !== "vipps"
              ? <div className="ic"><Icon name={payMethod.id === "wallet" ? "wallet" : payMethod.id === "cash" ? "cash" : "copy"} size={18} /></div>
              : <div className="ic dg-vipps-ic"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></div>}
            <div className="body"><div className="t">{payMethod ? payMethod.nm : "Vipps"}</div><div className="s">{payMethod ? payMethod.s : "•••• 4421"}</div></div>
            <button className="edit" onClick={onChangePay}>Endre</button>
          </div>
        </div>

        <div className="co-card co-totals">
          <div className="ln"><span>Delsum</span><span>{subtotal} NOK</span></div>
          <div className="ln"><span>Leveringsgebyr</span><span>{levering === 0 ? "Gratis" : levering + " NOK"}</span></div>
          <div className="ln" style={{ color: "var(--ae-success)", fontWeight: 700 }}><span>Til {team.name}</span><span>inkludert · {club} NOK</span></div>
          <div className="ln grand"><span>Totalt</span><span>{total} NOK</span></div>
        </div>
      </div>
      <div className="co-foot">
        <SwipeButton variant="purple" label="Sveip for å betale" amount={total + " kr"} doneLabel="Betaler…" onComplete={onPlace} />
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN 5 — Bekreftelse / sporing ============ */
const DG_STEPS = [
  { t: "Bekreftet", ic: "checkCircle" },
  { t: "Tilberedes", ic: "store" },
  { t: "På vei", ic: "truck" },
  { t: "Levert", ic: "check" },
];
/* Animated circular countdown clock — sweeping hand + depleting ring. */
function CountdownClock({ secs, total }) {
  const R = 27, C = 2 * Math.PI * R;
  const frac = total ? Math.max(0, secs / total) : 0;
  const hand = (secs % 60) * 6;
  const wrap = (secs % 60) === 0;
  return (
    <div className="dg-clock">
      <svg width="70" height="70" viewBox="0 0 70 70">
        <circle cx="35" cy="35" r="27" fill="#fff" stroke="var(--ae-purple-100)" strokeWidth="5" />
        <circle cx="35" cy="35" r="27" fill="none" stroke="var(--ae-purple-600)" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 35 35)" style={{ transition: "stroke-dashoffset 1s linear" }} />
        <line x1="35" y1="35" x2="35" y2="15" stroke="var(--ae-purple-700)" strokeWidth="3" strokeLinecap="round" transform={"rotate(" + hand + " 35 35)"} style={{ transition: wrap ? "none" : "transform .85s cubic-bezier(.34,1.56,.5,1)" }} />
        <circle cx="35" cy="35" r="3.4" fill="var(--ae-purple-700)" />
      </svg>
    </div>
  );
}

const DG_ETA_START = 12 * 60;
function DGTrack({ onBack, onChat, onCall, team = FANA }) {
  const active = 2; // "På vei"
  const [secs, setSecs] = React.useState(DG_ETA_START);
  React.useEffect(() => { const id = setInterval(() => setSecs((s) => s > 0 ? s - 1 : 0), 1000); return () => clearInterval(id); }, []);
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, "0");
  return (
    <div className="tk dg-tk">
      <StatusBar />
      <div className="tk-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Spor bestilling</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="tk-map">
        <div className="dr-map-bg">
          <div className="water" style={{ width: 130, height: 120, right: -20, top: 90 }}></div>
          <div className="park" style={{ width: 80, height: 60, left: 24, top: 130 }}></div>
          <div className="road" style={{ width: 360, left: -20, top: 96, rotate: "6deg" }}></div>
          <div className="road" style={{ width: 300, left: 30, top: 170, rotate: "-10deg" }}></div>
          <div className="road" style={{ width: 7, height: 220, left: 250, top: 20, borderRadius: 7 }}></div>
        </div>
        <svg className="tk-route" viewBox="0 0 375 230" preserveAspectRatio="none"><path className="road2" d="M70 95 C 130 130, 180 110, 240 150" /></svg>
        <div className="tk-pin store" style={{ left: 70, top: 95 }}><Icon name="store" size={14} /></div>
        <div className="tk-pin dest" style={{ left: 250, top: 158 }}><Icon name="pin" size={14} /></div>
        <div className="tk-driver" style={{ left: "58%", top: "56%" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="17" r="3.2"/><circle cx="18" cy="17" r="3.2"/><path d="M6 17 10 8h4l3 5"/><path d="M10 8h5"/></svg>
        </div>
      </div>
      <div className="tk-card">
        <div className="tk-card-scroll">
          <div className="dg-donate" style={{ marginBottom: 16 }}>
            <Crest team={team} size={40} fontSize={17} />
            <div className="body"><div className="t">Takk! Du bidro med <b>28 kr</b> til {team.name} ❤️</div></div>
          </div>

          <div className="tk-status-head">
            <div className="pulse-dot"><span className="ic"><Icon name="navigation" size={20} /></span></div>
            <div className="txt"><h2>På vei til deg</h2><p>Mayank C. har hentet bestillingen og er på vei.</p></div>
          </div>

          <div className="dg-eta-hero">
            <div className="row">
              <CountdownClock secs={secs} total={DG_ETA_START} />
              <div className="eta-text"><div className="big" key={mm}>{mm}<span className="u">min</span></div><div className="sub">{mm}:{ss} igjen</div></div>
              <div className="dg-eta-otp">
                <div className="l">Din kode</div>
                <div className="code"><span>2</span><span>5</span><span>7</span><span>9</span></div>
              </div>
            </div>
            <div className="eta-acts">
              <button className="call" onClick={onCall}><Icon name="phone" size={18} />Ring</button>
              <button className="chat" onClick={onChat}><Icon name="message" size={18} />Chat</button>
            </div>
          </div>

          <div className="tk-steps">
            {DG_STEPS.map((s, i) => {
              const state = i < active ? "done" : i === active ? "active" : "";
              return (
                <div className={"tk-step " + state} key={s.t}>
                  <div className="rail">
                    <div className="node">{state === "done" ? <Icon name="check" size={14} strokeWidth={2.6} /> : <Icon name={s.ic} size={14} />}</div>
                    {i < DG_STEPS.length - 1 && <div className="line"></div>}
                  </div>
                  <div className="body" style={s.t === "Levert" ? { flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 } : undefined}>
                    <div className="t">{s.t}</div>
                    {s.t === "Levert" && <button className="dg-mottatt" onClick={onBack}><Icon name="check" size={14} strokeWidth={2.6} />Mottatt</button>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="tk-person">
            <div className="av" style={{ background: "linear-gradient(135deg,#d9a589,#97633f)" }}><Icon name="user" size={24} /></div>
            <div className="body">
              <div className="nm">Mayank C.</div>
              <div className="role" style={{ flexWrap: "wrap", gap: 6 }}>
                <span className="dg-via"><Crest team={team} size={14} fontSize={8} />{team.name}-medlem</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--ae-success)", fontWeight: 700, fontSize: 11 }}><Icon name="shield" size={12} />Verifisert med BankID</span>
              </div>
            </div>
          </div>

          <div className="tk-addr">
            <span className="ic"><Icon name="store" size={16} /></span>
            <div><div className="k">Hentet fra</div><div className="v">McDonalds Laguneveien · sponsor av {team.name}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TEAMS, Crest, DGHome, DGTeam, DGStore, DGCheckout, DGTrack });
