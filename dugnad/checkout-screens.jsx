/* Ærend Dugnad — kasse-skjermer som mangler.
   Speiler repo: selectPaymentMethod/ (radiogruppe m/ Vipps, saldo, kort, kontant +
   «Betal – beløp» i tittelen og «Fortsett til betaling» nederst),
   account/credit.dart (Ærend-kreditt), emergency_contact.dart,
   repeat_order/reorder.dart (Gjenta-knapp). */

/* ============ VELG BETALINGSMÅTE ============ */
function SelectPaymentScreen({ total = 0, cards, picked, onBack, onPick, onAddCard, toast }) {
  const [sel, setSel] = React.useState(picked || "vipps");
  const list = cards || [];
  const methods = [
    { id: "vipps", nm: "Vipps", s: "•••• 4421", kind: "vipps" },
    { id: "wallet", nm: "Ærend-saldo", s: "821 kr tilgjengelig", ic: "wallet" },
    ...list.map((c) => ({ id: c.id, nm: c.brand === "visa" ? "Visa" : "Mastercard", s: "•••• " + c.last4 + " · " + c.exp, brand: c.brand })),
    { id: "cash", nm: "Kontant ved levering", s: "Betal budet direkte", ic: "cash" },
  ];
  const chosen = methods.find((m) => m.id === sel);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Betal — {total} kr</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>Velg betalingsmåte</div>
        {methods.map((m) => (
          <button className={"dgsp-row" + (sel === m.id ? " on" : "")} key={m.id} onClick={() => setSel(m.id)}>
            <span className="rb"><span className="dot"></span></span>
            <span className={"lg" + (m.kind === "vipps" ? " vipps" : "")}>
              {m.kind === "vipps"
                ? <img src="dugnad/assets/vipps-mark.png" alt="Vipps" />
                : m.brand ? (m.brand === "visa" ? "VISA" : "MC") : <Icon name={m.ic} size={17} />}
            </span>
            <div className="tx"><div className="nm">{m.nm}</div><div className="s">{m.s}</div></div>
          </button>
        ))}
        <button className="dn-addteam" onClick={onAddCard}>
          <span className="ic"><Icon name="plus" size={19} /></span>
          <div className="tx"><div className="t">Legg til kort</div><div className="s">Visa eller Mastercard</div></div>
          <Icon name="chevRight" size={18} className="go" />
        </button>
      </div>
      <div className="co-foot">
        <button className="ae-btn ae-btn--primary" onClick={() => onPick(chosen)}><Icon name="check" size={17} strokeWidth={2.6} />Fortsett til betaling</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ ÆREND-KREDITT ============ */
function CreditScreen({ profile, onBack, onHowTo, toast, nav }) {
  const p = profile || { name: "Didrik Eide", email: "didrik@gmail.com" };
  const credit = 240;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Ærend-kreditt</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dgcr-card">
          <div className="hd">Din Ærend-kreditt</div>
          <div className="amt">{credit} <span>kr</span></div>
          <div className="who"><span className="nm">{p.name}</span><span className="em">{p.email}</span></div>
          <div className="hair"></div>
          <div className="note"><Icon name="truck" size={15} />Gjelder kun bestillinger med levering</div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Slik tjener du kreditt</div>
          <div className="dgs-list">
            {[["Verv en venn", "100 kr per venn som handler", "gift"], ["Avbrutt bestilling", "Refunderes som kreditt med én gang", "receipt"], ["Klubbkampanjer", "Bonuskreditt i utvalgte perioder", "shield"]].map(([t, s, ic]) => (
              <div className="row tgl" key={t}>
                <span className="fl"><Icon name={ic} size={17} /></span>
                <div className="tx"><div className="t">{t}</div><div className="s">{s}</div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="dg-info">
          <span className="ic"><Icon name="info" size={17} /></span>
          <p>Kreditt trekkes automatisk i kassen før andre betalingsmåter.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ NØDKONTAKT ============ */
function EmergencyContactScreen({ contact, onBack, onAdd, onCall, toast, nav }) {
  const has = !!(contact && contact.phone);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Nødkontakt</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 26px 120px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 4 }}>
        <span className="dgec-ripple"><Icon name="phone" size={30} /></span>
        <div className="dgec-t">{has ? contact.name : "Ingen nødkontakt lagt til"}</div>
        <div className="dgec-s">
          {has
            ? contact.phone + " — vi ringer denne personen hvis noe skjer under en levering."
            : "Legg til en person vi kan ringe hvis noe skjer under en levering."}
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 22, alignSelf: "stretch" }} onClick={has ? onCall : onAdd}>
          <Icon name={has ? "phone" : "plus"} size={17} />{has ? "Ring nødkontakt" : "Legg til nødkontakt"}
        </button>
        {has && <button className="dga-cancel" onClick={onAdd}>Endre kontakt</button>}
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { SelectPaymentScreen, CreditScreen, EmergencyContactScreen });
