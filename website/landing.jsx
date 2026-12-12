/* Ærend nettside (Sædalen IL) — navbar, footer og landingsside.
   Kun kampanjer. Bruker appens EKTE kampanje-kort (MkCampCard), nedtelling
   og konfetti, så nettsiden føles 1:1 med appen. */

const EMBED_BASE = "Customer-Dugnad-Prototype.html";
/* Build the live-app embed URL for the club the visitor is currently on.
   The prototype resolves ?embed=<club-id> against its own club list, so the
   mockup always matches the selected idrettslag (never hardcoded). */
const wEmbedSrc = (club) => EMBED_BASE + "?embed=" + encodeURIComponent((club && club.id) || "saedalen");
const EMBED_SRC = wEmbedSrc(null);

function WNav({ onCampaigns, onScroll, goHome, goClubs, club }) {
  const link = (id, label) => <a key={id} onClick={() => onScroll(id)}>{label}</a>;
  const c = club || WCLUB_DEFAULT;
  const [lang, setLang] = React.useState("no");
  return (
    <nav className="w-nav">
      <div className="w-platform">
        <div className="w-wrap w-platform-in">
          <span className="w-hero-by"><img className="w-hero-wordmark" src="website/assets/reen/logo-navy.svg" alt="Reen Dugnad" /><span className="w-hero-desc">Dugnadsplattformen for norske idrettslag</span><span className="w-hero-maker">utviklet av <strong>Ærend</strong></span></span>
        </div>
      </div>
      <div className="w-wrap w-nav-in">
        <div className="w-logo" onClick={goHome}>
          <span className="w-logo-crest" style={{ backgroundImage: `url(${c.logo})` }}></span>
          <span className="w-logo-text">{c.name}</span>
        </div>
        <div className="w-nav-links">
          {link("slik", "Slik funker det")}
          <a onClick={onCampaigns}>Kampanjer</a>
          <button type="button" className="w-nav-switch" onClick={goClubs} title="Bytt klubb">
            <WIcon name="layers" size={15} />Bytt klubb
          </button>
        </div>
        <div className="w-nav-cta">
          <div className="cp-lang" role="group" aria-label="Språk">
            <button type="button" aria-selected={lang === "no"} onClick={() => setLang("no")}>NO</button>
            <button type="button" aria-selected={lang === "en"} onClick={() => setLang("en")}>EN</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function WFooter({ onScroll, onCampaigns, club }) {
  const c = club || WCLUB_DEFAULT;
  return (
    <footer className="w-foot w-foot--min">
      <div className="w-wrap">
        <div className="w-foot-min">
          <div className="w-logo"><span className="w-logo-crest" style={{ backgroundImage: `url(${c.logo})` }}></span><span className="w-logo-text">{c.name}</span><span className="w-foot-rule"></span><span className="w-foot-credit">på <strong>Reen Dugnad</strong></span></div>
          <nav className="w-foot-min-links">
            <a onClick={onCampaigns}>Kampanjer</a>
            <a onClick={() => onScroll("slik")}>Slik funker det</a>
            <a href="mailto:ailogisticsas@gmail.com">ailogisticsas@gmail.com</a>
            <a onClick={() => { location.hash = "#/personvern"; }}>Personvern</a>
            <a onClick={() => { location.hash = "#/vilkar"; }}>Vilkår</a>
          </nav>
        </div>
        <div className="w-foot-min-bottom">© 2026 Reen Dugnad — et konsept av Ærend AS · Org. 925 123 456 · reendugnad.no</div>
      </div>
    </footer>
  );
}

/* Hero showcase — replaces the phone mockup. A cycling stack of the club's
   live matkasser: shows WHAT is sold (product, supplier, price) and HOW it
   helps the club (raised-to-goal + "rett i klubbkassa"). */
function WHeroShowcase({ camps, club, onBuy }) {
  const list = (camps || []).filter((c) => c.title);
  const [i, setI] = React.useState(0);
  const [out, setOut] = React.useState(null); // outgoing card index during a crossfade
  React.useEffect(() => {
    if (list.length < 2) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setI((x) => { setOut(x); return (x + 1) % list.length; }), 4200);
    return () => clearInterval(t);
  }, [list.length]);
  React.useEffect(() => {
    if (out == null) return;
    const t = setTimeout(() => setOut(null), 720);
    return () => clearTimeout(t);
  }, [out]);
  if (!list.length) return null;
  const crest = (cls) => club.logo
    ? <span className={"w-hs-crest " + (cls || "")} style={{ backgroundImage: `url(${club.logo})` }}></span>
    : <span className={"w-hs-crest init " + (cls || "")} style={{ background: club.accent }}>{club.init || club.name[0]}</span>;
  const renderCard = (c, cls, key) => {
    const minPrice = Math.min.apply(null, (c.boxes || []).map((b) => b.price));
    return (
      <div className={"w-hs-card " + cls} key={key}>
        <div className="w-hs-photo">
          <span className="w-hs-photo-lbl">matkasse-foto</span>
          <span className="w-hs-photo-crest">{crest()}</span>
          <span className="w-hs-photo-price">Fra {minPrice} kr</span>
        </div>
        <div className="w-hs-body">
          <div className="w-hs-team">{(c.clubUpper || club.name.toUpperCase())} · {c.team}</div>
          <div className="w-hs-title">{c.title}</div>
          <div className="w-hs-note"><WIcon name="box" size={14} />{c.note}</div>
          <div className="w-hs-prog"><span style={{ width: Math.min(100, c.goalPct || 0) + "%" }}></span></div>
          <div className="w-hs-benefit">
            <WIcon name="box" size={14} /><span><b>{c.sold}</b> produkter solgt</span>
            <span className="pct">{c.goalPct} % av målet</span>
          </div>
          <button type="button" className="w-hs-cta" onClick={() => onBuy && onBuy(c)}>
            Se produkter<WIcon name="arrowR" size={16} />
          </button>
        </div>
      </div>
    );
  };
  return (
    <div className="w-hs">
      <div className="w-hs-stack" aria-hidden="true"><span></span><span></span></div>
      <div className="w-hs-cards">
        {renderCard(list[i], "cur", "cur-" + i)}
        {out != null && out !== i && renderCard(list[out], "out", "out-" + out)}
      </div>
      <div className="w-hs-float">
        <span className="ic">{crest("sm")}</span>
        <div><div className="t">Rett i klubbkassen!</div><div className="s">{club.short || club.name} tjener på hvert kjøp</div></div>
      </div>
      <div className="w-hs-dots" aria-hidden="true">
        {list.map((_, k) => <span key={k} className={k === i ? "on" : ""}></span>)}
      </div>
    </div>
  );
}

/* Phone frame wrapping a LIVE embed of the real app (1:1). */
function WPhoneEmbed({ scale = 0.66, club }) {
  return (
    <div className="w-phone">
      <div className="w-phone-notch"></div>
      <div className="w-phone-embed" style={{ "--emb-scale": scale }}>
        <iframe src={wEmbedSrc(club)} title={`Ærend-appen — ${(club && club.name) || "kampanjer"}`} scrolling="no"></iframe>
      </div>
    </div>
  );
}

/* ---- Landing page ---- */
function LandingPage({ onCampaigns, onBuy, onScroll, club, camps, totalRaised }) {
  const mark = (cls, size) => club.logo
    ? <span className={"w-club-crest " + (cls || "")} style={{ backgroundImage: `url(${club.logo})` }}></span>
    : <span className={cls || ""} style={{ width: size || 22, height: size || 22, borderRadius: "50%", display: "inline-grid", placeItems: "center", background: club.accent, color: "#fff", fontWeight: 800, fontSize: Math.round((size || 22) * 0.42), flexShrink: 0, verticalAlign: "middle" }}>{club.init || club.name[0]}</span>;
  const steps = [
    { ic: "box", t: "Kjøp et produkt", s: `Velg ett av ${club.name} sine produkter — kortreist kvalitet levert hjem på døren.` },
    { ic: "heart", t: "Du bidrar til laget", s: "For hvert produkt du kjøper, gir du et bidrag rett i klubbkassen til laget du støtter." },
    { ic: "coins", t: "Laget når målet sitt", s: "Cupturer, draktsett og utstyr — dugnaden blir til virkelighet, uten dørbanking." },
  ];
  return (
    <div className="w-landing">
      {/* HERO */}
      <header className="w-hero" id="top">
        <div className="w-wrap w-hero-in">
          <div className="w-hero-copy">
            <span className="w-eyebrow"><WIcon name="heart" size={13} fill />{club.name}</span>
            <h1>Støtt laget.<br /><span className="accent">Kjøp gode produkter.</span></h1>
            <p className="w-lead">{club.name} har dugnad i Reen Dugnad. Kjøp produkter fra et eller flere av lagene — og motta kortreiste kvalitetsprodukter levert hjem, mens du samtidig bidrar rett i klubbkassen.</p>
            <div className="w-hero-cta">
              <button className="w-btn w-btn--primary w-btn--lg" onClick={onCampaigns}><WIcon name="box" size={19} />Se kampanjer</button>
            </div>
            <div className="w-hero-trust">
              <div className="stat"><span className="v"><WIcon name="box" size={18} stroke={2.4} />{camps.length}</span><span className="l">aktive kampanjer</span></div>
              <div className="div"></div>
              <div className="stat"><span className="v"><WIcon name="shield" size={18} stroke={2.4} />{camps.length} lag</span><span className="l">med aktiv kampanje</span></div>
              <div className="div"></div>
              <div className="stat"><span className="v"><WIcon name="bag" size={18} stroke={2.4} />{camps.reduce((s, c) => s + (c.sold || 0), 0)}</span><span className="l">produkter solgt</span></div>
            </div>
          </div>
          <div className="w-hero-visual">
            <WHeroShowcase camps={camps} club={club} onBuy={onBuy} />
          </div>
        </div>
      </header>

      {/* HOW IT WORKS */}
      <section className="w-sec" id="slik">
        <div className="w-wrap">
          <div className="w-sec-head">
            <button className="w-howcue" type="button" onClick={() => onScroll("slik-steps")}
              aria-label="Scroll ned for å se hvordan det fungerer" title="Scroll ned for å se hvordan det fungerer">
              <span className="w-howcue-pill"><WIcon name="sparkle" size={13} fill />Slik funker det</span>
              <span className="w-howcue-arrow"><WIcon name="chevD" size={18} stroke={2.4} /></span>
            </button>
            <h2 className="w-h2">Fra produkt til klubbkasse i tre steg</h2>
            <p className="w-lead">Samme kvalitet du ville handlet uansett — men hvert kjøp blir til en dugnad for {club.name}.</p>
          </div>
          <div className="w-steps" id="slik-steps">
            {steps.map((s, i) => (
              <div className="w-step" key={i}>
                <span className="w-step-num">{i + 1}</span>
                <div className="w-step-ic"><WIcon name={s.ic} size={26} fill={s.ic === "heart"} /></div>
                <h3>{s.t}</h3>
                <p>{s.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAMPAIGNS — app's real cards */}
      <section className="w-sec w-lav" id="kampanjer">
        <div className="w-wrap">
          <div className="w-sec-head">
            <span className="w-eyebrow"><WIcon name="box" size={13} />Aktive kampanjer</span>
            <h2 className="w-h2">{club.name} sine matkasser</h2>
            <p className="w-lead">Velg laget du vil støtte. Kjøp et produkt, så bidrar du rett i klubbkassen.</p>
          </div>
          <div className="w-camp-applist">
            {camps.map((c) => <MkCampCard c={c} key={c.id} onOpen={onBuy} web />)}
          </div>
        </div>
      </section>

    </div>
  );
}

Object.assign(window, { WNav, WFooter, LandingPage, WPhoneEmbed, WHeroShowcase, EMBED_SRC });
