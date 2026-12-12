/* Customer — catalog data + category landing (store overview).
   Two structures mirror the real app:
   - food  (Restauranter): cuisine filter squares, "Restauranter i nærheten"
   - retail (Mote & Sport): category squares + brand circles, "Butikker i nærheten" */

const AE_FOOD_DRINKS = [
  { nm: "Coca-Cola Classic", pr: 45 }, { nm: "Coca-Cola Uten Sukker", pr: 45 },
  { nm: "Sprite", pr: 45 }, { nm: "Fanta Appelsin", pr: 45 }, { nm: "Farris Naturell", pr: 45 },
];
const AE_FOOD_EXTRAS = [{ nm: "Jasminris", pr: 30 }, { nm: "Sjøgressalat", pr: 55 }];

const AE_CATALOG = {
  food: {
    title: "Restauranter", icon: "fork", near: "Restauranter i nærheten",
    filters: ["Alt", "Kinesisk", "Japansk", "Norsk", "Meksikansk", "Internasjonal"],
    stores: [
      { id: "redsun", nm: "Red Sun", kind: "food", logo: { t: "RS", bg: "#161616" }, cuisine: "Japansk · Sushi", range: "NOK 5 ~ 149", time: "15 min", tags: ["Japansk"] },
      { id: "burgerboys", nm: "Burger Boys", kind: "food", logo: { t: "BB", bg: "linear-gradient(135deg,#e8a06b,#a8542e)" }, cuisine: "Burger · Norsk", range: "NOK 20 ~ 530", time: "45 min", tags: ["Norsk"] },
      { id: "gyros", nm: "Gyros House Hollendergaten", kind: "food", logo: { t: "GH", bg: "linear-gradient(135deg,#3a7bd5,#2a5298)" }, cuisine: "Gresk · Street food", range: "NOK 22 ~ 220", time: "10 min", tags: ["Internasjonal"] },
      { id: "china", nm: "China Palace", kind: "food", logo: { t: "CP", bg: "linear-gradient(135deg,#a01818,#6b0f0f)" }, cuisine: "Kinesisk", range: "NOK 55 ~ 145", time: "30 min", tags: ["Kinesisk"] },
    ],
  },
  retail: {
    title: "Mote & Sport", icon: "shirt", near: "Butikker i nærheten",
    filters: ["Alt", "Tilbehør", "Mote", "Sport & Fritid", "Spill"],
    brands: [
      { t: "Nike", short: "✓" }, { t: "Adidas", short: "≡" }, { t: "Kaibosh", short: "K" },
      { t: "Tiger", short: "T" }, { t: "Han Kj…", short: "HK" }, { t: "Selected", short: "S" },
    ],
    stores: [
      { id: "torshov", nm: "Torshov Sport", kind: "retail", logo: { t: "TS", bg: "#0e0e0e" }, cuisine: "Sport & Fritid", range: "NOK 1 ~ 389", time: "15 min", tags: ["Sport & Fritid"] },
      { id: "strompe", nm: "Strømpedamen", kind: "retail", logo: { t: "SD", bg: "linear-gradient(135deg,#c7d8e0,#9fb6c2)" }, cuisine: "Mote · Tilbehør", range: "NOK 1 ~ 699", time: "20 min", tags: ["Mote", "Tilbehør"] },
      { id: "kaibosh", nm: "Kaibosh", kind: "retail", logo: { t: "KB", bg: "#fff", fg: "#161616" }, cuisine: "Briller · Tilbehør", range: "NOK 1250 ~ 2400", time: "20 min", tags: ["Tilbehør"] },
      { id: "selected", nm: "Selected Homme", kind: "retail", logo: { t: "SH", bg: "#fff", fg: "#161616" }, cuisine: "Mote", range: "NOK 199 ~ 1990", time: "15 min", tags: ["Mote"] },
    ],
  },
};

function CategoryLanding({ type, onBack, onOpenStore, toast }) {
  const data = AE_CATALOG[type] || AE_CATALOG.food;
  const [filter, setFilter] = React.useState("Alt");
  const stores = data.stores.filter((s) => filter === "Alt" || (s.tags || []).includes(filter));
  const catIcon = (f) => ({
    Alt: type === "food" ? "fork" : "shirt", Kinesisk: "bowl", Japansk: "fish", Norsk: "flag",
    Meksikansk: "flame", Internasjonal: "globe", Tilbehør: "bag", Mote: "shirt",
    "Sport & Fritid": "basketball", Spill: "gamepad",
  }[f] || "store");

  return (
    <div className="cl">
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 4 }}><StatusBar light /></div>
      <div className="cl-top">
        <div style={{ height: 54 }}></div>
        <div className="cl-loc"><div className="l">Sted</div><div className="p"><Icon name="pin" size={14} /> Velg adresse</div></div>
      </div>
      <button className="cl-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
      <div className="cl-body">
        <div className="cl-h"><span className="ic"><Icon name={data.icon} size={28} /></span><h1>{data.title}</h1></div>
        <div className="cl-chips">
          {data.filters.map((f) => (
            <button className="cl-chip" key={f} data-on={filter === f} onClick={() => setFilter(f)}>
              <Icon name={catIcon(f)} size={16} />{f}
            </button>
          ))}
        </div>
        {data.brands && (
          <React.Fragment>
            <div className="cl-brandlabel">Populære merker</div>
            <div className="cl-brands">
              {data.brands.map((b) => (
                <button className="cl-brand" key={b.t} onClick={() => toast && toast(b.t + " — kommer snart")}>
                  <span className="circ">{b.short}</span>
                  <span className="lbl">{b.t}</span>
                </button>
              ))}
            </div>
          </React.Fragment>
        )}
        <h2 className="cl-near">{data.near}</h2>
        {stores.map((s) => (
          <div className="cl-store" key={s.id} onClick={() => onOpenStore(s)}>
            <div className="logo" style={{ background: s.logo.bg, color: s.logo.fg || "#fff", boxShadow: s.logo.bg === "#fff" ? "inset 0 0 0 1px var(--ae-gray-100)" : "none" }}>{s.logo.t}</div>
            <div className="body">
              <div className="nm">{s.nm}</div>
              <div className="dt">Leveringstid: {s.time}</div>
              <div className="meta"><span className="star">★</span> 0,00 <span className="dot">·</span> {s.range} <span className="dot">·</span> <span className="time"><Icon name="clock" size={12} /> {s.time}</span></div>
            </div>
          </div>
        ))}
        <div style={{ height: 16 }}></div>
      </div>
    </div>
  );
}

Object.assign(window, { AE_CATALOG, AE_FOOD_DRINKS, AE_FOOD_EXTRAS, CategoryLanding });
