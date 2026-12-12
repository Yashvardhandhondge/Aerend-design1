/* Consumer — Search + Profile (nav destinations) */
function ConsumerSearch({ onOpenStore, onSearch, toast }) {
  const cats = [["Restaurant","store"],["Mote","shirt"],["Dagligvarer","bag"],["Gaver","tag"],["Interiør","home"],["Kunst","sparkle"]];
  const recent = ["Sushi", "Sitron", "Pizza Forno", "Vipps"];
  const index = [
    { nm: "Sushi no Midori", sub: "Restaurant · Sushi", ic: "store" },
    { nm: "Pizza Forno", sub: "Restaurant · Steinovnspizza", ic: "store" },
    { nm: "Mola Udon", sub: "Restaurant · Udon", ic: "store" },
    { nm: "Shakaraku Joy", sub: "Restaurant · Smashburger", ic: "store" },
    { nm: "Forstandsby Store", sub: "Dagligvarer", ic: "bag" },
    { nm: "Bergen Optikk", sub: "Mote · Briller", ic: "shirt" },
    ...cats.map(([nm, ic]) => ({ nm, sub: "Kategori", ic })),
  ];
  const [q, setQ] = React.useState("");
  const query = q.trim().toLowerCase();
  const results = query ? index.filter((r) => (r.nm + " " + r.sub).toLowerCase().includes(query)) : [];
  return (
    <React.Fragment>
      <StatusBar />
      <div style={{ padding: "6px 20px 4px" }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-0.02em", margin: "8px 0 14px" }}>Søk</h1>
        <div className="sd-search" style={{ margin: 0 }}>
          <Icon name="search" size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk butikker og kategorier…" style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14, color: "var(--ae-ink)" }} />
          {q
            ? <button onClick={() => setQ("")} aria-label="Tøm søk" style={{ marginLeft: "auto", width: 28, height: 28, background: "var(--ae-gray-100)", borderRadius: 999, border: 0, display: "grid", placeItems: "center", color: "var(--ae-gray-700)", cursor: "pointer", flexShrink: 0 }}><Icon name="x" size={14} /></button>
            : <span onClick={onSearch} style={{ marginLeft: "auto", width: 28, height: 28, background: "var(--ae-purple-600)", borderRadius: 999, display: "grid", placeItems: "center", color: "#fff", cursor: "pointer", flexShrink: 0 }}><Icon name="sparkle" size={14} fill /></span>}
        </div>
      </div>
      <div className="ae-body" style={{ padding: "16px 20px 20px" }}>
        {query ? (
          results.length ? (
            <React.Fragment>
              <div className="co-label">Resultater</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {results.map((r, i) => (
                  <div className="sr-row" key={i} onClick={() => onOpenStore({ nm: r.nm })}>
                    <span className="ic"><Icon name={r.ic} size={20} /></span>
                    <div style={{ minWidth: 0 }}><div className="nm">{r.nm}</div><div className="sub">{r.sub}</div></div>
                  </div>
                ))}
              </div>
            </React.Fragment>
          ) : (
            <div className="ae-empty">
              <div className="glyph"><Icon name="search" size={34} /></div>
              <h3>Ingen treff for «{q.trim()}»</h3>
              <p>Vi fant ingenting som matcher. Prøv et annet søk, eller spør Ærend AI.</p>
              <button className="ae-btn ae-btn--primary" onClick={onSearch}><Icon name="sparkle" size={16} fill />Spør Ærend AI</button>
            </div>
          )
        ) : (
          <React.Fragment>
            <div className="co-label">Nylig</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
              {recent.map((r) => <span key={r} onClick={() => setQ(r)} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 14px", borderRadius: 999, background: "#fff", color: "var(--ae-midnight)", fontSize: 13, fontWeight: 600, boxShadow: "var(--ae-shadow-card)", cursor: "pointer" }}><Icon name="clock" size={13} style={{ color: "var(--ae-gray-500)" }} />{r}</span>)}
            </div>
            <div className="co-label">Bla i kategorier</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {cats.map(([nm, ic]) => (
                <div key={nm} onClick={onOpenStore} style={{ background: "#fff", borderRadius: 16, padding: "16px 14px", display: "flex", alignItems: "center", gap: 12, boxShadow: "var(--ae-shadow-card)", cursor: "pointer" }}>
                  <span style={{ width: 42, height: 42, borderRadius: 12, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name={ic} size={20} /></span>
                  <span style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{nm}</span>
                </div>
              ))}
            </div>
          </React.Fragment>
        )}
      </div>
    </React.Fragment>
  );
}

function ConsumerProfile({ onLogout, onOrders, onNav, toast }) {
  const rows = [
    ["Dine bestillinger", "receipt", "orders"], ["Mine forundringsposer", "gift", "bags"], ["Lagrede steder", "heart", "saved"], ["Betalingsmåter", "wallet", "payments"],
    ["Adresser", "pin", "addresses"], ["Varsler", "bell", "notifications"], ["Hjelp og støtte", "info", "help"],
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body" style={{ padding: "8px 20px 20px" }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--ae-midnight)", letterSpacing: "-0.02em", margin: "8px 0 16px" }}>Profil</h1>
        <div style={{ background: "#fff", borderRadius: 18, padding: 18, display: "flex", alignItems: "center", gap: 14, boxShadow: "var(--ae-shadow-card)", marginBottom: 20 }}>
          <div className="av-a" style={{ width: 58, height: 58, borderRadius: "50%" }}></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: "var(--ae-midnight)" }}>Didrik Hansen</div>
            <div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", marginTop: 2 }}>didrik@gmail.com</div>
          </div>
          <button className="sd-pill info" style={{ height: 34 }} onClick={() => onNav("edit")}>Rediger</button>
        </div>
        <div style={{ background: "#fff", borderRadius: 16, boxShadow: "var(--ae-shadow-card)", overflow: "hidden" }}>
          {rows.map(([t, ic, kind], i) => (
            <div key={t} onClick={() => onNav(kind)} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderTop: i ? "1px solid var(--ae-gray-100)" : "0", cursor: "pointer" }}>
              <span style={{ width: 38, height: 38, borderRadius: 10, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name={ic} size={18} /></span>
              <span style={{ flex: 1, fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{t}</span>
              <Icon name="chevRight" size={16} style={{ color: "var(--ae-gray-500)" }} />
            </div>
          ))}
        </div>
        <button className="ae-btn" onClick={onLogout} style={{ marginTop: 18, background: "transparent", border: "1.5px solid rgba(220,64,64,0.2)", color: "var(--ae-error)", fontWeight: 800, fontSize: 14, height: 50 }}><Icon name="logout" size={16} />Logg ut</button>
      </div>
    </React.Fragment>
  );
}
window.ConsumerSearch = ConsumerSearch;
window.ConsumerProfile = ConsumerProfile;
