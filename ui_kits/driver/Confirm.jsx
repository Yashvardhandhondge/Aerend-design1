/* Driver — confirmation screens in the linear flow:
   4. Bekreft henting (order contents grouped per delivery, kolli, cold-chain)
   6. Bekreft levering (per-stop: contactless, note, photo/signature proof).
   Data-driven via the active order (see Flow.jsx DR_ORDER_*). */

/* ============ SCREEN 4 — Bekreft henting ============ */
function DriverPickupConfirm({ order, onBack, onConfirm, toast }) {
  const o = order || DR_ORDER_SINGLE;
  const [cold, setCold] = React.useState(false);
  const [prep, setPrep] = React.useState(window.AePrep ? window.AePrep.latest() : null);
  React.useEffect(() => { if (window.AePrep) return window.AePrep.subscribe(setPrep); }, []);
  const allItems = o.stops.reduce((a, s) => a.concat(s.items), []);
  const hasCold = allItems.some((i) => i.cold);
  const kolli = allItems.reduce((n, i) => n + i.q, 0);
  const ready = !hasCold || cold;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-step"><span className="seg done"></span><span className="seg on"></span><span className="seg"></span></div>
      <div className={"dr-head" + (o.multi ? " dr-head--chip" : "")}>
        <button className="icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Bekreft henting</h1>
        {o.multi ? <span className="dr-legpill"><Icon name="bag" size={12} />{o.stops.length} leveringer</span> : <span style={{ width: 36 }}></span>}
      </div>
      <div className="dr-conf-body">
        <div className="dr-pickup-card" style={{ marginBottom: 14 }}>
          <div className="store"><div className="ph"><Icon name="store" size={25} /></div><div className="nm">{o.storeShort}</div></div>
          <div className="info"><div className="lbl">Ordre #{o.id}</div><div className="addr">{o.storeAddr}</div>{prep && prep.changed && <div style={{ marginTop: 5, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "var(--ae-purple-700)", background: "var(--ae-purple-100)", borderRadius: 999, padding: "3px 10px" }}><Icon name="clock" size={12} />Klar om {prep.min} min</div>}</div>
        </div>

        <div className="dsub-label" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Ordreinnhold</span>
          <span style={{ color: "var(--ae-purple-700)", textTransform: "none", letterSpacing: 0, fontSize: 12 }}>{kolli} kolli · {allItems.length} varelinjer</span>
        </div>

        {o.multi ? (
          o.stops.map((s, si) => (
            <div className="dr-items" key={si} style={{ marginBottom: 12 }}>
              <div className="dr-item-group"><span className="n">{si + 1}</span>Til {s.customer}</div>
              {s.items.map((it, i) => (
                <div className="dr-item" key={i}>
                  <span className="qty">{it.q}×</span>
                  <span className="nm">{it.nm}</span>
                  {it.cold && <span className="tag cold">Kjølevare</span>}
                </div>
              ))}
            </div>
          ))
        ) : (
          <div className="dr-items">
            {allItems.map((it, i) => (
              <div className="dr-item" key={i}>
                <span className="qty">{it.q}×</span>
                <span className="nm">{it.nm}</span>
                {it.cold && <span className="tag cold">Kjølevare</span>}
              </div>
            ))}
          </div>
        )}

        {hasCold && (
          <button className={"dr-check" + (cold ? " on" : "")} onClick={() => setCold((v) => !v)}>
            <span className="bx">{cold && <Icon name="check" size={15} strokeWidth={3} />}</span>
            <span className="tx">
              <span className="t">Kjølekjede bekreftet</span>
              <span className="s">Kjølevarene er kjølige og pakket i kjølebag. Hold kjølekjeden hele veien til kunden.</span>
            </span>
            <span className="ic"><Icon name="box" size={20} /></span>
          </button>
        )}
      </div>
      <div className="dr-sticky-cta">
        <button className="dr-btn dr-btn--primary" disabled={!ready} onClick={onConfirm} style={{ opacity: ready ? 1 : 0.5 }}><Icon name="bag" size={18} />{o.multi ? "Alt hentet — start levering" : "Henting bekreftet"}</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverPickupConfirm = DriverPickupConfirm;

/* ============ SCREEN 6 — Bekreft levering (per stopp) ============ */
function DriverDropoffConfirm({ order, stopIdx = 0, onBack, onComplete, onOtp, toast }) {
  const o = order || DR_ORDER_SINGLE;
  const stop = o.stops[stopIdx] || o.stops[0];
  const last = stopIdx >= o.stops.length - 1;
  const [photo, setPhoto] = React.useState(false);
  const [sign, setSign] = React.useState(false);
  const proven = photo || sign;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-step"><span className="seg done"></span><span className="seg done"></span><span className="seg on"></span></div>
      <div className={"dr-head" + (o.multi ? " dr-head--chip" : "")}>
        <button className="icon-btn" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Bekreft levering</h1>
        {o.multi ? <LegPill order={o} stopIdx={stopIdx} /> : <span style={{ width: 36 }}></span>}
      </div>
      <div className="dr-conf-body">
        <div className="dr-pickup-card" style={{ marginBottom: 14 }}>
          <div className="store"><div className="ph"><Icon name="user" size={25} /></div><div className="nm">{stop.customer}</div></div>
          <div className="info"><div className="lbl">Leveres til</div><div className="addr">{stop.addr}</div></div>
        </div>

        {stop.contactless ? (
          <div className="dr-contactless">
            <span className="ic"><Icon name="shield" size={22} /></span>
            <div><div className="t">Kontaktløs levering</div><div className="s">Sett fra deg ved døren, ta bilde og gi kunden beskjed.</div></div>
          </div>
        ) : (
          <div className="dr-contactless" style={{ background: "var(--ae-purple-100)" }}>
            <span className="ic" style={{ background: "var(--ae-purple-600)" }}><Icon name="user" size={22} /></span>
            <div><div className="t" style={{ color: "var(--ae-purple-700)" }}>Personlig overlevering</div><div className="s" style={{ color: "var(--ae-purple-700)" }}>Møt kunden og lever i hånden.</div></div>
          </div>
        )}

        {stop.note && (
          <div className="dr-note">
            <div className="lbl"><Icon name="message" size={12} />Melding fra kunde</div>
            <div className="tx">{stop.note}</div>
          </div>
        )}

        <div className="dsub-label">Leveringsbevis</div>
        <div className="dr-proof">
          <button className={"p" + (photo ? " on" : "")} onClick={() => { setPhoto((v) => !v); toast && toast(photo ? "Bilde fjernet" : "Bilde tatt ✓"); }}>
            <span className="g"><Icon name={photo ? "checkCircle" : "camera"} size={22} /></span>
            <span className="t">{photo ? "Bilde tatt" : "Ta bilde"}</span>
            <span className="s">Foto ved døren</span>
          </button>
          <button className={"p" + (sign ? " on" : "")} onClick={() => { setSign((v) => !v); toast && toast(sign ? "Signatur fjernet" : "Signatur mottatt ✓"); }}>
            <span className="g"><Icon name={sign ? "checkCircle" : "edit"} size={22} /></span>
            <span className="t">{sign ? "Signert" : "Signatur"}</span>
            <span className="s">Ved overlevering</span>
          </button>
        </div>
      </div>
      <div className="dr-sticky-cta" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="dr-btn dr-btn--primary" disabled={!proven} onClick={onComplete} style={{ opacity: proven ? 1 : 0.5 }}><Icon name="checkCircle" size={18} />{o.multi && !last ? "Levert — neste stopp" : "Levering fullført"}</button>
        <button className="dr-btn dr-btn--ghost" onClick={onOtp}><Icon name="key" size={17} />Be om kode i stedet</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverDropoffConfirm = DriverDropoffConfirm;
