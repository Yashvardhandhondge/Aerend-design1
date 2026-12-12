/* Ærend nettside — full-side kampanjeflyt med delbare hash-URL-er.
   #/kampanjer (oversikt) → #/kampanje/:id (lag-side, delbar) →
   #/kampanje/:id/kasse (betaling) → #/takk/:id (konfetti-kvittering).
   Bruker appens MkCrest + CampaignCountdown + Confetti for 1:1-følelse. */

const wImgIds = (c, b) => [`wslot-${c.id}-${b.id}-1`, `wslot-${c.id}-${b.id}-2`];

/* ---- Del-knapp: kopierer den unike lag-URL-en ---- */
function WShare({ label = "Del kampanjen", block }) {
  const [done, setDone] = React.useState(false);
  const copy = () => {
    const url = location.href;
    const ok = () => { setDone(true); setTimeout(() => setDone(false), 1900); };
    if (navigator.share) { navigator.share({ title: "Bli med på dugnaden i Ærend", url }).then(ok).catch(() => { try { navigator.clipboard.writeText(url).then(ok); } catch (e) {} }); }
    else { try { navigator.clipboard.writeText(url).then(ok); } catch (e) { ok(); } }
  };
  return (
    <button className={"w-share-btn" + (block ? " block" : "") + (done ? " done" : "")} onClick={copy}>
      <WIcon name={done ? "check" : "share"} size={16} stroke={2.2} />{done ? "Lenke kopiert!" : label}
    </button>
  );
}

/* ---- Image carousel (drag-drop image-slots the user fills) ---- */
function ProductCarousel({ ids, ph }) {
  const [i, setI] = React.useState(0);
  const n = ids.length;
  const go = (e, d) => { e.stopPropagation(); setI((x) => (x + d + n) % n); };
  return (
    <div className="w-carousel">
      <div className="w-carousel-track">
        {ids.map((id, k) => (
          <div className={"w-carousel-slide" + (k === i ? " on" : "")} key={id}>
            <image-slot id={id} shape="rect" placeholder={ph || "Dra inn produktbilde"}></image-slot>
          </div>
        ))}
      </div>
      {n > 1 && (
        <React.Fragment>
          <button className="w-carousel-nav prev" onClick={(e) => go(e, -1)} aria-label="Forrige"><WIcon name="chevL" size={18} /></button>
          <button className="w-carousel-nav next" onClick={(e) => go(e, 1)} aria-label="Neste"><WIcon name="chevR" size={18} /></button>
          <div className="w-carousel-dots">
            {ids.map((id, k) => <span key={id} className={"dot" + (k === i ? " on" : "")} onClick={(e) => { e.stopPropagation(); setI(k); }}></span>)}
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

function AddControl({ qty, onAdd, onSet, disabled }) {
  if (qty > 0) {
    return (
      <div className="w-cstep">
        <button onClick={() => onSet(qty - 1)} aria-label="Færre"><WIcon name="minus" size={16} /></button>
        <span>{qty}</span>
        <button onClick={() => onSet(qty + 1)} aria-label="Flere"><WIcon name="plus" size={16} /></button>
      </div>
    );
  }
  return <button className="w-add-btn" onClick={() => onAdd(1)} disabled={disabled}><WIcon name="plus" size={16} stroke={2.6} />Legg i kurv</button>;
}

/* ---- Sticky cart bar ---- */
function CartBar({ cart, total, onCheckout, onClear }) {
  if (!cart.length) return null;
  const count = cart.reduce((s, it) => s + it.qty, 0);
  const shown = cart.slice(0, 2);
  const extra = cart.length - shown.length;
  return (
    <div className="w-cartbar-wrap">
      <div className="w-cartbar">
        <span className="w-cart-ic"><WIcon name="bag" size={22} stroke={2.2} /><span className="ct" key={count}>{count}</span></span>
        <div className="items">
          <div className="lines">
            {shown.map((it) => <div key={it.key}><b>{it.box.nm}</b> × {it.qty}</div>)}
            {extra > 0 && <div>+ {extra} flere {extra === 1 ? "vare" : "varer"}</div>}
          </div>
          <div className="sum"><span className="cnt">{count} {count === 1 ? "vare" : "varer"}</span><span className="dot">·</span><span className="total">{nok(total)} kr</span></div>
        </div>
        <div className="w-cartbar-acts">
          <button className="w-cart-trash" onClick={onClear} aria-label="Tøm kurv"><WIcon name="trash" size={19} /></button>
          <button className="w-cart-go" onClick={onCheckout}>Gå til betaling<WIcon name="arrowR" size={18} /></button>
        </div>
      </div>
    </div>
  );
}

/* ---- Kampanjeoversikt (#/kampanjer) ---- */
function CampaignsPage({ camps, club, totalRaised, onOpen, goHome }) {
  const [query, setQuery] = React.useState("");
  const [team, setTeam] = React.useState("alle");

  /* Lagene (kategoriene) — unike, i datarekkefølge */
  const teams = React.useMemo(() => {
    const seen = [];
    camps.forEach((c) => { if (c.team && !seen.includes(c.team)) seen.push(c.team); });
    return seen;
  }, [camps]);

  const q = query.trim().toLowerCase();
  const filtered = camps.filter((c) => {
    if (team !== "alle" && c.team !== team) return false;
    if (!q) return true;
    return [c.title, c.team, c.note, c.club].filter(Boolean).some((s) => s.toLowerCase().includes(q));
  });

  return (
    <div className="w-page">
      <div className="w-page-hd w-camp-hd">
        <div className="w-wrap">
          <button className="w-crumb" onClick={goHome}><WIcon name="chevL" size={16} />Til forsiden</button>
          <div className="w-camp-hd-row">
            <span className="w-camp-hd-crest">
              {club && club.logo
                ? <img src={club.logo} alt="" />
                : <span className="init">{(club && club.init) || ((club && club.name) || "S").slice(0, 1)}</span>}
            </span>
            <div className="w-camp-hd-copy">
              <h1 className="w-page-title">{(club && club.name) || (camps[0] && camps[0].club) || "Klubbens"} sine kampanjer</h1>
              <p className="w-page-sub">Velg laget du vil støtte — pengene går rett i klubbkassen.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="w-wrap" style={{ padding: "44px 24px 140px" }}>
        <div className="w-camp-toolbar">
          <div className="w-search">
            <WIcon name="search" size={19} className="w-search-ic" />
            <input
              className="w-search-input"
              type="search"
              placeholder="Søk etter kampanje eller lag…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className="w-search-clear" onClick={() => setQuery("")} aria-label="Tøm søk"><WIcon name="x" size={16} /></button>
            )}
          </div>
          <div className="w-filters" role="tablist" aria-label="Filtrer etter lag">
            <button className="w-chip" role="tab" aria-selected={team === "alle"} onClick={() => setTeam("alle")}>Alle lag</button>
            {teams.map((t) => (
              <button className="w-chip" role="tab" aria-selected={team === t} onClick={() => setTeam(t)} key={t}>
                <WIcon name="shield" size={15} stroke={2.2} />{t}
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="w-camp-applist">
            {filtered.map((c) => <MkCampCard c={c} key={c.id} onOpen={onOpen} web />)}
          </div>
        ) : (
          <div className="w-camp-empty">
            <span className="ic"><WIcon name="search" size={26} /></span>
            <h3>Ingen kampanjer her</h3>
            <p>Ingen treff på «{query}»{team !== "alle" ? " for " + team : ""}. Prøv et annet søk eller velg et annet lag.</p>
            <button className="w-btn w-btn--ghost" onClick={() => { setQuery(""); setTeam("alle"); }}>Nullstill filter</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Kampanje-/lag-side (#/kampanje/:id) — delbar URL ---- */
function CampaignDetail({ campaign: c, cart, cartQty, addToCart, setCartQty, clearCart, onCheckout, onProduct, goCampaigns }) {
  const expired = (typeof campState !== "undefined") && campState(c).state === "expired";
  return (
    <div className="w-page">
      <div className="w-page-hd">
        <div className="w-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <button className="w-crumb" onClick={goCampaigns}><WIcon name="chevL" size={16} />Alle kampanjer</button>
          <WShare label="Del denne kampanjen" />
        </div>
      </div>
      <div className="w-wrap" style={{ padding: "32px 24px 60px" }}>
        <div className="w-cd2">
          <div className="w-cd2-info">
            <div className="w-cd-hero w-cd-hero--sm" style={{ background: `linear-gradient(155deg, ${c.accent}, var(--ae-purple-700))` }}>
              <div className="wm">{c.clubUpper}</div>
              <span className="w-cd-crest-wrap"><MkCrest c={c} size={84} /></span>
              <div className="supp">Støtt {c.clubUpper}</div>
              <div className="ttl">{c.title}</div>
              <div className="team"><WIcon name="shield" size={13} stroke={2.4} />{c.team}</div>
            </div>
            <div className="w-cd-desc">
              <h4 className="w-cd-blurb-label">Beskrivelse</h4>
              <p className="w-cd-blurb" style={{ fontSize: 15, margin: "8px 2px 0" }}>{c.blurb}</p>
            </div>
            <div className="w-cd-prog">
              <div className="top"><span className="raised">{c.sold}<small>produkter solgt</small></span><span className="goal">{c.goalPct} % av målet</span></div>
              <div className="w-prog-bar"><span style={{ width: c.goalPct + "%" }}></span></div>
              <div className="supp"><WIcon name="box" size={14} />Hvert kjøp tar laget nærmere målet</div>
            </div>
            <div style={{ marginTop: 12 }}>{typeof CampaignCountdown !== "undefined" && <CampaignCountdown campaign={c} variant="panel" />}</div>
            <div className="w-cd-meta" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}>
              <div className="w-cd-metacard"><span className="ic"><WIcon name="clock" size={20} /></span><div><div className="k">Bestill innen</div><div className="v">{c.orderBy}</div></div></div>
              <div className="w-cd-metacard"><span className="ic"><WIcon name="truck" size={20} /></span><div><div className="k">Levering / Henting</div><div className="v">{c.delivery}</div></div></div>
              <div className="w-cd-metacard" style={{ gridColumn: "1 / -1" }}><span className="ic"><WIcon name="pin" size={20} /></span><div><div className="k">Henting hos klubben</div><div className="v">{c.pickup}</div></div></div>
            </div>
          </div>

          <div className="w-cd2-products">
            <div className="w-cd-head" style={{ marginBottom: 22 }}>
              <div className="lbl">Produkter fra kampanjen</div>
              <h2>Velg ditt produkt</h2>
            </div>
            <div className="w-prod-grid">
              {c.boxes.map((b) => {
                const key = c.id + "-" + b.id;
                const qty = cartQty(key);
                return (
                  <div className="w-prod" key={b.id}>
                    <div onClick={() => onProduct && onProduct(b)} style={{ cursor: onProduct ? "pointer" : "default" }}>
                      <ProductCarousel ids={wImgIds(c, b)} />
                    </div>
                    <div className="w-prod-body">
                      <div className="w-prod-nm" onClick={() => onProduct && onProduct(b)} style={{ cursor: onProduct ? "pointer" : "default" }}>{b.nm}</div>
                      <div className="w-prod-contents">Kassen inneholder: {b.items.join(" · ")}</div>
                      <div className="w-prod-row">
                        <div className="w-prod-price">{b.price} kr</div>
                        <AddControl qty={qty} onAdd={(q) => addToCart(c, b, q)} onSet={(q) => setCartQty(key, q)} disabled={expired} />
                      </div>
                      <div className="w-prod-foot">
                        <button className="w-prod-details" onClick={() => onProduct && onProduct(b)}>Se detaljer<WIcon name="chevR" size={16} className="chev" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="w-prod-note"><WIcon name="heart" size={15} fill />Du bidrar rett til {c.club} med hvert kjøp.</div>
          </div>
        </div>

        <CartBar cart={cart} total={cart.reduce((s, it) => s + it.box.price * it.qty, 0)} onCheckout={onCheckout} onClear={clearCart} />
      </div>
    </div>
  );
}

/* ---- Produktdetalj (#/kampanje/:id/produkt/:boxId) — delbar URL ---- */
function CampaignProduct({ campaign: c, box: b, cart, cartQty, addToCart, setCartQty, clearCart, onCheckout, onBack, goCampaigns }) {
  const key = c.id + "-" + b.id;
  const qty = cartQty(key);
  const expired = (typeof campState !== "undefined") && campState(c).state === "expired";
  return (
    <div className="w-page">
      <div className="w-page-hd">
        <div className="w-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <button className="w-crumb" onClick={onBack}><WIcon name="chevL" size={16} />Tilbake til kampanjen</button>
          <WShare label="Del denne kampanjen" />
        </div>
      </div>
      <div className="w-wrap" style={{ padding: "32px 24px 60px" }}>
        <div className="w-pd">
          <div className="w-pd-left">
            <div className="w-pd-gallery">
              <div className="w-pd-main"><ProductCarousel ids={wImgIds(c, b)} /></div>
            </div>
          </div>
          <div className="w-pd-right">
            <div className="w-pd-head">
              <div className="w-pd-club">
                <div className="w-pd-club-tx">
                  <span className="club">{c.club}</span>
                  <span className="team"><WIcon name="shield" size={12} stroke={2.4} />{c.team}</span>
                </div>
              </div>
              <h1>{b.nm}</h1>
              <div className="w-pd-price">{b.price} kr</div>
            </div>
            <div className="w-pd-deliv">
              <div className="cell"><span className="ic"><WIcon name="clock" size={19} /></span><div><div className="k">Bestill innen</div><div className="v">{c.orderBy}</div></div></div>
              <div className="cell"><span className="ic"><WIcon name="truck" size={19} /></span><div><div className="k">Levering / Henting</div><div className="v">{c.delivery}</div></div></div>
            </div>
            <div className="w-pd-desc">
              <div className="w-pd-sec">
                <h4>Beskrivelse</h4>
                <p>{b.desc || c.blurb}</p>
              </div>
              <div className="w-pd-sec">
                <h4>Dette får du i kassen</h4>
                <ul className="w-pd-list">{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            </div>
          </div>
        </div>

        <div className="w-pd-buybar-wrap">
          <div className="w-pd-buybar">
            <div className="px">
              <span className="amt">{b.price} kr</span>
            </div>
            <div className="acts">
              <AddControl qty={qty} onAdd={(q) => addToCart(c, b, q)} onSet={(q) => setCartQty(key, q)} disabled={expired} />
              <button className="w-btn w-btn--primary w-pd-buy-go" disabled={expired}
                onClick={() => { if (qty === 0) addToCart(c, b, 1); onCheckout(); }}>
                <WIcon name="bag" size={18} />{qty > 0 ? "Gå til betaling" : "Kjøp nå"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Betaling (#/kampanje/:id/kasse) ---- */
const W_PAY_METHODS = [
  { id: "vipps",   name: "Vipps",         sub: "•••• 4421",                  icon: "phone" },
  { id: "card",    name: "Kort",          sub: "Visa · Mastercard",            icon: "card" },
  { id: "invoice", name: "Faktura",       sub: "14 dagers betalingsfrist",     icon: "receipt" },
  { id: "bank",    name: "Bankoverføring", sub: "Betal med KID",                icon: "bank" },
];

function WPayModal({ value, onPick, onClose }) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="w-pmodal" role="dialog" aria-modal="true" aria-label="Velg betalingsmåte" onMouseDown={onClose}>
      <div className="w-pmodal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="w-pmodal-head">
          <h3>Velg betalingsmåte</h3>
          <button className="w-pmodal-x" type="button" onClick={onClose} aria-label="Lukk"><WIcon name="x" size={18} stroke={2.4} /></button>
        </div>
        <div className="w-paylist">
          {W_PAY_METHODS.map((m) => (
            <button key={m.id} type="button" className={"w-payopt" + (value === m.id ? " on" : "")} onClick={() => { onPick(m.id); onClose(); }}>
              <span className="ic"><WIcon name={m.icon} size={20} /></span>
              <span className="tx"><span className="t">{m.name}</span><span className="s">{m.sub}</span></span>
              <span className="rd">{value === m.id && <WIcon name="check" size={14} stroke={3} />}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function WPayOverlay({ phase }) {
  return (
    <div className="w-payx" role="status" aria-live="polite">
      {phase === "done" && typeof Confetti !== "undefined" && <Confetti />}
      <div className="w-payx-card">
        {phase === "loading" ? (
          <React.Fragment>
            <div className="w-payx-spinner" aria-hidden="true"></div>
            <div className="w-payx-title">Behandler betalingen…</div>
            <div className="w-payx-sub">Et øyeblikk — vi bekrefter kjøpet ditt.</div>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <div className="w-payx-check" aria-hidden="true">
              <svg viewBox="0 0 52 52"><circle className="ring" cx="26" cy="26" r="24" /><path className="tick" d="M14 27 l8 8 l16 -18" /></svg>
            </div>
            <div className="w-payx-title">Betaling godkjent!</div>
            <div className="w-payx-sub">Takk for at du støtter laget.</div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

function CampaignCheckout({ cart, cartTotal, onBack, onPlace, setCartQty, goCampaigns }) {
  const [mode, setMode] = React.useState("levering");
  const [pay, setPay] = React.useState("vipps");
  const [payOpen, setPayOpen] = React.useState(false);
  const payMethod = W_PAY_METHODS.find((m) => m.id === pay) || W_PAY_METHODS[0];
  const club = cart.length ? cart[0].campaign : null;
  const delivery = mode === "levering" ? 49 : 0;
  const [phase, setPhase] = React.useState(null); // null | "loading" | "done"
  const startPay = () => {
    if (phase) return;
    setPhase("loading");
    setTimeout(() => setPhase("done"), 1700);
    setTimeout(() => onPlace(), 3200);
  };
  if (!cart.length) {
    return (
      <div className="w-page"><div className="w-wrap w-confirm">
        <h1 style={{ fontSize: 28 }}>Kurven er tom</h1>
        <p>Legg til en matkasse for å fortsette.</p>
        <button className="w-btn w-btn--primary w-btn--lg" style={{ marginTop: 24 }} onClick={goCampaigns}>Se kampanjer</button>
      </div></div>
    );
  }
  return (
    <div className="w-page">
      <div className="w-page-hd">
        <div className="w-wrap">
          <button className="w-crumb" onClick={onBack}><WIcon name="chevL" size={16} />Tilbake til kampanjen</button>
          <h1 className="w-page-title">Fullfør bestillingen</h1>
        </div>
      </div>
      <div className="w-wrap" style={{ padding: "36px 24px 88px" }}>
        <div className="w-co">
          <div className="w-co-form">
            <div className="w-card">
              <h3>Leveringsmåte</h3>
              <div className="w-seg">
                <button aria-selected={mode === "levering"} onClick={() => setMode("levering")}><WIcon name="truck" size={17} />Levering hjem</button>
                <button aria-selected={mode === "henting"} onClick={() => setMode("henting")}><WIcon name="store" size={17} />Henting hos klubben</button>
              </div>
              <div className="w-co-when">
                <span className="ic"><WIcon name="calendar" size={20} /></span>
                <div><div className="k">{mode === "levering" ? "Leveres hjem" : "Klar for henting"}</div><div className="v">{club.delivery}</div></div>
                <span className="tag">Bestill innen {club.orderBy}</span>
              </div>
              {mode === "levering" ? (
                <React.Fragment>
                  <div className="w-field"><label className="w-flabel">Gateadresse</label><input className="w-input" defaultValue="Sædalsvegen 14" /></div>
                  <div className="w-row2" style={{ marginTop: 16 }}>
                    <div className="w-field"><label className="w-flabel">Postnr.</label><input className="w-input" defaultValue="5099" /></div>
                    <div className="w-field"><label className="w-flabel">Poststed</label><input className="w-input" defaultValue="Bergen" /></div>
                  </div>
                </React.Fragment>
              ) : (
                <div className="w-pickrow"><span className="ic"><WIcon name="pin" size={19} /></span><div><div className="t">Hentes hos {club.club}</div><div className="s">{club.pickup} · {club.delivery}</div></div></div>
              )}
            </div>
            <div className="w-card">
              <h3>Kontaktinformasjon</h3>
              <div className="w-field"><label className="w-flabel">Fullt navn</label><input className="w-input" defaultValue="Didrik Eide" /></div>
              <div className="w-field"><label className="w-flabel">E-post</label><input className="w-input" defaultValue="didrik@gmail.com" /></div>
              <div className="w-field"><label className="w-flabel">Telefonnummer</label><input className="w-input" defaultValue="412 34 567" /></div>
            </div>
          </div>

          <aside className="w-sum">
            <h3>Din bestilling</h3>
            {cart.map((it) => (
              <div className="w-sum-item" key={it.key} style={{ alignItems: "flex-start" }}>
                <span className="ph"></span>
                <div style={{ flex: 1 }}>
                  <div className="nm">{it.box.nm}</div>
                  <div className="q">{it.box.price} kr · {it.campaign.short}</div>
                  <div className="w-cstep" style={{ marginTop: 8, alignSelf: "flex-start" }}>
                    <button onClick={() => setCartQty(it.key, it.qty - 1)} aria-label="Færre"><WIcon name="minus" size={15} /></button>
                    <span>{it.qty}</span>
                    <button onClick={() => setCartQty(it.key, it.qty + 1)} aria-label="Flere"><WIcon name="plus" size={15} /></button>
                  </div>
                </div>
              </div>
            ))}
            <div className="w-sum-club">
              <MkCrest c={club} size={40} />
              <div><div className="t">Du bidrar rett til klubben</div><div className="s">{club.club} · {club.team}</div></div>
            </div>
            <div className="w-sum-ln"><span>Delsum</span><span>{nok(cartTotal)} kr</span></div>
            <div className="w-sum-ln"><span>Levering</span><span>{delivery ? nok(delivery) + " kr" : "Gratis"}</span></div>
            <div className="w-sum-ln grand"><span>Totalt</span><span>{nok(cartTotal + delivery)} kr</span></div>
            <div className="w-sum-pay">
              <span className="ic"><WIcon name={payMethod.icon} size={18} /></span>
              <div style={{ flex: 1 }}><div className="t">{payMethod.name}</div><div className="s">{payMethod.sub}</div></div>
              <button type="button" onClick={() => setPayOpen(true)} style={{ appearance: "none", border: 0, background: "none", font: "inherit", fontSize: 13.5, fontWeight: 700, color: "var(--ae-purple-700)", cursor: "pointer" }}>Endre</button>
            </div>
            <button className="w-btn w-btn--primary w-btn--block w-btn--lg" style={{ marginTop: 14 }} onClick={startPay} disabled={!!phase}><WIcon name="bag" size={18} />Betal {nok(cartTotal + delivery)} kr</button>
          </aside>
        </div>
      </div>
      {payOpen && <WPayModal value={pay} onPick={setPay} onClose={() => setPayOpen(false)} />}
      {phase && <WPayOverlay phase={phase} />}
    </div>
  );
}

/* ---- Kvittering (#/takk/:id) — appens EKTE konfetti ---- */
function CampaignConfirm({ cart, campaign, goCampaigns, goHome }) {
  const club = (cart && cart.length) ? cart[0].campaign : campaign;
  const count = (cart && cart.length) ? cart.reduce((s, it) => s + it.qty, 0) : 1;
  React.useEffect(() => { if (typeof dgHaptic === "function") dgHaptic("big"); }, []);
  return (
    <div className="w-page w-confirm-page">
      {typeof Confetti !== "undefined" && <Confetti />}
      <div className="w-wrap w-confirm">
        <div className="w-confirm-burst"><WIcon name="check" size={44} stroke={2.6} /></div>
        <h1>Takk for støtten!</h1>
        <p>{count} {count === 1 ? "matkasse" : "matkasser"} er bestilt{club ? " til " + club.team : ""}. Du får en bekreftelse på e-post.</p>
        {club && (
          <div className="w-confirm-card">
            <div className="w-confirm-club-row">
              <MkCrest c={club} size={56} />
              <div className="w-confirm-club-tx">
                <span className="eyebrow">Du støtter laget</span>
                <div className="team">{club.team}</div>
                <div className="club"><WIcon name="shield" size={13} stroke={2.2} />{club.club}</div>
              </div>
            </div>
            <div className="w-confirm-give"><WIcon name="heart" size={15} fill />Du bidrar rett til klubbkassen</div>
          </div>
        )}
        {club && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", fontWeight: 700, fontSize: 14, padding: "10px 16px", borderRadius: 14 }}>
            <WIcon name="truck" size={15} />Levering {club.delivery}
          </div>
        )}
        <div style={{ marginTop: 14 }}><WShare label="Del og få med flere" /></div>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 30, flexWrap: "wrap" }}>
          <button className="w-btn w-btn--ghost w-btn--lg" onClick={goCampaigns}>Se flere kampanjer</button>
          <button className="w-btn w-btn--primary w-btn--lg" onClick={goHome}>Til forsiden</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { WShare, ProductCarousel, AddControl, CartBar, CampaignsPage, CampaignDetail, CampaignProduct, CampaignCheckout, CampaignConfirm, WPayOverlay });
