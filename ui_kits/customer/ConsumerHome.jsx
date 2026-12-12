/* Consumer — Home (purple hero, category wheel, feed) */

/* Auto-rotating exclusive-offer carousel (cycles like the app, dots track position). */
function PromoCarousel({ onOpen }) {
  const offers = [
    { eyebrow: "Hei, i dag er det", title: "Sunn dag", sub: "Spesialrabatt i dag", badge: "−20%", was: "40 NOK", now: "20 NOK", img: "radial-gradient(circle at 70% 50%,#6ec291,#3d9261)" },
    { eyebrow: "Kun i kveld", title: "Pizzakveld", sub: "2 for 1 på alle pizzaer", badge: "2-for-1", was: "298 NOK", now: "149 NOK", img: "radial-gradient(circle at 70% 50%,#f0a868,#c4622e)" },
    { eyebrow: "Helgekos", title: "Sushi-fest", sub: "Fri levering i helgen", badge: "Fri frakt", was: "49 NOK", now: "0 NOK", img: "radial-gradient(circle at 70% 50%,#8a9bd8,#4b5da8)" },
    { eyebrow: "Søtt avbrekk", title: "Kakefredag", sub: "−30% på bakeri", badge: "−30%", was: "89 NOK", now: "62 NOK", img: "radial-gradient(circle at 70% 50%,#e89bb8,#b8557e)" },
    { eyebrow: "Friske varer", title: "Grønt & godt", sub: "Rabatt på frukt", badge: "−15%", was: "60 NOK", now: "51 NOK", img: "radial-gradient(circle at 70% 50%,#9bd49a,#5a9e58)" },
  ];
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % offers.length), 3400);
    return () => clearInterval(t);
  }, [paused]);
  const o = offers[i];
  return (
    <div className="h-promo-card" onClick={onOpen}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="copy">
        <span className="eyebrow">{o.eyebrow}</span>
        <span className="title" key={"t" + i}>{o.title}</span>
        <span className="sub">{o.sub}</span>
        <div className="dots">
          {offers.map((_, k) => (
            <span key={k} className={k === i ? "on" : ""} onClick={(e) => { e.stopPropagation(); setI(k); }}></span>
          ))}
        </div>
      </div>
      <div className="img" key={"i" + i} style={{ background: o.img }}>
        <span className="badge">{o.badge}</span>
        <span className="price"><span className="strike">{o.was}</span>{o.now}</span>
      </div>
    </div>
  );
}

/* Drag-to-spin category wheel (mouse + touch) with momentum + snap. */
function CategoryWheel({ cats, onOpen }) {
  const wheelRef = React.useRef(null);
  const rot = React.useRef(0);
  const vel = React.useRef(0);
  const raf = React.useRef(0);
  const drag = React.useRef(null);
  const moved = React.useRef(0);
  const justDragged = React.useRef(false);
  const N = cats.length;
  const R = 110;
  const SEG = 360 / N;

  const apply = () => {
    const w = wheelRef.current; if (!w) return;
    const chips = w.querySelectorAll(".chip");
    chips.forEach((c, i) => {
      const A = i * SEG + rot.current;
      c.style.transform = "rotate(" + A + "deg) translateY(" + (-R) + "px) rotate(" + (-A) + "deg)";
    });
  };

  const center = () => {
    const r = wheelRef.current.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const angleAt = (e) => {
    const c = center();
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    return Math.atan2(p.clientY - c.y, p.clientX - c.x) * 180 / Math.PI;
  };

  const onDown = (e) => {
    cancelAnimationFrame(raf.current);
    drag.current = { last: angleAt(e) };
    moved.current = 0; vel.current = 0;
    wheelRef.current.classList.add("dragging");
  };
  const onMove = (e) => {
    if (!drag.current) return;
    if (e.cancelable && e.touches) e.preventDefault();
    const a = angleAt(e);
    let d = a - drag.current.last;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.current.last = a;
    moved.current += Math.abs(d);
    rot.current += d;
    vel.current = d;
    apply();
  };
  const snap = () => {
    const target = Math.round(rot.current / SEG) * SEG;
    const start = rot.current, t0 = performance.now(), dur = 420;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      rot.current = start + (target - start) * ease(k);
      apply();
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    justDragged.current = moved.current > 8;
    wheelRef.current && wheelRef.current.classList.remove("dragging");
    const glide = () => {
      rot.current += vel.current;
      vel.current *= 0.95;
      apply();
      if (Math.abs(vel.current) > 0.15) raf.current = requestAnimationFrame(glide);
      else snap();
    };
    if (Math.abs(vel.current) > 0.4) raf.current = requestAnimationFrame(glide); else snap();
  };

  React.useLayoutEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // One full, smooth revolution the first time the wheel appears after login.
    // -360 and 0 render the chips in the *same* spots, so there's no visual jump —
    // they just travel one loop and settle. Gated so it doesn't replay on every
    // return to Home; reset on login (see index.html).
    const playIntro = !window.__aeWheelSpun && !reduce;
    rot.current = playIntro ? -360 : 0;
    apply();
    const id = requestAnimationFrame(() => wheelRef.current && wheelRef.current.setAttribute("data-anim", ""));
    let introRaf = 0, kickTimer = 0;
    if (playIntro) {
      window.__aeWheelSpun = true;
      const start = -360, dur = 1300, delay = 160;
      const ease = (x) => 1 - Math.pow(1 - x, 3); // ease-out cubic — fast then settles
      let t0 = 0;
      const spin = (t) => {
        if (!t0) t0 = t;
        const k = Math.min(1, (t - t0) / dur);
        rot.current = start + (0 - start) * ease(k);
        apply();
        if (k < 1) introRaf = requestAnimationFrame(spin);
      };
      kickTimer = setTimeout(() => { introRaf = requestAnimationFrame(spin); }, delay);
    }
    const mv = (e) => onMove(e), up = () => onUp();
    window.addEventListener("mousemove", mv);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", mv, { passive: false });
    window.addEventListener("touchend", up);
    return () => {
      cancelAnimationFrame(id); cancelAnimationFrame(raf.current);
      if (introRaf) cancelAnimationFrame(introRaf);
      if (kickTimer) clearTimeout(kickTimer);
      window.removeEventListener("mousemove", mv);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", mv);
      window.removeEventListener("touchend", up);
    };
  }, []);

  const clickChip = (c) => {
    if (justDragged.current) { justDragged.current = false; return; }
    onOpen(c.type);
  };

  return (
    <div className="h-wheel" ref={wheelRef} onMouseDown={onDown} onTouchStart={onDown}>
      <div className="ring-bg"></div>
      {cats.map((c) => (
        <div key={c.label} className="chip" onClick={() => clickChip(c)}>
          <span className="wall"></span>
          <span className="face">
            <span className="sheen"></span>
            <span className="ic"><Icon name={c.ic} size={19} /></span>
            <span className="lb">{c.label}</span>
          </span>
        </div>
      ))}
      <div className="orb">
        <span className="wall"></span>
        <span className="face"><img src="../../assets/aerend-mark-coral.svg" alt="" /><span className="gloss"></span></span>
      </div>
    </div>
  );
}

function ConsumerHome({ onOpenStore, onOpenCategory, onSearch, onReels, onMode, onSurprise, toast }) {
  const [fav, setFav] = React.useState({});
  const [mode, setMode] = React.useState("local");
  const toggleFav = (e, nm) => {
    e.stopPropagation();
    setFav((f) => { const n = { ...f, [nm]: !f[nm] }; toast && toast(n[nm] ? "Lagt til i Lagrede" : "Fjernet fra Lagrede"); return n; });
  };
  const cats = [
    { cls: "top", label: "Restaurant", ic: "fork", type: "food" },
    { cls: "tr", label: "Mote", ic: "shirt", type: "retail" },
    { cls: "br", label: "Mat & fisk", ic: "fish", type: "food" },
    { cls: "bottom", label: "Kunst", ic: "sparkle", type: "retail" },
    { cls: "bl", label: "Gaver", ic: "tag", type: "retail" },
    { cls: "tl", label: "Interiør", ic: "home", type: "retail" },
  ];
  const lunch = [
    { nm: "Sushi no Midori", loc: "Vestre Strømkaien 7", img: "img-sushi" },
    { nm: "Mola Udon", loc: "Torget 6", img: "img-udon" },
    { nm: "Le St Andre Cafe", loc: "Bryggen 4", img: "img-cafe" },
  ];
  const fast = [
    { nm: "Shakaraku Joy", loc: "Bryggen 4", img: "img-restaur" },
    { nm: "Pizza Forno", loc: "Markedet 3", img: "img-pizza", closed: true, opensAt: "16:00" },
  ];
  const Card = ({ r }) => (
    <div className="h-rcard" onClick={() => onOpenStore(r)}>
      <div className={"img " + r.img}>
        <span className="open" style={r.closed ? { background: "var(--ae-gray-500,#8a83a0)" } : null}>{r.closed ? "Stengt" : "Åpen"}</span>
        <span className={"fav" + (fav[r.nm] ? " on" : "")} onClick={(e) => toggleFav(e, r.nm)}><Icon name="heart" size={13} fill={!!fav[r.nm]} /></span>
      </div>
      <div className="info">
        <span className="name">{r.nm}</span>
        <span className="loc">{r.loc}</span>
        <div className="meta">
          <span className="price">$$$<span className="grey">$$</span></span>
          <span className="time"><Icon name="clock" size={12} />20–40 min</span>
        </div>
      </div>
    </div>
  );
  return (
    <React.Fragment>
      {/* Statuslinjen ligger over heroen og må bære heroens toppfarge — ikke
          aksentfargen, som etter reskinen ga et korallbånd over navy. */}
      <div style={{ background: "#1B3A5C" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="h-hero">
          <div className="h-hero-top">
            <div className="h-circle-btn acid" onClick={onReels}><Icon name="layers" size={19} /><span>Sveip</span></div>
            <div className="h-loc">
              <div className="label">Leverer til</div>
              <div className="place"><Icon name="pin" size={13} /> Bergen, Hordaland</div>
            </div>
            <ModeChip light onClick={onMode} />
          </div>
          <div className="h-search" onClick={onSearch}>
            <Icon name="search" size={16} style={{ color: "var(--ae-purple-600)" }} />
            <span>Spør Ærend AI eller søk…</span>
            <span className="spark"><Icon name="sparkle" size={16} fill /></span>
          </div>
          <CategoryWheel cats={cats} onOpen={onOpenCategory} />
        </div>
        <div className="h-feed">
          <div className="h-toggle-card">
            <div className={"opt" + (mode === "local" ? "" : " faded")} onClick={() => setMode("local")}><span className="icon"><Icon name="scooter" size={15} /></span>Lokal levering</div>
            <div className={"opt" + (mode === "express" ? "" : " faded")} onClick={() => toast && toast("Ekspress kommer snart")}><span className="icon"><Icon name="zap" size={14} fill /></span>Ekspress<span className="pill">Snart</span></div>
          </div>
          <div>
            <div className="h-section-head"><h3>Redd overskuddsmat</h3><a className="h-see-all" onClick={onSurprise}>Se alle</a></div>
            <SurpriseEntry onOpen={onSurprise} />
          </div>
          <div>
            <div className="h-section-head"><h3>Ærend-eksklusivt tilbud</h3><a className="h-see-all" onClick={onSearch}>Se alle</a></div>
            <PromoCarousel onOpen={() => onOpenStore({ nm: "Forstandsby Store" })} />
          </div>
          <div>
            <div className="h-section-head"><h3>Lunsj i nærheten</h3><a className="h-see-all" onClick={onSearch}>Se alle</a></div>
            <div className="h-scroll-row">{lunch.map((r) => <Card key={r.nm} r={r} />)}</div>
          </div>
          <div>
            <div className="h-section-head"><h3>Raskest levering</h3><a className="h-see-all" onClick={onSearch}>Se alle</a></div>
            <div className="h-scroll-row">{fast.map((r) => <Card key={r.nm} r={r} />)}</div>
          </div>
          <div className="h-banner">
            <div className="copy">Vi garanterer alltid de laveste prisene i markedet.</div>
            <div className="img"><img src="../../assets/aerend-mark-coral.svg" alt="" /></div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}
window.ConsumerHome = ConsumerHome;
