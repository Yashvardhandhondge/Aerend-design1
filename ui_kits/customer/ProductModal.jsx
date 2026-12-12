/* Customer — product detail modal. Two variants:
   food   → "Drikke?" + "Noe Ekstra?" toggle add-ons
   retail → "Størrelse" + "Farge" selectors */
function ProductModal({ product, store, onClose, onOrder, toast }) {
  const [qty, setQty] = React.useState(1);
  const [drinks, setDrinks] = React.useState({});
  const [extras, setExtras] = React.useState({});
  const [size, setSize] = React.useState(product.sizes ? product.sizes[0] : null);
  const [color, setColor] = React.useState(product.colors ? product.colors[0] : null);
  const [expanded, setExpanded] = React.useState(false);
  if (!product) return null;
  const isFood = (store?.kind || "food") === "food";
  const base = product.price;
  const addOns = isFood
    ? (product.drinks || []).reduce((s, d) => s + (drinks[d.nm] ? d.pr : 0), 0)
      + (product.extras || []).reduce((s, e) => s + (extras[e.nm] ? e.pr : 0), 0)
    : 0;
  const total = (base + addOns) * qty;

  const Toggle = ({ on, set, item }) => (
    <div className="pm-opt" data-on={on} onClick={set}>
      <span className="check">{on && <Icon name="check" size={14} strokeWidth={3} />}</span>
      <span className="nm">{item.nm}</span>
      <span className="pr">NOK {item.pr}</span>
    </div>
  );

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm" onClick={(e) => e.stopPropagation()}>
        <div className="pm-photo">
          <div className={"img " + (product.ph || "img-bowl") + (isFood ? "" : " contain")}>
            {!isFood && <Icon name="shirt" size={64} style={{ color: "var(--ae-gray-300)" }} />}
          </div>
          <button className="x" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="pm-body">
          <div className="pm-titlerow">
            <h2>{product.nm}</h2>
            <div className="pm-qty">
              <button className="minus" onClick={() => setQty((q) => Math.max(1, q - 1))}><Icon name="minus" size={16} strokeWidth={2.6} /></button>
              <span className="n">{qty}</span>
              <button className="plus" onClick={() => setQty((q) => q + 1)}><Icon name="plus" size={16} strokeWidth={2.6} /></button>
            </div>
          </div>
          <div className="pm-store">{store?.nm || "Forstandsby Store"}</div>
          <p className="pm-desc">
            {expanded || (product.desc || "").length < 92 ? product.desc : (product.desc || "").slice(0, 90) + "… "}
            {!expanded && (product.desc || "").length >= 92 && <span className="more" onClick={() => setExpanded(true)}>Les mer</span>}
          </p>

          {isFood ? (
            <React.Fragment>
              {product.drinks && product.drinks.length > 0 && (
                <React.Fragment>
                  <div className="pm-divide"></div>
                  <div className="pm-group-h">Drikke?</div>
                  {product.drinks.map((d) => (
                    <Toggle key={d.nm} item={d} on={!!drinks[d.nm]} set={() => setDrinks((s) => ({ ...s, [d.nm]: !s[d.nm] }))} />
                  ))}
                </React.Fragment>
              )}
              {product.extras && product.extras.length > 0 && (
                <React.Fragment>
                  <div className="pm-divide"></div>
                  <div className="pm-group-h">Noe Ekstra?</div>
                  {product.extras.map((e) => (
                    <Toggle key={e.nm} item={e} on={!!extras[e.nm]} set={() => setExtras((s) => ({ ...s, [e.nm]: !s[e.nm] }))} />
                  ))}
                </React.Fragment>
              )}
            </React.Fragment>
          ) : (
            <React.Fragment>
              <div className="pm-divide"></div>
              {product.sizes && (
                <React.Fragment>
                  <div className="pm-sel-h">Størrelse</div>
                  <div className="pm-sizes">
                    {product.sizes.map((s) => (
                      <div key={s} className="pm-size" data-on={size === s} onClick={() => setSize(s)}>{s}</div>
                    ))}
                  </div>
                </React.Fragment>
              )}
              {product.colors && (
                <React.Fragment>
                  <div className="pm-sel-h">Farge</div>
                  <div className="pm-colors">
                    {product.colors.map((c) => (
                      <div key={c} className="pm-color" data-on={color === c} onClick={() => setColor(c)}>{c}</div>
                    ))}
                  </div>
                </React.Fragment>
              )}
            </React.Fragment>
          )}
          <div style={{ height: 8 }}></div>
        </div>
        <div className="pm-foot">
          <span className="total">NOK {total}</span>
          <button className="order" onClick={() => {
            onOrder({ ...product, q: qty, size, color, price: base + addOns });
          }}><Icon name="cart" size={18} />Bestill nå</button>
        </div>
      </div>
    </div>
  );
}
window.ProductModal = ProductModal;
