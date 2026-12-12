/* Partner — drawer destination sub-screens (profile, password, stores, bank, wallet, pref, offer, support) */
function PartnerSub({ kind, onBack, toast, embedded }) {
  const Head = ({ title, act, onAct }) => (
    <div className="psub-head">
      <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
      <h1>{title}</h1>
      {act ? <button className="act" onClick={onAct}>{act}</button> : <span style={{ width: 38 }}></span>}
    </div>
  );

  if (kind === "profile") {
    const [edit, setEdit] = React.useState(false);
    const [f, setF] = React.useState({ store: "Forstandsby Store", contact: "Mikael Berg", phone: "+47 55 12 34 56", email: "post@forstandsby.no", address: "Vestre Strømkaien 7, Bergen", orgnr: "918 273 645" });
    const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
    const rows = [["Butikknavn", "store", "store"], ["Kontaktperson", "user", "contact"], ["Mobilnummer", "phone", "phone"], ["E-post", "user", "email"], ["Adresse", "pin", "address"], ["Organisasjonsnummer", "shield", "orgnr"]];
    const [on, setOn] = React.useState({ autoAccept: false, sound: true, open: true });
    const DAYS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
    const [sched, setSched] = React.useState(DAYS.map((d, i) => ({ open: i < 6, from: "10:00", to: i >= 4 ? "23:00" : "22:00" })));
    const setRow = (i, patch) => setSched((s) => s.map((r, j) => j === i ? { ...r, ...patch } : r));
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Min profil" act={edit ? "Lagre" : "Rediger"} onAct={() => { if (edit) toast && toast("Profilen din er oppdatert!"); setEdit((v) => !v); }} />
        <div className="psub-body">
          <div style={{ display: "grid", placeItems: "center", margin: "4px 0 18px" }}>
            <div style={{ width: 88, height: 88, borderRadius: 22, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name="store" size={44} /></div>
            <div style={{ fontSize: 19, fontWeight: 800, color: "var(--ae-midnight)", marginTop: 12 }}>{f.store}</div>
            <div style={{ fontSize: 13, color: "var(--ae-gray-500)", marginTop: 2 }}>Butikkeier · {f.contact}</div>
          </div>
          {edit ? (
            <React.Fragment>
              {rows.map(([label, ic, key]) => (
                <div className="psub-field" key={key}><label>{label}</label><input value={f[key]} onChange={set(key)} /></div>
              ))}
            </React.Fragment>
          ) : (
            <div className="psub-card">
              {rows.map(([label, ic, key]) => (
                <div className="psub-row" key={key}><span className="ic"><Icon name={ic} size={18} /></span><div className="body"><div className="s">{label}</div><div className="t">{f[key]}</div></div></div>
              ))}
            </div>
          )}
          <div className="psub-label">Butikkstyring</div>
          <div className="psub-card">
            <div className="psub-toggle"><div className="body"><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Butikkstatus</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{on.open ? "Butikken er åpen" : "Butikken er stengt"}</div></div><span className="psub-sw" data-on={on.open} onClick={() => setOn((v) => ({ ...v, open: !v.open }))}></span></div>
            <div className="psub-toggle"><div className="body"><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Godta bestillinger automatisk</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>Nye bestillinger godtas automatisk</div></div><span className="psub-sw" data-on={on.autoAccept} onClick={() => setOn((v) => ({ ...v, autoAccept: !v.autoAccept }))}></span></div>
            <div className="psub-toggle"><div className="body"><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>Lyd for nye ordre</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>Varsle med lyd</div></div><span className="psub-sw" data-on={on.sound} onClick={() => setOn((v) => ({ ...v, sound: !v.sound }))}></span></div>
          </div>
          <div className="psub-label">Butikktiming</div>
          <div className="psub-card" style={{ padding: "6px 14px", marginBottom: 16 }}>
            {DAYS.map((d, i) => (
              <div key={d} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 0", borderTop: i ? "1px solid var(--ae-gray-100,#efecf6)" : "none", opacity: sched[i].open ? 1 : 0.5 }}>
                <span className="psub-sw" style={{ flexShrink: 0 }} data-on={sched[i].open} onClick={() => setRow(i, { open: !sched[i].open })}></span>
                <span style={{ width: 34, fontSize: 13.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{d}</span>
                {sched[i].open ? (
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                    <input type="time" value={sched[i].from} onChange={(e) => setRow(i, { from: e.target.value })} style={{ border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 9, padding: "6px 8px", fontSize: 13, fontWeight: 700, fontFamily: "inherit", color: "var(--ae-purple-700)", outline: "none", background: "#fff" }} />
                    <span style={{ color: "var(--ae-gray-400)" }}>–</span>
                    <input type="time" value={sched[i].to} onChange={(e) => setRow(i, { to: e.target.value })} style={{ border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 9, padding: "6px 8px", fontSize: 13, fontWeight: 700, fontFamily: "inherit", color: "var(--ae-purple-700)", outline: "none", background: "#fff" }} />
                  </div>
                ) : <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Stengt</span>}
              </div>
            ))}
          </div>
          <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 48 }} onClick={() => toast && toast("Innstillinger lagret ✓")}><Icon name="check" size={16} />Lagre innstillinger</button>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "password") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Bytt passord" act="Lagre" onAct={() => { toast && toast("Passordet ditt ble endret!"); onBack(); }} />
        <div className="psub-body">
          <div className="psub-field"><label>Gammelt passord</label><input type="password" defaultValue="123456" /></div>
          <div className="psub-field"><label>Nytt passord</label><input type="password" placeholder="Skriv inn nytt passord" /></div>
          <div className="psub-field"><label>Bekreft passord</label><input type="password" placeholder="Skriv inn passord på nytt" /></div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "stores") {
    const [sel, setSel] = React.useState("forstandsby");
    const stores = [
      { id: "forstandsby", nm: "Forstandsby Store", loc: "Vestre Strømkaien 7" },
      { id: "bryggen", nm: "Forstandsby Bryggen", loc: "Bryggen 4" },
      { id: "fyllingsdalen", nm: "Forstandsby Vest", loc: "Fyllingsdalen senter" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Velg butikk" />
        <div className="psub-body">
          {stores.map((s) => (
            <div className="psub-store-opt" key={s.id} data-on={sel === s.id} onClick={() => { setSel(s.id); toast && toast("Byttet til " + s.nm); }}>
              <span className="thumb"><Icon name="store" size={22} /></span>
              <div><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{s.nm}</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{s.loc}</div></div>
              <span className="radio"></span>
            </div>
          ))}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "bank") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Bankinformasjon" act="Lagre" onAct={() => { toast && toast("Bankopplysningene dine er oppdatert!"); onBack(); }} />
        <div className="psub-body">
          <div className="psub-field"><label>Kontohaver</label><input defaultValue="Forstandsby Store AS" /></div>
          <div className="psub-field"><label>Kontonummer</label><input defaultValue="9876 54 32109" /></div>
          <div className="psub-field"><label>Banknavn</label><input defaultValue="DNB" /></div>
          <div className="psub-field"><label>BIC/SWIFT-kode</label><input defaultValue="DNBANOKK" /></div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "wallet") {
    const txns = [
      { t: "Oppgjør #AE-2207", s: "I dag · 14:34", amt: "+167", dir: "in" },
      { t: "Oppgjør #AE-2205", s: "I dag · 12:20", amt: "+96", dir: "in" },
      { t: "Utbetaling til bank", s: "I går · 08:00", amt: "−2 400", dir: "out" },
      { t: "Oppgjør #AE-2198", s: "I går · 19:25", amt: "+210", dir: "in" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Lommebok" />
        <div className="psub-body">
          <div className="psub-hero">
            <div className="bal-l">Tilgjengelig saldo</div>
            <div className="bal-v">8 642 NOK</div>
            <div className="bal-sub">Neste oppgjør: fredag 6. juni</div>
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Utbetaling startet")} style={{ marginBottom: 16, height: 50 }}><Icon name="arrowUpRight" size={17} />Ta ut til bank</button>
          <div className="psub-label">Transaksjoner</div>
          <div className="psub-card">
            {txns.map((x, i) => (
              <div className="psub-txn" key={i}>
                <span className={"ic " + x.dir}><Icon name={x.dir === "in" ? "arrowUpRight" : "wallet"} size={17} /></span>
                <div><div style={{ fontSize: 14, fontWeight: 700, color: "var(--ae-midnight)" }}>{x.t}</div><div style={{ fontSize: 11.5, color: "var(--ae-gray-500)", marginTop: 2 }}>{x.s}</div></div>
                <span style={{ marginLeft: "auto", fontWeight: 800, fontSize: 14, color: x.dir === "in" ? "var(--ae-success)" : "var(--ae-error)" }}>{x.amt} NOK</span>
              </div>
            ))}
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "offer") {
    const seed = [
      { id: "o1", name: "Sunn dag", sub: "Hele butikken", type: "percent", value: 20, active: true },
      { id: "o2", name: "Laksenigiri-sett", sub: "Hovedretter", type: "percent", value: 15, active: true },
      { id: "o3", name: "Kaffe + bolle", sub: "Kombitilbud", type: "bogo", value: 0, active: false },
    ];
    const [offers, setOffers] = React.useState(seed);
    const [edit, setEdit] = React.useState(null); // id being edited
    const [adding, setAdding] = React.useState(false);
    const cats = (typeof PT_SEED_PRODUCTS !== "undefined" ? PT_SEED_PRODUCTS : []).reduce((a, p) => (a.includes(p.cat) ? a : a.concat(p.cat)), []);
    const prodNames = (typeof PT_SEED_PRODUCTS !== "undefined" ? PT_SEED_PRODUCTS : []).map((p) => p.name);
    const [nScope, setNScope] = React.useState("all"); // all | category | product
    const [nTarget, setNTarget] = React.useState(cats[0] || "");
    const [nProd, setNProd] = React.useState(prodNames[0] || "");
    const [nType, setNType] = React.useState("percent");
    const [nVal, setNVal] = React.useState("20");
    const tagOf = (o) => o.type === "percent" ? "−" + o.value + " %" : o.type === "fixed" ? o.value + " kr" : "2 for 1";
    const upd = (id, patch) => setOffers((os) => os.map((o) => o.id === id ? { ...o, ...patch } : o));
    const del = (id) => { setOffers((os) => os.filter((o) => o.id !== id)); toast && toast("Tilbud slettet"); };
    const addOffer = () => {
      const name = nScope === "all" ? "Alle produkter" : nScope === "category" ? nTarget : nProd;
      const sub = nScope === "all" ? "Hele butikken" : nScope === "category" ? "Kategori" : "Enkeltprodukt";
      const val = parseInt(String(nVal).replace(/\D/g, ""), 10) || 0;
      setOffers((os) => [{ id: "o" + Date.now(), name: name, sub: sub, type: nType, value: nType === "bogo" ? 0 : val, active: true }, ...os]);
      setAdding(false);
      toast && toast("Tilbud opprettet — synlig i kundeappen ✓");
    };
    return (
      <React.Fragment>
        {!embedded && <StatusBar />}
        {!embedded && <Head title="Tilbud" />}
        <div className="psub-body" style={embedded ? { padding: "0 18px", overflow: "visible" } : {}}>
          <div className="adm-tabletop" style={{ display: "flex", alignItems: "center", margin: "0 0 12px" }}>
            <span className="psub-label" style={{ margin: 0 }}>Aktive tilbud</span>
            <button className="ae-btn ae-btn--secondary" style={{ marginLeft: "auto", height: 38, padding: "0 14px", fontSize: 13.5 }} onClick={() => setAdding((v) => !v)}><Icon name={adding ? "x" : "plus"} size={15} />{adding ? "Lukk" : "Nytt tilbud"}</button>
          </div>
          {adding && (
            <div className="psub-card" style={{ padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "var(--ae-midnight)", marginBottom: 12 }}>Nytt tilbud</div>
              <div className="psub-label" style={{ marginTop: 0 }}>Gjelder</div>
              <div style={{ display: "flex", gap: 6, marginBottom: 12, background: "var(--ae-gray-100,#efecf6)", borderRadius: 12, padding: 4 }}>
                {[["all", "Alle"], ["category", "Kategori"], ["product", "Produkt"]].map(([k, l]) => (
                  <button key={k} onClick={() => setNScope(k)} style={{ flex: 1, border: "none", borderRadius: 9, padding: "9px 4px", fontSize: 13, fontWeight: 700, cursor: "pointer", background: nScope === k ? "#fff" : "transparent", color: nScope === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: nScope === k ? "0 1px 3px rgba(20,16,40,.12)" : "none" }}>{l}</button>
                ))}
              </div>
              {nScope === "category" && <div className="psub-field"><label>Kategori</label><select value={nTarget} onChange={(e) => setNTarget(e.target.value)}>{cats.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>}
              {nScope === "product" && <div className="psub-field"><label>Produkt</label><select value={nProd} onChange={(e) => setNProd(e.target.value)}>{prodNames.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>}
              <div className="psub-label">Type</div>
              <div style={{ display: "flex", gap: 6, marginBottom: 12, background: "var(--ae-gray-100,#efecf6)", borderRadius: 12, padding: 4 }}>
                {[["percent", "Prosent"], ["fixed", "Fast pris"], ["bogo", "2 for 1"]].map(([k, l]) => (
                  <button key={k} onClick={() => setNType(k)} style={{ flex: 1, border: "none", borderRadius: 9, padding: "9px 4px", fontSize: 13, fontWeight: 700, cursor: "pointer", background: nType === k ? "#fff" : "transparent", color: nType === k ? "var(--ae-purple-700)" : "var(--ae-gray-500)", boxShadow: nType === k ? "0 1px 3px rgba(20,16,40,.12)" : "none" }}>{l}</button>
                ))}
              </div>
              {nType !== "bogo" && <div className="psub-field"><label>{nType === "percent" ? "Rabatt (%)" : "Tilbudspris (kr)"}</label><input inputMode="numeric" value={nVal} onChange={(e) => setNVal(e.target.value.replace(/\D/g, ""))} /></div>}
              <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 48, marginTop: 6 }} onClick={addOffer}><Icon name="plus" size={16} />Opprett tilbud</button>
            </div>
          )}
          {offers.length === 0 && <div style={{ textAlign: "center", color: "var(--ae-gray-400,#a49fb3)", fontSize: 13.5, padding: "36px 20px" }}>Ingen aktive tilbud.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {offers.map((o) => (
              <div key={o.id} className="psub-card" style={{ padding: 14, marginBottom: 0, opacity: o.active ? 1 : 0.62 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="tag" size={20} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--ae-midnight)" }}>{o.name} · {tagOf(o)}</div>
                    <div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{o.sub} · {o.active ? "Aktivt" : "Av"}</div>
                  </div>
                  <span className="psub-sw" data-on={o.active} onClick={() => upd(o.id, { active: !o.active })}></span>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  {o.type !== "bogo" && <button className="ae-btn ae-btn--secondary" style={{ flex: 1, height: 40, fontSize: 13.5 }} onClick={() => setEdit(edit === o.id ? null : o.id)}><Icon name="edit" size={15} />{edit === o.id ? "Lukk" : "Rediger"}</button>}
                  <button className="ae-btn ae-btn--secondary" style={{ flex: o.type === "bogo" ? 1 : "0 0 auto", height: 40, fontSize: 13.5, color: "var(--ae-error)" }} onClick={() => del(o.id)}><Icon name="x" size={15} />Slett</button>
                </div>
                {edit === o.id && o.type !== "bogo" && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--ae-gray-100,#efecf6)" }}>
                    <div className="psub-field" style={{ marginBottom: 0 }}>
                      <label>{o.type === "percent" ? "Rabatt (%)" : "Tilbudspris (kr)"}</label>
                      <input inputMode="numeric" value={String(o.value)} onChange={(e) => upd(o.id, { value: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 })} />
                    </div>
                    <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 46, marginTop: 10 }} onClick={() => { setEdit(null); toast && toast("Tilbud oppdatert — synlig i kundeappen ✓"); }}><Icon name="check" size={16} />Lagre</button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="pc-ov-note" style={{ marginTop: 16 }}>
            <Icon name="info" size={18} />
            <span>Tilbud du aktiverer her vises i sortimentet i admin-panelet og i kundeappen.</span>
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "pref") {
    return null;
  }

  if (kind === "support") {
    const faqs = [
      ["Hvordan behandler jeg en bestilling?", "receipt"],
      ["Når får jeg oppgjør?", "coins"],
      ["Legg til eller rediger produkter", "box"],
      ["Endre åpningstider", "clock"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Brukerstøtte" />
        <div className="psub-body">
          <div className="psub-card" style={{ marginBottom: 16 }}>
            {faqs.map(([t, ic]) => (
              <div className="psub-row" key={t} onClick={() => toast && toast("Åpner hjelpeartikkel — kommer snart")} style={{ cursor: "pointer" }}>
                <span className="ic"><Icon name={ic} size={18} /></span>
                <div className="body"><div className="t">{t}</div></div>
                <Icon name="chevRight" size={16} style={{ color: "var(--ae-gray-500)" }} />
              </div>
            ))}
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Starter chat med Ærend-admin…")} style={{ height: 52 }}><Icon name="message" size={17} />Chat med administrator</button>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  return null;
}
window.PartnerSub = PartnerSub;
