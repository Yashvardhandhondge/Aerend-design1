/* Consumer — Checkout */
function ConsumerCheckout({ items, onBack, onPlace, toast }) {
  const [mode, setMode] = React.useState("delivery");
  const [addr, setAddr] = React.useState(AE_ADDRESSES[0]);
  const [pay, setPay] = React.useState(AE_PAYMENTS[0]);
  const [sheet, setSheet] = React.useState(null);
  const empty = !items || !items.length;
  const list = empty ? [] : items;
  const subtotal = list.reduce((s, i) => s + parseInt(i.price) * (i.q || 1), 0);
  const fee = mode === "delivery" ? 29 : 0;
  const total = subtotal + fee;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="co-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Til kassen</h1>
        <span></span>
      </div>
      {empty ? (
        <React.Fragment>
          <div className="co-empty">
            <div className="glyph"><Icon name="cart" size={40} /></div>
            <h3>Handlekurven er tom</h3>
            <p>Utforsk butikker i nærheten og legg til varer for å komme i gang.</p>
            <button className="ae-btn ae-btn--primary" onClick={onBack} style={{ maxWidth: 260 }}><Icon name="bag" size={17} />Utforsk butikker</button>
          </div>
          <div className="ae-home-indicator"></div>
        </React.Fragment>
      ) : (
      <React.Fragment>
      <div className="ae-body co-body">
        <div className="co-card">
          <div className="co-seg">
            <button aria-selected={mode === "delivery"} onClick={() => setMode("delivery")}><Icon name="truck" size={16} />Levering</button>
            <button aria-selected={mode === "pickup"} onClick={() => setMode("pickup")}><Icon name="bag" size={16} />Hent selv</button>
          </div>
          <div className="co-row">
            <div className="ic"><Icon name="pin" size={18} /></div>
            <div className="body">
              <div className="t">{mode === "delivery" ? addr.t + " · " + addr.s.split(",")[0] : "Forstandsby Store"}</div>
              <div className="s">{mode === "delivery" ? addr.s.split(",").slice(1).join(",").trim() : "Hent om 20–30 min"}</div>
            </div>
            {mode === "delivery" && <span className="edit" onClick={() => setSheet("addr")}>Endre</span>}
          </div>
        </div>

        <div className="co-card">
          <div className="co-label">Din bestilling</div>
          {list.map((i, idx) => (
            <div className="co-item" key={idx}>
              <div className={"ph " + (i.ph || "img-bowl")}></div>
              <div><div className="nm">{i.nm}</div><div className="qty">Ant. {i.q || 1}</div></div>
              <div className="pr">{parseInt(i.price) * (i.q || 1)} NOK</div>
            </div>
          ))}
        </div>

        <div className="co-card">
          <div className="co-label">Betaling</div>
          <div className="co-row">
            <div className="ic" style={{ background: "rgba(45,27,91,0.06)", color: "var(--ae-midnight)" }}>
              <Icon name={pay.ic} size={19} />
            </div>
            <div className="body"><div className="t">{pay.t}</div><div className="s">{pay.s}</div></div>
            <span className="edit" onClick={() => setSheet("pay")}>Endre</span>
          </div>
        </div>

        <div className="co-card co-totals">
          <div className="ln"><span>Delsum</span><span>{subtotal} NOK</span></div>
          <div className="ln"><span>Leveringsgebyr</span><span>{fee === 0 ? "Gratis" : fee + " NOK"}</span></div>
          <div className="ln grand"><span>Totalt</span><span>{total} NOK</span></div>
        </div>
      </div>
      <div className="co-foot">
        <SwipeButton variant="purple" label="Sveip for å betale" amount={total + " NOK"} doneLabel="Sender…" onComplete={onPlace} />
      </div>
      <div className="ae-home-indicator"></div>
      <AddressSheet open={sheet === "addr"} onClose={() => setSheet(null)} value={addr.id} onSelect={setAddr} toast={toast} />
      <PaymentSheet open={sheet === "pay"} onClose={() => setSheet(null)} value={pay.id} onSelect={setPay} toast={toast} />
      </React.Fragment>
      )}
    </React.Fragment>
  );
}
window.ConsumerCheckout = ConsumerCheckout;
