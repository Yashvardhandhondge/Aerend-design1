/* Ærend Dugnad Admin — Fakturaer (invoices for accounting).
   Velg leverandør + idrettslag, last opp faktura-fil, lagre og finn igjen.
   Demo: opplastinger lagres i localStorage (kun filnavn), ingen ekte fil-lagring. */

const INV_MONTHS = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
function invFmtDate(iso) {
  if (!iso) return "—";
  const p = iso.split("-");
  if (p.length !== 3) return iso;
  return parseInt(p[2], 10) + ". " + (INV_MONTHS[parseInt(p[1], 10) - 1] || "") + " " + p[0];
}
const INV_KEY = "adm-invoices";
function invLoad() {
  try { const s = JSON.parse(localStorage.getItem(INV_KEY)); if (Array.isArray(s)) return s; } catch (e) {}
  return window.ADM.INVOICES.slice();
}
function invSave(list) { try { localStorage.setItem(INV_KEY, JSON.stringify(list)); } catch (e) {} }

const INV_STATUS = { pending: { c: "amber", t: "Til betaling" }, paid: { c: "green", t: "Betalt" }, overdue: { c: "red", t: "Forfalt" } };
function InvStatus({ s }) {
  const m = INV_STATUS[s] || { c: "gray", t: s };
  return <span className={"adm-badge adm-badge--" + m.c}><span className="ix"></span>{m.t}</span>;
}

function Invoices({ nav, toast }) {
  const [rows, setRows] = React.useState(invLoad);
  const [supF, setSupF] = React.useState("all");
  const [orgF, setOrgF] = React.useState("all");
  const [statusF, setStatusF] = React.useState("all");
  const [fromF, setFromF] = React.useState("all");
  const [monthF, setMonthF] = React.useState("all");
  const [yearF, setYearF] = React.useState("all");
  const [q, setQ] = React.useState("");
  const [upload, setUpload] = React.useState(false);
  React.useEffect(() => { invSave(rows); }, [rows]);

  const years = Array.from(new Set(rows.map((r) => (r.issued || "").slice(0, 4)).filter(Boolean))).sort().reverse();
  const inPeriod = (r) => (yearF === "all" || (r.issued || "").slice(0, 4) === yearF) && (monthF === "all" || (r.issued || "").slice(5, 7) === monthF);
  const periodActive = yearF !== "all" || monthF !== "all";

  const orgName = (id) => (window.ADM.orgById(id) || {}).name || "—";
  const teamName = (oid, tid) => tid ? ((window.ADM.teamOf(oid, tid) || {}).name || "") : "";

  const filtered = rows.filter((r) =>
    (fromF === "all" || r.from === fromF) &&
    (supF === "all" || r.supplierId === supF) &&
    (orgF === "all" || r.org === orgF) &&
    (statusF === "all" || r.status === statusF) &&
    inPeriod(r) &&
    (q === "" || (r.number + " " + (r.supplier || "") + " " + orgName(r.org) + " " + (r.camp || "")).toLowerCase().includes(q.toLowerCase()))
  );

  const sum = (list) => list.reduce((a, r) => a + r.amount, 0);
  const totalAll = sum(rows);
  const toPay = rows.filter((r) => r.status === "pending" || r.status === "overdue");
  const overdue = rows.filter((r) => r.status === "overdue");

  const addInvoice = (inv) => { setRows((r) => [inv, ...r]); setUpload(false); toast("Faktura lagret · " + inv.number); };
  const markPaid = (id) => { setRows((r) => r.map((x) => x.id === id ? { ...x, status: "paid" } : x)); toast("Faktura markert betalt"); };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Fakturaer" }]} />
      <PageHead icon="receipt" title="Fakturaer" sub="Last opp og arkiver fakturaer fra leverandører og idrettslag — full oversikt for regnskap, enkelt søkbart."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => setUpload(true)}><Icon name="plus" size={16} />Last opp faktura</button>} />

      <div className="adm-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Kpi icon="coins" label="Totalt fakturert" value={window.ADM.kr(totalAll)} delta={rows.length + " fakturaer"} />
        <Kpi icon="wallet" label="Til betaling" value={window.ADM.kr(sum(toPay))} variant="accent" delta={toPay.length + " åpne"} />
        <Kpi icon="bell" label="Forfalt" value={window.ADM.kr(sum(overdue))} delta={overdue.length + (overdue.length === 1 ? " faktura" : " fakturaer")} deltaKind={overdue.length ? "warn" : null} />
        <Kpi icon="check" label="Betalt" value={window.ADM.kr(sum(rows.filter((r) => r.status === "paid")))} variant="money" />
      </div>

      <div className="adm-tablewrap" style={{ overflowX: "auto" }}>
        <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
          <div className="adm-seg">
            {[["all", "Alle"], ["supplier", "Leverandør"], ["org", "Idrettslag"]].map(([k, l]) => (
              <button key={k} className={fromF === k ? "on" : ""} onClick={() => setFromF(k)}>{l}</button>
            ))}
          </div>
          {fromF !== "org" && <select className="adm-select" style={{ width: 190 }} value={supF} onChange={(e) => setSupF(e.target.value)}>
            <option value="all">Alle leverandører</option>
            {window.ADM.SUPPLIERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>}
          {fromF !== "supplier" && <select className="adm-select" style={{ width: 175 }} value={orgF} onChange={(e) => setOrgF(e.target.value)}>
            <option value="all">Alle idrettslag</option>
            {window.ADM.ORGS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>}
          <div className="adm-seg">
            {[["all", "Alle"], ["pending", "Til betaling"], ["overdue", "Forfalt"], ["paid", "Betalt"]].map(([k, l]) => (
              <button key={k} className={statusF === k ? "on" : ""} onClick={() => setStatusF(k)}>{l}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Icon name="calendar" size={15} style={{ color: "var(--ae-gray-500)" }} />
            <select className="adm-select" style={{ width: 150, height: 40 }} value={monthF} onChange={(e) => setMonthF(e.target.value)}>
              <option value="all">Alle måneder</option>
              {INV_MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
            </select>
            <select className="adm-select" style={{ width: 100, height: 40 }} value={yearF} onChange={(e) => setYearF(e.target.value)}>
              <option value="all">Alle år</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {periodActive && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setMonthF("all"); setYearF("all"); }}><Icon name="x" size={14} />Nullstill</button>}
          </div>
          <div className="adm-minisearch" style={{ marginLeft: "auto" }}>
            <Icon name="search" size={15} />
            <input placeholder="Søk faktura-nr, leverandør, lag…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <table className="adm-table adm-table--dense">
          <thead><tr><th style={{ whiteSpace: "nowrap" }}>Faktura</th><th style={{ whiteSpace: "nowrap" }}>Avsender</th><th style={{ whiteSpace: "nowrap" }}>Kategori</th><th style={{ whiteSpace: "nowrap" }}>Forfall</th><th className="num">Beløp</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="7"><Empty icon="receipt" title="Ingen fakturaer" body="Ingen treff på filteret. Last opp en faktura, eller juster søket." /></td></tr>
            ) : filtered.map((r) => {
              const org = window.ADM.orgById(r.org);
              const tn = teamName(r.org, r.team);
              return (
                <tr key={r.id}>
                  <td>
                    <div style={{ minWidth: 0 }}><div className="t-strong" style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>{r.number}</div><div className="t-sub t-mono" style={{ whiteSpace: "nowrap" }}>{r.id} · {invFmtDate(r.issued)}</div></div>
                  </td>
                  <td>
                    {r.from === "org"
                      ? (org ? <div className="adm-cellflex"><Crest org={org} size={26} radius="30%" /><div style={{ minWidth: 0 }}><div style={{ fontSize: 13, whiteSpace: "nowrap" }}>{org.name}</div><div className="t-sub" style={{ whiteSpace: "nowrap" }}>{tn || "Hele klubben"} · Idrettslag</div></div></div> : <span className="adm-muted">—</span>)
                      : <div className="adm-cellflex"><span style={{ width: 26, height: 26, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,138,26,.14)", color: "var(--ae-warning)" }}><Icon name="box" size={14} /></span><div style={{ minWidth: 0 }}><div style={{ fontSize: 13, whiteSpace: "nowrap" }}>{r.supplier}</div><div className="t-sub" style={{ whiteSpace: "nowrap" }}>{r.camp ? r.camp : "Leverandør"}</div></div></div>}
                  </td>
                  <td className="adm-muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{r.category}</td>
                  <td className="adm-muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{invFmtDate(r.due)}</td>
                  <td className="num t-num" style={{ whiteSpace: "nowrap" }}>{window.ADM.kr(r.amount)}</td>
                  <td><InvStatus s={r.status} /></td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="adm-iconbtn" title={r.file} onClick={() => toast("Åpner " + r.file)}><Icon name="receipt" size={15} /></button>
                    <button className="adm-iconbtn" title="Last ned" onClick={() => toast("Laster ned " + r.file)}><Icon name="download" size={15} /></button>
                    {r.status !== "paid" && <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: 6 }} onClick={() => markPaid(r.id)}>Marker betalt</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {upload && <InvoiceUpload onClose={() => setUpload(false)} onSave={addInvoice} />}
    </div>
  );
}

/* Last opp faktura — velg leverandør + idrettslag (+ lag), fil og detaljer */
function InvoiceUpload({ onClose, onSave }) {
  const [f, setF] = React.useState({ from: "supplier", supplierId: "", org: "", team: "", number: "", category: "Varekost", issued: "", due: "", amount: "", note: "", file: "" });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const fileRef = React.useRef(null);
  const teams = f.org ? window.ADM.teamsOf(f.org) : [];

  const onFile = (e) => { const file = e.target.files && e.target.files[0]; if (file) setF((s) => ({ ...s, file: file.name })); };
  const valid = f.number && f.amount && (f.from === "supplier" ? f.supplierId : f.org);

  const save = () => {
    const sup = window.ADM.SUPPLIERS.find((s) => s.id === f.supplierId) || {};
    onSave({
      id: "F-" + Math.floor(2050 + Math.random() * 900),
      number: f.number, from: f.from,
      supplier: f.from === "supplier" ? sup.name : null,
      supplierId: f.from === "supplier" ? f.supplierId : null,
      org: f.from === "org" ? f.org : null,
      team: f.from === "org" ? (f.team || null) : null,
      camp: null,
      issued: f.issued || new Date().toISOString().slice(0, 10),
      due: f.due || "", amount: parseInt(f.amount, 10) || 0,
      category: f.category, status: "pending",
      file: f.file || (f.number + ".pdf"), note: f.note,
    });
  };

  return (
    <Modal title="Last opp faktura" icon="receipt" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button>
        <button className={"adm-btn adm-btn--primary" + (valid ? "" : " is-disabled")} onClick={() => valid && save()}><Icon name="check" size={16} />Lagre faktura</button></>}>
      <div className="adm-form-grid">
        <Field label="Faktura fra" full hint="En faktura er enten fra en leverandør eller fra et idrettslag — aldri begge.">
          <div className="adm-seg">
            {[["supplier", "Leverandør"], ["org", "Idrettslag"]].map(([k, l]) => (
              <button key={k} className={f.from === k ? "on" : ""} onClick={() => setF((s) => ({ ...s, from: k, supplierId: "", org: "", team: "" }))}>{l}</button>
            ))}
          </div>
        </Field>
        {f.from === "supplier"
          ? <Field label="Leverandør" required>
              <select className="adm-select" value={f.supplierId} onChange={set("supplierId")}>
                <option value="">Velg leverandør…</option>
                {window.ADM.SUPPLIERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
          : <>
              <Field label="Idrettslag" required>
                <select className="adm-select" value={f.org} onChange={(e) => setF((s) => ({ ...s, org: e.target.value, team: "" }))}>
                  <option value="">Velg idrettslag…</option>
                  {window.ADM.ORGS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </Field>
              <Field label="Lag" hint="Valgfritt — la stå tom for hele klubben.">
                <select className="adm-select" value={f.team} onChange={set("team")} disabled={!f.org}>
                  <option value="">Hele klubben</option>
                  {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
            </>}
        <Field label="Faktura-nr" required><input className="adm-input" placeholder="JE-10293" value={f.number} onChange={set("number")} /></Field>
        <Field label="Kategori">
          <select className="adm-select" value={f.category} onChange={set("category")}>
            {["Varekost", "Lisens/avgift", "Frakt", "Tjenester", "Annet"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Beløp (kr)" required><input className="adm-input" type="number" placeholder="0" value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Fakturadato"><input className="adm-input" type="date" value={f.issued} onChange={set("issued")} /></Field>
        <Field label="Forfallsdato"><input className="adm-input" type="date" value={f.due} onChange={set("due")} /></Field>
        <Field label="Fakturafil" full hint="PDF, PNG eller JPG.">
          <div className="adm-filerow">
            <button className="adm-btn adm-btn--ghost" onClick={() => fileRef.current && fileRef.current.click()}><Icon name="download" size={15} />Velg fil</button>
            <span className={"adm-filename" + (f.file ? " has" : "")}>{f.file || "Ingen fil valgt"}</span>
            <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={onFile} />
          </div>
        </Field>
        <Field label="Notat" full><textarea className="adm-textarea" placeholder="Internt notat for regnskap…" value={f.note} onChange={set("note")}></textarea></Field>
      </div>
    </Modal>
  );
}

Object.assign(window, { Invoices, InvoiceUpload });
