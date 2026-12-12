/* Partner — Forundringsposer: dagens status, opprett/rediger med marginhjelper,
   og henting. Selvbetjent: butikken gjør alt selv, uten support fra Ærend.
   Gebyret leses fra admin-konfigurasjonen — aldri hardkodet her. */

const PFP_STORE = "jenseide"; // innlogget utsalgssted i prototypen

function pfpNum(v) { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; }
function pfpCfg() { return window.AE_SURPRISE.getCfg(); }

/* Marginhjelperen — vises både ved opprettelse og i oversikten. */
function PfpMargin({ value, price, compact }) {
  const cfg = pfpCfg();
  const p = window.AE_SURPRISE.payout(price, cfg);
  return (
    <div className="pfp-margin">
      {!compact && (
        <div className="h">
          <span className="ic"><Icon name="coins" size={16} /></span>
          <span className="t">Dette sitter du igjen med</span>
        </div>
      )}
      <div className="pfp-calc">
        <div className="c"><div className="k">Verdi</div><div className="v">~{value || 0} kr</div></div>
        <span className="op">→</span>
        <div className="c"><div className="k">Kunde betaler</div><div className="v">{p.price} kr</div></div>
        <span className="op">−</span>
        <div className="c net"><div className="k">Du får</div><div className="v">~{p.net} kr</div></div>
      </div>
      <div className="pfp-feeline">
        <Icon name="info" size={14} style={{ flexShrink: 0, color: "var(--ae-purple-600)" }} />
        <span>Ærends gebyr er <b>{window.AE_SURPRISE.feeLabel(cfg)}</b> ({p.fee} kr av denne posen). Satsen settes av Ærend og kan endres.</span>
      </div>
    </div>
  );
}

/* ---- A) Opprett / rediger forundringspose ---- */
function PartnerBagEdit({ bag, onBack, onSave, toast }) {
  const st = window.AE_SURPRISE.store(PFP_STORE);
  const [title, setTitle] = React.useState(bag ? bag.title : "Forundringspose");
  const [cat, setCat] = React.useState(bag ? bag.cat : "diverse");
  const [desc, setDesc] = React.useState(bag ? bag.desc : "");
  const [qty, setQty] = React.useState(bag ? String(bag.qty) : "6");
  const [price, setPrice] = React.useState(bag ? String(bag.price) : "99");
  const [value, setValue] = React.useState(bag ? String(bag.value) : "250");
  const [from, setFrom] = React.useState(bag ? bag.from : "19:00");
  const [to, setTo] = React.useState(bag ? bag.to : "19:15");
  const [period, setPeriod] = React.useState("today");
  const ct = window.AE_SURPRISE.category(cat);

  const useTemplate = () => {
    setDesc(window.AE_SURPRISE.TEMPLATE.replace("[butikk]", st.nm));
    toast && toast("Mal satt inn — rediger fritt");
  };
  const save = () => onSave({
    id: bag ? bag.id : "b" + Date.now(), store: PFP_STORE, title, cat, desc,
    qty: pfpNum(qty), left: bag ? bag.left : pfpNum(qty), price: pfpNum(price), value: pfpNum(value), from, to, period,
  });

  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>{bag ? "Rediger pose" : "Ny forundringspose"}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="psub-label">Tittel</div>
        <input className="pfp-input" value={title} onChange={(e) => setTitle(e.target.value)} style={{ marginBottom: 16 }} />

        <div className="psub-label">Kategori</div>
        <div className="pfp-seg" style={{ marginBottom: 16 }}>
          {window.AE_SURPRISE.CATEGORIES.map((c) => (
            <button key={c.id} data-on={cat === c.id} onClick={() => setCat(c.id)}><Icon name={c.icon} size={13} />{c.label.split(" ")[0]}</button>
          ))}
        </div>

        <div className="psub-label">Beskrivelse</div>
        <textarea className="pfp-input" value={desc} onChange={(e) => setDesc(e.target.value)}
          placeholder="Beskriv posen uten å love eksakt innhold — det er en forundring." style={{ marginBottom: 10 }}></textarea>
        <button className="pfp-tmpl" onClick={useTemplate} style={{ marginBottom: 16 }}><Icon name="copy" size={13} />Bruk eksempeltekst</button>

        <div className="psub-label">Antall poser</div>
        <div className="pfp-step" style={{ marginBottom: 16 }}>
          <button onClick={() => setQty((q) => String(Math.max(1, pfpNum(q) - 1)))}>−</button>
          <input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" />
          <button onClick={() => setQty((q) => String(pfpNum(q) + 1))}>+</button>
        </div>

        <div className="pfp-two" style={{ marginBottom: 16 }}>
          <div>
            <div className="psub-label">Ca. ordinær verdi</div>
            <div className="pfp-suffix"><input className="pfp-input" value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" style={{ paddingRight: 42 }} /><span>kr</span></div>
          </div>
          <div>
            <div className="psub-label">Pris per pose</div>
            <div className="pfp-suffix"><input className="pfp-input" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" style={{ paddingRight: 42 }} /><span>kr</span></div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}><PfpMargin value={pfpNum(value)} price={pfpNum(price)} /></div>

        <div className="psub-label">Hentevindu</div>
        <div className="pfp-two" style={{ marginBottom: 8 }}>
          <div className="pfp-suffix"><input className="pfp-input" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
          <div className="pfp-suffix"><input className="pfp-input" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ae-gray-500)", marginBottom: 16 }}>Typisk 10–15 minutter rett før stengetid.</div>

        <div className="psub-label">Gjelder</div>
        <div className="pfp-seg" style={{ marginBottom: 18 }}>
          {[["today", "I dag"], ["tomorrow", "I morgen"], ["daily", "Hver dag"]].map(([k, l]) => (
            <button key={k} data-on={period === k} onClick={() => setPeriod(k)}>{l}</button>
          ))}
        </div>

        <div className="pfp-prev" style={{ marginBottom: 18 }}>
          <div className="lbl">Slik ser den ut for kunden</div>
          <div className="pfp-prevcard">
            <div className="ph"><span>{pfpNum(qty)} igjen</span><em>{ct.label}</em></div>
            <div className="b">
              <div className="nm">{st.nm}</div>
              <div className="rw">
                <span className="pr">{pfpNum(price)} kr</span>
                <span className="was">verdi ~{pfpNum(value)} kr</span>
                <span className="wn">{from}–{to}</span>
              </div>
            </div>
          </div>
        </div>

        <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 52 }} onClick={save}>
          <Icon name="refresh" size={17} />{bag ? "Lagre endringer" : "Legg ut posen"}
        </button>
        <div className="pc-ov-note" style={{ marginTop: 14 }}>
          <Icon name="info" size={18} />
          <span>Posen blir synlig i kundeappen umiddelbart. Du kan justere antall eller avpublisere når som helst.</span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- B) Aktive poser / dagens status ---- */
function PartnerSurprise({ onMenu, onNew, onEdit, onPickup, toast }) {
  const [bags, setBags] = React.useState(() => window.AE_SURPRISE.BAGS.filter((b) => b.store === PFP_STORE).map((b) => ({ ...b, paused: false })));
  const [, force] = React.useState(0);
  React.useEffect(() => window.AE_SURPRISE.onChange(() => force((n) => n + 1)), []);
  const cfg = pfpCfg();
  const sold = bags.reduce((s, b) => s + (b.qty - b.left), 0);
  const out = bags.reduce((s, b) => s + b.qty, 0);
  const left = bags.reduce((s, b) => s + b.left, 0);
  const revenue = bags.reduce((s, b) => s + (b.qty - b.left) * window.AE_SURPRISE.payout(b.price, cfg).net, 0);

  const adjust = (id, d) => setBags((l) => l.map((b) => b.id === id ? { ...b, qty: Math.max(b.qty - b.left + 1, b.qty + d), left: Math.max(0, b.left + d) } : b));
  const togglePause = (id) => setBags((l) => l.map((b) => {
    if (b.id !== id) return b;
    toast && toast(b.paused ? "Posen er publisert igjen" : "Posen er avpublisert");
    return { ...b, paused: !b.paused };
  }));

  return (
    <React.Fragment>
      <StatusBar />
      <div className="dr-head dr-head--act">
        <button className="icon-btn" onClick={onMenu}><Icon name="menu" size={18} /></button>
        <h1>Forundringsposer</h1>
        <button className="pt-filter-pill" onClick={onPickup}><Icon name="checkCircle" size={14} />Henting</button>
      </div>
      <div className="ae-body" style={{ padding: "4px 18px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="pfp-kpi">
          <div className="t"><div className="v">{out}</div><div className="l">Lagt ut i dag</div></div>
          <div className="t"><div className="v">{sold}</div><div className="l">Solgt</div></div>
          <div className="t"><div className="v">{left}</div><div className="l">Igjen</div></div>
        </div>

        <div className="pfp-margin">
          <div className="h"><span className="ic"><Icon name="coins" size={16} /></span><span className="t">Inntekt fra solgte poser i dag</span></div>
          <div className="pfp-calc">
            <div className="c"><div className="k">Solgt</div><div className="v">{sold} poser</div></div>
            <span className="op">−</span>
            <div className="c"><div className="k">Ærends gebyr</div><div className="v">{window.AE_SURPRISE.feeLabel(cfg)}</div></div>
            <span className="op">=</span>
            <div className="c net"><div className="k">Du får</div><div className="v">~{revenue} kr</div></div>
          </div>
          <div className="pfp-feeline">
            <Icon name="info" size={14} style={{ flexShrink: 0, color: "var(--ae-purple-600)" }} />
            <span>Beregnet med gjeldende sats. Endrer Ærend satsen, oppdateres tallet her.</span>
          </div>
        </div>

        <button className="ae-btn ae-btn--primary" style={{ width: "100%", height: 50 }} onClick={onNew}><Icon name="plus" size={17} />Ny forundringspose</button>

        {bags.map((b) => {
          const p = window.AE_SURPRISE.payout(b.price, cfg);
          const soldN = b.qty - b.left;
          const state = b.paused ? "paused" : b.left === 0 ? "sold" : "live";
          return (
            <div className="pfp-bag" key={b.id}>
              <div className="top">
                <span className="ic"><Icon name={window.AE_SURPRISE.category(b.cat).icon} size={19} /></span>
                <div style={{ minWidth: 0 }}>
                  <div className="nm">{b.title}</div>
                  <div className="mt">{window.AE_SURPRISE.category(b.cat).label} · {b.from}–{b.to}</div>
                </div>
                <span className={"pfp-state " + state}>{state === "live" ? "Publisert" : state === "paused" ? "Avpublisert" : "Utsolgt"}</span>
              </div>
              <div className="pfp-bars">
                <div className="c">
                  <div className="k">Solgt</div><div className="v">{soldN} / {b.qty}</div>
                  <div className="pfp-prog"><i style={{ width: (b.qty ? Math.round(soldN / b.qty * 100) : 0) + "%" }}></i></div>
                </div>
                <div className="c"><div className="k">Pris</div><div className="v">{b.price} kr</div></div>
                <div className="c"><div className="k">Du får per pose</div><div className="v">~{p.net} kr</div></div>
              </div>
              <div className="pfp-acts">
                <button onClick={() => adjust(b.id, -1)}><Icon name="minus" size={14} />Antall</button>
                <button onClick={() => adjust(b.id, 1)}><Icon name="plus" size={14} />Antall</button>
                <button onClick={() => onEdit(b)}><Icon name="edit" size={14} />Rediger</button>
                <button className={b.paused ? "" : "danger"} onClick={() => togglePause(b.id)}>
                  <Icon name={b.paused ? "refresh" : "pause"} size={14} />{b.paused ? "Publiser" : "Avpubliser"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- C) Henting ---- */
function PartnerPickup({ onBack, toast }) {
  const [code, setCode] = React.useState("");
  const [orders, setOrders] = React.useState(() => window.AE_SURPRISE.getOrders());
  React.useEffect(() => window.AE_SURPRISE.onChange(() => setOrders(window.AE_SURPRISE.getOrders())), []);
  const mine = orders.filter((o) => o.store === PFP_STORE);
  const waiting = mine.filter((o) => o.status === "reservert");
  const done = mine.filter((o) => o.status !== "reservert");

  const collect = (o) => {
    window.AE_SURPRISE.updateOrder(o.id, { status: "hentet" });
    setOrders(window.AE_SURPRISE.getOrders());
    toast && toast(o.id + " markert som hentet");
  };
  const byCode = () => {
    const hit = waiting.find((o) => o.code === code.trim());
    if (!hit) { toast && toast("Fant ingen reservasjon på " + (code || "—")); return; }
    collect(hit); setCode("");
  };

  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Henting</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div className="pfp-codebox" style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-gray-600)" }}>Skriv inn koden kunden viser</div>
          <div className="pfp-codeinput">
            <input value={code} onChange={(e) => setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 4))} inputMode="numeric" placeholder="0000" maxLength={4} />
            <button className="ae-btn ae-btn--primary" style={{ width: 108, height: "auto" }} onClick={byCode}>Bekreft</button>
          </div>
        </div>

        <div className="psub-label">Venter på henting ({waiting.length})</div>
        <div className="psub-card" style={{ padding: "4px 16px", marginBottom: 16 }}>
          {waiting.length === 0 && <div style={{ padding: "18px 0", fontSize: 13.5, fontWeight: 600, color: "var(--ae-gray-500)", textAlign: "center" }}>Ingen reservasjoner venter.</div>}
          {waiting.map((o) => (
            <div className="pfp-ord" key={o.id}>
              <span className="cd">{o.code}</span>
              <div style={{ minWidth: 0 }}><div className="nm">{o.customer}</div><div className="s">{o.window} · {o.price} kr</div></div>
              <button className="go" onClick={() => collect(o)}>Hentet</button>
            </div>
          ))}
        </div>

        <div className="psub-label">Behandlet i dag og i går</div>
        <div className="psub-card" style={{ padding: "4px 16px", marginBottom: 16 }}>
          {done.length === 0 && <div style={{ padding: "18px 0", fontSize: 13.5, fontWeight: 600, color: "var(--ae-gray-500)", textAlign: "center" }}>Ingenting behandlet ennå.</div>}
          {done.map((o) => (
            <div className="pfp-ord" key={o.id}>
              <span className="cd">{o.code}</span>
              <div style={{ minWidth: 0 }}><div className="nm">{o.customer}</div><div className="s">{o.date} {o.window}</div></div>
              {o.status === "hentet"
                ? <span className="done"><Icon name="check" size={13} />Hentet</span>
                : <span className="done" style={{ color: "var(--ae-error)" }}><Icon name="x" size={13} />Ikke hentet</span>}
            </div>
          ))}
        </div>

        <div className="pfp-open">
          <span className="ic"><Icon name="alertTriangle" size={17} /></span>
          <p><b>Åpent punkt:</b> håndtering av uteblitt henting er ikke bestemt. Skal kunden få pengene tilbake, skal butikken beholde beløpet, eller skal det deles? Avklares før lansering.</p>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { PartnerSurprise, PartnerBagEdit, PartnerPickup, PfpMargin });
