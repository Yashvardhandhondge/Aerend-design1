/* Customer — store detail. Type-aware:
   food   → cuisine category tabs + food product rows
   retail → Fotball/Herre/Dame/Barn tabs + subcategory squares + product rows w/ price-right */

const DEF_FOOD = [
  { nm: "Red Sun Roll", desc: "8 biter. Tempura scampi og avokado.", price: 159, ph: "img-sushi", cat: "Sushi", drinks: AE_FOOD_DRINKS, extras: AE_FOOD_EXTRAS },
  { nm: "Laksenigiri-sett", desc: "10 biter fersk laks på sushiris, servert med wasabi og ingefær.", price: 189, ph: "img-sushi", cat: "Sushi", drinks: AE_FOOD_DRINKS, extras: AE_FOOD_EXTRAS },
  { nm: "Yakitori kylling", desc: "Grillede kyllingspyd i teriyaki, 4 stk.", price: 129, ph: "img-restaur", cat: "Varmretter", drinks: AE_FOOD_DRINKS, extras: AE_FOOD_EXTRAS },
  { nm: "Misosuppe", desc: "Tradisjonell japansk misosuppe med tofu og vårløk.", price: 59, ph: "img-bowl", cat: "Populært", drinks: AE_FOOD_DRINKS, extras: AE_FOOD_EXTRAS },
];
const DEF_RETAIL = [
  { nm: "Nike Phantom GX II Elite AG-Pro (Mad Voltage)", brand: "Torshov Sport", desc: "Nike Phantom GX II Elite AG-Pro er toppmodellen fra Nikes Phantom-linje. Konstruert for kontroll og presisjon på kunstgress.", price: 3299, ph: "img-cake", tab: "Fotball", subcat: "Fotballsko", sizes: ["38", "39", "40", "41", "42", "42.5", "43"] },
  { nm: "Nike Mercurial Zoom Vapor 16 Elite AG-Pro", brand: "Torshov Sport", desc: "Mercurial Zoom Vapor 16 Elite AG-Pro gir eksplosiv fart og presis touch på kunstgress.", price: 3399, ph: "img-udon", tab: "Fotball", subcat: "Fotballsko", sizes: ["39", "40", "41", "42", "43", "44"] },
  { nm: "Nike Tiempo Legend 10 Elite AG-Pro", brand: "Torshov Sport", desc: "Tiempo Legend 10 Elite AG-Pro i mykt skinn for suveren komfort og ballkontroll.", price: 3149, ph: "img-restaur", tab: "Fotball", subcat: "Fotballsko", sizes: ["40", "41", "42", "43"] },
  { nm: "Nike Running Division Reflective Løpejakke Dame", brand: "Torshov Sport", desc: "Denne romslige Nike Running Division-jakken har alle egenskapene du trenger for å bevege deg trygt i mørket.", price: 3149, ph: "img-bowl", tab: "Dame", subcat: "Jakker", sizes: ["S", "M", "L"], colors: ["Grå", "Sort"] },
  { nm: "Nike Dri-FIT T-skjorte Herre", brand: "Torshov Sport", desc: "Lett og pustende treningstrøye i Dri-FIT som holder deg tørr.", price: 399, ph: "img-cafe", tab: "Herre", subcat: "T-skjorter", sizes: ["S", "M", "L", "XL"], colors: ["Sort", "Hvit", "Blå"] },
];
const RETAIL_TABS = ["Fotball", "Herre", "Dame", "Barn"];
const RETAIL_SUBCATS = {
  Fotball: [["Fotballsko", "boot"], ["Fotball T-skjorter", "shirt"], ["Leggskinn", "shield"]],
  Herre: [["T-skjorter", "shirt"], ["Jakker", "jacket"]],
  Dame: [["Jakker", "jacket"], ["Tights", "shirt"]],
  Barn: [["Sko", "boot"], ["Drakter", "shirt"]],
};

function ConsumerStore({ store, onBack, onAdd, cartCount, onCart, toast }) {
  const isFood = (store?.kind || "food") === "food";
  const products = store?.products || (isFood ? DEF_FOOD : DEF_RETAIL);
  const [info, setInfo] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [modal, setModal] = React.useState(null);

  // food: category tabs from product cats; retail: Fotball/Herre/Dame/Barn + subcats
  const foodCats = ["Alt", ...Array.from(new Set(products.map((p) => p.cat)))];
  const [tab, setTab] = React.useState(isFood ? "Alt" : "Fotball");
  const subcats = isFood ? null : (RETAIL_SUBCATS[tab] || []);
  const [subcat, setSubcat] = React.useState(null);
  React.useEffect(() => { setSubcat(null); }, [tab]);

  const filtered = products.filter((p) => {
    const byQuery = !query.trim() || (p.nm + " " + (p.desc || "")).toLowerCase().includes(query.toLowerCase());
    if (isFood) return (tab === "Alt" || p.cat === tab) && byQuery;
    const byTab = p.tab === tab;
    const bySub = !subcat || p.subcat === subcat;
    return byTab && bySub && byQuery;
  });

  const placeholderName = store?.nm || "Forstandsby Store";
  const closed = !!(store && store.closed);
  const opensAt = (store && store.opensAt) || "10:00";

  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 5 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="sd-hero" style={store?.logo ? { background: store.logo.bg } : {}}>
          <div className="top">
            <button className="sd-icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
            <button className="sd-icon-btn" onClick={() => toast && toast("Lenke kopiert")}><Icon name="share" size={16} /></button>
          </div>
          <span className="open" style={{ position: "absolute", bottom: 44, right: 16, background: closed ? "var(--ae-gray-500,#8a83a0)" : "var(--ae-success)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 7 }}>{closed ? "Stengt" : "Åpen"}</span>
          <div className="sd-logo">{store?.logo ? <span style={{ fontWeight: 800, fontSize: 20, color: store.logo.fg || "var(--ae-purple-700)" }}>{store.logo.t}</span> : <Icon name={isFood ? "store" : "shirt"} size={34} />}</div>
        </div>
        <div className="sd-head">
          <h1>{placeholderName}</h1>
          <div className="sd-rating">
            <span className="stars">{"★★★★★"}</span>
            <b>4,9</b> <span>(12K vurderinger)</span> · <span>NOK</span>
          </div>
          <div className="sd-actions">
            <button className="sd-pill info" onClick={() => setInfo(true)}><Icon name="info" size={14} />Mer informasjon</button>
            <button className="sd-pill share" onClick={() => toast && toast("Lenke kopiert")}><Icon name="share" size={13} />Del</button>
          </div>
        </div>
        {closed && (
          <div style={{ margin: "12px 16px 0", display: "flex", alignItems: "center", gap: 11, background: "rgba(138,131,160,.12)", borderRadius: 13, padding: "12px 14px" }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: "var(--ae-gray-200,#e2ddf0)", color: "var(--ae-gray-600,#5a5470)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="clock" size={17} /></span>
            <div><div style={{ fontWeight: 800, fontSize: 14, color: "var(--ae-midnight)" }}>Stengt akkurat nå</div><div style={{ fontSize: 12.5, color: "var(--ae-gray-500)" }}>Åpner igjen kl. {opensAt} — du kan se menyen mens du venter.</div></div>
          </div>
        )}
        <div className="sd-search" onClick={() => setSearching(true)}>
          <Icon name="search" size={16} />
          {searching
            ? <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={"Søk i " + placeholderName} style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14, color: "var(--ae-ink)" }} />
            : <span>Søk i {placeholderName}</span>}
          {searching && query && <span onClick={(e) => { e.stopPropagation(); setQuery(""); }} style={{ cursor: "pointer", color: "var(--ae-gray-500)" }}><Icon name="x" size={15} /></span>}
        </div>

        {isFood ? (
          <div className="sd-tabs">
            {foodCats.map((t) => <div key={t} className={"t" + (t === tab ? " on" : "")} onClick={() => setTab(t)}>{t}</div>)}
          </div>
        ) : (
          <React.Fragment>
            <div className="sd-rtabs">
              {RETAIL_TABS.map((t) => <div key={t} className={"sd-rtab" + (t === tab ? " on" : "")} onClick={() => setTab(t)}>{t}</div>)}
            </div>
            {subcats && subcats.length > 0 && (
              <div className="sd-subcats">
                {subcats.map(([nm, ic]) => (
                  <button key={nm} className="sd-subcat" data-on={subcat === nm} onClick={() => setSubcat((v) => v === nm ? null : nm)}>
                    <Icon name={ic} size={16} />{nm}
                  </button>
                ))}
              </div>
            )}
          </React.Fragment>
        )}

        {isFood ? (
          <div className="sd-list">
            <div className="co-label" style={{ marginBottom: 0 }}>{query.trim() ? "Søkeresultat" : "Meny"}</div>
            {filtered.length === 0 && <div style={{ padding: "24px 4px", color: "var(--ae-gray-500)", fontSize: 13.5 }}>Ingen treff på “{query}”.</div>}
            {filtered.map((p) => (
              <div className="sd-prod" key={p.nm} onClick={() => setModal(p)} style={{ cursor: "pointer" }}>
                <div className={"ph " + p.ph}></div>
                <div>
                  <div className="nm">{p.nm}</div>
                  <div className="desc">{p.desc}</div>
                  <div className="row"><span className="star">★ 4,9</span><span>(12K)</span><span>·</span><span><Icon name="clock" size={11} style={{ display: "inline", verticalAlign: "-2px" }} /> 30 min</span></div>
                </div>
                <div className="price">NOK {p.price}</div>
                {!closed && <button className="add" onClick={(e) => { e.stopPropagation(); setModal(p); }}><Icon name="plus" size={18} strokeWidth={2.4} /></button>}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ paddingTop: 8 }}>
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
        )}
      </div>

      {closed ? (
        <div style={{ position: "sticky", bottom: 0, marginTop: "auto", padding: "14px 18px 22px", background: "linear-gradient(to top,var(--ae-lavender) 60%,rgba(244,240,251,0))" }}>
          <button className="ae-btn ae-btn--primary" disabled style={{ justifyContent: "center", opacity: 0.55, cursor: "not-allowed" }}><Icon name="clock" size={18} />Stengt — åpner kl. {opensAt}</button>
        </div>
      ) : cartCount > 0 && (
        <div style={{ position: "sticky", bottom: 0, marginTop: "auto", padding: "14px 18px 22px", background: "linear-gradient(to top,var(--ae-lavender) 60%,rgba(244,240,251,0))" }}>
          <button className="ae-btn ae-btn--primary" onClick={onCart} style={{ justifyContent: "space-between" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}><Icon name="cart" size={19} />Se handlekurv</span>
            <span style={{ background: "rgba(255,255,255,0.22)", borderRadius: 999, padding: "2px 10px", fontSize: 14 }}>{cartCount}</span>
          </button>
        </div>
      )}
      <StoreInfoSheet open={info} onClose={() => setInfo(false)} store={store} />
      {modal && !closed && <ProductModal product={modal} store={store} onClose={() => setModal(null)} onOrder={(item) => { onAdd(item); setModal(null); toast && toast(item.nm + " lagt i kurven"); }} toast={toast} />}
    </React.Fragment>
  );
}
window.ConsumerStore = ConsumerStore;
