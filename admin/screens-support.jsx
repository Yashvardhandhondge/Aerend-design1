/* Ærend — Support-kø, refusjoner/hovedbok, modereringskø, Agent F/G-kontroller (kommersiell del).
   Leser bare window.SUP. Alle handlinger er «server»-kall med 422-koder. Glød (oransje) kun på «Godkjenn». */

const SX = () => window.SUP;
const useSupTick = () => { const [, set] = React.useState(0); return () => set((n) => n + 1); };
const SBadge = ({ map, k }) => { const v = (map || {})[k] || [k, "gray"]; return <Badge color={v[1]} label={v[0]} />; };
const Sla = ({ due, small }) => { const s = SX(); const tone = s.slaTone(due); return <span className={"adm-badge adm-badge--" + (tone === "warn" ? "red" : tone === "accent" ? "amber" : "gray")} style={{ fontVariantNumeric: "tabular-nums", fontSize: small ? 11 : 12 }}><Icon name="clock" size={11} />{s.slaText(due)}</span>; };
const Chip = ({ on, onClick, children }) => <button className={"adm-geo-chip" + (on ? " on" : "")} onClick={onClick}>{children}</button>;
const Err422 = ({ r }) => r && !r.ok ? <div className="adm-card adm-card--pad" style={{ borderLeft: "4px solid #B9441A", background: "#FBF3EF" }}><div style={{ fontWeight: 800 }}>422 · {r.code}</div>{r.text && <div className="t-sub" style={{ marginTop: 3, fontSize: 13 }}>{r.text}</div>}</div> : null;
const KV = ({ rows }) => <div className="adm-geo-kv" style={{ marginTop: 0 }}>{rows.filter((r) => r[1] != null && r[1] !== "").map(([k, v]) => <React.Fragment key={k}><span>{k}</span><b>{v}</b></React.Fragment>)}</div>;
const Draft = ({ who, text, editable, onChange }) => text == null ? null : <div style={{ marginTop: 8 }}><div className="adm-label" style={{ marginBottom: 4 }}>{who}</div>{editable ? <textarea className="adm-input" rows={3} value={text} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", resize: "vertical" }} /> : <div className="adm-geo-msg" style={{ marginTop: 0 }}><span className="who">Ærend</span><span>{text}</span></div>}</div>;

/* ---------- SAKSLISTE ---------- */
function SupportList({ onOpen, compact }) {
  const s = SX();
  const [f, setF] = React.useState({ type: "all", source: "all", fault: "all", status: "queue", amount: "all" });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const rows = s.CASES.filter((c) => (f.type === "all" || c.type === f.type) && (f.source === "all" || c.source === f.source) && (f.fault === "all" || c.fault === f.fault) && (f.status === "all" || (f.status === "queue" ? ["open", "proposed", "reopened", "escalated"].includes(c.status) : c.status === f.status)) && (f.amount === "all" || (f.amount === "0" ? !c.amount : f.amount === "lt150" ? c.amount > 0 && c.amount < 150 : c.amount >= 150)));
  const Sel = ({ k, map, all }) => <select className="adm-select" style={{ width: "auto", minWidth: 130 }} value={f[k]} onChange={(e) => set(k, e.target.value)}><option value="all">{all}</option>{Object.entries(map).map(([id, v]) => <option key={id} value={id}>{Array.isArray(v) ? v[0] : v}</option>)}</select>;
  return (
    <div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        {[["queue", "I kø"], ["executed", "Utført"], ["closed", "Lukket"], ["all", "Alle"]].map(([k, t]) => <Chip key={k} on={f.status === k} onClick={() => set("status", k)}>{t}{k === "queue" ? " · " + s.CASES.filter((c) => ["open", "proposed", "reopened", "escalated"].includes(c.status)).length : ""}</Chip>)}
        <span style={{ flex: 1 }}></span>
        {!compact && <React.Fragment><Sel k="type" map={s.TYPE} all="Alle typer" /><Sel k="source" map={s.SOURCE} all="Alle kilder" /><Sel k="fault" map={s.FAULT} all="Alle skyldparter" /><select className="adm-select" style={{ width: "auto" }} value={f.amount} onChange={(e) => set("amount", e.target.value)}><option value="all">Alle beløp</option><option value="0">Uten beløp</option><option value="lt150">Under 150 kr</option><option value="ge150">150 kr og over</option></select></React.Fragment>}
      </div>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Sak</th><th>Type</th><th>Ordre</th><th>Kilde</th><th>Skyldpart</th><th>Forslag</th><th className="num">Beløp</th><th>Status</th><th>SLA</th></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id} className="is-click" onClick={() => onOpen(c.id)}>
            <td><span className="t-mono t-strong">{c.id}</span>{c.fraud && <span className="adm-badge adm-badge--red" style={{ marginLeft: 6, fontSize: 10.5 }}>Svindelsignal</span>}{c.edited && <span className="adm-badge adm-badge--gray" style={{ marginLeft: 6, fontSize: 10.5 }}>Endret</span>}</td>
            <td style={{ fontWeight: 700 }}>{s.TYPE[c.type]}</td>
            <td><span className="t-mono">{c.orderId}</span><div className="t-sub">{c.customer} · {c.partner}</div></td>
            <td className="adm-muted">{s.SOURCE[c.source]}</td>
            <td className="adm-muted">{s.FAULT[c.fault]}</td>
            <td className="adm-muted" style={{ fontSize: 13 }}>{c.proposal ? s.KIND[c.proposal.kind] + (c.proposal.costParty ? " · " + s.FAULT[c.proposal.costParty] + " bærer" : "") : "Samler bevis …"}</td>
            <td className="num t-money">{c.amount ? s.kr(c.amount) : "—"}</td>
            <td><SBadge map={s.STATUS} k={c.status} /></td>
            <td>{["open", "proposed", "reopened", "escalated"].includes(c.status) ? <Sla due={c.slaDue} small /> : <span className="t-sub">{c.decided || "—"}</span>}</td>
          </tr>)}</tbody>
        </table>
        {rows.length === 0 && <div style={{ padding: 20 }}><Empty icon="check" title="Ingen saker her" /></div>}
      </div>
    </div>
  );
}

/* ---------- SAKSKORT ---------- */
function SupportCase({ id, onBack, nav, toast }) {
  const s = SX(), tick = useSupTick(); const c = s.caseById(id);
  const [edit, setEdit] = React.useState(null); const [rejecting, setRejecting] = React.useState(false); const [why, setWhy] = React.useState(""); const [err, setErr] = React.useState(null); const [confirm, setConfirm] = React.useState(false);
  const pending = ["proposed", "reopened", "escalated", "open"].includes(c.status);
  const p = edit || c.proposal;
  const doApprove = () => { const r = s.approve(c.id, "Super Admin", edit); setConfirm(false); if (!r.ok) { setErr(r); tick(); return; } setErr(null); setEdit(null); toast((edit ? "Endret og godkjent" : "Godkjent") + " · " + c.id + (c.refund ? " · " + s.PROVIDER[c.refund.provider] + " " + s.REFUND_STATUS[c.refund.status][0].toLowerCase() : "")); tick(); };
  const E = c.evidence || {};
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onBack}><Icon name="chevLeft" size={14} />Supportkø</button><span className="t-mono t-sub">{c.id}</span><span className="adm-badge adm-badge--gray">{s.TYPE[c.type]}</span><span className="adm-badge adm-badge--gray">Kilde: {s.SOURCE[c.source]}</span><SBadge map={s.STATUS} k={c.status} />{c.fraud && <span className="adm-badge adm-badge--red">Svindelsignal · alltid menneske</span>}<span style={{ flex: 1 }}></span>{pending && <Sla due={c.slaDue} />}</div>
      <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-0.01em" }}>{c.orderId} · {c.customer} · {c.partner}</div>
      <div className="t-sub" style={{ marginTop: 4, marginBottom: 14, fontSize: 13.5, lineHeight: 1.5 }}>«{c.text}» · opprettet {c.created}{c.courier && c.courier !== "—" ? " · bud " + c.courier : ""}</div>
      <div className="adm-sup-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 8 }}>Ordretidslinje</div>
            {c.timeline.map((e, i) => <div key={i} className="adm-liste-row" style={{ alignItems: "flex-start", padding: "8px 0" }}><span className="t-mono t-sub" style={{ minWidth: 88, fontSize: 11.5 }}>{e.at}</span><span className={"adm-badge adm-badge--" + ({ intake: "amber", evidence: "gray", agent: "gray", auto: "green", decision: "green", system: "gray" }[e.kind] || "gray")} style={{ minWidth: 96, justifyContent: "center", fontSize: 10.5 }}>{{ intake: "Inntak", evidence: "Bevis", agent: "Ærend AI", auto: "Auto", decision: "Avgjørelse", system: "Hendelse" }[e.kind] || "Hendelse"}</span><span style={{ fontSize: 13.5, fontWeight: 600, flex: 1, lineHeight: 1.4 }}>{e.what}<span className="t-sub"> · {e.who}</span></span></div>)}
          </div>
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 10 }}>Bevispanel · deterministiske verktøy</div>
            <div className="adm-geo-hgrid" style={{ gridTemplateColumns: "repeat(2, minmax(0,1fr))" }}>
              {[["Hentesjekkliste", E.checklist], ["PIN-overlevering", E.pin], ["Budets posisjon under levering", E.presence], ["Klargjøringstid mot lovet", E.prep], ["Betalingsstatus", E.payment], ["Kundens sakshistorikk", E.history], ["Partnerens sakstakt", E.partnerRate], ["Budets sakstakt", E.courierRate]].map(([l, v]) => <div key={l} className="adm-geo-health"><div className="l">{l}</div><div className="s" style={{ fontSize: 12.5, color: /flagg|FEIL|mangler|410 m|ikke fanget/i.test(v || "") ? "#B9441A" : undefined, fontWeight: 700 }}>{v || "—"}</div></div>)}
            </div>
          </div>
          {s.LEDGER[c.orderId] && <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 6 }}>Hovedbok · {c.orderId}</div><LedgerTable orderId={c.orderId} /></div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Err422 r={err} />
          <div className="adm-card adm-card--pad">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="adm-head-ic" style={{ width: 36, height: 36 }}><Icon name="sparkle" size={16} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Forslag fra Ærend AI</div><div className="t-sub">Agent F · katalog §2.3 · tillit: {p ? p.confidence : "—"}</div></div></div>
            {!p && <div className="t-sub" style={{ marginTop: 10, lineHeight: 1.5 }}>Agenten samler fortsatt bevis. Forslag ventes innen {s.CONFIG.proposalMinutes} min fra inntak. Du kan avgjøre manuelt under.</div>}
            {p && <div style={{ marginTop: 12 }}>
              {edit ? <div style={{ display: "grid", gap: 10 }}>
                <Field label="Løsning"><select className="adm-select" value={p.kind} onChange={(e) => setEdit({ ...p, kind: e.target.value, amount: e.target.value === "reply" || e.target.value === "escalate" ? 0 : p.amount })}>{Object.entries(s.KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Beløp (kr)"><input className="adm-input" type="number" min="0" value={p.amount} onChange={(e) => setEdit({ ...p, amount: Number(e.target.value) })} disabled={p.kind === "reply" || p.kind === "escalate"} /></Field>
                  <Field label="Bærer kostnaden"><select className="adm-select" value={p.costParty || ""} onChange={(e) => setEdit({ ...p, costParty: e.target.value || null })}><option value="">—</option><option value="partner">Partner (justering)</option><option value="aerend">Ærend</option></select></Field>
                </div>
              </div> : <KV rows={[["Løsning", s.KIND[p.kind]], ["Beløp", p.amount ? s.kr(p.amount) : "—"], ["Bærer kostnaden", p.costParty ? s.FAULT[p.costParty] + (p.costParty === "partner" ? " · justering på neste oppgjør · bestrid innen " + s.CONFIG.disputeWindowHours + " t" : "") : "—"], ["Operasjon", p.amount ? (c.captured ? s.OP.refund + " (" + s.PROVIDER[c.provider] + ")" : s.OP.cancel + " · ikke fanget") : "—"], ["Begrunnelse", p.why]]} />}
              <Draft who="Utkast til kundesvar" text={p.reply} editable={!!edit} onChange={(v) => setEdit({ ...p, reply: v })} />
              <Draft who="Melding til partner" text={p.partnerMsg} editable={!!edit} onChange={(v) => setEdit({ ...p, partnerMsg: v })} />
              <Draft who="Melding til bud" text={p.courierMsg} editable={!!edit} onChange={(v) => setEdit({ ...p, courierMsg: v })} />
            </div>}
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <button className="adm-btn adm-btn--glow" disabled={!pending || !p} onClick={() => setConfirm(true)}><Icon name="check" size={15} />Godkjenn</button>
              {edit ? <button className="adm-btn adm-btn--ghost" onClick={() => setEdit(null)}>Avbryt endring</button> : <button className="adm-btn adm-btn--soft" disabled={!pending} onClick={() => setEdit({ ...(p || { kind: "reply", amount: 0, costParty: null, reply: "", why: "Manuell" }) })}><Icon name="edit" size={15} />Endre</button>}
              <button className="adm-btn adm-btn--ghost" disabled={!pending} onClick={() => setRejecting(true)}><Icon name="x" size={15} />Avvis</button>
            </div>
            {!pending && <div className="t-sub" style={{ marginTop: 10 }}>{s.STATUS[c.status][0]} {c.decided} av {c.decidedBy}{c.why ? " · " + c.why : ""}</div>}
            {c.status === "escalated" && <div className="t-sub" style={{ marginTop: 10, lineHeight: 1.5 }}>Eskalert: agenten utfører ingenting. Et menneske må velge løsning under «Endre» eller avvise.</div>}
          </div>
          <RefundCard c={c} toast={toast} tick={tick} />
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 6 }}>Kunden ser</div>
            <div className="adm-geo-msg" style={{ marginTop: 0 }}><span className="who">Ordre</span><span>{c.status === "executed" || c.status === "closed" ? (c.amount ? "Løst · " + s.kr(c.amount) + " refundert" : "Løst · svar fra Ærend") : "Vi ser på det · svar innen " + s.CONFIG.decisionMinutes + " min"}</span></div>
            <div className="t-sub" style={{ marginTop: 6 }}>Avsender i kundeappen er alltid «Ærend». Ingen agentmerking.</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>{c.courierId && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.openCourier(c.courierId)}>Åpne bud</button>}<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-orders")}>Åpne ordre</button></div>
        </div>
      </div>
      {confirm && <Modal title="Godkjenn forslaget?" icon="check" onClose={() => setConfirm(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setConfirm(false)}>Avbryt</button><button className="adm-btn adm-btn--glow" onClick={doApprove}>Bekreft{p && p.amount ? " · " + s.kr(p.amount) : ""}</button></React.Fragment>}>
        <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{s.KIND[p.kind]}{p.amount ? " · " + s.kr(p.amount) : ""}</div>
        <div className="t-sub" style={{ lineHeight: 1.6, fontSize: 13 }}>{p.amount ? (c.captured ? "Refusjonstjenesten sender " + s.OP.refund.toLowerCase() + " til " + s.PROVIDER[c.provider] + " med idempotensnøkkel " + c.id + ":" + p.amount + ":1. " : "Betalingen er ikke fanget — autorisasjonen kanselleres. ") : ""}{p.costParty === "partner" ? "Partneren får en justering og kan bestride innen " + s.CONFIG.disputeWindowHours + " timer. " : ""}{p.reply ? "Kunden får svaret med én gang." : ""}</div>
      </Modal>}
      {rejecting && <Modal title="Avvis forslaget" icon="x" onClose={() => setRejecting(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setRejecting(false)}>Avbryt</button><button className="adm-btn adm-btn--dark" disabled={!why.trim()} onClick={() => { s.reject(c.id, "Super Admin", why.trim()); setRejecting(false); toast("Avvist · " + c.id); tick(); }}>Avvis og lukk</button></React.Fragment>}>
        <Field label="Årsak (logges, kunden får eget svar)"><input className="adm-input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="f.eks. Bevisene støtter ikke kravet" /></Field>
      </Modal>}
    </div>
  );
}

function RefundCard({ c, toast, tick }) {
  const s = SX(); const r = c.refund; const [err, setErr] = React.useState(null);
  return (
    <div className="adm-card adm-card--pad">
      <div className="adm-label" style={{ marginBottom: 8 }}>Refusjon</div>
      {!r && <div className="t-sub">Ingen pengeflytting ennå. {c.captured ? "Betalingen er fanget (" + s.PROVIDER[c.provider] + ")." : "Betalingen er bare autorisert — kansellering, ikke refusjon."}</div>}
      {r && <React.Fragment>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}><SBadge map={s.REFUND_STATUS} k={r.status} /><span className="adm-badge adm-badge--gray">{s.PROVIDER[r.provider]}</span><span className="adm-badge adm-badge--gray">{s.OP[r.operation]}</span></div>
        <KV rows={[["Beløp", s.kr(r.amount)], ["Referanse", r.ref], ["Idempotensnøkkel", r.idem], ["Tid", r.at], ["Kunden får", r.status === "succeeded" || r.status === "submitted" ? (r.operation === "cancel" ? "Reservasjonen oppheves" : s.CONFIG.refundEta[r.provider]) : "—"]]} />
        {r.status === "failed" && <div style={{ marginTop: 10, borderRadius: 12, background: "#F7F5F1", padding: "10px 12px" }}><div style={{ fontWeight: 800, fontSize: 13 }}>Leverandøren svarte med feil</div><div className="t-sub" style={{ fontSize: 12.5, lineHeight: 1.5, marginTop: 2 }}>{r.error}</div><div style={{ display: "flex", gap: 8, marginTop: 10 }}><button className="adm-btn adm-btn--dark adm-btn--sm" onClick={() => { const x = s.retryRefund(c.id, "Super Admin"); if (!x.ok) { setErr(x); return; } toast("Refusjon sendt på nytt · " + s.PROVIDER[r.provider]); tick(); }}>Prøv igjen</button><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { s.escalate(c.id, "Super Admin"); toast("Eskalert til økonomi"); tick(); }}>Eskaler</button></div></div>}
      </React.Fragment>}
      <Err422 r={err} />
    </div>
  );
}

function LedgerTable({ orderId }) {
  const s = SX(); const led = (s.LEDGER[orderId] || []).filter((l) => l.dir);
  return <table className="adm-table" style={{ marginTop: 6 }}><thead><tr><th>Tid</th><th>Part</th><th>Retning</th><th>Hva</th><th>Referanse</th><th className="num">Beløp</th></tr></thead><tbody>{led.map((l, i) => <tr key={i}><td className="t-mono adm-muted" style={{ fontSize: 12 }}>{l.at}</td><td>{s.PARTY[l.party]}</td><td><SBadge map={s.DIR} k={l.dir} /></td><td className="adm-muted" style={{ fontSize: 13 }}>{l.what}</td><td className="t-mono adm-muted" style={{ fontSize: 12 }}>{l.ref}</td><td className="num t-money">{s.kr(l.amount)}</td></tr>)}</tbody></table>;
}

/* ---------- REFUSJONER OG HOVEDBOK ---------- */
function RefundsPanel({ onOpen, toast }) {
  const s = SX(), tick = useSupTick();
  const [order, setOrder] = React.useState("Æ-40H"); const [amt, setAmt] = React.useState(""); const [reason, setReason] = React.useState(""); const [err, setErr] = React.useState(null);
  const refunds = s.CASES.filter((c) => c.refund).map((c) => ({ c, r: c.refund }));
  const orders = Object.keys(s.LEDGER).filter((k) => k !== "__n");
  return (
    <div className="adm-sup-layout two">
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-tablewrap">
          <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Alle refusjoner og kanselleringer · tilstand fra refusjonstjenesten</span></div>
          <table className="adm-table"><thead><tr><th>Refusjon</th><th>Sak · ordre</th><th>Leverandør</th><th>Operasjon</th><th className="num">Beløp</th><th>Referanse</th><th>Status</th></tr></thead>
            <tbody>{refunds.map(({ c, r }) => <tr key={r.id} className="is-click" onClick={() => onOpen(c.id)}><td className="t-mono t-strong">{r.id}</td><td><span className="t-mono">{c.id}</span><div className="t-sub">{c.orderId} · {c.customer}</div></td><td>{s.PROVIDER[r.provider]}</td><td className="adm-muted">{s.OP[r.operation]}</td><td className="num t-money">{s.kr(r.amount)}</td><td className="t-mono adm-muted" style={{ fontSize: 12 }}>{r.ref}</td><td><SBadge map={s.REFUND_STATUS} k={r.status} />{r.status === "failed" && <div className="t-sub" style={{ marginTop: 3 }}>Prøv igjen / Eskaler i saken</div>}</td></tr>)}</tbody></table>
        </div>
        <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}><div className="adm-label" style={{ flex: 1 }}>Hovedbok per ordre</div><select className="adm-select" style={{ width: "auto" }} value={order} onChange={(e) => setOrder(e.target.value)}>{orders.map((o) => <option key={o} value={o}>{o}</option>)}</select></div>
          <LedgerTable orderId={order} />
          <div className="t-sub" style={{ marginTop: 8 }}>Oppgjør leser hovedboken. Ingenting regnes to ganger.</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-card adm-card--pad">
          <div style={{ fontWeight: 800 }}>Manuell refusjon fra ordren</div>
          <div className="t-sub" style={{ marginBottom: 10, lineHeight: 1.5 }}>Samme rekkverk og logg som agentens forslag: idempotensnøkkel, hovedbokslinje, aldri over fanget beløp, aldri på ufanget betaling.</div>
          <div style={{ display: "grid", gap: 10 }}>
            <Field label="Ordre"><select className="adm-select" value={order} onChange={(e) => setOrder(e.target.value)}>{orders.map((o) => <option key={o} value={o}>{o}</option>)}</select></Field>
            <Field label="Beløp (kr)"><input className="adm-input" type="number" min="1" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="f.eks. 49" /></Field>
            <Field label="Årsak (logges)"><input className="adm-input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="f.eks. Kunden ringte, kald mat, avtalt 49 kr" /></Field>
            <Err422 r={err} />
            <button className="adm-btn adm-btn--dark" onClick={() => { const r = s.manualRefund(order, Number(amt), "Super Admin", reason.trim()); if (!r.ok) { setErr(r); return; } setErr(null); setAmt(""); setReason(""); toast("Refusjon sendt · " + r.caseId); tick(); }}>Send refusjon</button>
            <div className="t-sub">Test 422: velg AE-3190 (ikke fanget), eller et beløp over fanget sum.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- PARTNERJUSTERINGER ---------- */
function AdjustmentsPanel({ onOpen, toast, nav }) {
  const s = SX(), tick = useSupTick(); const [f, setF] = React.useState("all");
  const rows = s.ADJUSTMENTS.filter((a) => f === "all" || a.status === f);
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{[["all", "Alle"], ["proposed", "Foreslått"], ["disputed", "Bestridt"], ["applied", "Anvendt"]].map(([k, t]) => <Chip key={k} on={f === k} onClick={() => setF(k)}>{t}{k !== "all" ? " · " + s.ADJUSTMENTS.filter((a) => a.status === k).length : ""}</Chip>)}</div>
      <div className="adm-tablewrap">
        <div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>Partnerbårne beløp blir linjer på neste oppgjør. En bestridelse fryser linjen til et menneske har avgjort.</span></div>
        <table className="adm-table"><thead><tr><th>Justering</th><th>Partner</th><th>Ordre · sak</th><th className="num">Beløp</th><th>Oppgjør</th><th>Bestridelsesvindu</th><th>Status</th><th></th></tr></thead>
          <tbody>{rows.map((a) => <tr key={a.id}><td className="t-mono t-strong">{a.id}</td><td className="t-strong" style={{ color: "inherit" }}>{a.partner}</td><td><span className="t-mono">{a.orderId}</span> · <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ padding: "2px 8px" }} onClick={() => onOpen(a.caseId)}>{a.caseId}</button></td><td className="num t-money">{s.kr(a.amount)}</td><td className="adm-muted">{a.settlement}</td><td>{a.status === "proposed" ? <Sla due={a.disputeUntil} small /> : a.disputeExpired ? <span className="t-sub">Fristen passert (422 for partner)</span> : a.status === "disputed" ? <span className="t-sub">Bestridt {a.disputedAt}</span> : <span className="t-sub">—</span>}</td><td><SBadge map={s.ADJ_STATUS} k={a.status} />{a.note && <div className="t-sub" style={{ marginTop: 3 }}>{a.note}</div>}</td>
            <td>{a.status === "disputed" && <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => { s.decideDispute(a.id, "Super Admin", false); toast("Bestridelse tatt til følge · " + a.id); tick(); }}>Ta til følge</button><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { s.decideDispute(a.id, "Super Admin", true); toast("Justeringen står · " + a.id); tick(); }}>Avvis bestridelse</button></div>}</td></tr>)}
            {rows.map((a) => a.status === "disputed" && a.disputeNote ? <tr key={a.id + "n"}><td colSpan={8} style={{ paddingTop: 0 }}><div className="adm-geo-msg" style={{ marginTop: 0 }}><span className="who">Partner</span><span>«{a.disputeNote}»</span></div></td></tr> : null)}
          </tbody></table>
      </div>
    </div>
  );
}

/* ---------- MØNSTRE (kun flagg) ---------- */
function PatternsPanel({ nav }) {
  const s = SX();
  const Spark = ({ t }) => <span style={{ display: "inline-flex", gap: 2, alignItems: "flex-end", height: 18 }}>{t.map((v, i) => <i key={i} style={{ width: 6, height: 4 + v * 6, background: v ? "#B9441A" : "#D8D3CA", borderRadius: 1.5, display: "block" }}></i>)}</span>;
  const Tbl = ({ rows, who, open }) => <div className="adm-tablewrap"><div className="adm-tabletop"><span style={{ fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{who} · sakshyppighet siste 6 uker. Flagg, aldri handling: ingen knapp her deaktiverer eller begrenser noen.</span></div><table className="adm-table"><thead><tr><th>{who}</th><th className="num">Saker 30 d</th><th className="num">Per 100 ordre</th><th>Trend</th><th>Flagg</th><th></th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td className="t-strong" style={{ color: "inherit" }}>{r.name}</td><td className="num t-num">{r.cases30}</td><td className="num t-num">{r.per100.toString().replace(".", ",")}</td><td><Spark t={r.trend} /></td><td>{r.flag ? <span className="adm-badge adm-badge--amber"><span className="ix"></span>Til gjennomgang{r.note ? " · " + r.note : ""}</span> : <span className="t-sub">—</span>}</td><td><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => open(r.id)}>Åpne</button></td></tr>)}</tbody></table></div>;
  return <div style={{ display: "grid", gap: 16 }}><Tbl rows={s.PATTERNS.couriers} who="Bud" open={(id) => nav.openCourier(id)} /><Tbl rows={s.PATTERNS.partners} who="Partnere" open={() => nav.go("c-partners")} /></div>;
}

/* ---------- DEVELOPER APPENDIX (EN) ---------- */
function SupportAppendix() {
  const Row = ({ a, b }) => <div className="adm-geo-devrow"><span>{a}</span><span>{b}</span></div>;
  const H = ({ t }) => <div style={{ fontWeight: 800, fontSize: 14, margin: "16px 0 6px" }}>{t}</div>;
  const s = SX();
  return (
    <div className="adm-card adm-card--pad" style={{ maxWidth: 1040 }}>
      <div style={{ fontWeight: 800, fontSize: 18 }}>Developer appendix · Support System v1.0 + Support & Exceptions / Refunds / Feed Screening v1.0</div>
      <div className="t-sub">Screen → spec section → data model. Panel never computes amounts, deadlines or outcomes; every action is a request to the support/refund/feed services. Full appendix also lives in <span className="t-mono">docs/support-refunds-feed-dev-appendix.md</span>.</div>
      <H t="Support System — screens ↔ spec ↔ data" />
      <Row a="Support → Samtaler (inbox: queues Kunde/Partner/Bud/Haster, SLA, hours, claim)" b="SS §5.2, §7 · conversation (party_type, party_id, order_id?, case_id?, state ai|human|closed, queue, assignee, language, opened_by, sla_due_at, csat), support_hours" />
      <Row a="Samtalevisning (thread with user/assistant/human/system markers, KB refs, case panel, order timeline, profile)" b="SS §2.1, §4.3 transparency, §5.2 · message (sender_type, text, cards_json, translated_text?, kb_refs), escalation" />
      <Row a="Ta over / Gi tilbake / Kopilot / interne notater / ferdigsvar" b="SS §5.2, §7 · conversation.state + assignee, message(system), canned_response (kb_ref). Copilot output is never sent automatically." />
      <Row a="Haster-kø (red, on-call, phone, incident thread, no copilot)" b="SS §5.3 · on_call, conversation.queue = haster; assistant stopped" />
      <Row a="Kunnskapsbase (articles, versions, audience, effective date, preview as cited) + Hull-kø" b="SS §3, §7 · kb_article, kb_version, kb_gap (question, conversation_id, draft_article_id, status)" />
      <Row a="Kvalitet (CSAT, deflection, escalation by trigger, time to human, resolution, reopen, grounding audit, switches)" b="SS §7 · transcript_audit (grounding_issues, reviewer), agent_config (assistant per queue + global)" />
      <H t="Support System — backend interactions (422 codes)" />
      <Row a="POST /conversations/:id/messages {text}" b="422 TEXT_REQUIRED, CONVERSATION_CLOSED, NOT_ASSIGNED (human must take over first)" />
      <Row a="POST /conversations/:id/takeover" b="422 ALREADY_HUMAN, CONVERSATION_CLOSED · appends system «{Name} fra Ærend tok over»" />
      <Row a="POST /conversations/:id/handback {instruction?}" b="422 NOT_HUMAN · assistant resumes in same thread" />
      <Row a="POST /conversations/:id/escalate {trigger}" b="422 ALREADY_HUMAN · returns queue position + honest wait; safety → queue haster" />
      <Row a="POST /conversations/:id/claim · /close · /merge" b="422 ALREADY_ASSIGNED" />
      <Row a="POST /kb/gaps/:id/approve {body?} · /reject" b="Publishes kb_article v1; gap closed. Never automatic." />
      <Row a="POST /support/guest/verify {order_id, code}" b="422 ORDER_NOT_FOUND, INVALID_CODE — no order detail before success" />
      <Row a="Response contract (§4.3, enforced in code)" b="Outcome claims validated against ledger/case state; amounts only from resolution objects; first AI message labelled; loop guard 2 → offer human, 3 → escalate" />
      <H t="Support System — deliberately not built" />
      <Row a="Automatic sending of copilot suggestions" b="Copilot fills the reply field only; the human presses Send." />
      <Row a="AI in the Haster queue" b="Urgent lane shows on-call + phone; assistant stopped; no copilot panel." />
      <Row a="Warnings, scores or account status for couriers in support" b="Profile shows history as flags only (Support → Mønstre); nothing in the courier app." />
      <Row a="Hidden or conditional «Snakk med et menneske»" b="Fixed button under the input in every AI conversation in all three apps." />
      <H t="Support & Exceptions — screens ↔ spec ↔ data" />
      <Row a="Support → Saker (queue + case card)" b="§2.1–2.4 · support_case (type, source, order_id, reporter, severity, fault_party, status, sla_due_at), case_event (timeline), resolution (kind, amount, cost_party, proposed_by, decided_by), evidence tools §2.2 step 2" />
      <Row a="Support → Refusjoner og hovedbok" b="§3.1–3.2 · refund (provider, operation, amount, idempotency_key, provider_ref, status, error), ledger_entry (order_id, case_id, party, amount, direction, provider_ref)" />
      <Row a="Support → Justeringer" b="§3.2 settlement adjustments · settlement_adjustment (partner_id, order_id, case_id, amount, status proposed/disputed/applied, settlement_id). Dispute freezes line." />
      <Row a="Support → Mønstre" b="§2.3 «Courier-caused loss» + governing rule 2 · aggregated case rates; flag only, no action endpoints exist." />
      <Row a="Moderering (feed queue)" b="§4.1–4.4 · feed_post.status (pending_review/held/rejected/published), screening_result (checks_json, outcome, reasons_no, decided_by)" />
      <Row a="Ærend AI → Agent F / Agent G / Styring" b="§3.3 guardrails, §5 governance · agent_config (caps, daily limits, evidence rule, feed SLAs, post limits, global no-money switch), audit samples" />
      <Row a="Ordrer → sak/refusjon column" b="§2.4, §3.2 · support_case + refund per order_id" />
      <H t="Interactions that call the backend (server-authoritative; 422 business codes)" />
      <Row a="POST /support/cases/:id/approve {resolution?}" b="Executes via refund service / adjustments / re-dispatch. 422 CASE_ALREADY_DECIDED, NO_PROPOSAL_YET, PAYMENT_NOT_CAPTURED (partial refund on uncaptured auth), PROVIDER_LIMIT (refund window / partial rules)" />
      <Row a="PATCH /support/cases/:id/resolution" b="«Endre»: kind, amount, cost_party, reply/partner/courier text. Flags edited_by_team → governance edit-rate. Same 422s as approve." />
      <Row a="POST /support/cases/:id/reject {reason}" b="422 REASON_REQUIRED, CASE_ALREADY_DECIDED" />
      <Row a="POST /support/cases/:id/escalate" b="Always allowed while open; fraud-signal cases arrive escalated." />
      <Row a="POST /refunds {order_id, amount, reason} (manual)" b="Idempotency key case_id:amount:attempt. 422 PAYMENT_NOT_CAPTURED, AMOUNT_EXCEEDS_CAPTURE, AMOUNT_INVALID, REASON_REQUIRED, PAYMENT_NOT_FOUND" />
      <Row a="POST /refunds/:id/retry" b="Re-queue once automatically; manual retry increments attempt. 422 REFUND_NOT_FAILED" />
      <Row a="POST /settlements/adjustments/:id/decide {uphold}" b="Human decides dispute; unfreezes line. 422 NOT_DISPUTED" />
      <Row a="POST /feed/posts/:id/approve {text?, override_reason?}" b="Edit-and-publish carries text. 422 POST_ALREADY_DECIDED, PRODUCT_LINK_REQUIRED, OVERRIDE_REASON_REQUIRED (Ærend author publishing over hold)" />
      <Row a="POST /feed/posts/:id/reject {reason}" b="Reason is shown verbatim to the partner. 422 REASON_REQUIRED, POST_ALREADY_DECIDED" />
      <Row a="PATCH /agents/agent_support · /agents/agent_feed_screen" b="enabled, thresholds, SLAs, caps (all 0 kr at launch), global no_auto_money switch (separate from agent kill switches)" />
      <Row a="POST /audit/samples/:id {result, note}" b="Weekly random sample of approved + auto-executed items; feeds guardrail changes." />
      <H t="Partner-facing 422 states (mirrored in Ærend Partner)" />
      <Row a="POST /partner/adjustments/:id/dispute" b="422 DISPUTE_WINDOW_PASSED after config.disputeWindowHours (48 h) → calm state «Fristen for å bestride er passert»" />
      <Row a="POST /partner/feed/posts" b="Status pending_review → Agent G ≤ 60 s → published | held | propose_reject. 422 PRODUCT_LINK_REQUIRED for offer posts without a live product." />
      <H t="Deliberately not built" />
      <Row a="Automatic money movement above 0 kr" b={"All caps read " + s.kr(0) + " from config; the global switch is on. Raising caps is a product-owner decision after ≥ 1 month of overturn data (§7)."} />
      <Row a="Courier earnings deductions" b="No endpoint, no UI. Courier-caused loss is borne by Ærend in v1 and logged on the courier record (§2.3)." />
      <Row a="Deactivating or restricting couriers/partners" b="Pattern views are flags only. No action exists in the panel." />
      <Row a="Automatic rejection of feed posts" b="Agent G may publish (clean) and hold; rejection is always human-confirmed (§4.3)." />
      <Row a="Auto-publish after SLA" b="Posts past hold SLA are marked and alerted, never published by timeout (§4.3)." />
      <H t="ARB keys (EN default · NB)" />
      {Object.entries(s.ARB).map(([k, v]) => <Row key={k} a={k} b={v[0] + " · " + v[1]} />)}
    </div>
  );
}

/* ---------- SUPPORT — modulskall ---------- */
function SupportModule({ nav, toast, route }) {
  const s = SX(); const M = window.SAM;
  const [tab, setTab] = React.useState((route && route.stab) || (route && route.convId ? "samtaler" : "samtaler"));
  const [sub, setSub] = React.useState((route && route.caseId) ? "saker" : "saker");
  const [open, setOpen] = React.useState((route && route.caseId) || null);
  const [conv, setConv] = React.useState((route && route.convId) || null); const [claimOn, setClaimOn] = React.useState(false);
  React.useEffect(() => { if (route && route.caseId) { setTab("saker"); setOpen(route.caseId); } }, [route && route.caseId]);
  const queue = s.CASES.filter((c) => ["open", "proposed", "reopened", "escalated"].includes(c.status));
  const over = queue.filter((c) => c.slaDue < s.NOW).length;
  const failed = s.CASES.filter((c) => c.refund && c.refund.status === "failed").length;
  const openConvs = M.CONVERSATIONS.filter((c) => c.state !== "closed"); const urgent = openConvs.filter((c) => c.queue === "haster").length;
  const openCase = (id) => { setTab("saker"); setSub("saker"); setOpen(id); };
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Support" }]} />
      <PageHead icon="shield" title="Support" sub="Én tråd per problem. Assistenten svarer fra kunnskapsbasen og sakens faktiske tilstand; et menneske er alltid ett trykk unna og tar over samme tråd. Saker, bevis og forslag fra Agent F ligger under Saker." />
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", margin: "0 0 18px" }}>
        <Kpi icon="message" label="Åpne samtaler" value={openConvs.length} unit={" · " + openConvs.filter((c) => c.state === "human").length + " hos menneske"} />
        <Kpi icon="zap" label="Haster" value={urgent} variant={urgent ? "warn" : undefined} />
        <Kpi icon="shield" label="Saker i kø" value={queue.length} variant={over ? "warn" : undefined} />
        <Kpi icon="wallet" label="Refusjoner feilet" value={failed} variant={failed ? "warn" : undefined} />
        <Kpi icon="sparkle" label="Løst uten menneske" value={M.QUALITY.deflection} unit=" %" />
      </div>
      <Tabs active={tab} onChange={(t) => { setTab(t); setOpen(null); setConv(null); }} tabs={[{ id: "samtaler", label: "Samtaler", icon: "message", count: openConvs.length }, { id: "saker", label: "Saker", icon: "list", count: queue.length }, { id: "kb", label: "Kunnskapsbase", icon: "layers", count: M.KB_GAPS.filter((g) => g.status === "open").length || undefined }, { id: "kvalitet", label: "Kvalitet", icon: "star" }, { id: "dev", label: "Developer appendix", icon: "settings" }]} />
      {tab === "samtaler" && (conv ? <ConvView id={conv} nav={nav} toast={toast} autoClaim={claimOn} onBack={() => { setConv(null); setClaimOn(false); }} /> : <ConvInbox onOpen={(id, mode) => { setConv(id); setClaimOn(mode === "claim"); }} />)}
      {tab === "saker" && <React.Fragment>
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>{[["saker", "Sakskø · " + queue.length], ["refusjoner", "Refusjoner og hovedbok" + (failed ? " · " + failed + " feilet" : "")], ["justeringer", "Justeringer" + (s.ADJUSTMENTS.filter((a) => a.status === "disputed").length ? " · " + s.ADJUSTMENTS.filter((a) => a.status === "disputed").length + " bestridt" : "")], ["monstre", "Mønstre"]].map(([k, t]) => <Chip key={k} on={sub === k} onClick={() => { setSub(k); setOpen(null); }}>{t}</Chip>)}</div>
        {sub === "saker" && (open ? <SupportCase id={open} nav={nav} toast={toast} onBack={() => setOpen(null)} /> : <SupportList onOpen={setOpen} />)}
        {sub === "refusjoner" && <RefundsPanel onOpen={openCase} toast={toast} />}
        {sub === "justeringer" && <AdjustmentsPanel onOpen={openCase} toast={toast} nav={nav} />}
        {sub === "monstre" && <PatternsPanel nav={nav} />}
      </React.Fragment>}
      {tab === "kb" && <KbPanel toast={toast} />}
      {tab === "kvalitet" && <QualityPanel toast={toast} />}
      {tab === "dev" && <SupportAppendix />}
    </div>
  );
}

/* ---------- MODERERINGSKØ (feed) ---------- */
function ModerationModule({ nav, toast }) {
  const s = SX(), tick = useSupTick();
  const [f, setF] = React.useState("queue"); const [open, setOpen] = React.useState(null);
  const [editing, setEditing] = React.useState(null); const [rejecting, setRejecting] = React.useState(false); const [why, setWhy] = React.useState(""); const [override, setOverride] = React.useState(""); const [err, setErr] = React.useState(null);
  const inQueue = (p) => p.status === "held" || p.status === "propose_reject";
  const rows = s.POSTS.filter((p) => f === "all" || (f === "queue" ? inQueue(p) : p.status === f));
  const p = open ? s.postById(open) : null;
  const G = s.GOV.G;
  const doApprove = (text) => { const r = s.approvePost(p.id, "Super Admin", text, override.trim() || null); if (!r.ok) { setErr(r); return; } setErr(null); setEditing(null); setOverride(""); toast((text ? "Redigert og publisert" : "Publisert") + " · " + p.id + " · partneren ser «Publisert»"); tick(); };
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Moderering" }]} />
      <PageHead icon="layers" title="Moderering" sub="Agent G gjennomgår alle partnerinnlegg før publisering. Rene innlegg publiseres automatisk innen ett minutt. Resten venter på et menneske — og avvises aldri uten et." />
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", margin: "0 0 18px" }}>
        <Kpi icon="layers" label="I kø" value={s.POSTS.filter(inQueue).length} unit=" innlegg" />
        <Kpi icon="clock" label="Over SLA" value={s.POSTS.filter((x) => inQueue(x) && x.slaDue < s.NOW).length} variant={s.POSTS.some((x) => inQueue(x) && x.slaDue < s.NOW) ? "warn" : undefined} />
        <Kpi icon="check" label="Auto-publisert" value={G.autoPublished} unit={" · " + G.period} />
        <Kpi icon="sparkle" label="Holdt for menneske" value={Math.round(G.held / (G.held + G.autoPublished) * 100)} unit=" %" />
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>{[["queue", "I kø"], ["held", "Holdt tilbake"], ["propose_reject", "Foreslått avvist"], ["published", "Publisert"], ["rejected", "Avvist"], ["all", "Alle"]].map(([k, t]) => <Chip key={k} on={f === k} onClick={() => { setF(k); setOpen(null); }}>{t}</Chip>)}</div>
      <div className={p ? "adm-sup-layout" : ""} style={{ display: p ? undefined : "block" }}>
        <div style={{ display: "grid", gap: 10 }}>
          {rows.map((x) => <button key={x.id} className={"adm-card adm-geo-prop" + (open === x.id ? " on" : "")} onClick={() => { setOpen(x.id); setEditing(null); setErr(null); }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><span className="t-mono t-sub">{x.id}</span><span style={{ fontWeight: 800 }}>{x.partner}</span>{x.author === "aerend" && <span className="adm-badge adm-badge--gray">Ærend-forfatter</span>}<span style={{ flex: 1 }}></span><SBadge map={s.POST_STATUS} k={x.status} />{inQueue(x) && <Sla due={x.slaDue} small />}{inQueue(x) && x.slaDue < s.NOW && <span className="adm-badge adm-badge--red" style={{ fontSize: 10.5 }}>Over SLA · publiseres aldri automatisk</span>}</div>
            <div style={{ fontWeight: 800, fontSize: 15.5, marginTop: 8 }}>{x.title}</div>
            <div className="t-sub" style={{ marginTop: 3, fontSize: 13, lineHeight: 1.45 }}>{x.text}</div>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>{x.checks.length === 0 ? <span className="adm-badge adm-badge--green"><span className="ix"></span>Alle sjekker bestått · {x.screenedIn}</span> : x.checks.map((c) => <span key={c} className="adm-badge adm-badge--amber">{s.CHECK[c]}</span>)}{x.product && <span className="adm-badge adm-badge--gray">{x.product}</span>}</div>
          </button>)}
          {rows.length === 0 && <Empty icon="check" title="Ingen innlegg her" />}
        </div>
        {p && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Err422 r={err} />
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 8 }}>Innlegget slik kunden ville sett det</div>
            <div style={{ borderRadius: 16, overflow: "hidden", background: "#F7F5F1" }}><div style={{ height: 120, background: "linear-gradient(160deg,#DCE9EC,#9FB6C2)" }}></div><div style={{ padding: "10px 12px" }}><div style={{ fontWeight: 800 }}>{p.title}</div><div style={{ fontSize: 13, marginTop: 3, lineHeight: 1.45 }}>{editing != null ? editing : p.text}</div>{p.product && <div className="t-sub" style={{ marginTop: 6 }}>{p.product}</div>}</div></div>
          </div>
          <div className="adm-card adm-card--pad">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="adm-head-ic" style={{ width: 36, height: 36 }}><Icon name="sparkle" size={16} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Agent G · sjekker</div><div className="t-sub">Screenet på {p.screenedIn} · utfall: {s.POST_STATUS[p.outcome === "clean" ? "published" : p.outcome === "hold" ? "held" : "propose_reject"][0]}</div></div></div>
            <KV rows={[["Pris i innlegget", p.price != null ? s.kr(p.price) : "—"], ["Produktets pris", p.productPrice != null ? s.kr(p.productPrice) : "—"], ["Produktkobling", p.product || "Mangler"]]} />
            {p.reasons.length > 0 && <div style={{ marginTop: 10 }}>{p.reasons.map((r, i) => <div key={i} className="adm-geo-msg"><span className="who">Grunn</span><span>{r}</span></div>)}</div>}
            {p.reasons.length === 0 && <div className="t-sub" style={{ marginTop: 8 }}>Ingen avvik. Publisert automatisk.</div>}
            <div className="t-sub" style={{ marginTop: 8 }}>Partneren ser begrunnelsen i klartekst, aldri en score.</div>
          </div>
          {inQueue(p) && <div className="adm-card adm-card--pad">
            {editing != null && <Field label="Rediger teksten før publisering"><textarea className="adm-input" rows={3} value={editing} onChange={(e) => setEditing(e.target.value)} style={{ width: "100%", resize: "vertical" }} /></Field>}
            {p.author === "aerend" && <Field label="Publiser over tilbakeholdelse · årsak (logges)"><input className="adm-input" value={override} onChange={(e) => setOverride(e.target.value)} placeholder="f.eks. Driftsmelding, ikke produktreklame" /></Field>}
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              {editing == null ? <button className="adm-btn adm-btn--glow" onClick={() => doApprove(null)}><Icon name="check" size={15} />Godkjenn</button> : <button className="adm-btn adm-btn--glow" onClick={() => doApprove(editing)}><Icon name="check" size={15} />Publiser redigert</button>}
              {editing == null ? <button className="adm-btn adm-btn--soft" onClick={() => setEditing(p.text)}><Icon name="edit" size={15} />Rediger og publiser</button> : <button className="adm-btn adm-btn--ghost" onClick={() => setEditing(null)}>Avbryt</button>}
              <button className="adm-btn adm-btn--ghost" onClick={() => setRejecting(true)}><Icon name="x" size={15} />Avvis</button>
            </div>
            <div className="t-sub" style={{ marginTop: 10, lineHeight: 1.5 }}>Partneren ser: {p.status === "held" ? "«Til gjennomgang · vi svarer innen " + s.CONFIG.feedHoldHours + " timer»" : "«Til gjennomgang»"}. Etter avvisning: begrunnelsen og «Endre og send på nytt».</div>
          </div>}
          {!inQueue(p) && <div className="adm-card adm-card--pad"><div className="t-sub">{s.POST_STATUS[p.status][0]}{p.decidedAt ? " " + p.decidedAt + " av " + p.decidedBy : " automatisk"}{p.rejectReason ? " · «" + p.rejectReason + "»" : ""}{p.overrideReason ? " · publisert over hold: " + p.overrideReason : ""}</div></div>}
        </div>}
      </div>
      {rejecting && p && <Modal title="Avvis innlegget" icon="x" onClose={() => setRejecting(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setRejecting(false)}>Avbryt</button><button className="adm-btn adm-btn--dark" disabled={!why.trim()} onClick={() => { s.rejectPost(p.id, "Super Admin", why.trim()); setRejecting(false); setWhy(""); toast("Avvist · partneren ser begrunnelsen og «Endre og send på nytt»"); tick(); }}>Avvis</button></React.Fragment>}>
        <Field label="Begrunnelse · vises til partneren ordrett"><textarea className="adm-input" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder={p.reasons[0] || "Skriv hvorfor, og hva som må endres"} style={{ width: "100%" }} /></Field>
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>{p.reasons.map((r, i) => <Chip key={i} on={why === r} onClick={() => setWhy(r)}>Bruk agentens grunn {i + 1}</Chip>)}</div>
      </Modal>}
    </div>
  );
}

/* ---------- AGENTSENTER: Agent F, Agent G, styring ---------- */
function CapRow({ label, k }) {
  const s = SX(), tick = useSupTick(); const v = s.CONFIG.caps[k];
  return <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{v === 0 ? "Ingen automatisk pengeflytting før takene settes." : "Utføres automatisk opp til dette beløpet med sterk evidens"}</div></div><div style={{ display: "flex", alignItems: "center", gap: 6 }}><input className="adm-input" type="number" min="0" step="10" value={v} onChange={(e) => { s.setCap(k, Math.max(0, Number(e.target.value))); tick(); }} style={{ width: 90, textAlign: "right" }} /><span className="t-sub">kr</span></div></div>;
}
function AgentFControl({ toast }) {
  const s = SX(), tick = useSupTick(); const A = s.AGENT_F; const C = s.CONFIG;
  const Tog = ({ k, label, sub }) => <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div><input type="checkbox" checked={!!A[k]} onChange={(e) => { s.setAgent("F", { [k]: e.target.checked }); tick(); toast(label + (e.target.checked ? " på" : " av")); }} /></label>;
  const Num = ({ k, label, sub, unit, opts }) => <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div><select className="adm-select" style={{ width: 120 }} value={C[k]} onChange={(e) => { s.setConfig({ [k]: Number(e.target.value) }); tick(); }}>{opts.map((n) => <option key={n} value={n}>{n} {unit}</option>)}</select></div>;
  const anyCap = Object.values(C.caps).some((v) => v > 0);
  return (
    <div className="adm-sup-layout half">
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="adm-head-ic" style={{ width: 44, height: 44 }}><Icon name="shield" size={20} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 16 }}>Agent F · Support og unntak</div><div className="t-sub">agent_support · samme kontroller som A–E</div></div><Badge color={A.enabled ? "green" : "gray"} label={A.enabled ? "På" : "Av"} /></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 12 }}>
            <Tog k="enabled" label="Agent F aktiv" sub="Kill switch. Av = saker opprettes fortsatt, men uten forslag." />
            <Tog k="autoAck" label="Automatisk kvittering til kunden" sub={"«Vi ser på det» innen " + C.ackMinutes + " min"} />
            <Tog k="evidenceRequired" label="Krev serverbevis for automatikk" sub="Kundens utsagn alene utfører aldri" />
            <Tog k="fraudToHuman" label="Svindelsignal → alltid menneske" sub="Gjentatte krav, kort-/enhetsmønster, høy sakstakt" />
            <Num k="decisionMinutes" label="SLA menneskelig beslutning" sub="I åpningstid" unit="min" opts={[15, 30, 45, 60]} />
            <Num k="reopenMinutes" label="SLA gjenåpnet sak" sub="Etter «Ikke løst»" unit="min" opts={[10, 15, 30]} />
            <Num k="disputeWindowHours" label="Bestridelsesvindu partner" sub="Etter fristen: 422 i Partner-appen" unit="t" opts={[24, 48, 72]} />
          </div>
        </div>
        <div className="adm-card adm-card--pad" style={{ borderLeft: "4px solid " + (C.noAutoMoney ? "#1E4F5C" : "#B9441A") }}>
          <label className="adm-liste-row" style={{ cursor: "pointer", padding: 0 }}><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Global bryter: Ingen automatisk pengeflytting</div><div className="t-sub" style={{ lineHeight: 1.5 }}>Adskilt fra agentbryterne. Så lenge den er på, utføres ingen refusjon eller goodwill uten et menneske — uavhengig av takene under.</div></div><input type="checkbox" checked={!!C.noAutoMoney} onChange={(e) => { s.setConfig({ noAutoMoney: e.target.checked }); tick(); toast(e.target.checked ? "Ingen automatisk pengeflytting" : "Advarsel: automatisk pengeflytting kan skje innenfor takene"); }} /></label>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-card adm-card--pad">
          <div className="adm-label">Tak for automatisk utførelse</div>
          <div className="t-sub" style={{ marginBottom: 6, lineHeight: 1.5 }}>Ingen automatisk pengeflytting før takene settes. Alle tak er {s.kr(0)} ved lansering. Foreslått etter én måned med omgjøringsdata: 50 kr goodwill, 150 kr refusjon med sterk evidens.</div>
          <CapRow label="Goodwill per sak" k="goodwillPerCase" />
          <CapRow label="Refusjon per sak" k="refundPerCase" />
          <CapRow label="Daglig total" k="dailyTotal" />
          <CapRow label="Daglig per kunde" k="dailyPerCustomer" />
          {anyCap && C.noAutoMoney && <div className="adm-geo-msg"><span className="who">Merk</span><span>Takene er satt, men den globale bryteren står på. Ingenting utføres automatisk før den slås av.</span></div>}
          {anyCap && !C.noAutoMoney && <div className="adm-geo-msg" style={{ background: "#FBF3EF" }}><span className="who" style={{ color: "#B9441A" }}>Aktiv</span><span>Saker under takene med serverbevis utføres uten menneske. Stikkprøver dekker {C.samplingShare} % ukentlig.</span></div>}
        </div>
      </div>
    </div>
  );
}
function AgentGControl({ toast }) {
  const s = SX(), tick = useSupTick(); const A = s.AGENT_G; const C = s.CONFIG;
  const Tog = ({ k, label, sub }) => <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div><input type="checkbox" checked={!!A[k]} onChange={(e) => { s.setAgent("G", { [k]: e.target.checked }); tick(); toast(label + (e.target.checked ? " på" : " av")); }} /></label>;
  return (
    <div className="adm-sup-layout half">
      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="adm-head-ic" style={{ width: 44, height: 44 }}><Icon name="layers" size={20} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 16 }}>Agent G · Feed-screening</div><div className="t-sub">agent_feed_screen · gjennomgår før publisering</div></div><Badge color={A.enabled ? "green" : "gray"} label={A.enabled ? "På" : "Av"} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 12 }}>
          <Tog k="enabled" label="Agent G aktiv" sub="Av = alle innlegg går rett til menneskelig kø (ingenting publiseres automatisk)" />
          <Tog k="autoPublishClean" label="Publiser rene innlegg automatisk" sub={"Mål ≤ " + C.feedCleanSeconds + " s · partneren ser «Publisert»"} />
          <Tog k="languageHold" label="Hold andre språk for gjennomgang" sub="Aldri avvis på språk alene" />
          <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">SLA for holdte innlegg</div><div className="t-sub">Menneskelig beslutning i åpningstid · over SLA = Slack-varsel, aldri auto-publisering</div></div><select className="adm-select" style={{ width: 110 }} value={C.feedHoldHours} onChange={(e) => { s.setConfig({ feedHoldHours: Number(e.target.value) }); tick(); }}>{[1, 2, 4].map((n) => <option key={n} value={n}>{n} t</option>)}</select></div>
          <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">Maks innlegg per partner per dag</div><div className="t-sub">Over grensen → hold</div></div><select className="adm-select" style={{ width: 110 }} value={C.feedMaxPostsPerDay} onChange={(e) => { s.setConfig({ feedMaxPostsPerDay: Number(e.target.value) }); tick(); }}>{[3, 6, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
          <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">Duplikatvindu</div><div className="t-sub">Samme innlegg innen vinduet → hold</div></div><select className="adm-select" style={{ width: 110 }} value={C.feedDuplicateHours} onChange={(e) => { s.setConfig({ feedDuplicateHours: Number(e.target.value) }); tick(); }}>{[6, 24, 48].map((n) => <option key={n} value={n}>{n} t</option>)}</select></div>
        </div>
      </div>
      <div className="adm-card adm-card--pad">
        <div className="adm-label" style={{ marginBottom: 8 }}>Regler agenten sjekker · utfall</div>
        {[["Prisavvik mot produkt", "Hold"], ["«Før»/«spar»-påstand uten dokumentert referansepris", "Foreslå avvisning"], ["«Gratis» og superlativer", "Hold · med ordforslag"], ["Alkohol, tobakk, spill, legemidler/helsepåstander", "Foreslå avvisning"], ["Produktkobling mangler / skjult / utsolgt", "Hold"], ["Bilde: ikke produktet, tredjeparts merke, vannmerke, utrygt", "Hold eller foreslå avvisning"], ["Duplikat / for mange innlegg", "Hold"], ["Annet språk enn bokmål", "Hold"]].map(([r, o]) => <div key={r} className="adm-liste-row" style={{ padding: "8px 0" }}><span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{r}</span><span className={"adm-badge adm-badge--" + (/avvis/i.test(o) ? "red" : "amber")}>{o}</span></div>)}
        <div className="t-sub" style={{ marginTop: 10, lineHeight: 1.5 }}>Agenten publiserer (rent) og holder. Den avviser aldri selv. Ærend-teamets innlegg går gjennom samme kø.</div>
      </div>
    </div>
  );
}
function GovernancePanel({ toast }) {
  const s = SX(), tick = useSupTick(); const G = s.GOV;
  const [note, setNote] = React.useState({});
  const Stat = ({ label, value, sub, tone }) => <div className="adm-geo-health"><div className="l">{label}</div><div className={"v" + (tone ? " " + tone : "")}>{value}</div>{sub && <div className="s">{sub}</div>}</div>;
  const Agent = ({ k, name }) => { const g = G[k]; const warn = g.approvalRate > 95 && g.medianSeconds < 10; return (
    <div className="adm-card adm-card--pad">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ fontWeight: 800, flex: 1 }}>{name}</div><span className="t-sub">{g.decided} beslutninger · {g.period}</span></div>
      <div className="adm-geo-hgrid" style={{ gridTemplateColumns: "repeat(4,1fr)", marginTop: 10 }}>
        <Stat label="Godkjenningsrate" value={g.approvalRate + " %"} tone={warn ? "warn" : undefined} />
        <Stat label="Mediantid per beslutning" value={g.medianSeconds + " s"} tone={warn ? "warn" : undefined} />
        <Stat label="Endret før godkjenning" value={g.editRate + " %"} />
        <Stat label="Omgjort i stikkprøver" value={g.overturnRate + " %"} sub="helsesignalet" />
      </div>
      {warn && <div className="adm-geo-msg" style={{ background: "#FBF3EF", marginTop: 10 }}><span className="who" style={{ color: "#B9441A" }}>Advarsel</span><span>Godkjenningsrate over 95 % og beslutninger på få sekunder. Det er godkjenningstretthet, ikke suksess — se over rekkverkene og bevisene i forslagene før takene vurderes.</span></div>}
    </div>); };
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Agent k="F" name="Agent F · Support" />
      <Agent k="G" name="Agent G · Feed-screening" />
      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div className="adm-label" style={{ flex: 1 }}>Stikkprøver · denne uken</div><span className="t-sub">{s.CONFIG.samplingShare} % tilfeldig utvalg av godkjente og automatisk utførte · <select className="adm-select" style={{ width: 70, display: "inline-block", padding: "2px 6px", height: 26 }} value={s.CONFIG.samplingShare} onChange={(e) => { s.setConfig({ samplingShare: Number(e.target.value) }); tick(); }}>{[2, 5, 10].map((n) => <option key={n} value={n}>{n} %</option>)}</select></span></div>
        {s.SAMPLES.map((x) => <div key={x.id} className="adm-liste-row" style={{ alignItems: "flex-start" }}><span className="adm-badge adm-badge--gray" style={{ minWidth: 60, justifyContent: "center" }}>Agent {x.agent}</span><div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 13.5 }}><span className="t-mono">{x.id}</span> · {x.kind}</div><div className="t-sub">avgjort av {x.by}{x.note ? " · notat: " + x.note : ""}</div>{x.result == null && <input className="adm-input" style={{ marginTop: 6, maxWidth: 420 }} placeholder="Notat (valgfritt)" value={note[x.id] || ""} onChange={(e) => setNote({ ...note, [x.id]: e.target.value })} />}</div>{x.result == null ? <div style={{ display: "flex", gap: 6 }}><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => { s.sample(x.id, "right", note[x.id]); toast("Markert riktig"); tick(); }}>Riktig</button><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { s.sample(x.id, "wrong", note[x.id]); toast("Markert feil · går inn i omgjøringsraten"); tick(); }}>Feil</button></div> : <Badge color={x.result === "right" ? "green" : "red"} label={x.result === "right" ? "Riktig" : "Feil"} />}</div>)}
      </div>
      <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 6 }}>Logg</div>{s.LOG.map((l, i) => <div key={i} className="adm-liste-row" style={{ padding: "8px 0" }}><span className="t-mono t-sub" style={{ minWidth: 56 }}>{l.at}</span><span className={"adm-badge adm-badge--" + ({ agent: "gray", auto: "green", decision: "green" }[l.kind] || "gray")} style={{ minWidth: 92, justifyContent: "center" }}>{{ agent: "Ærend AI", auto: "Auto", decision: "Avgjørelse" }[l.kind]}</span><span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{l.what}<span className="t-sub"> · {l.who}</span></span></div>)}</div>
    </div>
  );
}

/* Sak/refusjon-celle for Ordrer-tabellen */
function OrderCaseCell({ orderId, nav }) {
  const s = SX(); const c = s.CASES.find((x) => x.orderId === orderId);
  if (!c) return <span className="t-sub">—</span>;
  return <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ padding: "3px 8px", gap: 6 }} onClick={(e) => { e.stopPropagation(); nav.go("c-support", { stab: "saker", caseId: c.id }); }}><SBadge map={s.STATUS} k={c.status} />{c.refund && <SBadge map={s.REFUND_STATUS} k={c.refund.status} />}{c.amount ? <span className="t-money" style={{ fontSize: 12 }}>{s.kr(c.amount)}</span> : null}</button>;
}

Object.assign(window, { SupportModule, ModerationModule, AgentFControl, AgentGControl, GovernancePanel, OrderCaseCell, SupportList });
