/* Partner — Products + Order History */

/* Delt kanal: tilbud/priser partneren setter lagres i localStorage slik at de
   representerer sync mot admin-panelets sortiment og kundeappen. */
const PT_OFFER_KEY = "ae_partner_offers";
function ptLoadOffers() { try { return JSON.parse(localStorage.getItem(PT_OFFER_KEY)) || {}; } catch (e) { return {}; } }
function ptSaveOffers(map) { try { localStorage.setItem(PT_OFFER_KEY, JSON.stringify(map)); } catch (e) {} try { window.dispatchEvent(new CustomEvent("ae-partner-offers")); } catch (e) {} }

const PT_SEED_PRODUCTS = [
  { id: "a", cat: "Hovedretter", name: "Laksenigiri-sett", meta: "8 ingredienser", price: 189, available: true },
  { id: "b", cat: "Hovedretter", name: "Trøffel-smashburger", meta: "Storfe · brioche", price: 165, available: true },
  { id: "c", cat: "Tilbehør", name: "Misosuppe", meta: "Vegansk", price: 39, available: false },
  { id: "d", cat: "Drikke", name: "Sprudlevann", meta: "330 ml", price: 29, available: true },
];

/* Beregn tilbudsmerke + effektiv pris fra et offer-objekt. */
function ptOfferInfo(price, offer) {
  if (!offer || offer.type === "none") return null;
  if (offer.type === "percent") { const p = Math.max(0, Math.min(100, offer.value || 0)); return { tag: "−" + p + " %", now: Math.round(price * (1 - p / 100)), was: price }; }
  if (offer.type === "fixed") { const n = offer.value || 0; return { tag: "Tilbud", now: n, was: price }; }
  if (offer.type === "bogo") return { tag: "2 for 1", now: price, was: null, note: "Kjøp 2, betal for 1" };
  return null;
}

function PartnerProductEdit({ product, onBack, onSave }) {
  const [price, setPrice] = React.useState(String(product.price));
  const [available, setAvailable] = React.useState(product.available);
  const [otype, setOtype] = React.useState((product.offer && product.offer.type) || "none");
  const [pct, setPct] = React.useState(product.offer && product.offer.type === "percent" ? String(product.offer.value) : "20");
  const [fixed, setFixed] = React.useState(product.offer && product.offer.type === "fixed" ? String(product.offer.value) : String(Math.round(product.price * 0.8)));
  const [limited, setLimited] = React.useState(!!(product.offer && product.offer.qty != null));
  const [qty, setQty] = React.useState(product.offer && product.offer.qty != null ? String(product.offer.qty) : "25");
  const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const basePrice = num(price);
  const qtyVal = limited ? num(qty) : null;
  const offer = otype === "none" ? null : { type: otype, ...(otype === "percent" ? { value: num(pct) } : otype === "fixed" ? { value: num(fixed) } : {}), ...(qtyVal != null ? { qty: qtyVal } : {}) };
  const info = ptOfferInfo(basePrice, offer);
  const save = () => onSave({ ...product, price: basePrice, available, offer });
  const TYPES = [["none", "Ingen"], ["percent", "Prosent"], ["fixed", "Fast pris"], ["bogo", "2 for 1"]];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Rediger vare</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="psub-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 46, height: 46, borderRadius: 12, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name="box" size={22} /></span>
            <div><div style={{ fontWeight: 800, fontSize: 15.5, color: "var(--ae-midnight)" }}>{product.name}</div><div style={{ fontSize: 12.5, color: "var(--ae-gray-500)" }}>{product.cat} · {product.meta}</div></div>
          </div>
        </div>

        <div className="psub-label">Pris</div>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 14, padding: "13px 44px 13px 14px", fontSize: 16, fontWeight: 700, fontFamily: "inherit", outline: "none", boxSizing: "border-box", color: "var(--ae-midnight)" }} />
          <span style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", color: "var(--ae-gray-500)", fontWeight: 700 }}>kr</span>
        </div>

        <div className="psub-label">Tilbud</div>
        <div className="dg-seg" style={{ display: "flex", gap: 6, marginBottom: 14, background: "var(--ae-gray-100,#efecf6)", borderRadius: 12, padding: 4 }}>
          {TYPES.map(([k, l]) => (
            <button key={k} onClick={() => setOtype(k)} style={{ flex: 1, border: "none", borderRadius: 9, padding: "9px 4px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", background: otype === k ? "#fff" : "transparent", color: otype === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: otype === k ? "0 1px 3px rgba(20,16,40,.12)" : "none" }}>{l}</button>
          ))}
        </div>

        {otype === "percent" && (
          <div style={{ position: "relative", marginBottom: 14 }}>
            <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="numeric" placeholder="Rabatt" style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 14, padding: "13px 44px 13px 14px", fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
            <span style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", color: "var(--ae-gray-500)", fontWeight: 700 }}>%</span>
          </div>
        )}
        {otype === "fixed" && (
          <div style={{ position: "relative", marginBottom: 14 }}>
            <input value={fixed} onChange={(e) => setFixed(e.target.value)} inputMode="numeric" placeholder="Tilbudspris" style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 14, padding: "13px 44px 13px 14px", fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
            <span style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", color: "var(--ae-gray-500)", fontWeight: 700 }}>kr</span>
          </div>
        )}

        {otype !== "none" && (
          <div className="psub-card" style={{ padding: "4px 16px", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", padding: "12px 0", borderBottom: limited ? "1px solid var(--ae-gray-100,#efecf6)" : "none" }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Begrenset antall</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)" }}>Sett hvor mange som er på tilbud</div></div>
              <span className="dr-toggle" data-on={limited} onClick={() => setLimited((v) => !v)}></span>
            </div>
            {limited && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ae-gray-600,#645b7d)", flex: 1 }}>Antall tilgjengelig</span>
                <button onClick={() => setQty((q) => String(Math.max(1, num(q) - 1)))} style={{ width: 34, height: 34, borderRadius: 10, border: "1.5px solid var(--ae-gray-200,#e2ddf0)", background: "#fff", color: "var(--ae-purple-700)", fontSize: 18, fontWeight: 700, cursor: "pointer", display: "grid", placeItems: "center" }}>−</button>
                <input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" style={{ width: 62, textAlign: "center", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 10, padding: "8px 4px", fontSize: 15, fontWeight: 700, fontFamily: "inherit", outline: "none", color: "var(--ae-midnight)" }} />
                <button onClick={() => setQty((q) => String(num(q) + 1))} style={{ width: 34, height: 34, borderRadius: 10, border: "1.5px solid var(--ae-gray-200,#e2ddf0)", background: "#fff", color: "var(--ae-purple-700)", fontSize: 18, fontWeight: 700, cursor: "pointer", display: "grid", placeItems: "center" }}>+</button>
              </div>
            )}
          </div>
        )}

        {info && (
          <div className="psub-card" style={{ padding: 14, marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ background: "var(--ae-purple-600)", color: "#fff", borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 800 }}>{info.tag}</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 18, color: "var(--ae-midnight)" }}>{info.now} kr</span>
              {info.was && <span style={{ textDecoration: "line-through", color: "var(--ae-gray-400)", fontSize: 13 }}>{info.was} kr</span>}
            </div>
            {info.note && <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--ae-gray-500)" }}>{info.note}</span>}
            {qtyVal != null && <span style={{ marginLeft: info.note ? 8 : "auto", fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)" }}>{qtyVal} stk igjen</span>}
          </div>
        )}

        <div className="psub-card" style={{ padding: "4px 16px", marginBottom: 16 }}>
          <div className="psub-toggle" style={{ display: "flex", alignItems: "center", padding: "12px 0" }}>
            <div className="body" style={{ flex: 1 }}><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Tilgjengelig</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)" }}>Kan bestilles i kundeappen</div></div>
            <span className="dr-toggle" data-on={available} onClick={() => setAvailable((v) => !v)}></span>
          </div>
        </div>

        <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 52 }} onClick={save}><Icon name="refresh" size={17} />Lagre og synkroniser</button>
        <div className="pc-ov-note" style={{ marginTop: 14 }}>
          <Icon name="info" size={18} />
          <span>Endringer oppdateres umiddelbart i sortimentet i Ærend admin-panel og i kundeappen.</span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

function PartnerProducts({ onMenu, toast }) {
  const [products, setProducts] = React.useState(() => {
    const saved = ptLoadOffers();
    return PT_SEED_PRODUCTS.map((p) => saved[p.id] ? { ...p, ...saved[p.id] } : p);
  });
  const [editing, setEditing] = React.useState(null);

  const persist = (list) => { const map = {}; list.forEach((p) => { map[p.id] = { price: p.price, available: p.available, offer: p.offer || null }; }); ptSaveOffers(map); };
  const onSave = (row) => {
    setProducts((ps) => { const next = ps.map((p) => p.id === row.id ? row : p); persist(next); return next; });
    setEditing(null);
    toast && toast("Oppdatert i Ærend — synlig i kundeappen ✓");
  };
  const toggle = (id) => setProducts((ps) => { const next = ps.map((p) => p.id === id ? { ...p, available: !p.available } : p); persist(next); return next; });
  const [q, setQ] = React.useState("");
  const [catF, setCatF] = React.useState("all");
  const [seg, setSeg] = React.useState("products");

  if (editing) return <PartnerProductEdit product={editing} onBack={() => setEditing(null)} onSave={onSave} />;

  const allCats = products.reduce((a, p) => (a.includes(p.cat) ? a : a.concat(p.cat)), []);
  const filtered = products.filter((p) => (catF === "all" || p.cat === catF) && (!q || (p.name + " " + (p.meta || "")).toLowerCase().includes(q.toLowerCase())));
  const cats = [];
  filtered.forEach((p) => { let g = cats.find((c) => c.name === p.cat); if (!g) { g = { name: p.cat, items: [] }; cats.push(g); } g.items.push(p); });

  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--act">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Produkter og tilbud</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ paddingBottom: 20 }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 14, background: "var(--ae-gray-100,#efecf6)", borderRadius: 12, padding: 4 }}>
          {[["products", "Produkter"], ["offers", "Tilbud"]].map(([k, l]) => (
            <button key={k} onClick={() => setSeg(k)} style={{ flex: 1, border: "none", borderRadius: 9, padding: "10px 4px", fontSize: 14, fontWeight: 700, cursor: "pointer", background: seg === k ? "#fff" : "transparent", color: seg === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: seg === k ? "0 1px 3px rgba(20,16,40,.12)" : "none" }}>{l}</button>
          ))}
        </div>
        {seg === "offers" ? <PartnerSub kind="offer" embedded toast={toast} /> : (
        <React.Fragment>
        <div className="dr-search" style={{ display: "flex", alignItems: "center", gap: 9, background: "var(--ae-gray-100,#efecf6)", borderRadius: 13, padding: "11px 14px", margin: "2px 0 12px" }}>
          <Icon name="search" size={17} style={{ color: "var(--ae-gray-500)" }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk i produkter…" style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14.5, color: "var(--ae-midnight)" }} />
          {q && <button onClick={() => setQ("")} style={{ border: 0, background: "none", cursor: "pointer", color: "var(--ae-gray-500)", display: "grid", placeItems: "center" }}><Icon name="x" size={15} /></button>}
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", margin: "0 0 14px", paddingBottom: 2 }}>
          {["all"].concat(allCats).map((k) => (
            <button key={k} onClick={() => setCatF(k)} style={{ flexShrink: 0, border: "none", cursor: "pointer", borderRadius: 999, padding: "8px 15px", fontSize: 13, fontWeight: 700, background: catF === k ? "var(--ae-purple-600)" : "var(--ae-gray-100,#efecf6)", color: catF === k ? "#fff" : "var(--ae-gray-600,#5a5470)" }}>{k === "all" ? "Alle" : k}</button>
          ))}
        </div>
        {cats.length === 0 && <div style={{ textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 13.5, padding: "40px 20px" }}>Ingen produkter matcher.</div>}
        {cats.map((c) => (
          <React.Fragment key={c.name}>
            <div className="pt-cat"><span className="ttl">{c.name}</span><span className="count">{c.items.length}</span></div>
            {c.items.map((p) => {
              const info = ptOfferInfo(p.price, p.offer);
              return (
                <div className="pt-product-row" key={p.id} onClick={() => setEditing(p)} style={{ cursor: "pointer" }}>
                  <div className="thumb"><Icon name="box" size={20} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="name">{p.name}</div>
                    <div className="meta">{info ? <span style={{ color: "var(--ae-purple-700)", fontWeight: 700 }}>{info.tag}{info.note ? " · " + info.note : ""}</span> : p.meta}</div>
                  </div>
                  <div className="price" style={{ textAlign: "right" }}>
                    {info && info.was ? <div style={{ fontSize: 10.5, textDecoration: "line-through", color: "var(--ae-gray-400)", fontWeight: 600 }}>{info.was} kr</div> : null}
                    <div><small>kr</small>{info ? info.now : p.price}</div>
                  </div>
                  <span className="dr-toggle" data-on={p.available} onClick={(e) => { e.stopPropagation(); toggle(p.id); }}></span>
                </div>
              );
            })}
          </React.Fragment>
        ))}
        </React.Fragment>
        )}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

function PartnerHistory({ onMenu, toast }) {
  const stats = [
    ["Dagens bestillinger", "12", "receipt"], ["Dagens omsetning", "1 842 NOK", "coins"],
    ["Snitt tilberedning", "14 min", "clock"], ["Akseptrate", "98%", "checkCircle"],
  ];
  const rows = [
    ["AE-2207", "Didrik H. · 3 varer", "189 NOK", "Levert"],
    ["AE-2205", "Ingrid V. · 2 varer", "96 NOK", "Levert"],
    ["AE-2203", "Magnus L. · 1 vare", "142 NOK", "Levert"],
    ["AE-2198", "Sofie R. · 4 varer", "210 NOK", "Kansellert"],
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--act">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Ordrehistorikk</h1>
        <button className="pt-filter-pill" onClick={() => toast && toast("Filtrer — kommer snart")}><Icon name="filter" size={14} />I dag</button>
      </div>
      <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
        <div className="pt-stat-grid" style={{ marginBottom: 18 }}>
          {stats.map(([lbl, val, ic]) => (
            <div className="tile" key={lbl}>
              <div className="h"><span className="ic"><Icon name={ic} size={14} /></span>{lbl}</div>
              <div className="v">{val}</div>
            </div>
          ))}
        </div>
        <div className="dr-section-label">Nylige bestillinger</div>
        <div className="dr-card">
          {rows.map(([id, sub, amt, status], i) => (
            <div className="pt-order-card" key={id} style={{ margin: 0, borderRadius: 0, boxShadow: "none", borderTop: i ? "1px solid var(--ae-gray-100)" : "0" }}>
              <div className="num">{id.replace("AE-", "")}</div>
              <div><div className="ttl">{id}</div><div className="sub">{sub}</div></div>
              <div style={{ textAlign: "right" }}>
                <div className="price">{amt}</div>
                <div style={{ fontSize: 10.5, fontWeight: 800, marginTop: 3, color: status === "Kansellert" ? "var(--ae-error)" : "var(--ae-success)" }}>{status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerProducts = PartnerProducts;
window.PartnerHistory = PartnerHistory;
