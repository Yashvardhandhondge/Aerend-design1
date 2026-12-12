/* Ærend Dugnad Admin — Klubbshop.
   Kilden appens shop leser fra: klubbens medlemsliste (som medlemsnummeret
   valideres mot), partneren/kilden til kolleksjonen, produktene med
   størrelser og lager, og alle ordrer med ordrenummer.

   Ordrenummeret som appen genererer ved kjøp er det samme som står her, og
   det leverandøren validerer mot ved utlevering. */

const CS_CLUBS = [
  { key: "fana", name: "Fana Fotball" },
  { key: "saedalen", name: "Sædalen IL" },
];
const csKr = (n) => n.toLocaleString("nb-NO") + " kr";
const CS_ORDER_STATUS = { behandles: { c: "amber", t: "Behandles" }, klar: { c: "green", t: "Klar til henting" }, utlevert: { c: "gray", t: "Utlevert" } };

/* ---- Fane: medlemsliste ---- */
function CSMembers({ clubKey, members, setMembers, toast }) {
  const [q, setQ] = React.useState("");
  const [add, setAdd] = React.useState(null);
  const rows = members.filter((m) => m.club === clubKey)
    .filter((m) => !q.trim() || (m.no + " " + m.name + " " + m.team).toLowerCase().includes(q.trim().toLowerCase()));
  const activeCount = members.filter((m) => m.club === clubKey && m.active).length;
  const toggle = (no) => setMembers(members.map((m) => m.no === no ? { ...m, active: !m.active } : m));
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
        <Kpi icon="user" label="Medlemmer" value={members.filter((m) => m.club === clubKey).length} />
        <Kpi icon="check" label="Aktive" value={activeCount} />
        <Kpi icon="lock" label="Kan låse opp shop" value={activeCount} />
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 8 }}>Slik henger det sammen</h3>
        <p className="adm-muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.55 }}>
          Medlemmet skriver inn medlemsnummeret sitt i appen for å låse opp shopen. Nummeret valideres mot denne listen — deaktiverte medlemmer får ikke tilgang, og et nummer fra en annen klubb avvises.
        </p>
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop">
          <div className="adm-search" style={{ width: 320 }}>
            <Icon name="search" size={16} />
            <input placeholder="Søk på nummer, navn eller lag" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
            <button className="adm-btn adm-btn--ghost" onClick={() => toast("Importer fra fil — velg CSV med medlemsnummer, navn og lag")}><Icon name="upload" size={15} />Importer liste</button>
            <button className="adm-btn adm-btn--primary" onClick={() => setAdd({ no: "", name: "", team: "", since: "2026" })}><Icon name="plus" size={16} />Nytt medlem</button>
          </div>
        </div>
        <table className="adm-table">
          <thead><tr><th>Medlemsnummer</th><th>Navn</th><th>Lag</th><th>Medlem siden</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.no}>
                <td><span className="t-strong t-mono">{m.no}</span></td>
                <td><div className="adm-cellflex"><Avatar name={m.name} size={30} /><span style={{ fontSize: 13.5 }}>{m.name}</span></div></td>
                <td>{m.team}</td>
                <td className="adm-muted">{m.since}</td>
                <td><Badge status={m.active ? "active" : "inactive"} /></td>
                <td style={{ textAlign: "right" }}>
                  <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { toggle(m.no); toast(m.active ? m.no + " er deaktivert" : m.no + " er aktivert"); }}>
                    {m.active ? "Deaktiver" : "Aktiver"}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" style={{ padding: "30px 18px", textAlign: "center" }} className="adm-muted">Ingen medlemmer treffer søket.</td></tr>}
          </tbody>
        </table>
      </div>

      {add && (
        <Modal title="Nytt medlem" icon="user" onClose={() => setAdd(null)}
          foot={<><button className="adm-btn adm-btn--ghost" onClick={() => setAdd(null)}>Avbryt</button>
            <button className={"adm-btn adm-btn--primary" + (add.no && add.name ? "" : " is-disabled")} onClick={() => {
              if (!add.no || !add.name) return;
              setMembers([...members, { ...add, no: add.no.toUpperCase(), club: clubKey, active: true }]);
              toast(add.no.toUpperCase() + " er lagt til og kan låse opp shopen"); setAdd(null);
            }}><Icon name="check" size={16} />Lagre medlem</button></>}>
          <div className="adm-form-grid">
            <Field label="Medlemsnummer" required hint="Dette er nummeret medlemmet skriver inn i appen.">
              <input className="adm-input" placeholder="FF-11500" value={add.no} onChange={(e) => setAdd({ ...add, no: e.target.value })} />
            </Field>
            <Field label="Navn" required><input className="adm-input" placeholder="Ola Nordmann" value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></Field>
            <Field label="Lag"><input className="adm-input" placeholder="Gutter 14" value={add.team} onChange={(e) => setAdd({ ...add, team: e.target.value })} /></Field>
            <Field label="Medlem siden"><input className="adm-input" value={add.since} onChange={(e) => setAdd({ ...add, since: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </React.Fragment>
  );
}

/* ---- Fane: partner / kilde ---- */
function CSPartner({ clubKey, partners, setPartners, toast }) {
  const p = partners.find((x) => x.club === clubKey) || partners[0];
  const set = (k) => (e) => setPartners(partners.map((x) => x.club === p.club ? { ...x, [k]: e.target.value } : x));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
      <div className="adm-card adm-card--pad">
        <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Partner / kilde til kolleksjonen</h3>
        <div className="adm-form-grid">
          <Field label="Partnernavn" full hint="Vises i appen som «I samarbeid med …».">
            <input className="adm-input" value={p.name} onChange={set("name")} />
          </Field>
          <Field label="Kontaktperson"><input className="adm-input" value={p.contact} onChange={set("contact")} /></Field>
          <Field label="Rolle"><input className="adm-input" value={p.role} onChange={set("role")} /></Field>
          <Field label="E-post"><input className="adm-input" type="email" value={p.email} onChange={set("email")} /></Field>
          <Field label="Telefon"><input className="adm-input" value={p.phone} onChange={set("phone")} /></Field>
          <Field label="Adresse" full hint="Utleveringsstedet som vises på ordrebekreftelsen.">
            <input className="adm-input" value={p.address} onChange={set("address")} />
          </Field>
          <Field label="Utleveringspunkt" full><input className="adm-input" value={p.pickup} onChange={set("pickup")} /></Field>
          <Field label="Butikk-PIN" hint="Én felles kode de ansatte kjenner. Kreves på verifiseringssiden før en ordre kan markeres hentet — så kunden ikke kan gjøre det selv.">
            <input className="adm-input" maxLength={4} inputMode="numeric" style={{ letterSpacing: ".28em", fontWeight: 800, maxWidth: 130 }} value={p.pin || ""} onChange={set("pin")} />
          </Field>
          <Field label="Notater" full hint="Intern informasjon — vises ikke i appen.">
            <textarea className="adm-textarea" value={p.notes} onChange={set("notes")}></textarea>
          </Field>
        </div>
        <div style={{ marginTop: 18 }}>
          <button className="adm-btn adm-btn--primary" onClick={() => toast("Partneropplysningene er lagret")}><Icon name="check" size={16} />Lagre partner</button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 12 }}>Slik ser det ut i appen</h3>
          <div style={{ background: "var(--ae-lavender)", borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "var(--ae-midnight)" }}>{CS_CLUBS.find((c) => c.key === clubKey).name} 2026-kolleksjon</div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 9, fontSize: 12, fontWeight: 800, color: "var(--ae-purple-700)", background: "var(--ae-purple-100)", borderRadius: 999, padding: "6px 11px" }}>
              <Icon name="store" size={13} />I samarbeid med {p.name}
            </span>
          </div>
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 12 }}>Utlevering</h3>
          <p className="adm-muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.55 }}>
            Medlemmet viser ordrenummeret sitt hos {p.name}. Slå det opp under Ordrer for å bekrefte at ordren er ekte og se hva den inneholder, og marker den som utlevert når plaggene er overlevert.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---- Fane: kolleksjon og produkter ---- */
function CSCollection({ clubKey, collections, setCollections, toast }) {
  const coll = collections.find((c) => c.club === clubKey) || collections[0];
  const [edit, setEdit] = React.useState(null);
  const [pts, setPts] = React.useState(typeof coll.points === "number" ? coll.points : window.CLUBSHOP.SHOP_POINTS_DEFAULT);
  /* Bytter man klubb, må feltet følge den nye kolleksjonens verdi. */
  React.useEffect(() => { setPts(typeof coll.points === "number" ? coll.points : window.CLUBSHOP.SHOP_POINTS_DEFAULT); }, [coll.id]);
  const patch = (pid, p) => setCollections(collections.map((c) => c.id !== coll.id ? c : { ...c, products: c.products.map((x) => x.id === pid ? { ...x, ...p } : x) }));
  const stockTotal = (p) => p.sizes.reduce((a, s) => a + s.n, 0);
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="box" label="Produkter" value={coll.products.length} />
        <Kpi icon="check" label="Synlige i appen" value={coll.products.filter((p) => p.visible !== false).length} />
        <Kpi icon="tag" label="Standard medlemsrabatt" value={coll.disc} unit="%" />
        <Kpi icon="star" label="Poeng per ordre" value={pts} />
      </div>

      {/* Poeng for klubbklær-kjøp — flat per gjennomført ordre, ikke per vare.
          Registreres som en poeng-config-entry i eksisterende scoring, samme
          mekanisme som matkassekjøp og fast støtte. */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 8 }}>Poeng for kjøp i shopen</h3>
        <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.55, maxWidth: "72ch" }}>
          Poengene gis for <b>gjennomført kjøp</b> — flatt per ordre, uansett hvor mange plagg som ligger i kurven. De mates inn i den samme poengsummen som matkassekjøp og fast støtte, og teller derfor likt mot STØ-ratingen. Medlemsnummeret låser bare opp shopen; det er kjøpet som gir poeng.
        </p>
        <div style={{ display: "flex", gap: 22, alignItems: "flex-end", flexWrap: "wrap" }}>
          <Field label="Poeng per ordre" hint="Gjelder denne kolleksjonen. Endringen slår inn i appen umiddelbart — ingen ny app-versjon.">
            <input className="adm-input" type="number" min="0" style={{ maxWidth: 140 }} value={pts}
              onChange={(e) => setPts(Math.max(0, +e.target.value || 0))} />
          </Field>
          <button className="adm-btn adm-btn--primary" onClick={() => {
            setCollections(collections.map((c) => c.id === coll.id ? { ...c, points: pts } : c));
            window.CLUBSHOP.COLLECTIONS.forEach((c) => { if (c.id === coll.id) c.points = pts; });
            toast("Poeng per ordre er satt til " + pts + " for " + coll.name);
          }}><Icon name="check" size={16} />Lagre poengverdi</button>
          <span className="adm-muted" style={{ fontSize: 12.5, fontWeight: 700, paddingBottom: 10 }}>
            Standard for nye kolleksjoner: {window.CLUBSHOP.SHOP_POINTS_DEFAULT} poeng
          </span>
        </div>
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop">
          <h3 className="adm-section-title">{coll.name}</h3>
          <button className="adm-btn adm-btn--primary" style={{ marginLeft: "auto" }} onClick={() => toast("Nytt produkt — skjema åpnes")}><Icon name="plus" size={16} />Nytt produkt</button>
        </div>
        <table className="adm-table">
          <thead><tr><th>Produkt</th><th>Kategori</th><th className="num">Ordinær</th><th className="num">Rabatt</th><th className="num">Medlemspris</th><th>Lager per størrelse</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {coll.products.map((p) => {
              const out = stockTotal(p) === 0;
              return (
                <tr key={p.id}>
                  <td><div className="t-strong">{p.nm}</div><div className="t-sub">{p.sizes.length} størrelser</div></td>
                  <td>{p.cat}</td>
                  <td className="num">{csKr(p.price)}</td>
                  <td className="num">−{p.disc} %</td>
                  <td className="num t-strong">{csKr(Math.round(p.price * (1 - p.disc / 100)))}</td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {p.sizes.map((s) => (
                        <span key={s.s} className={"adm-badge adm-badge--" + (s.n === 0 ? "red" : s.n <= 4 ? "amber" : "gray")} style={{ fontVariantNumeric: "tabular-nums" }}>{s.s} · {s.n}</span>
                      ))}
                    </div>
                  </td>
                  <td>{out ? <Badge status="soldout" /> : <Badge status={p.visible === false ? "inactive" : "active"} label={p.visible === false ? "Skjult" : "Synlig"} />}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEdit(p)}>Rediger</button>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { patch(p.id, { visible: p.visible === false }); toast(p.visible === false ? p.nm + " vises nå i appen" : p.nm + " er skjult i appen"); }}>
                      {p.visible === false ? "Vis" : "Skjul"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {edit && (
        <Modal title={edit.nm} icon="box" onClose={() => setEdit(null)}
          foot={<><button className="adm-btn adm-btn--ghost" onClick={() => setEdit(null)}>Avbryt</button>
            <button className="adm-btn adm-btn--primary" onClick={() => { patch(edit.id, edit); toast(edit.nm + " er oppdatert — endringen vises i appen"); setEdit(null); }}><Icon name="check" size={16} />Lagre produkt</button></>}>
          <div className="adm-form-grid">
            <Field label="Navn" full><input className="adm-input" value={edit.nm} onChange={(e) => setEdit({ ...edit, nm: e.target.value })} /></Field>
            <Field label="Kategori"><input className="adm-input" value={edit.cat} onChange={(e) => setEdit({ ...edit, cat: e.target.value })} /></Field>
            <Field label="Ordinær pris (kr)"><input className="adm-input" type="number" value={edit.price} onChange={(e) => setEdit({ ...edit, price: +e.target.value })} /></Field>
            <Field label="Medlemsrabatt (%)" hint={"Medlemspris blir " + csKr(Math.round(edit.price * (1 - edit.disc / 100))) + "."}>
              <input className="adm-input" type="number" value={edit.disc} onChange={(e) => setEdit({ ...edit, disc: +e.target.value })} />
            </Field>
            <Field label="Beskrivelse" full><textarea className="adm-textarea" value={edit.desc} onChange={(e) => setEdit({ ...edit, desc: e.target.value })}></textarea></Field>
            <Field label="Lager per størrelse" full hint="0 gjør størrelsen utilgjengelig i appen. 1–4 vises som «Få igjen».">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {edit.sizes.map((s, i) => (
                  <div key={s.s} style={{ display: "flex", flexDirection: "column", gap: 5, width: 92 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--ae-midnight)" }}>{s.s}</span>
                    <input className="adm-input" type="number" value={s.n} onChange={(e) => {
                      const sizes = edit.sizes.slice(); sizes[i] = { ...s, n: +e.target.value }; setEdit({ ...edit, sizes: sizes });
                    }} />
                  </div>
                ))}
              </div>
            </Field>
          </div>
        </Modal>
      )}
    </React.Fragment>
  );
}

/* ---- Fane: ordrer og validering ---- */
function CSOrders({ clubKey, orders, setOrders, toast }) {
  const [q, setQ] = React.useState("");
  const [lookup, setLookup] = React.useState("");
  const [found, setFound] = React.useState(undefined);
  const [open, setOpen] = React.useState(null);
  /* Hentestatus settes på verifiseringssiden i butikk, ikke her. Den leses inn
     ved hver render, så panelet speiler det Intersport faktisk har gjort. */
  const picked = window.CLUBSHOP.readPickups();
  const merged = orders.map((o) => {
    const p = picked[o.token];
    return p ? { ...o, status: "utlevert", pickedAt: p.at, pickedBy: p.by } : o;
  });
  const rows = merged.filter((o) => o.club === clubKey)
    .filter((o) => !q.trim() || (o.no + " " + o.name + " " + o.member + " " + (o.token || "")).toLowerCase().includes(q.trim().toLowerCase()));
  const sums = (o) => window.CLUBSHOP.orderSums(o.lines);
  const mark = (no) => {
    const o = merged.find((x) => x.no === no);
    if (o && o.token) window.CLUBSHOP.writePickup(o.token, { at: window.CLUBSHOP.nowStamp(), by: "Ærend support" });
    setOrders(orders.map((x) => x.no === no ? { ...x, status: "utlevert" } : x));
    toast(no + " er markert som utlevert");
  };
  /* Slår opp på ordrenummer ELLER token — support får ofte tilsendt lenken fra
     QR-en, ikke nummeret. */
  const doLookup = () => {
    const norm = (s) => (s || "").trim().toUpperCase().replace(/\s+/g, "");
    const raw = lookup.trim();
    const tok = raw.includes("ordre=") ? decodeURIComponent(raw.split("ordre=")[1].split("&")[0]) : raw;
    const hit = merged.find((o) => norm(o.no) === norm(raw)) || merged.find((o) => o.token === tok);
    setFound(hit || null);
  };
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
        <Kpi icon="receipt" label="Ordrer" value={orders.filter((o) => o.club === clubKey).length} />
        <Kpi icon="clock" label="Til henting" value={orders.filter((o) => o.club === clubKey && o.status !== "utlevert").length} />
        <Kpi icon="wallet" label="Omsatt" value={csKr(orders.filter((o) => o.club === clubKey).reduce((a, o) => a + sums(o).total, 0))} />
      </div>

      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 8 }}>Slå opp ordrenummer</h3>
        <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.55 }}>
          Butikken verifiserer selv ved å skanne QR-koden. Her kan Ærend slå opp en ordre for support — på ordrenummer, QR-token eller hele verifiseringslenken.
        </p>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input className="adm-input" style={{ maxWidth: 380, letterSpacing: ".03em", fontWeight: 700 }} placeholder="RD-8412-7735, token, eller lenken fra QR-en"
            value={lookup} onChange={(e) => { setLookup(e.target.value); setFound(undefined); }} onKeyDown={(e) => { if (e.key === "Enter") doLookup(); }} />
          <button className="adm-btn adm-btn--primary" onClick={doLookup}><Icon name="search" size={16} />Valider</button>
        </div>
        {found === null && (
          <div className="adm-note adm-note--red" style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "flex-start", background: "rgba(214,63,77,.08)", border: "1px solid rgba(214,63,77,.2)", borderRadius: 12, padding: "12px 14px" }}>
            <Icon name="alertTriangle" size={16} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#b02a37" }}>Fant ingen ordre med dette nummeret eller tokenet.</span>
          </div>
        )}
        {found && (
          <div style={{ marginTop: 14, background: "rgba(34,167,105,.07)", border: "1px solid rgba(34,167,105,.22)", borderRadius: 14, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <Icon name="checkCircle" size={18} />
              <span style={{ fontSize: 14, fontWeight: 800, color: "#14663f" }}>Gyldig ordre · {found.no}</span>
              <span style={{ marginLeft: "auto" }}><Badge color={CS_ORDER_STATUS[found.status].c} label={CS_ORDER_STATUS[found.status].t} /></span>
            </div>
            <div style={{ fontSize: 13, color: "var(--ae-gray-600,#4b4458)", fontWeight: 600, lineHeight: 1.6 }}>
              {found.name} · {found.member} · {found.placed}<br />
              {found.lines.map((l, i) => <span key={i}>{l.qty} × {l.nm} (str. {l.size}){i < found.lines.length - 1 ? " · " : ""}</span>)}<br />
              Betalt {csKr(sums(found).total)} — medlemsrabatt {csKr(sums(found).discount)} trukket.{found.points ? " Ordren ga " + found.points + " poeng." : ""}<br />
              <span className="t-mono" style={{ fontSize: 12, opacity: .75 }}>Token {found.token || "—"}</span>
              {found.pickedAt && <React.Fragment><br /><b style={{ color: "#14663f" }}>Hentet {found.pickedAt}{found.pickedBy ? " · " + found.pickedBy : ""}</b></React.Fragment>}
            </div>
            {found.status !== "utlevert" && (
              <button className="adm-btn adm-btn--primary adm-btn--sm" style={{ marginTop: 12 }} onClick={() => mark(found.no)}><Icon name="check" size={15} />Marker som utlevert</button>
            )}
          </div>
        )}
      </div>

      <div className="adm-tablewrap">
        <div className="adm-tabletop">
          <div className="adm-search" style={{ width: 320 }}>
            <Icon name="search" size={16} />
            <input placeholder="Søk på ordrenummer, navn eller medlemsnummer" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <table className="adm-table">
          <thead><tr><th>Ordrenummer</th><th>QR-token</th><th>Medlem</th><th>Innhold</th><th className="num">Betalt</th><th>Hentet</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.no} className="is-click" onClick={() => setOpen(o)}>
                <td><span className="t-strong t-mono">{o.no}</span><div className="t-sub">{o.placed}</div></td>
                <td><span className="t-mono adm-muted" style={{ fontSize: 11.5 }}>{o.token ? o.token.slice(0, 8) + "…" : "—"}</span>
                  <div className="t-sub">{o.token ? "aktivt" : "mangler"}</div></td>
                <td><div className="t-strong">{o.name}</div><div className="t-sub t-mono">{o.member}</div></td>
                <td style={{ maxWidth: 240 }}>{o.lines.map((l) => l.qty + " × " + l.nm + " (" + l.size + ")").join(", ")}
                  <div className="t-sub">{o.points ? "+" + o.points + " poeng" : ""}</div></td>
                <td className="num t-strong">{csKr(sums(o).total)}</td>
                <td>{o.pickedAt ? <span style={{ fontSize: 12.5, fontWeight: 700 }}>{o.pickedAt}<div className="t-sub">{o.pickedBy || o.partner}</div></span> : <span className="adm-muted">—</span>}</td>
                <td><Badge color={CS_ORDER_STATUS[o.status].c} label={CS_ORDER_STATUS[o.status].t} /></td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  {o.status !== "utlevert" && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={(e) => { e.stopPropagation(); mark(o.no); }}>Marker utlevert</button>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="8" style={{ padding: "30px 18px", textAlign: "center" }} className="adm-muted">Ingen ordrer treffer søket.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && (
        <Modal title={"Ordre " + open.no} icon="receipt" onClose={() => setOpen(null)}
          foot={<><button className="adm-btn adm-btn--ghost" onClick={() => setOpen(null)}>Lukk</button>
            {open.status !== "utlevert" && <button className="adm-btn adm-btn--primary" onClick={() => { mark(open.no); setOpen(null); }}><Icon name="check" size={16} />Marker som utlevert</button>}</>}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 22, flexWrap: "wrap", fontSize: 13, fontWeight: 700 }}>
              <div><div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase" }}>Medlem</div>{open.name} · {open.member}</div>
              <div><div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase" }}>Bestilt</div>{open.placed}</div>
              <div><div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase" }}>Partner</div>{open.partner}</div>
              <div><div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase" }}>Hentet</div>{open.pickedAt || "Ikke hentet"}</div>
            </div>
            <div style={{ background: "var(--ae-lavender)", borderRadius: 12, padding: "11px 13px" }}>
              <div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase", marginBottom: 4 }}>QR-token</div>
              <div className="t-mono" style={{ fontSize: 12.5, fontWeight: 700, wordBreak: "break-all" }}>{open.token || "—"}</div>
            </div>
            <table className="adm-table adm-table--dense">
              <thead><tr><th>Produkt</th><th>Størrelse</th><th className="num">Antall</th><th className="num">Ordinær</th><th className="num">Medlemspris</th></tr></thead>
              <tbody>
                {open.lines.map((l, i) => (
                  <tr key={i}>
                    <td className="t-strong">{l.nm}</td><td>{l.size}</td><td className="num">{l.qty}</td>
                    <td className="num">{csKr(l.price * l.qty)}</td>
                    <td className="num t-strong">{csKr(Math.round(l.price * (1 - l.disc / 100)) * l.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 26, fontSize: 13.5, fontWeight: 700 }}>
              <span className="adm-muted">Medlemsrabatt <b style={{ color: "var(--ae-success)" }}>−{csKr(sums(open).discount)}</b></span>
              <span>Betalt <b style={{ fontSize: 15 }}>{csKr(sums(open).total)}</b></span>
            </div>
          </div>
        </Modal>
      )}
    </React.Fragment>
  );
}

/* ---- Modul ---- */
function ClubShopAdmin({ nav, toast }) {
  const [clubKey, setClubKey] = React.useState("fana");
  const [tab, setTab] = React.useState("members");
  const [members, setMembers] = React.useState(() => window.CLUBSHOP.MEMBERS.slice());
  const [partners, setPartners] = React.useState(() => window.CLUBSHOP.PARTNERS.slice());
  const [collections, setCollections] = React.useState(() => window.CLUBSHOP.COLLECTIONS.slice());
  const [orders, setOrders] = React.useState(() => window.CLUBSHOP.ORDERS.slice());
  const club = CS_CLUBS.find((c) => c.key === clubKey);
  const tabs = [
    { id: "members", label: "Medlemsliste" },
    { id: "partner", label: "Partner" },
    { id: "collection", label: "Kolleksjon" },
    { id: "orders", label: "Ordrer" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Klubbshop" }, { label: club.name }]} />
      <PageHead icon="jacket" title="Klubbshop" sub="Medlemsliste, partner, kolleksjon og ordrer for den medlemslåste shopen i appen."
        actions={
          <select className="adm-select" style={{ minWidth: 190 }} value={clubKey} onChange={(e) => setClubKey(e.target.value)}>
            {CS_CLUBS.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
          </select>
        } />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <div style={{ marginTop: 18 }}>
        {tab === "members" && <CSMembers clubKey={clubKey} members={members} setMembers={setMembers} toast={toast} />}
        {tab === "partner" && <CSPartner clubKey={clubKey} partners={partners} setPartners={setPartners} toast={toast} />}
        {tab === "collection" && <CSCollection clubKey={clubKey} collections={collections} setCollections={setCollections} toast={toast} />}
        {tab === "orders" && <CSOrders clubKey={clubKey} orders={orders} setOrders={setOrders} toast={toast} />}
      </div>
    </div>
  );
}
