/* Ærend Dugnad Admin — Kampanjelogistikk.
   Kilden appens kampanjekjøp leser fra: leverings-/hentevindu, hentested,
   metoder, endringsgebyr og endringsfrist per kampanje — pluss logistikk
   (antall per metode) og endringslogg per kjøp.

   Deler lib/campaign-purchases.js med appen, så en gebyr- eller fristendring
   her er ordrett det appen håndhever. */

const CL_CLUBS = [
  { key: "fana", name: "Fana Fotball" },
  { key: "saedalen", name: "Sædalen IL" },
];
const clKr = (n) => (n || 0).toLocaleString("nb-NO") + " kr";

/* Kampanjeoppsettet panelet redigerer. Ett innslag per kampanje i appens
   kjøpsliste, pluss kommende kampanjer uten kjøp ennå. */
function clCampaigns() {
  const P = window.CAMP_PURCHASES;
  const seen = {};
  P.PURCHASES.forEach((p) => {
    if (!seen[p.campaign]) seen[p.campaign] = {
      name: p.campaign, club: p.club, window: p.windowLabel,
      pickup: p.pickup.name + ", " + p.pickup.addr,
      methods: p.methods, fee: p.changeFee, lockHours: p.lockHours,
      buys: [],
    };
    seen[p.campaign].buys.push(p);
  });
  return Object.values(seen);
}

function CampaignLogistics({ nav, toast }) {
  const P = window.CAMP_PURCHASES;
  const [clubKey, setClubKey] = React.useState("fana");
  const [globalLock, setGlobalLock] = React.useState(P.CONFIG.lockHoursDefault);
  const [, bump] = React.useReducer((n) => n + 1, 0);
  const camps = clCampaigns().filter((c) => c.club === clubKey);
  const club = CL_CLUBS.find((c) => c.key === clubKey);
  const stLabel = { awaiting: { c: "green", t: "Kan endres" }, locked: { c: "amber", t: "Låst" }, archived: { c: "gray", t: "Arkivert" } };

  const setFee = (camp) => (e) => { const v = Math.max(0, +e.target.value || 0); camp.buys.forEach((p) => { p.changeFee = v; }); camp.fee = v; bump(); };
  const setLock = (camp) => (e) => {
    const raw = e.target.value.trim();
    const v = raw === "" ? null : Math.max(0, +raw || 0);
    camp.buys.forEach((p) => { p.lockHours = v; }); camp.lockHours = v; bump();
  };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Kampanjelogistikk" }, { label: club.name }]} />
      <PageHead icon="truck" title="Kampanjelogistikk" sub="Leveringsvindu, metoder, endringsgebyr og -frist per kampanje — det appens nedtelling og tracker håndhever."
        actions={
          <select className="adm-select" style={{ minWidth: 190 }} value={clubKey} onChange={(e) => setClubKey(e.target.value)}>
            {CL_CLUBS.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
          </select>
        } />

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Global endringsfrist</h3>
          <p className="adm-muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>
            Timer før vinduets start der endring stenges. Gjelder alle kampanjer uten egen frist — appen viser fristtidspunktet og låser knappen etter det.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input className="adm-input" style={{ width: 90 }} type="number" min="0" value={globalLock}
            onChange={(e) => { const v = Math.max(0, +e.target.value || 0); setGlobalLock(v); P.CONFIG.lockHoursDefault = v; bump(); }} />
          <span style={{ fontSize: 13, fontWeight: 700 }} className="adm-muted">timer før start</span>
        </div>
      </div>

      {camps.map((camp) => {
        const pickups = camp.buys.filter((p) => p.method === "henting").length;
        const deliveries = camp.buys.filter((p) => p.method === "levering").length;
        const anyOpen = camp.buys.some((p) => P.stateOf(p) === "awaiting");
        const changes = P.CHANGES.filter((ch) => camp.buys.some((p) => p.id === ch.id));
        return (
          <div className="adm-tablewrap" key={camp.name} style={{ marginBottom: 18 }}>
            <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 12 }}>
              <div style={{ minWidth: 220 }}>
                <h3 className="adm-section-title">{camp.name}</h3>
                <div className="adm-muted" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 3 }}>{camp.window} · {camp.pickup}</div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <span className="adm-badge adm-badge--gray" style={{ fontVariantNumeric: "tabular-nums" }}>{pickups} hentinger · {deliveries} leveringer{anyOpen ? " · live til fristen" : " · endelig"}</span>
                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 700 }} className="adm-muted">
                  Gebyr
                  <input className="adm-input" style={{ width: 76 }} type="number" min="0" value={camp.fee}
                    onChange={setFee(camp)} onBlur={() => toast(camp.name + ": endringsgebyr " + (camp.fee > 0 ? clKr(camp.fee) : "gratis"))} />
                  kr
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 700 }} className="adm-muted">
                  Frist
                  <input className="adm-input" style={{ width: 66 }} type="number" min="0" placeholder={String(globalLock)}
                    value={camp.lockHours == null ? "" : camp.lockHours} onChange={setLock(camp)} />
                  t
                </label>
              </div>
            </div>
            <table className="adm-table">
              <thead><tr><th>Kjøp</th><th>Medlem</th><th>Metode</th><th>Adresse / hentested</th><th className="num">Poeng</th><th>Status</th></tr></thead>
              <tbody>
                {camp.buys.map((p) => {
                  const st = P.stateOf(p);
                  return (
                    <tr key={p.id}>
                      <td><span className="t-strong">{p.box}</span><div className="t-sub">Kjøpt {p.bought} · {clKr(p.amount)}</div></td>
                      <td>{p.team}</td>
                      <td><Badge color={p.method === "levering" ? "purple" : "gray"} label={p.method === "levering" ? "Levering" : "Henting"} /></td>
                      <td style={{ maxWidth: 260 }} className="adm-muted">{p.method === "levering" ? p.addr : p.pickup.name}</td>
                      <td className="num t-strong">+{p.points}</td>
                      <td><Badge color={stLabel[st].c} label={stLabel[st].t} />{st !== "archived" && <div className="t-sub" style={{ marginTop: 3 }}>Frist {P.fmtLockAt(p)}</div>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {changes.length > 0 && (
              <div style={{ padding: "12px 18px 16px", borderTop: "1px solid var(--adm-rule, rgba(30,42,74,.08))" }}>
                <div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 8 }}>Endringslogg</div>
                {changes.map((ch, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "baseline", fontSize: 13, fontWeight: 600, padding: "3px 0" }}>
                    <span className="t-strong" style={{ fontVariantNumeric: "tabular-nums" }}>{ch.when}</span>
                    <span className="adm-muted">{ch.from} → {ch.to}</span>
                    <span className="adm-muted" style={{ marginLeft: "auto" }}>{ch.fee > 0 ? "Gebyr betalt: " + clKr(ch.fee) : "Gratis"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
