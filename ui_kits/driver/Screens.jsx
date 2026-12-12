/* Driver — drawer destination sub-screens (profile, history, wallet, bank, vehicle, preferences, support) */
function DriverSub({ kind, onBack, toast }) {
  const Head = ({ title, act, onAct }) => (
    <div className="dsub-head">
      <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
      <h1>{title}</h1>
      {act ? <button className="act" onClick={onAct}>{act}</button> : <span style={{ width: 38 }}></span>}
    </div>
  );

  if (kind === "profile") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Min profil" act="Rediger" onAct={() => toast && toast("Rediger profil — kommer snart")} />
        <div className="dsub-body">
          <div className="dsub-avatar-edit"><div className="av"><Icon name="user" size={40} /></div></div>
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <div style={{ fontSize: 19, fontWeight: 800, color: "var(--ae-midnight)" }}>Mayank C.</div>
            <div style={{ fontSize: 13, color: "var(--ae-gray-500)", marginTop: 2 }}>Bud · Bergen sentrum</div>
          </div>
          <div className="dsub-stat-grid">
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="bag" size={14} /></span>Leveringer</div><div className="v">1 284</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="star" size={14} /></span>Vurdering</div><div className="v">4,9</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="checkCircle" size={14} /></span>Akseptrate</div><div className="v">97%</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="clock" size={14} /></span>På tid</div><div className="v">99%</div></div>
          </div>
          <div className="dsub-card">
            <div className="dsub-row"><span className="ic"><Icon name="phone" size={18} /></span><div className="body"><div className="s">Mobilnummer</div><div className="t">+47 412 90 551</div></div></div>
            <div className="dsub-row"><span className="ic"><Icon name="user" size={18} /></span><div className="body"><div className="s">E-post</div><div className="t">mayank@aerend.no</div></div></div>
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "history") {
    const orders = [
      { id: "AE-2207", store: "Forstandsby Store", when: "I dag · 13:58", pay: "58 NOK", status: "Fullført" },
      { id: "AE-2201", store: "Sushi no Midori", when: "I dag · 12:14", pay: "64 NOK", status: "Fullført" },
      { id: "AE-2192", store: "Pizza Forno", when: "I dag · 11:02", pay: "47 NOK", status: "Fullført" },
      { id: "AE-2180", store: "Mola Udon", when: "I går · 19:40", pay: "72 NOK", status: "Fullført" },
      { id: "AE-2176", store: "Shakaraku Joy", when: "I går · 18:11", pay: "—", status: "Kansellert" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Ordrehistorikk" act="I dag" onAct={() => toast && toast("Filtrer — kommer snart")} />
        <div className="dsub-body">
          <div className="dsub-stat-grid">
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="coins" size={14} /></span>Tipsinntekter</div><div className="v">86 NOK</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="bag" size={14} /></span>Fullførte</div><div className="v">6</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="receipt" size={14} /></span>Totalt</div><div className="v">7</div></div>
            <div className="dsub-tile"><div className="h"><span className="i"><Icon name="x" size={14} /></span>Kansellert</div><div className="v">1</div></div>
          </div>
          <div className="dsub-label">Nylige leveringer</div>
          <div className="dsub-card">
            {!orders.length && (
              <div className="dsub-empty">
                <span className="ic"><Icon name="receipt" size={22} /></span>
                <div className="t">Ingen leveringer ennå</div>
                <div className="s">Gå på nett for å få ditt første oppdrag — turene dine dukker opp her.</div>
              </div>
            )}
            {orders.map((o) => (
              <div className="dsub-row" key={o.id} onClick={() => toast && toast("Turdetaljer — kommer snart")} style={{ cursor: "pointer" }}>
                <span className="ic"><Icon name="receipt" size={18} /></span>
                <div className="body"><div className="t">{o.store}</div><div className="s" style={{ fontFamily: "var(--ae-font-mono)" }}>#{o.id} · {o.when}</div></div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: "var(--ae-midnight)" }}>{o.pay}</div>
                  <div className="tag" style={{ color: o.status === "Kansellert" ? "var(--ae-error)" : "var(--ae-success)" }}>{o.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "wallet") {
    const txns = [
      { t: "Levering #AE-2207", s: "I dag · 13:58", amt: "+58", dir: "in" },
      { t: "Tips fra Didrik H.", s: "I dag · 13:58", amt: "+16", dir: "in" },
      { t: "Uttak til bank", s: "I går · 09:00", amt: "−400", dir: "out" },
      { t: "Levering #AE-2180", s: "I går · 19:40", amt: "+72", dir: "in" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Min lommebok" />
        <div className="dsub-body">
          <div className="dsub-hero">
            <div className="bal-l">Nåværende saldo</div>
            <div className="bal-v">1 284 NOK</div>
            <div className="bal-sub">Neste utbetaling: fredag 6. juni</div>
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Utbetaling startet")} style={{ marginBottom: 16, height: 50 }}><Icon name="arrowUpRight" size={17} />Ta ut til bank</button>
          <div className="dsub-label">Transaksjoner</div>
          <div className="dsub-card">
            {!txns.length && (
              <div className="dsub-empty">
                <span className="ic"><Icon name="wallet" size={22} /></span>
                <div className="t">Ingen transaksjoner ennå</div>
                <div className="s">Inntekter, tips og uttak vises her etter hvert som du kjører.</div>
              </div>
            )}
            {txns.map((x, i) => (
              <div className="dsub-txn" key={i}>
                <span className={"ic " + x.dir}><Icon name={x.dir === "in" ? "arrowUpRight" : "wallet"} size={17} /></span>
                <div><div style={{ fontSize: 14, fontWeight: 700, color: "var(--ae-midnight)" }}>{x.t}</div><div style={{ fontSize: 11.5, color: "var(--ae-gray-500)", marginTop: 2 }}>{x.s}</div></div>
                <span className="amt" style={{ color: x.dir === "in" ? "var(--ae-success)" : "var(--ae-error)" }}>{x.amt} NOK</span>
              </div>
            ))}
          </div>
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
        <div className="dsub-body">
          <div className="dsub-field"><label>Kontohaver</label><input defaultValue="Mayank Chauhan" /></div>
          <div className="dsub-field"><label>Kontonummer</label><input defaultValue="1234 56 78903" /></div>
          <div className="dsub-field"><label>Banknavn</label><input defaultValue="Sparebanken Vest" /></div>
          <div className="dsub-field"><label>BIC/SWIFT-kode</label><input defaultValue="SPAVNOBB" /></div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "vehicle") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Administrer kjøretøy" act="Lagre" onAct={() => { toast && toast("Kjøretøyet er oppdatert"); onBack(); }} />
        <div className="dsub-body">
          <div className="dsub-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="17" r="3.2"/><circle cx="18" cy="17" r="3.2"/><path d="M6 17 10 8h4l3 5"/><path d="M10 8h5"/></svg>
            </div>
            <div><div style={{ fontSize: 16, fontWeight: 800, color: "var(--ae-midnight)" }}>Sykkel</div><div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", marginTop: 2 }}>Aktiv tjeneste · Butikk- og budlevering</div></div>
          </div>
          <div className="dsub-field"><label>Kjøretøytype</label><input defaultValue="Elsykkel" /></div>
          <div className="dsub-field"><label>Produsent</label><input defaultValue="Trek" /></div>
          <div className="dsub-field"><label>Farge</label><input defaultValue="Sort" /></div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "pref") {
    const [on, setOn] = React.useState({ orders: true, payout: true, news: false, sound: true });
    const rows = [
      ["orders", "Nye ordrevarsler", "Få beskjed når en ordre er i nærheten"],
      ["payout", "Utbetalingsvarsler", "Bekreftelser på utbetalinger"],
      ["news", "Nyheter fra Ærend", "Produktnyheter og tips"],
      ["sound", "Lyd og vibrasjon", "Varsle med lyd for nye ordre"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Preferanse" />
        <div className="dsub-body">
          <div className="dsub-label">Varsler</div>
          <div className="dsub-card">
            {rows.map(([k, t, s]) => (
              <div className="dsub-toggle" key={k}>
                <div className="body"><div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{t}</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{s}</div></div>
                <span className="dsub-sw" data-on={on[k]} onClick={() => setOn((v) => ({ ...v, [k]: !v[k] }))}></span>
              </div>
            ))}
          </div>
          <div className="dsub-label">Generelt</div>
          <div className="dsub-card">
            <div className="dsub-row" onClick={() => toast && toast("Norsk")}><span className="ic"><Icon name="info" size={18} /></span><div className="body"><div className="t">Språk</div></div><span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-purple-700)" }}>Norsk</span></div>
            <div className="dsub-row" onClick={() => toast && toast("NOK")}><span className="ic"><Icon name="coins" size={18} /></span><div className="body"><div className="t">Valuta</div></div><span style={{ fontSize: 13, fontWeight: 700, color: "var(--ae-purple-700)" }}>NOK</span></div>
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  if (kind === "support" || kind === "chat") {
    const faqs = [
      ["Hvordan godtar jeg en ordre?", "checkCircle"],
      ["Når får jeg utbetaling?", "coins"],
      ["Problemer med en levering", "truck"],
      ["Oppdater dokumenter", "receipt"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title={kind === "chat" ? "Chat med administrator" : "Brukerstøtte"} />
        <div className="dsub-body">
          {kind === "support" && (
            <div className="dsub-card" style={{ marginBottom: 16 }}>
              {faqs.map(([t, ic]) => (
                <div className="dsub-row" key={t} onClick={() => toast && toast("Åpner hjelpeartikkel — kommer snart")} style={{ cursor: "pointer" }}>
                  <span className="ic"><Icon name={ic} size={18} /></span>
                  <div className="body"><div className="t">{t}</div></div>
                  <Icon name="chevRight" size={16} style={{ color: "var(--ae-gray-500)" }} />
                </div>
              ))}
            </div>
          )}
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Starter chat med Ærend-admin…")} style={{ height: 52 }}><Icon name="message" size={17} />Chat med administrator</button>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  return null;
}
window.DriverSub = DriverSub;
