/* Reen Dugnad — klubbshop: kurv, betaling, ordrebekreftelse og Mine ordrer.
   Ordrenummeret som genereres her er det samme som vises i admin-panelet og
   det leverandøren validerer mot ved utlevering. */

/* ---- Kurv og betaling i én skjerm ----
   Var to steg: kurv → betaling, der betalingsskjermen bare gjentok samme
   oppsummering med en betalingsvelger under. Ett steg fjerner gjentakelsen og
   ett trykk fra kjøpet. */
function ShopCart({ club, member, cart, setQty, onPay, onBack, onShop, busy }) {
  const coll = SH().collectionFor(club);
  const s = SH().orderSums(cart);
  const qty = cart.reduce((a, l) => a + l.qty, 0);
  const partner = SH().partnerFor(club);
  const [m, setM] = React.useState("vipps");
  const methods = [
    { id: "vipps", nm: "Vipps", ic: "phone" },
    { id: "card", nm: "Kort · Visa •••• 4412", ic: "wallet" },
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 10 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Kurv</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "12px 18px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        {qty === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <span className="sh-lock-ic" style={{ margin: "0 auto 18px" }}><Icon name="bag" size={28} /></span>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--ae-midnight)" }}>Kurven er tom</div>
            <p style={{ fontSize: 13.5, color: "var(--ae-gray-500)", fontWeight: 600, margin: "8px 0 20px" }}>Legg til plagg fra klubbens kolleksjon.</p>
            <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={onShop}>Til shopen</button>
          </div>
        ) : (
          <React.Fragment>
            <div style={{ background: "#fff", borderRadius: 18, padding: "2px 15px", boxShadow: "0 1px 2px rgba(45,27,91,.05), 0 14px 30px -18px rgba(45,27,91,.35)" }}>
              {cart.map((l) => {
                const mp = SH().memberPrice(l);
                return (
                  <div className="sh-line" key={l.id + l.size}>
                    <span className="thumb"><image-slot id={"shslot-" + coll.id + "-" + l.id} shape="rect" placeholder=""></image-slot></span>
                    <div className="tx">
                      <div className="nm">{l.nm}</div>
                      <div className="meta">Størrelse {l.size}</div>
                      <div className="prices">
                        <span className="mp">{shKr(mp * l.qty)}</span>
                        {mp < l.price && <span className="op">{shKr(l.price * l.qty)}</span>}
                      </div>
                    </div>
                    <div className="sh-qty">
                      <button onClick={() => setQty(l, l.qty - 1)} aria-label="Færre"><Icon name="minus" size={15} /></button>
                      <span className="n">{l.qty}</span>
                      <button onClick={() => setQty(l, l.qty + 1)} aria-label="Flere"><Icon name="plus" size={15} /></button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sh-sum">
              <div className="r"><span>Ordinær sum</span><span>{shKr(s.ordinary)}</span></div>
              <div className="r disc"><span>Medlemsrabatt</span><span>−{shKr(s.discount)}</span></div>
              <div className="r tot"><span>Å betale</span><span>{shKr(s.total)}</span></div>
            </div>

            {/* Samme poeng-kort som matkassekurven (PointsEarn) — flat sum for hele
                ordren, ikke per vare. Poeng gis for kjøpet, ikke for medlemskapet. */}
            <PointsEarn points={SH().shopOrderPoints(club)}
              title="Du tjener poeng på dette kjøpet"
              sub="Poengene legges til når betalingen er bekreftet" />

            <div>
              <div className="sh-lbl" style={{ marginTop: 4 }}>Betalingsmåte</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {methods.map((x) => (
                  <button key={x.id} className={"sh-pay-method" + (m === x.id ? " on" : "")} onClick={() => setM(x.id)}>
                    <span className="ic"><Icon name={x.ic} size={18} /></span>
                    <span className="nm">{x.nm}</span>
                    <span className="rad"></span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sh-hint" style={{ marginTop: 0 }}>
              <span className="ic"><Icon name="store" size={16} /></span>
              <div className="tx">Ordren registreres på medlemsnummer <strong>{member.no}</strong>. Plaggene hentes hos <strong>{partner.name}</strong>, {partner.address} — oppgi ordrenummeret du får etter betaling.</div>
            </div>
          </React.Fragment>
        )}
      </div>
      {qty > 0 && (
        <div className="mk-pd-cta">
          <SwipeButton variant="purple" label="Sveip for å betale" amount={shKr(s.total)} doneLabel="Betaler…" onComplete={() => onPay(m)} />
        </div>
      )}
      {busy && (
        <div className="sh-processing">
          <div>
            <div className="spin"></div>
            <div className="t">Behandler betalingen …</div>
            <div className="s">Lukk ikke appen</div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}

/* ---- Ordrebekreftelse ---- */
function ShopReceipt({ club, order, onDone, onOrders, fresh }) {
  const partner = SH().partnerFor(club);
  const s = SH().orderSums(order.lines);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        {!fresh && <button className="ae-back" onClick={onOrders}><Icon name="chevLeft" size={18} /></button>}
        <h1 style={{ flex: 1 }}>Ordrebekreftelse</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "14px 18px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        {fresh && (
          <div style={{ textAlign: "center" }}>
            <span className="sh-ok-ic"><Icon name="check" size={30} strokeWidth={2.6} /></span>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-.02em", color: "var(--ae-midnight)" }}>Takk for kjøpet</div>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ae-gray-500)", margin: "8px 0 0", lineHeight: 1.5 }}>Vis ordrenummeret når du henter plaggene.</p>
            {/* Samme poeng-animasjon som kampanje- og medlemskapsbekreftelsene, så
                poeng føles som én sammenhengende opplevelse på tvers av appen. */}
            {order.points > 0 && <div className="dg-pts-placed"><PointsReward points={order.points} celebrate={fresh} reason="Kjøp i klubbshopen" /></div>}
          </div>
        )}

        <div className="sh-ticket">
          <div className="top">
            <div className="lbl">Ordrenummer</div>
            <div className="sh-orderno">{order.no}</div>
            <div className="sh-qr"><ShopCode token={order.token} value={order.no} /></div>
            <p className="scan">Skannes eller leses opp hos {partner.name}</p>
          </div>
          <div className="sh-perf"><span className="dash"></span></div>
          <div className="bottom">
            {order.lines.map((l, i) => (
              <div className="meta" key={i}>
                <span>{l.qty} × {l.nm} · {l.size}</span>
                <b>{shKr(SH().memberPrice(l) * l.qty)}</b>
              </div>
            ))}
            <div className="meta" style={{ borderTop: "1px solid var(--ae-gray-100)", marginTop: 6, paddingTop: 10 }}>
              <span>Medlemsrabatt</span><b style={{ color: "var(--ae-success)" }}>−{shKr(s.discount)}</b>
            </div>
            <div className="meta"><span>Betalt</span><b style={{ fontSize: 15 }}>{shKr(s.total)}</b></div>
            <div className="meta"><span>Klubb</span><b>{(club && club.name) || "Fana Fotball"} × {partner.name}</b></div>
            <div className="meta"><span>Medlemsnummer</span><b>{order.member}</b></div>
            <div className="meta"><span>Bestilt</span><b>{order.placed}</b></div>
            {order.points > 0 && <div className="meta"><span>Poeng</span><b style={{ color: "var(--ae-purple-700)" }}>+{order.points}</b></div>}
          </div>
        </div>

        <div className="sh-pickup">
          <span className="ic"><Icon name="pin" size={17} /></span>
          <div>
            <div className="t">Henting hos {partner.name}</div>
            <div className="s">{partner.address} · {partner.pickup}. Oppgi ordrenummeret i skranken — de slår det opp og finner plaggene dine.</div>
          </div>
        </div>

        <div className="sh-hint" style={{ marginTop: 0 }}>
          <span className="ic"><Icon name="receipt" size={16} /></span>
          <div className="tx">Ordrebekreftelsen ligger alltid under <strong>Mine ordrer</strong> i shopen — du finner den igjen når du skal hente.</div>
        </div>

        {fresh && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
            <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={onOrders}>Se mine ordrer</button>
            <button className="ae-btn ae-btn--secondary" style={{ justifyContent: "center" }} onClick={onDone}>Tilbake til shopen</button>
          </div>
        )}
      </div>
    </React.Fragment>
  );
}

/* ---- Mine ordrer ---- */
function ShopOrders({ club, member, orders, onOpen, onBack, onShop, nav }) {
  const mine = orders.filter((o) => o.member === member.no);
  const label = { klar: "Klar til henting", behandles: "Behandles", utlevert: "Utlevert" };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 10 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Mine ordrer</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "12px 18px 130px", display: "flex", flexDirection: "column", gap: 12 }}>
        {mine.length === 0 ? (
          <div style={{ textAlign: "center", padding: "56px 20px" }}>
            <span className="sh-lock-ic" style={{ margin: "0 auto 18px" }}><Icon name="receipt" size={28} /></span>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--ae-midnight)" }}>Ingen ordrer ennå</div>
            <p style={{ fontSize: 13.5, color: "var(--ae-gray-500)", fontWeight: 600, margin: "8px 0 20px" }}>Kjøpene dine i klubbshopen vises her.</p>
            <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={onShop}>Til shopen</button>
          </div>
        ) : mine.map((o) => (
          <button className="sh-order" key={o.no} onClick={() => onOpen(o)}>
            <span className="ic"><Icon name="receipt" size={19} /></span>
            <span className="tx">
              <span className="no">{o.no}</span>
              <span className="s">{o.placed} · {o.lines.reduce((a, l) => a + l.qty, 0)} plagg</span>
              <span className={"sh-status " + o.status}>{label[o.status] || o.status}</span>
            </span>
            <span className="amt">{shKr(SH().orderSums(o.lines).total)}</span>
          </button>
        ))}
      </div>
      <DGNav active="shop" {...nav} />
    </React.Fragment>
  );
}

/* ---- Shell: eier tilgang, kurv, ordrer og intern navigasjon ---- */
function ClubShop({ club, onExit, nav, toast }) {
  const [member, setMember] = React.useState(null);
  const [view, setView] = React.useState("lock");
  const [product, setProduct] = React.useState(null);
  const [cart, setCart] = React.useState([]);
  const [orders, setOrders] = React.useState(() => SH().ORDERS.slice());
  const [receipt, setReceipt] = React.useState(null);
  const [fresh, setFresh] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const addToCart = (p, size) => setCart((c) => {
    const ex = c.find((l) => l.id === p.id && l.size === size);
    if (ex) return c.map((l) => l === ex ? { ...l, qty: l.qty + 1 } : l);
    return [...c, { id: p.id, nm: p.nm, size: size, qty: 1, price: p.price, disc: p.disc }];
  });
  const setQty = (line, q) => setCart((c) => q <= 0
    ? c.filter((l) => !(l.id === line.id && l.size === line.size))
    : c.map((l) => (l.id === line.id && l.size === line.size) ? { ...l, qty: q } : l));

  const pay = () => {
    setBusy(true);
    setTimeout(() => {
      const o = {
        no: SH().newOrderNo(), token: SH().newToken(), club: SH().clubKey(club), partner: SH().partnerFor(club).name,
        /* Poengsummen fryses på ordren. Endrer klubben verdien senere, skal en
           gammel ordre fortsatt vise det den faktisk ga. */
        points: SH().shopOrderPoints(club),
        member: member.no, name: member.name, placed: "I dag · " + new Date().toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }),
        status: "behandles", lines: cart,
      };
      setOrders((l) => [o, ...l]);
      setReceipt(o); setFresh(true); setCart([]); setBusy(false); setView("receipt");
    }, 1600);
  };

  /* Shop-fanen må nullstille shopens EGEN visning: den ytre routeren står
     allerede på "shop", så go("shop") derfra er et null-trykk. */
  const shopNav = { ...nav, onShop: () => setView("home") };

  if (!member) return <ShopLocked club={club} nav={shopNav} onBack={onExit} onUnlock={(m) => { setMember(m); setView("home"); toast && toast({ kind: "success", msg: "Shopen er låst opp — velkommen, " + m.name.split(" ")[0] }); }} />;
  if (view === "product" && product) return <ShopProduct club={club} product={product} cart={cart} toast={toast} onAdd={addToCart} onCart={() => setView("cart")} onBack={() => setView("home")} />;
  if (view === "cart") return <ShopCart club={club} member={member} cart={cart} setQty={setQty} busy={busy} onPay={pay} onBack={() => setView("home")} onShop={() => setView("home")} />;
  if (view === "receipt" && receipt) return <ShopReceipt club={club} order={receipt} fresh={fresh} onDone={() => { setFresh(false); setView("home"); }} onOrders={() => { setFresh(false); setView("orders"); }} />;
  if (view === "orders") return <ShopOrders club={club} member={member} orders={orders} nav={shopNav} onShop={() => setView("home")} onBack={() => setView("home")} onOpen={(o) => { setReceipt(o); setFresh(false); setView("receipt"); }} />;
  return <ShopHome club={club} member={member} cart={cart} nav={shopNav} onProduct={(p) => { setProduct(p); setView("product"); }} onCart={() => setView("cart")} onOrders={() => setView("orders")} onBack={onExit} />;
}

Object.assign(window, { ShopCart, ShopReceipt, ShopOrders, ClubShop });
