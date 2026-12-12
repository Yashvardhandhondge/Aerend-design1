/* Ærend Dugnad — Ny/rediger adresse + Ordredetaljer.
   Speiler repo: manageAddress/add_new_address.dart (Lagre som Hjem/Jobb/Annet,
   posisjon m/ GPS, husnummer, landemerke) og orderHistory/order_detail/order_detail.dart
   (butikkhode, Fra/Til-rute, ordresammendrag med gebyrer, leveringsadresse). */

const DGA_ADDR_TYPES = [
  { id: "hjem", ic: "home", label: "Hjem" },
  { id: "jobb", ic: "bag", label: "Jobb" },
  { id: "annet", ic: "pin", label: "Annet" },
];

/* ============ NY / REDIGER ADRESSE ============ */
function AddAddressScreen({ address, onBack, onSave, toast }) {
  const a = address || {};
  const [type, setType] = React.useState(a.type || "hjem");
  const [loc, setLoc] = React.useState(a.line || "");
  const [flat, setFlat] = React.useState(a.flat || "");
  const [mark, setMark] = React.useState(a.mark || "");
  const [locating, setLocating] = React.useState(false);
  const editing = !!address;
  const valid = loc.trim().length > 4 && flat.trim().length > 0;
  const useGps = () => {
    setLocating(true);
    setTimeout(() => { setLoc("Vestre Strømkaien 7, 5012 Bergen"); setLocating(false); toast && toast({ kind: "success", msg: "Posisjonen din er hentet" }); }, 900);
  };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>{editing ? "Rediger adresse" : "Ny adresse"}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="dgm-map">
          <span className="grid"></span>
          <span className="pin"><Icon name="pin" size={18} /></span>
          <button className="gps" onClick={useGps} disabled={locating}>
            <Icon name={locating ? "refresh" : "navigation"} size={14} />{locating ? "Henter …" : "Bruk min posisjon"}
          </button>
        </div>

        <div>
          <div className="dga-flabel" style={{ marginBottom: 9 }}>Lagre som</div>
          <div className="dgm-types">
            {DGA_ADDR_TYPES.map((t) => (
              <button className={"tp" + (type === t.id ? " on" : "")} key={t.id} onClick={() => setType(t.id)}>
                <span className="ic"><Icon name={t.ic} size={20} /></span>
                <span className="lb">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="ae-field">
          <label className="ae-flabel">Posisjon</label>
          <div className="dgm-locwrap">
            <input className="ae-input" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Gateadresse, postnr. og sted" />
            <button className="gpsic" onClick={useGps} aria-label="Bruk min posisjon"><Icon name="navigation" size={16} /></button>
          </div>
        </div>
        <div className="ae-field"><label className="ae-flabel">Husnummer / leilighet</label><input className="ae-input" value={flat} onChange={(e) => setFlat(e.target.value)} placeholder="7B, 3. etasje" /></div>
        <div className="ae-field"><label className="ae-flabel">Landemerke <span style={{ fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>(valgfritt)</span></label><input className="ae-input" value={mark} onChange={(e) => setMark(e.target.value)} placeholder="Ved Bergen Storsenter" /></div>

        <div className="dg-info">
          <span className="ic"><Icon name="truck" size={17} /></span>
          <p>Budet ser landemerket i appen — det gjør leveringen raskere.</p>
        </div>

        <button className="ae-btn ae-btn--primary" disabled={!valid} onClick={() => onSave({ id: a.id, type, line: loc.trim(), flat: flat.trim(), mark: mark.trim() })}>
          <Icon name="check" size={17} strokeWidth={2.6} />{editing ? "Lagre endringer" : "Lagre adresse"}
        </button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ ORDREDETALJER ============ */
function OrderDetailScreen({ order, onBack, onReview, onCancel, onTrack, toast, nav }) {
  const o = order || {};
  const items = o.items || [];
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = o.delivery != null ? o.delivery : 49;
  const service = o.service != null ? o.service : 9;
  const tip = o.tip || 0;
  const total = sub + delivery + service + tip;
  const levert = o.status === "levert";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Ordredetaljer</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dgo-head">
          <span className="lg">{o.logo ? <img src={o.logo} alt="" /> : <Icon name="store" size={22} />}</span>
          <div className="tx">
            <div className="nm">{o.who || "Butikk"}</div>
            <div className="no">#{o.id} · {o.date}</div>
          </div>
          <span className={"st " + (levert ? "levert" : "vei")}>
            {levert ? <React.Fragment><Icon name="check" size={11} strokeWidth={3} />Levert</React.Fragment> : <React.Fragment><Icon name="truck" size={11} />På vei</React.Fragment>}
          </span>
        </div>

        <div className="dgo-route">
          <div className="leg"><div className="k">Fra</div><div className="v">{o.who || "Butikk"}</div></div>
          <span className="arw"><Icon name="chevRight" size={16} /></span>
          <div className="leg"><div className="k">Til</div><div className="v">{(o.address || "Vestre Strømkaien 7").split(",")[0]}</div></div>
        </div>

        {o.share && (
          <div className="dg-green-banner">
            <span className="ic"><Icon name="heart" size={19} fill /></span>
            <div><div className="t">{o.share}</div><div className="s">Takk for at du støtter laget 💜</div></div>
          </div>
        )}

        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Ordresammendrag</div>
          <div className="dgo-sum">
            {items.map((i) => (
              <div className="it" key={i.nm}>
                <span className={"ph " + (i.ph || "img-pizza")}></span>
                <div className="tx"><div className="nm">{i.nm}</div><div className="pr">{i.price * i.qty} NOK</div></div>
                <span className="qt">{i.qty}×</span>
              </div>
            ))}
            <div className="rows">
              <div className="r"><span>Delsum</span><b>{sub} NOK</b></div>
              <div className="r"><span>Levering</span><b>{delivery} NOK</b></div>
              <div className="r"><span>Servicegebyr</span><b>{service} NOK</b></div>
              <div className="r"><span>Tips til budet</span><b>{tip} NOK</b></div>
            </div>
            <div className="tot"><span>Totalt</span><b>{total} NOK</b></div>
          </div>
        </div>

        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Levering</div>
          <div className="dgo-ship">
            <div className="r"><span className="ic"><Icon name="pin" size={17} /></span><div className="tx"><div className="k">Leveringsadresse</div><div className="v">{o.address || "Vestre Strømkaien 7, 5012 Bergen"}</div></div></div>
            <div className="r"><span className="ic dg-vipps-ic"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></span><div className="tx"><div className="k">Betalt med</div><div className="v">Vipps •••• 4421</div></div></div>
          </div>
        </div>

        <div className="oh-acts" style={{ padding: 0 }}>
          {levert
            ? <button className="review" onClick={() => onReview && onReview(o.who)}><Icon name="star" size={13} fill />Gi vurdering</button>
            : <React.Fragment>
                <button className="review" onClick={() => onTrack && onTrack(o)}><Icon name="truck" size={13} />Følg bestillingen</button>
                <button className="cancel" onClick={() => onCancel && onCancel(o.id)}><Icon name="x" size={13} strokeWidth={2.6} />Avbryt</button>
              </React.Fragment>}
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { AddAddressScreen, OrderDetailScreen, DGA_ADDR_TYPES });
