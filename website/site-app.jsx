/* Ærend nettside — hash-ruter + handlekurv-tilstand.
   Egne delbare URL-er:
     #/                      forside
     #/kampanjer             alle Sædalen-kampanjer
     #/kampanje/:id          lag-/kampanje-side (delbar)
     #/kampanje/:id/produkt/:boxId  produktdetalj (delbar)
     #/kampanje/:id/kasse    betaling
     #/takk/:id              kvittering (konfetti)
   <WSite mobile /> brukes av begge HTML-fanene. */

function wParseHash() {
  const raw = (location.hash || "").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  if (parts.length === 0) return { name: "clubs" };
  if (parts[0] === "vilkar") return { name: "terms" };
  if (parts[0] === "personvern") return { name: "privacy" };
  if (parts[0] === "hjem") return { name: "home" };
  if (parts[0] === "kampanjer") return { name: "campaigns" };
  if (parts[0] === "kampanje" && parts[1]) {
    if (parts[2] === "kasse") return { name: "checkout", id: parts[1] };
    if (parts[2] === "produkt" && parts[3]) return { name: "product", id: parts[1], boxId: parts[3] };
    return { name: "detail", id: parts[1] };
  }
  if (parts[0] === "takk") return { name: "confirm", id: parts[1] || null };
  return { name: "home" };
}

function WSite({ mobile }) {
  const [route, setRoute] = React.useState(wParseHash());
  const [cart, setCart] = React.useState([]);
  const [club, setClub] = React.useState(WCLUB_DEFAULT_CLUB);
  const [accepted, setAccepted] = React.useState(() => wcgHasAccepted());

  React.useEffect(() => {
    const onHash = () => { setRoute(wParseHash()); window.scrollTo({ top: 0, behavior: "auto" }); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const campaigns = wClubCampaigns(club);
  const totalRaised = campaigns.reduce((s, c) => s + parseNok(c.raised), 0);
  const campById = (id) => campaigns.find((c) => c.id === id) || null;
  const nav = (hash) => { if (location.hash === hash) setRoute(wParseHash()); else location.hash = hash; };
  const goClubs = () => nav("#/");
  const goHome = () => nav("#/hjem");
  const goCampaigns = () => nav("#/kampanjer");
  const openCampaign = (c) => nav("#/kampanje/" + c.id);
  const openProduct = (c, b) => nav("#/kampanje/" + c.id + "/produkt/" + b.id);
  const goCheckout = (id) => nav("#/kampanje/" + id + "/kasse");
  const goConfirm = (id) => nav("#/takk/" + id);

  const scrollTo = (id) => {
    const doScroll = () => { const el = document.getElementById(id); if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 70; window.scrollTo({ top: y, behavior: "smooth" }); } };
    if (route.name !== "home") { location.hash = "#/hjem"; setTimeout(doScroll, 90); } else doScroll();
  };

  /* cart */
  const cartQty = (key) => { const it = cart.find((x) => x.key === key); return it ? it.qty : 0; };
  const cartTotal = cart.reduce((s, it) => s + it.box.price * it.qty, 0);
  const addToCart = (c, b, q = 1) => {
    const key = c.id + "-" + b.id;
    setCart((cur) => { const ex = cur.find((x) => x.key === key); return ex ? cur.map((x) => x.key === key ? { ...x, qty: x.qty + q } : x) : [...cur, { key, campaign: c, box: b, qty: q }]; });
  };
  const setCartQty = (key, q) => setCart((cur) => q <= 0 ? cur.filter((x) => x.key !== key) : cur.map((x) => x.key === key ? { ...x, qty: q } : x));
  const clearCart = () => setCart([]);
  const cartProps = { cart, cartTotal, cartQty, addToCart, setCartQty, clearCart };

  const cur = route.id ? campById(route.id) : null;

  const goBack = () => { if (window.history.length > 1) window.history.back(); else location.hash = "#/"; };
  if (route.name === "terms" || route.name === "privacy")
    return <WLegalPage type={route.name} onBack={goBack} />;

  if (!accepted) return <WConsentGate onAccept={() => setAccepted(true)} />;

  if (route.name === "clubs") {
    /* Før klubbvalg er flaten Reens egen — korall på marineblå. */
    return (
      <div className="w-themeroot" style={WCLUB_DEFAULT.vars}>
        <ClubPicker onPick={(c) => { setClub(wBuildClub(c)); if (window.aeSplash) window.aeSplash(); goHome(); }} />
      </div>
    );
  }

  let body;
  if (route.name === "campaigns") body = <CampaignsPage camps={campaigns} club={club} totalRaised={totalRaised} onOpen={openCampaign} goHome={goHome} />;
  else if (route.name === "detail" && cur) body = <CampaignDetail campaign={cur} {...cartProps} onCheckout={() => goCheckout(cur.id)} onProduct={(b) => openProduct(cur, b)} goCampaigns={goCampaigns} />;
  else if (route.name === "product" && cur) {
    const box = (cur.boxes || []).find((b) => b.id === route.boxId) || (cur.boxes || [])[0];
    body = box
      ? <CampaignProduct campaign={cur} box={box} {...cartProps} onCheckout={() => goCheckout(cur.id)} onBack={() => openCampaign(cur)} goCampaigns={goCampaigns} />
      : <CampaignDetail campaign={cur} {...cartProps} onCheckout={() => goCheckout(cur.id)} onProduct={(b) => openProduct(cur, b)} goCampaigns={goCampaigns} />;
  }
  else if (route.name === "checkout" && cur) body = <CampaignCheckout cart={cart} cartTotal={cartTotal} setCartQty={setCartQty} onBack={() => openCampaign(cur)} onPlace={() => goConfirm(cur.id)} goCampaigns={goCampaigns} />;
  else if (route.name === "confirm") body = <CampaignConfirm cart={cart} campaign={cur} goCampaigns={() => { clearCart(); goCampaigns(); }} goHome={() => { clearCart(); goHome(); }} />;
  else body = <LandingPage onCampaigns={goCampaigns} onBuy={openCampaign} onScroll={scrollTo} club={club} camps={campaigns} totalRaised={totalRaised} />;

  const onHome = route.name === "home";
  return (
    <div className="w-themeroot" style={(club && club.vars) || {}}>
      <WNav onCampaigns={goCampaigns} onScroll={scrollTo} goHome={goHome} goClubs={goClubs} club={club} />
      {body}
      <WFooter onScroll={scrollTo} onCampaigns={goCampaigns} club={club} />
      {mobile && onHome && <div className="w-mobile-cta"><button className="w-btn w-btn--primary w-btn--lg" onClick={goCampaigns}><WIcon name="box" size={18} />Se kampanjer</button></div>}
    </div>
  );
}

Object.assign(window, { WSite, wParseHash });
