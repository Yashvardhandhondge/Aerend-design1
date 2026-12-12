/* Ærend Dugnad Admin — Leverandører (suppliers).
   Full oversikt per leverandør: logo, kontaktinfo, kontonummer, selskap,
   tilknyttede fakturaer og katalogprodukter. Liste → dedikert detaljside. */

const SUP_KEY = "adm-suppliers";
function supLoad() {
  try { const s = JSON.parse(localStorage.getItem(SUP_KEY)); if (Array.isArray(s)) return s; } catch (e) {}
  return window.ADM.SUPPLIERS.map((s) => ({ ...s }));
}
function supSave(list) { try { localStorage.setItem(SUP_KEY, JSON.stringify(list)); } catch (e) {} }

const SUP_CATS = ["Matkasse", "Sjokolade", "Lotteri", "Husholdning", "Bakeri", "Tjenester", "Annet"];
const SUP_MONTHS = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
function supFmtDate(iso) {
  if (!iso) return "—";
  const p = String(iso).split("-");
  if (p.length !== 3) return iso;
  return parseInt(p[2], 10) + ". " + (SUP_MONTHS[parseInt(p[1], 10) - 1] || "") + " " + p[0];
}

/* Liten info-rad: ikon + label + verdi */
function SupRow({ icon, label, value, mono }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 0", borderTop: "1px solid var(--ae-gray-100)" }}>
      <div style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--ae-gray-50)", color: "var(--ae-gray-500)" }}><Icon name={icon} size={15} /></div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{label}</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ae-ink)", marginTop: 2, fontFamily: mono ? "var(--ae-font-mono)" : "inherit", wordBreak: "break-word" }}>{value}</div>
      </div>
    </div>
  );
}

function Suppliers({ nav, toast }) {
  const [rows, setRows] = React.useState(supLoad);
  const [sel, setSel] = React.useState(null);     // valgt leverandør-id (detalj)
  const [edit, setEdit] = React.useState(null);   // {} for ny, supplier-objekt for redigering, null = lukket
  React.useEffect(() => { supSave(rows); }, [rows]);

  const onSave = (sup) => {
    setRows((r) => {
      const i = r.findIndex((x) => x.id === sup.id);
      if (i === -1) return [sup, ...r];
      const c = r.slice(); c[i] = sup; return c;
    });
    setEdit(null);
    toast("Leverandør lagret · " + sup.name);
  };

  const current = sel ? rows.find((s) => s.id === sel) : null;
  if (current) return <SupplierDetail sup={current} rows={rows} onBack={() => setSel(null)} onEdit={() => setEdit(current)} toast={toast} editNode={edit !== null && <SupplierEdit init={edit} onClose={() => setEdit(null)} onSave={onSave} />} nav={nav} />;

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Leverandører" }]} />
      <PageHead icon="box" title="Leverandører" sub="Produsenter og leverandører Ærend kjøper fra — logo, kontaktinfo, kontonummer og tilknyttede fakturaer på ett sted."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => setEdit({})}><Icon name="plus" size={16} />Ny leverandør</button>} />
      <SuppliersList rows={rows} onSelect={setSel} />
      {edit !== null && <SupplierEdit init={edit} onClose={() => setEdit(null)} onSave={onSave} />}
    </div>
  );
}

function SuppliersList({ rows, onSelect }) {
  const [q, setQ] = React.useState("");
  const needle = q.trim().toLowerCase();
  const list = !needle ? rows : rows.filter((s) => (s.name + " " + s.category + " " + (s.contact ? s.contact.name : "")).toLowerCase().includes(needle));
  const invCount = (id) => window.ADM.INVOICES.filter((i) => i.supplierId === id).length;
  return (
    <>
      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="box" label="Leverandører" value={rows.length} delta={rows.filter((s) => s.status === "active").length + " aktive"} />
        <Kpi icon="receipt" label="Fakturaer totalt" value={window.ADM.INVOICES.filter((i) => i.from === "supplier").length} />
        <Kpi icon="tag" label="Kategorier" value={new Set(rows.map((s) => s.category)).size} />
      </div>
      <div className="adm-tabletop adm-card" style={{ borderRadius: 16, marginBottom: 18, boxShadow: "var(--ae-shadow-card)" }}>
        <div className="adm-search" style={{ width: 340 }}>
          <Icon name="search" size={16} />
          <input placeholder="Søk leverandør, kategori eller kontakt…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>Klikk en leverandør for full oversikt</span>
      </div>
      {list.length === 0 ? <Empty icon="box" title="Ingen leverandører" body="Ingen treff. Legg til en leverandør, eller juster søket." />
        : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
            {list.map((s) => (
              <button key={s.id} className="adm-orgcard" onClick={() => onSelect(s.id)}>
                <div className="adm-orgcard-top">
                  <Crest org={s} size={48} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="nm">{s.name}</div>
                    <div className="lc"><Icon name="tag" size={12} />{s.category}</div>
                  </div>
                  <Badge status={s.status} />
                </div>
                <div className="adm-orgcard-stats">
                  <div><div className="k">Org.nr</div><div className="vv" style={{ fontFamily: "var(--ae-font-mono)", fontSize: 14 }}>{s.orgnr}</div></div>
                  <div><div className="k">Fakturaer</div><div className="vv">{invCount(s.id)}</div></div>
                  <div><div className="k">Kontakt</div><div className="vv" style={{ fontSize: 14 }}>{s.contact ? s.contact.name : "—"}</div></div>
                </div>
                <div className="adm-orgcard-foot">
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-500)" }}>{s.contact ? s.contact.phone : ""}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ae-purple-700)", fontWeight: 700, fontSize: 13 }}>Åpne<Icon name="chevRight" size={15} /></span>
                </div>
              </button>
            ))}
          </div>}
    </>
  );
}

function SupplierDetail({ sup, onBack, onEdit, toast, editNode, nav }) {
  const kr = window.ADM.kr;
  const invoices = window.ADM.INVOICES.filter((i) => i.supplierId === sup.id);
  const products = window.ADM.CATALOG.filter((p) => p.supplier === sup.name);
  const totalInv = invoices.reduce((a, i) => a + i.amount, 0);
  const openInv = invoices.filter((i) => i.status !== "paid").reduce((a, i) => a + i.amount, 0);
  const c = sup.contact || {};
  const ac = sup.account || {};
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Leverandører", onClick: onBack }, { label: sup.name }]} />
      <div className="adm-wshead">
        <Crest org={sup} size={60} />
        <div className="meta">
          <h1>{sup.name}</h1>
          <div className="loc">
            <span><Badge status={sup.status} /></span>
            <span><Icon name="tag" size={13} />{sup.category}</span>
            <span className="t-mono" style={{ color: "var(--ae-purple-700)" }}>{sup.orgnr}</span>
          </div>
        </div>
        <div className="adm-wshead-act">
          <button className="adm-btn adm-btn--ghost" onClick={onBack}><Icon name="chevLeft" size={16} />Alle leverandører</button>
          <button className="adm-btn adm-btn--dark" onClick={onEdit}><Icon name="edit" size={15} />Rediger</button>
        </div>
      </div>

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="receipt" label="Fakturaer" value={invoices.length} delta={kr(totalInv) + " totalt"} />
        <Kpi icon="wallet" label="Utestående" value={kr(openInv)} variant="accent" delta={invoices.filter((i) => i.status !== "paid").length + " åpne"} />
        <Kpi icon="box" label="Katalogprodukter" value={products.length} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, alignItems: "start" }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Kontakt</h3>
          <SupRow icon="user" label="Kontaktperson" value={c.name ? c.name + (c.role ? " · " + c.role : "") : null} />
          <SupRow icon="phone" label="Telefon" value={c.phone} />
          <SupRow icon="message" label="E-post" value={c.email} />
          <SupRow icon="pin" label="Adresse" value={sup.address} />
          <SupRow icon="globe" label="Nettside" value={sup.website} />
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Konto & selskap</h3>
          <SupRow icon="wallet" label="Kontonummer" value={ac.number} mono />
          <SupRow icon="box" label="Bank" value={ac.bank} />
          <SupRow icon="user" label="Kontohaver" value={ac.holder} />
          <SupRow icon="receipt" label="Org.nr" value={sup.orgnr} mono />
          <SupRow icon="tag" label="Kategori" value={sup.category} />
        </div>
      </div>

      {sup.desc && (
        <div className="adm-card adm-card--pad" style={{ marginTop: 18 }}>
          <h3 className="adm-section-title" style={{ marginBottom: 10 }}>Beskrivelse</h3>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: "var(--ae-ink)" }}>{sup.desc}</p>
        </div>
      )}

      <div className="adm-tablewrap" style={{ marginTop: 18, overflowX: "auto" }}>
        <div className="adm-tabletop"><h3 className="adm-section-title">Fakturaer fra {sup.name}</h3>
          <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.go("g-invoices")}><Icon name="receipt" size={15} />Til fakturaer</button></div>
        {invoices.length === 0 ? <div style={{ padding: "30px 18px", textAlign: "center" }} className="adm-muted">Ingen fakturaer registrert på denne leverandøren ennå.</div>
          : <table className="adm-table adm-table--dense">
              <thead><tr><th>Faktura</th><th>Kategori</th><th>Forfall</th><th className="num">Beløp</th><th>Status</th></tr></thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id}>
                    <td><div className="t-strong" style={{ fontSize: 13.5 }}>{i.number}</div><div className="t-sub t-mono">{i.id}</div></td>
                    <td className="adm-muted" style={{ fontSize: 13 }}>{i.category}</td>
                    <td className="adm-muted" style={{ fontSize: 13 }}>{supFmtDate(i.due)}</td>
                    <td className="num t-num">{kr(i.amount)}</td>
                    <td><Badge status={i.status === "overdue" ? "pending" : i.status} label={i.status === "overdue" ? "Forfalt" : undefined} /></td>
                  </tr>
                ))}
              </tbody>
            </table>}
      </div>

      {products.length > 0 && (
        <div className="adm-tablewrap" style={{ marginTop: 18 }}>
          <div className="adm-tabletop"><h3 className="adm-section-title">Produkter i katalogen</h3>
            <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => nav.openCatalog()}><Icon name="box" size={15} />Til katalog</button></div>
          <table className="adm-table">
            <thead><tr><th>Produkt</th><th>Kategori</th><th className="num">Pris</th><th className="num">Klubber</th><th>Status</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="is-click" onClick={() => nav.openCatalogProduct(p.id)}>
                  <td className="t-strong">{p.name}</td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.category}</td>
                  <td className="num t-num">{kr(p.price)}</td>
                  <td className="num t-num">{p.clubs}</td>
                  <td><Badge status={p.status} label={p.status === "active" ? "Aktiv" : "Inaktiv"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editNode}
    </div>
  );
}

function SupplierEdit({ init, onClose, onSave }) {
  const isNew = !init.id;
  const [f, setF] = React.useState(() => ({
    id: init.id || ("sup-" + Date.now()),
    name: init.name || "", category: init.category || "Matkasse", status: init.status || "active",
    orgnr: init.orgnr || "", logo: init.logo || null,
    crest: init.crest || "var(--ae-purple-600)", init: init.init || "",
    desc: init.desc || "", address: init.address || "", website: init.website || "",
    cName: (init.contact || {}).name || "", cRole: (init.contact || {}).role || "",
    cPhone: (init.contact || {}).phone || "", cEmail: (init.contact || {}).email || "",
    acNumber: (init.account || {}).number || "", acBank: (init.account || {}).bank || "", acHolder: (init.account || {}).holder || "",
  }));
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const initials = (f.name || "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  const valid = f.name.trim();
  const preview = { logo: f.logo, crest: f.crest, init: initials };

  const save = () => onSave({
    id: f.id, name: f.name.trim(), category: f.category, status: f.status, orgnr: f.orgnr,
    logo: f.logo, crest: f.crest, init: initials,
    desc: f.desc, address: f.address, website: f.website,
    contact: { name: f.cName, role: f.cRole, phone: f.cPhone, email: f.cEmail },
    account: { number: f.acNumber, bank: f.acBank, holder: f.acHolder },
  });

  return (
    <Modal title={isNew ? "Ny leverandør" : "Rediger leverandør"} icon="box" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
        <button className={"adm-btn adm-btn--primary" + (valid ? "" : " is-disabled")} onClick={() => valid && save()}><Icon name="check" size={16} />Lagre leverandør</button></>}>
      <div className="adm-form-grid">
        <Field label="Logo / merke" full>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Crest org={preview} size={48} />
            <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toastNoop()}><Icon name="camera" size={15} />Last opp logo</button>
            <span className="t-sub">Uten logo vises initialene «{initials}».</span>
          </div>
        </Field>
        <Field label="Navn" required><input className="adm-input" placeholder="Jens Eide" value={f.name} onChange={set("name")} /></Field>
        <Field label="Kategori">
          <select className="adm-select" value={f.category} onChange={set("category")}>
            {SUP_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Org.nr"><input className="adm-input" placeholder="918 442 117" value={f.orgnr} onChange={set("orgnr")} /></Field>
        <Field label="Status">
          <select className="adm-select" value={f.status} onChange={set("status")}>
            <option value="active">Aktiv</option><option value="paused">Pauset</option>
          </select>
        </Field>
        <Field label="Beskrivelse" full hint="Kort om leverandøren — for intern oversikt.">
          <textarea className="adm-textarea" placeholder="Lokal kjøttprodusent fra Agder med kortreist råvare …" value={f.desc} onChange={set("desc")}></textarea>
        </Field>
        <div className="adm-form-sep" style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ae-gray-100)", margin: "2px 0", paddingTop: 4, fontSize: 12, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Kontakt</div>
        <Field label="Kontaktperson"><input className="adm-input" value={f.cName} onChange={set("cName")} /></Field>
        <Field label="Rolle"><input className="adm-input" value={f.cRole} onChange={set("cRole")} /></Field>
        <Field label="Telefon"><input className="adm-input" value={f.cPhone} onChange={set("cPhone")} /></Field>
        <Field label="E-post"><input className="adm-input" value={f.cEmail} onChange={set("cEmail")} /></Field>
        <Field label="Adresse" full><input className="adm-input" placeholder="Industrivegen 4, 4790 Lillesand" value={f.address} onChange={set("address")} /></Field>
        <Field label="Nettside"><input className="adm-input" placeholder="jenseide.no" value={f.website} onChange={set("website")} /></Field>
        <div className="adm-form-sep" style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ae-gray-100)", margin: "2px 0", paddingTop: 4, fontSize: 12, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Konto</div>
        <Field label="Kontonummer"><input className="adm-input" placeholder="3000.21.44110" value={f.acNumber} onChange={set("acNumber")} /></Field>
        <Field label="Bank"><input className="adm-input" value={f.acBank} onChange={set("acBank")} /></Field>
        <Field label="Kontohaver" full><input className="adm-input" value={f.acHolder} onChange={set("acHolder")} /></Field>
      </div>
    </Modal>
  );
}
function toastNoop() {}

Object.assign(window, { Suppliers, SupplierDetail, SupplierEdit });
