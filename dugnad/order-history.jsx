/* Reen Dugnad — Ordrehistorikk og Ordredetaljer, stilt opp som i appen:
   matkassene med ordrenummer og betalingsstatus, og en detaljside med
   ordrenummer-, betalings- og produktseksjoner. Samme datakilde som
   kampanjekjøpene (lib/campaign-purchases.js), så tallene stemmer overalt. */

const OH = () => window.CAMP_PURCHASES;
const ohKr = (n) => n.toLocaleString("nb-NO") + " kr";

function DgOrderHistoryScreen({ club, onBack, onOpen, nav }) {
  const list = OH().all(club);
  const bought = list.length;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Ordrehistorikk</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dg-green-banner">
          <span className="ic"><Icon name="heart" size={19} fill /></span>
          <div>
            <div className="t">Du har kjøpt {bought} {bought === 1 ? "kampanje" : "kampanjer"} så langt</div>
            <div className="s">hver av dem støtter laget ditt — takk! 💜</div>
          </div>
        </div>
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>Dine matkasser</div>
        <div className="oh-list">
          {list.map((p) => (
            <button className="oh-mk" key={p.id} onClick={() => onOpen && onOpen(p)}>
              <span className="ic"><Icon name="box" size={19} /></span>
              <div className="bd">
                <div className="nm">{p.campaign}</div>
                <div className="who">{p.bought} · {OH().orderNo(p)}</div>
                <div className="share"><Icon name="star" size={10} fill />+{p.points} poeng</div>
              </div>
              <div className="amt">
                <div className="v">{ohKr(p.amount)}</div>
                <div className="st"><Icon name="check" size={11} strokeWidth={3} />Betalt</div>
              </div>
            </button>
          ))}
        </div>
        <div className="dg-info" style={{ marginTop: 4 }}>
          <span className="ic"><Icon name="receipt" size={17} /></span>
          <p>Kvitteringer og ordrebekreftelser sendes til e-posten din.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

function DgOrderDetailScreen({ order, onBack, toast, nav }) {
  const p = order;
  if (!p) return null;
  const done = OH().stateOf(p) === "archived";
  const lev = p.method === "levering";
  const parts = p.windowLabel.split(" · ");
  const boughtTime = new Date(p.boughtAt);
  const hhmm = String(boughtTime.getHours()).padStart(2, "0") + ":" + String(boughtTime.getMinutes()).padStart(2, "0");
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Ordredetaljer</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 130px", display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="od-head">
          <span className="ic"><Icon name="box" size={20} /></span>
          <div className="tx">
            <div className="t">{p.campaign}</div>
            <div className="s">{p.clubName}</div>
          </div>
          <span className={"pill" + (done ? " done" : "")}>
            <Icon name={done ? "check" : "clock"} size={11} strokeWidth={done ? 3 : 2} />
            {done ? "Fullført" : "Pågår"}
          </span>
        </div>

        <div className="dg-label" style={{ margin: "8px 2px 0" }}>Ordrenummer</div>
        <div className="od-card">
          <div className="od-row"><span className="k">Ordrenummer</span><span className="v">{OH().orderNo(p)}</span></div>
          <div className="od-row"><span className="k">Bestilt</span><span className="v">{p.bought}, {hhmm}</span></div>
          <div className="od-row"><span className="k">Leveringsmåte</span><span className="v">{lev ? "Levering til adresse" : "Henting hos klubben"}</span></div>
          <div className="od-row"><span className="k">{lev ? "Leveringsdag" : "Hentedag"}</span><span className="v">{parts[0]}</span></div>
          <div className="od-row"><span className="k">Tidsrom</span><span className="v">{parts[1] || ""}</span></div>
          <div className="od-row"><span className="k">{lev ? "Leveringsadresse" : "Utleveringssted"}</span><span className="v">{lev ? p.addr : p.pickup.name + ", " + p.pickup.addr}</span></div>
        </div>

        <div className="dg-label" style={{ margin: "8px 2px 0" }}>Betalingsstatus</div>
        <div className="od-card">
          <div className="od-row"><span className="k">Betalingsstatus</span><span className="v">Betalt</span></div>
          <div className="od-row"><span className="k">Betalingsmåte</span><span className="v">VIPPS</span></div>
          <div className="od-row total"><span className="k">Beløp</span><span className="v">{ohKr(p.amount)}</span></div>
        </div>

        <div className="dg-label" style={{ margin: "8px 2px 0" }}>Produkter</div>
        <div className="od-card">
          <div className="od-row plain"><span className="k">{p.box} x1</span></div>
        </div>
      </div>
      <div className="od-foot">
        <button className="ae-btn ae-btn--primary" onClick={() => toast && toast({ kind: "success", msg: "Kvittering lastet ned" })}>
          <Icon name="download" size={17} />
          <span>Last ned PDF</span>
        </button>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
    </React.Fragment>
  );
}

Object.assign(window, { DgOrderHistoryScreen, DgOrderDetailScreen });
