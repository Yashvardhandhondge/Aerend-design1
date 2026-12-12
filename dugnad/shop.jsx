/* Reen Dugnad — klubbshop (app).
   Medlemslåst shop: medlemsnummer valideres mot klubbens liste i admin, og
   shopen låses opp. Innhold, priser, størrelser og lager kommer fra
   window.CLUBSHOP, som admin-panelet er kilden til.

   Shopen er ren handel og kobles ikke til STØ, poeng eller nivåer — den lever
   side om side med dem, men deler ingen mekanikk.

   Skjermene er samlet i én komponent med egen intern historikk, så shopen kan
   monteres på ett skjermnavn i prototypens router uten å endre navigasjonen
   ellers. */

const SH = () => window.CLUBSHOP;
const shKr = (n) => n.toLocaleString("nb-NO") + " kr";

/* Ekte, skannbar QR over ordrens verifiseringslenke. Den forrige koden var et
   mønster med riktige posisjonsmarkører, men uten datakoding og feilretting —
   den kunne ikke leses av noen skanner.
   QR-en encoder tokenet, ikke ordrenummeret: nummeret er kort og gjettbart,
   og ville latt hvem som helst slå opp fremmede ordrer. */
function ShopCode({ token, value }) {
  const url = SH().verifyUrl(token || value);
  const m = React.useMemo(() => {
    try { return window.QRCode.matrix(url, "M"); } catch (e) { return null; }
  }, [url]);
  /* Blir URL-en for lang for versjon 10, kaster koderen. Uten dette forsvant
     QR-en i stillhet, og kvitteringen mistet det eneste butikken kan skanne. */
  if (!m) return (
    <div style={{ display: "grid", placeItems: "center", height: "100%", textAlign: "center", padding: 10, gap: 6 }}>
      <Icon name="alertTriangle" size={22} />
      <span style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.4, color: "var(--ae-gray-500)" }}>
        Kunne ikke lage QR-kode.<br />Oppgi ordrenummeret i butikken.
      </span>
    </div>
  );
  const n = m.length;
  /* Én <path> i stedet for ~400 <rect> — merkbart raskere å tegne. */
  return (
    <svg viewBox={"0 0 " + n + " " + n} shapeRendering="crispEdges" role="img" aria-label={"QR-kode for henting av ordre " + (value || "")}>
      <path d={window.QRCode.path(m)} fill="var(--ae-midnight, #2D1B5B)"></path>
    </svg>
  );
}

/* ---- Låst tilstand ---- */
function ShopLocked({ club, onUnlock, onBack, nav }) {
  const [val, setVal] = React.useState("");
  const [err, setErr] = React.useState(null);
  const coll = SH().collectionFor(club);
  const partner = SH().partnerFor(club);
  /* Demo-nummeret må komme fra den aktive klubbens medlemsliste. Hardkodet
     traff bare Fana, så på Sædalen avviste appen sitt eget hint. */
  const demoMember = SH().membersFor(SH().clubKey(club)).find((m) => m.active);
  const demoNo = demoMember ? demoMember.no : null;
  const submit = () => {
    const r = SH().validateMember(val, club);
    if (!r.ok) { setErr(r.msg); return; }
    setErr(null);
    onUnlock(r.member);
  };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 10 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Klubbshop</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "20px 22px 130px" }}>
        <div className="sh-lock">
          <span className="sh-lock-ic"><Icon name="lock" size={30} /></span>
          <h2>Shopen er for medlemmer</h2>
          <p>{coll.name} selges til medlemspris. Skriv inn medlemsnummeret ditt for å låse opp.</p>
          <div className="sh-lock-form">
            <label htmlFor="sh-member">Medlemsnummer</label>
            <input id="sh-member" className="ae-input" value={val} placeholder="FF-10428" autoComplete="off"
              onChange={(e) => { setVal(e.target.value); if (err) setErr(null); }}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }} />
            {err && <div className="sh-err"><Icon name="alertTriangle" size={16} /><span>{err}</span></div>}
            <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center", marginTop: 4 }} onClick={submit}>Lås opp shop</button>
          </div>
          <div className="sh-hint">
            <span className="ic"><Icon name="info" size={16} /></span>
            <div className="tx">Medlemsnummeret finner du i medlemskortet ditt eller i fakturaen fra klubben.{demoNo && <React.Fragment> Til demo: <code>{demoNo}</code>.</React.Fragment>}</div>
          </div>
          <div className="sh-hint" style={{ marginTop: 10 }}>
            <span className="ic"><Icon name="store" size={16} /></span>
            <div className="tx">Kolleksjonen leveres i samarbeid med <strong>{partner.name}</strong>. Plaggene hentes der mot ordrenummeret ditt.</div>
          </div>
        </div>
      </div>
      <DGNav active="shop" {...nav} />
    </React.Fragment>
  );
}

/* ---- Shop-oversikt ---- */
function ShopHome({ club, member, cart, onProduct, onCart, onOrders, onBack, nav }) {
  const coll = SH().collectionFor(club);
  const partner = SH().partnerFor(club);
  const [aud, setAud] = React.useState(SH().AUDIENCES[0]);
  const [cat, setCat] = React.useState("Alle");
  const visible = coll.products.filter((p) => p.visible !== false);
  const forAud = visible.filter((p) => !p.aud || p.aud.includes(aud));
  const cats = ["Alle"].concat(forAud.reduce((a, p) => (a.includes(p.cat) ? a : a.concat(p.cat)), []));
  /* Bytter man målgruppe mens en kategori er valgt, kan kategorien forsvinne.
     Da faller filteret tilbake til «Alle» i stedet for å vise ingenting. */
  const activeCat = cats.includes(cat) ? cat : "Alle";
  const shown = activeCat === "Alle" ? forAud : forAud.filter((p) => p.cat === activeCat);
  const qty = cart.reduce((s, l) => s + l.qty, 0);
  const soldOut = (p) => p.sizes.every((s) => s.n <= 0);
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 6 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
        <div className="sh-chero">
          <image-slot id={"shslot-" + coll.id + "-hero"} shape="rect" placeholder="Dra inn kolleksjonsbilde"></image-slot>
          <span className="grad"></span>
          <button className="sd-icon-btn" style={{ position: "absolute", top: 52, left: 16, zIndex: 4 }} onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={18} /></button>
          <button className="sd-icon-btn" style={{ position: "absolute", top: 52, right: 16, zIndex: 4 }} onClick={onOrders} aria-label="Mine ordrer"><Icon name="receipt" size={17} /></button>
          <div className="wm">{(club && (club.name || "").toUpperCase()) || "KLUBBSHOP"}</div>
          <div style={{ height: 30 }}></div>
          <div className="crestwrap"><img src={(club && club.logo) || "dugnad/assets/fana-fotball.png"} alt="" /></div>
          <div className="supp">Klubbshop</div>
          <div className="ttl">{coll.name}</div>
          <div className="partnerpill"><Icon name="store" size={13} />I samarbeid med {partner.name}</div>
        </div>

        <div style={{ padding: "16px 18px 140px", display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="sh-blurb">{coll.blurb}</p>

        <div className="sh-verified">
          <span className="ic"><Icon name="check" size={15} /></span>
          <div style={{ minWidth: 0 }}>
            <div className="t">Verifisert medlem · {member.no}</div>
            <div className="s">Medlemsrabatten trekkes automatisk i kassen</div>
          </div>
        </div>

        {/* Medlemsfordelene hos partneren. Rabatten på klubb-kolleksjonen
            trekkes automatisk her i appen; den andre gjelder i butikk, så de
            står som to rader med hver sin sats — ikke som én løpende setning. */}
        <div className="sh-perks">
          <div className="hd">
            <span className="ic"><Icon name="tag" size={15} /></span>
            <div className="tx">
              <div className="t">Medlemsfordeler</div>
              <div className="s">Hos {partner.name}</div>
            </div>
          </div>
          <div className="rows">
            <div className="r">
              <span className="pct">20&nbsp;%</span>
              <span className="lbl">rabatt Umbro klubb-kolleksjon</span>
            </div>
            <div className="r">
              <span className="pct">15&nbsp;%</span>
              <span className="lbl">rabatt på ordinære varer <em>(gjelder ikke pakker)</em></span>
            </div>
          </div>
        </div>

        {/* Hovedkategori — segmentkontroll, ikke en tredje pillerad: to like rader
            over hverandre leser som to sidestilte filtre, ikke som nivåer. */}
        <div className="sh-aud" role="tablist" aria-label="Målgruppe">
          {SH().AUDIENCES.map((a) => (
            <button key={a} role="tab" aria-selected={aud === a} className={aud === a ? "on" : ""} onClick={() => setAud(a)}>{a}</button>
          ))}
        </div>

        {/* Appens egen filterpille (.scl-filter, dugnad/gamify.css) — samme rad som
            kampanje- og varselfiltrene, i stedet for en parallell stil. */}
        <div className="scl-filter scroll">
          {cats.map((c) => <button key={c} className={activeCat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
        </div>

        <div className="sh-grid">
          {shown.map((p) => {
            const mp = SH().memberPrice(p), out = soldOut(p);
            return (
              <button key={p.id} className="sh-prod" onClick={() => onProduct(p)}>
                <span className="img">
                  {p.disc > 0 && !out && <span className="disc">−{p.disc} %</span>}
                  <image-slot id={"shslot-" + coll.id + "-" + p.id} shape="rect" placeholder="Produktbilde"></image-slot>
                  {out && <span className="sold">Utsolgt</span>}
                </span>
                <span className="tx">
                  <span className="nm">{p.nm}</span>
                  <span className="cat">{p.cat}</span>
                  <span className="foot">
                    <span className="prices">
                      <span className="mp">{shKr(mp)}</span>
                      {mp < p.price && <span className="op">{p.price.toLocaleString("nb-NO")}</span>}
                    </span>
                    <span className="more">Se mer<Icon name="chevRight" size={13} /></span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        </div>
      </div>
      {qty > 0 && (
        <div className="mk-cartwrap"><div className="mk-cartbar">
          <span className="mk-cart-toggle"><span className="ic"><Icon name="cart" size={20} /><span className="ct">{qty}</span></span></span>
          <div className="items">
            <div className="sum">{qty} {qty === 1 ? "plagg" : "plagg"} i kurven</div>
            <div className="total">{shKr(SH().orderSums(cart).total)}</div>
          </div>
          <button className="mk-cart-go" onClick={onCart}>Til kurven</button>
        </div></div>
      )}
      {qty === 0 && <DGNav active="shop" {...nav} />}
    </React.Fragment>
  );
}

/* ---- Produktdetalj ---- */
function ShopProduct({ club, product: p, cart, onAdd, onCart, onBack, toast }) {
  const coll = SH().collectionFor(club);
  const first = p.sizes.find((s) => s.n > 0);
  const [size, setSize] = React.useState(first ? first.s : null);
  const mp = SH().memberPrice(p);
  const qty = cart.reduce((s, l) => s + l.qty, 0);
  const inCart = cart.filter((l) => l.id === p.id).reduce((s, l) => s + l.qty, 0);
  const out = !first;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>{p.cat}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 0 8px" }}>
        <div className="sh-hero">
          <image-slot id={"shslot-" + coll.id + "-" + p.id + "-hero"} shape="rect" placeholder="Produktbilde"></image-slot>
        </div>
        <div className="sh-pd">
          <h1>{p.nm}</h1>
          <div className="cat">{p.cat} · {coll.name}</div>
          <div className="sh-pricerow">
            <span className="mp">{shKr(mp)}</span>
            {mp < p.price && <span className="op">{shKr(p.price)}</span>}
            {p.disc > 0 && <span className="tag">Medlemsrabatt −{p.disc} %</span>}
          </div>
          <p className="sh-desc">{p.desc}</p>

          <div className="sh-lbl">Velg størrelse</div>
          <div className="sh-sizes">
            {p.sizes.map((s) => {
              const label = SH().stockLabel(s.n);
              return (
                <button key={s.s} className={"sh-size" + (size === s.s ? " on" : "") + (s.n > 0 && s.n <= 4 ? " low" : "")}
                  disabled={s.n <= 0} onClick={() => setSize(s.s)}>
                  <span className="s">{s.s}</span>
                  <span className="n">{label}</span>
                </button>
              );
            })}
          </div>
          {out && <div className="sh-err" style={{ marginTop: 16 }}><Icon name="alertTriangle" size={16} /><span>Alle størrelser er utsolgt. Klubben legger ut nytt lager når partneren har levert.</span></div>}
          {inCart > 0 && <div className="sh-hint" style={{ marginTop: 16 }}><span className="ic"><Icon name="bag" size={16} /></span><div className="tx">Du har allerede {inCart} av dette plagget i kurven.</div></div>}
        </div>
      </div>
      <div className={"mk-pd-cta" + (qty > 0 ? " with-cart" : "")}>
        <button className={"ae-btn ae-btn--primary" + (out || !size ? " is-disabled" : "")} style={{ justifyContent: "center" }}
          onClick={() => { if (out || !size) return; onAdd(p, size); toast && toast({ kind: "success", msg: p.nm + " (" + size + ") lagt i kurven" }); }}>
          {out ? "Utsolgt" : "Legg i kurv · " + shKr(mp)}
        </button>
      </div>
      {qty > 0 && (
        <div className="mk-cartwrap"><div className="mk-cartbar">
          <span className="mk-cart-toggle"><span className="ic"><Icon name="cart" size={20} /><span className="ct">{qty}</span></span></span>
          <div className="items">
            <div className="sum">{qty} i kurven</div>
            <div className="total">{shKr(SH().orderSums(cart).total)}</div>
          </div>
          <button className="mk-cart-go" onClick={onCart}>Til kurven</button>
        </div></div>
      )}
    </React.Fragment>
  );
}

Object.assign(window, { ShopCode, ShopLocked, ShopHome, ShopProduct, shKr, SH });
