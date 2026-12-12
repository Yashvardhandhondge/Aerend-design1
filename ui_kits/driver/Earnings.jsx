/* Driver — Inntjening (screen 8). Earnings per delivery & distance, tips
   kept in full, "denne uken vs. totalt", completed deliveries + payouts. */
function DriverEarnings({ onBack, toast }) {
  const [scope, setScope] = React.useState("week"); // week | total
  const week = {
    total: "2 640 kr", deliveries: 34, tips: "180 kr",
    perDelivery: "72 kr", perKm: "14 kr",
    rows: [
      { store: "Forstandsby Store", when: "I dag · 13:58", km: "3,4 km", amt: "58 kr", tip: "+16 kr" },
      { store: "Sushi no Midori", when: "I dag · 12:14", km: "4,1 km", amt: "64 kr", tip: "+22 kr" },
      { store: "Pizza Forno", when: "I dag · 11:02", km: "2,2 km", amt: "47 kr", tip: null },
      { store: "Mola Udon", when: "I går · 19:40", km: "5,0 km", amt: "72 kr", tip: "+30 kr" },
      { store: "Kaffemisjonen", when: "I går · 16:40", km: "1,8 km", amt: "41 kr", tip: "+12 kr" },
    ],
  };
  const total = {
    total: "48 920 kr", deliveries: 612, tips: "3 740 kr",
    perDelivery: "68 kr", perKm: "13 kr",
    rows: week.rows,
  };
  const d = scope === "week" ? week : total;
  const payouts = [
    { t: "Utbetaling til bank", s: "Fredag 30. mai", amt: "2 480 kr" },
    { t: "Utbetaling til bank", s: "Fredag 23. mai", amt: "2 210 kr" },
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="dsub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Inntjening</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="dsub-body">
        <div className="dr-earn-toggle">
          <button aria-selected={scope === "week"} onClick={() => setScope("week")}>Denne uken</button>
          <button aria-selected={scope === "total"} onClick={() => setScope("total")}>Totalt</button>
        </div>

        <div className="dr-earn-hero">
          <div className="l">{scope === "week" ? "Din inntjening denne uken" : "Inntjening totalt"}</div>
          <div className="v">{d.total}</div>
          <div className="split">
            <div className="b"><div className="k">Leveringer</div><div className="n">{d.deliveries}</div></div>
            <div className="b"><div className="k">Tips (100 % til deg)</div><div className="n">{d.tips}</div></div>
          </div>
        </div>

        <div className="dsub-stat-grid">
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="bag" size={14} /></span>Snitt per levering</div><div className="v">{d.perDelivery}</div></div>
          <div className="dsub-tile"><div className="h"><span className="i"><Icon name="navigation" size={14} /></span>Per kilometer</div><div className="v">{d.perKm}</div></div>
        </div>

        <div className="dsub-label">Fullførte leveringer</div>
        <div className="dsub-card">
          {!d.rows.length && (
            <div className="dsub-empty">
              <span className="ic"><Icon name="receipt" size={22} /></span>
              <div className="t">Ingen leveringer {scope === "week" ? "denne uken" : "ennå"}</div>
              <div className="s">Fullførte turer og tips vises her etter hvert som du kjører.</div>
            </div>
          )}
          {d.rows.map((r, i) => (
            <div className="dr-earn-row" key={i} onClick={() => toast && toast("Turdetaljer — kommer snart")} style={{ cursor: "pointer" }}>
              <span className="ic"><Icon name="receipt" size={18} /></span>
              <div className="body"><div className="t">{r.store}</div><div className="s">{r.when} · {r.km}</div></div>
              <div className="amt"><div className="n">{r.amt}</div>{r.tip && <div className="tip">{r.tip} tips</div>}</div>
            </div>
          ))}
        </div>

        <div className="dsub-label">Utbetalinger</div>
        <div className="dsub-card">
          {!payouts.length && (
            <div className="dsub-empty">
              <span className="ic"><Icon name="wallet" size={22} /></span>
              <div className="t">Ingen utbetalinger ennå</div>
              <div className="s">Inntjeningen betales ut til banken din hver fredag.</div>
            </div>
          )}
          {payouts.map((p, i) => (
            <div className="dsub-txn" key={i}>
              <span className="ic out"><Icon name="wallet" size={17} /></span>
              <div><div style={{ fontSize: 14, fontWeight: 700, color: "var(--ae-midnight)" }}>{p.t}</div><div style={{ fontSize: 11.5, color: "var(--ae-gray-500)", marginTop: 2 }}>{p.s}</div></div>
              <span className="amt" style={{ color: "var(--ae-midnight)" }}>{p.amt}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverEarnings = DriverEarnings;
