/* Ærend — Support: Samtaler (innboks, samtalevisning, overtakelse, kopilot, Haster), Kunnskapsbase, Kvalitet.
   Leser window.SAM (samtaler) og window.SUP (saker). Glød kun på «Send». Kopilot sender aldri selv. */

const MX = () => window.SAM;
const useSamTick = () => { const [, set] = React.useState(0); return () => set((n) => n + 1); };
const SlaMin = ({ min }) => min == null ? <span className="t-sub">—</span> : <span className={"adm-badge adm-badge--" + (min < 0 ? "red" : min < 10 ? "amber" : "gray")} style={{ fontVariantNumeric: "tabular-nums" }}><Icon name="clock" size={11} />{min < 0 ? (-min) + " min over" : min + " min igjen"}</span>;
const Hours = ({ queue }) => { const s = MX(); const [a, b] = s.CONFIG.hours[queue]; const isOpen = s.open(queue); return <span className={"adm-badge adm-badge--" + (isOpen ? "green" : "gray")}><span className="ix"></span>{queue === "haster" ? "24/7 · on-call" : (isOpen ? "Åpen" : "Stengt") + " · " + a + "–" + b}</span>; };

/* Meldingsbobler — samme markører i panel og apper: bruker · assistent (AI) · menneske (fornavn) · system */
function Msg({ x, showKb, lang }) {
  const s = MX();
  if (x.sender === "system") return <div style={{ display: "flex", justifyContent: "center", margin: "6px 0" }}><span className="adm-badge adm-badge--gray" style={{ fontSize: 11, fontWeight: 600, maxWidth: "80%", whiteSpace: "normal", textAlign: "center" }}>{x.at} · {x.text}</span></div>;
  const me = x.sender === "user"; const ai = x.sender === "assistant";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: me ? "flex-end" : "flex-start", margin: "6px 0" }}>
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase", color: ai ? "#1E4F5C" : x.sender === "human" ? "#2E7E4F" : "var(--ae-gray-500)", marginBottom: 3 }}>{me ? "Bruker" : ai ? s.CONFIG.aiLabel : (x.name || "Menneske") + " fra Ærend"} · {x.at}</div>
      <div style={{ maxWidth: "78%", borderRadius: me ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "10px 13px", background: me ? "#1E4F5C" : ai ? "#F7F5F1" : "#E8F3EC", color: me ? "#fff" : "#23201D", fontSize: 13.5, fontWeight: 600, lineHeight: 1.45 }}>
        {x.text}
        {x.translated && <div style={{ marginTop: 6, paddingTop: 6, borderTop: "1px solid rgba(35,32,29,.12)", fontSize: 12.5, opacity: .85 }}><span className="adm-badge adm-badge--gray" style={{ fontSize: 10, marginRight: 6 }}>oversatt · nb</span>{x.translated}</div>}
        {x.card && <ChatCard card={x.card} />}
        {x.chips && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>{x.chips.map((c) => <span key={c} className="adm-badge adm-badge--gray" style={{ fontSize: 11.5, background: "#fff" }}>{c}</span>)}</div>}
      </div>
      {showKb && ai && <div className="t-sub" style={{ fontSize: 10.5, marginTop: 3 }}>{x.kb ? <span>Bygger på <span className="t-mono" style={{ fontSize: 10.5 }}>{x.kb}</span> · {(s.kb(x.kb) || {}).title}</span> : x.gap ? <span style={{ color: "#B9441A" }}>Ingen artikkel · hull logget ({x.gap})</span> : x.card ? "Bygger på live felt: " + x.card.type : "Ingen policy-påstand"}</div>}
    </div>
  );
}
function ChatCard({ card }) {
  const kr = (n) => Math.round(n).toLocaleString("nb-NO") + " kr";
  const Box = ({ label, children, tone }) => <div style={{ marginTop: 8, borderRadius: 12, background: "#fff", border: "1px solid rgba(35,32,29,.1)", padding: "9px 11px", color: "#23201D", borderLeft: tone ? "4px solid " + tone : undefined }}><div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{label}</div>{children}</div>;
  if (card.type === "order") return <Box label={"Ordre · " + card.orderId}><div style={{ fontWeight: 800, marginTop: 2 }}>{card.store} · {kr(card.total)}</div><div className="t-sub">{card.status}</div></Box>;
  if (card.type === "case") return <Box label={"Sak · " + card.caseId} tone="#E0913A"><div style={{ fontWeight: 800, marginTop: 2 }}>{card.status}</div></Box>;
  if (card.type === "refund") return <Box label="Refusjon" tone="#2E7E4F"><div style={{ fontWeight: 800, marginTop: 2 }}>{kr(card.amount)} · {card.provider === "vipps" ? "Vipps" : "Kort"} · {card.status}</div><div className="t-sub">{card.eta}</div></Box>;
  if (card.type === "adjustment") return <Box label={"Justering · " + card.id} tone="#E0913A"><div style={{ fontWeight: 800, marginTop: 2 }}>{card.orderId} · {kr(card.amount)} · {card.status}</div>{card.deadline && <div className="t-sub">Bestrid innen {card.deadline}</div>}</Box>;
  if (card.type === "earnings") return <Box label="Inntekt i dag · Agent C"><div style={{ fontWeight: 800, marginTop: 2 }}>{kr(card.today)} <span className="t-sub">+ {card.tips} kr tips · neste utbetaling {card.next}</span></div><div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>{card.lines.map(([l, v]) => <span key={l} className="t-sub">{l} {v}</span>)}</div></Box>;
  if (card.type === "hours") return <Box label="Åpningstid"><div style={{ fontWeight: 800, marginTop: 2 }}>{card.text}</div></Box>;
  return null;
}

/* ---------- INNBOKS ---------- */
function ConvInbox({ onOpen }) {
  const s = MX();
  const [q, setQ] = React.useState("alle"); const [f, setF] = React.useState({ lang: "all", esc: "all", state: "open" });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const rows = s.CONVERSATIONS.filter((c) => (q === "alle" || c.queue === q) && (f.lang === "all" || c.language === f.lang) && (f.esc === "all" || c.escalation === f.esc) && (f.state === "all" || (f.state === "open" ? c.state !== "closed" : c.state === f.state)));
  const cnt = (k) => s.CONVERSATIONS.filter((c) => c.state !== "closed" && (k === "alle" || c.queue === k)).length;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 14 }}>
        {["kunde", "partner", "bud", "haster"].map((k) => <button key={k} className={"adm-card adm-geo-prop" + (q === k ? " on" : "")} style={{ padding: "12px 14px", borderColor: k === "haster" && cnt(k) ? "#B9441A" : undefined }} onClick={() => setQ(q === k ? "alle" : k)}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontWeight: 800, flex: 1 }}>{s.QUEUE[k]}</span><span style={{ fontSize: 22, fontWeight: 800, color: k === "haster" && cnt(k) ? "#B9441A" : "#23201D" }}>{cnt(k)}</span></div><div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}><Hours queue={k} /><span className="adm-badge adm-badge--gray">SLA {s.CONFIG.sla[k]} min</span></div></button>)}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
        {[["open", "Åpne"], ["ai", "Hos assistenten"], ["human", "Hos menneske"], ["closed", "Lukket"], ["all", "Alle"]].map(([k, t]) => <button key={k} className={"adm-geo-chip" + (f.state === k ? " on" : "")} onClick={() => set("state", k)}>{t}</button>)}
        <span style={{ flex: 1 }}></span>
        <select className="adm-select" style={{ width: "auto" }} value={f.lang} onChange={(e) => set("lang", e.target.value)}><option value="all">Alle språk</option>{s.CONFIG.languages.map((l) => <option key={l} value={l}>{s.CONFIG.langLabel[l]}</option>)}</select>
        <select className="adm-select" style={{ width: "auto" }} value={f.esc} onChange={(e) => set("esc", e.target.value)}><option value="all">Alle eskaleringsårsaker</option>{Object.entries(s.ESC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <div className="adm-tablewrap">
        <table className="adm-table"><thead><tr><th>Part</th><th>Emne</th><th>Sist melding</th><th>Lag</th><th>Ordre · sak</th><th>Kø</th><th>SLA</th><th></th></tr></thead>
          <tbody>{rows.map((c) => { const last = c.messages[c.messages.length - 1]; const S = s.STATE[c.state]; const sak = c.caseId && window.SUP ? window.SUP.caseById(c.caseId) : null; return (
            <tr key={c.id} className="is-click" onClick={() => onOpen(c.id)} style={c.urgent ? { background: "#FBF3EF" } : undefined}>
              <td><div className="adm-cellflex" style={{ gap: 8 }}><Avatar name={c.partyName} size={30} /><div><div className="t-strong" style={{ color: "inherit" }}>{c.partyName}</div><div className="t-sub">{s.QUEUE[c.party]} · {s.CONFIG.langLabel[c.language]}{c.openedBy === "proactive" ? " · proaktiv" : ""}</div></div></div></td>
              <td style={{ fontWeight: 700 }}>{c.urgent && <span className="adm-badge adm-badge--red" style={{ marginRight: 6 }}>Haster</span>}{c.subject}</td>
              <td className="adm-muted" style={{ fontSize: 13, maxWidth: 260 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{last.text}</div><div className="t-sub">{c.last}</div></td>
              <td><Badge color={S[1]} label={c.state === "human" ? c.assignee : S[0]} /></td>
              <td>{c.orderId ? <span className="t-mono">{c.orderId}</span> : <span className="t-sub">—</span>}{sak && <div><span className={"adm-badge adm-badge--" + window.SUP.STATUS[sak.status][1]} style={{ fontSize: 10.5, marginTop: 3 }}>{sak.id} · {window.SUP.STATUS[sak.status][0]}</span></div>}</td>
              <td className="adm-muted">{s.QUEUE[c.queue]}</td>
              <td>{c.state === "closed" ? <span className="t-sub">—</span> : <SlaMin min={c.slaMin} />}</td>
              <td onClick={(e) => e.stopPropagation()}><div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>{c.state === "ai" && <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => onOpen(c.id, "claim")}>Hent</button>}</div></td>
            </tr>); })}</tbody></table>
        {rows.length === 0 && <div style={{ padding: 20 }}><Empty icon="check" title="Ingen samtaler her" /></div>}
      </div>
    </div>
  );
}

/* ---------- SAMTALEVISNING ---------- */
function ConvView({ id, onBack, nav, toast, autoClaim }) {
  const s = MX(), tick = useSamTick(); const c = s.byId(id);
  const [text, setText] = React.useState(""); const [note, setNote] = React.useState(c.note || ""); const [instr, setInstr] = React.useState(""); const [hb, setHb] = React.useState(false); const [err, setErr] = React.useState(null); const [side, setSide] = React.useState("sak"); const [showLang, setShowLang] = React.useState("orig");
  const cp = s.copilot(id); const sak = c.caseId && window.SUP ? window.SUP.caseById(c.caseId) : null;
  React.useEffect(() => { if (autoClaim && c.state === "ai") { s.takeover(c.id, "Kari N"); toast("Du tok over samtalen · tråden viser «Kari fra Ærend tok over»"); tick(); } }, []);
  const isHuman = c.state === "human"; const urgent = c.queue === "haster";
  const doSend = () => { const r = s.send(c.id, "human", text, { name: "Kari" }); if (!r.ok) { setErr(r); return; } setErr(null); setText(""); toast("Sendt"); tick(); };
  const doTake = () => { const r = s.takeover(c.id, "Kari N"); if (!r.ok) { setErr(r); return; } setErr(null); toast("Du tok over · assistenten er kopilot"); tick(); };
  const doHandback = () => { const r = s.handback(c.id, instr.trim()); if (!r.ok) { setErr(r); return; } setHb(false); setInstr(""); toast("Gitt tilbake til assistenten"); tick(); };
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onBack}><Icon name="chevLeft" size={14} />Samtaler</button><span className="t-mono t-sub">{c.id}</span>{urgent && <span className="adm-badge adm-badge--red">Haster · ingen AI</span>}<Badge color={s.STATE[c.state][1]} label={c.state === "human" ? "Hos " + c.assignee : s.STATE[c.state][0]} /><Hours queue={c.queue} /><span className="adm-badge adm-badge--gray">{s.CONFIG.langLabel[c.language]}</span>{c.escalation && <span className="adm-badge adm-badge--amber">{s.ESC[c.escalation]}</span>}<span style={{ flex: 1 }}></span>{c.state !== "closed" && <SlaMin min={c.slaMin} />}</div>
      <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-0.01em" }}>{c.partyName} · {c.subject}</div>
      <div className="t-sub" style={{ marginBottom: 14, fontSize: 13.5 }}>{s.QUEUE[c.party]} {c.partyId}{c.orderId ? " · ordre " + c.orderId : ""}{c.caseId ? " · sak " + c.caseId : ""} · åpnet {c.openedBy === "proactive" ? "proaktivt av Agent F" : "av brukeren"}</div>
      <Err422 r={err} />
      <div className="adm-sup-layout" style={{ marginTop: err ? 12 : 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {urgent && <div className="adm-card adm-card--pad" style={{ borderLeft: "4px solid #B9441A", background: "#FBF3EF" }}><div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>On-call nå: {s.CONFIG.onCall.name} · til {s.CONFIG.onCall.until}</div><div className="t-sub" style={{ fontSize: 13 }}>Hendelsestråd. Assistenten er stoppet og kopiloten er av. Telefon til budet går via Ærend-nummeret.</div></div><span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-.01em" }}>{s.CONFIG.phone.onCall}</span></div></div>}
          {c.afterHours && <div className="adm-geo-msg" style={{ marginTop: 0 }}><span className="who">Stengt</span><span>Samtalen kom utenfor åpningstid ({s.CONFIG.hours[c.queue].join("–")}). Assistenten svarte og sa «Vi svarer fra {s.opensAt(c.queue)}». Brukeren får varsel når du svarer.</span></div>}
          <div className="adm-card adm-card--pad" style={{ padding: "12px 16px" }}>
            {c.language !== "nb" && <div style={{ display: "flex", gap: 6, marginBottom: 8 }}><span className="t-sub" style={{ alignSelf: "center" }}>Tråden er på {s.CONFIG.langLabel[c.language]} · oversettelse vises under hver melding</span></div>}
            {c.messages.map((x, i) => <Msg key={i} x={x} showKb lang={c.language} />)}
          </div>
          {c.state !== "closed" && !isHuman && !urgent && <div className="adm-card adm-card--pad" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Samtalen er hos assistenten</div><div className="t-sub">Ta over for å svare selv. Tråden viser da «Kari fra Ærend tok over». Assistenten blir kopilot.</div></div><button className="adm-btn adm-btn--dark" onClick={doTake}>Ta over samtalen</button></div>}
          {c.state !== "closed" && (isHuman || urgent) && <div className="adm-card adm-card--pad">
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}><textarea className="adm-input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={c.language !== "nb" ? "Skriv på norsk — oversettes til " + s.CONFIG.langLabel[c.language] + " og merkes «oversatt»" : "Svar som Kari …"} style={{ flex: 1, resize: "vertical" }} /><button className="adm-btn adm-btn--glow" disabled={!text.trim()} onClick={doSend}><Icon name="send" size={15} />Send</button></div>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}><span className="t-sub">Ferdigsvar:</span>{s.CANNED.filter((k) => k.queue === c.party || c.party === "kunde" && k.queue === "kunde").map((k) => <button key={k.id} className="adm-geo-chip" onClick={() => setText(k.body)} title={"Bygger på " + k.kb}>{k.title}</button>)}<span style={{ flex: 1 }}></span>{!urgent && isHuman && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setHb(true)}>Gi tilbake til assistenten</button>}<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { s.close(c.id); toast("Samtalen er lukket · CSAT sendes"); tick(); }}>Lukk</button></div>
          </div>}
          <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 6 }}>Internt notat · aldri synlig for brukeren</div><textarea className="adm-input" rows={2} value={note} onChange={(e) => { setNote(e.target.value); c.note = e.target.value; }} style={{ width: "100%", resize: "vertical" }} placeholder="Notat til teamet …" /></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {isHuman && !urgent && cp && <div className="adm-card adm-card--pad" style={{ borderLeft: "4px solid #1E4F5C" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="adm-head-ic" style={{ width: 36, height: 36 }}><Icon name="sparkle" size={16} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Kopilot</div><div className="t-sub">Ærend-assistenten · foreslår, sender aldri</div></div></div>
            <div className="adm-label" style={{ marginTop: 10 }}>Oppsummering</div><div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 3 }}>{cp.summary}</div>
            {cp.reply && <React.Fragment><div className="adm-label" style={{ marginTop: 10 }}>Foreslått svar</div><div className="adm-geo-msg" style={{ marginTop: 4 }}><span className="who">Utkast</span><span>{cp.reply}</span></div><button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginTop: 6 }} onClick={() => setText(cp.reply)}>Legg i svarfeltet</button></React.Fragment>}
            <div className="adm-label" style={{ marginTop: 10 }}>Foreslått løsning</div><div style={{ fontSize: 13, fontWeight: 700, marginTop: 3 }}>{cp.resolution}</div>
            {cp.kb.length > 0 && <React.Fragment><div className="adm-label" style={{ marginTop: 10 }}>Relevante artikler</div>{cp.kb.map((k) => <div key={k} className="t-sub" style={{ marginTop: 3 }}><span className="t-mono" style={{ fontSize: 11.5 }}>{k}</span> · {(s.kb(k) || {}).title}</div>)}</React.Fragment>}
          </div>}
          <div style={{ display: "flex", gap: 6 }}>{[["sak", "Sak"], ["ordre", "Ordre"], ["profil", "Profil"]].map(([k, t]) => <Chip key={k} on={side === k} onClick={() => setSide(k)}>{t}</Chip>)}</div>
          {side === "sak" && <div className="adm-card adm-card--pad">{sak ? <React.Fragment><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="t-mono">{sak.id}</span><span className={"adm-badge adm-badge--" + window.SUP.STATUS[sak.status][1]}>{window.SUP.STATUS[sak.status][0]}</span><span style={{ flex: 1 }}></span><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-support", { stab: "saker", caseId: sak.id })}>Åpne sak</button></div><div style={{ fontWeight: 800, marginTop: 8 }}>{window.SUP.TYPE[sak.type]} · {sak.orderId}</div><div className="t-sub" style={{ fontSize: 13, lineHeight: 1.5 }}>«{sak.text}»</div>{sak.proposal && <div className="adm-geo-kv"><span>Forslag</span><b>{window.SUP.KIND[sak.proposal.kind]}{sak.proposal.amount ? " · " + window.SUP.kr(sak.proposal.amount) : ""}</b><span>Bærer</span><b>{sak.proposal.costParty ? window.SUP.FAULT[sak.proposal.costParty] : "—"}</b><span>Bevis</span><b>{sak.evidence.checklist || "—"}</b></div>}{sak.refund && <div className="adm-geo-kv"><span>Refusjon</span><b>{window.SUP.kr(sak.refund.amount)} · {window.SUP.PROVIDER[sak.refund.provider]} · {window.SUP.REFUND_STATUS[sak.refund.status][0]}</b></div>}</React.Fragment> : <div className="t-sub">Ingen sak knyttet til samtalen. {c.state !== "closed" && <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 6 }} onClick={() => toast("Sak opprettes via Agent F med samtalen som beskrivelse")}>Opprett sak</button>}</div>}</div>}
          {side === "ordre" && <div className="adm-card adm-card--pad">{sak ? <React.Fragment><div className="adm-label" style={{ marginBottom: 6 }}>Ordretidslinje · {c.orderId}</div>{sak.timeline.slice(0, 8).map((e, i) => <div key={i} className="adm-liste-row" style={{ padding: "6px 0" }}><span className="t-mono t-sub" style={{ minWidth: 60, fontSize: 11 }}>{e.at}</span><span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{e.what}<span className="t-sub"> · {e.who}</span></span></div>)}</React.Fragment> : <div className="t-sub">{c.orderId ? "Ordre " + c.orderId + " · tidslinjen hentes fra ordretjenesten." : "Ingen ordre knyttet."}</div>}</div>}
          {side === "profil" && <div className="adm-card adm-card--pad"><div className="adm-cellflex" style={{ gap: 10 }}><Avatar name={c.partyName} size={40} /><div><div style={{ fontWeight: 800 }}>{c.partyName}</div><div className="t-sub">{s.QUEUE[c.party]} · {c.partyId} · {s.CONFIG.langLabel[c.language]}</div></div></div><div className="adm-label" style={{ marginTop: 12, marginBottom: 4 }}>Historikk</div>{s.forParty(c.party, c.partyId).map((x) => <div key={x.id} className="adm-liste-row" style={{ padding: "6px 0" }}><span className="t-mono t-sub" style={{ fontSize: 11 }}>{x.id}</span><span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{x.subject}</span><Badge color={s.STATE[x.state][1]} label={s.STATE[x.state][0]} /></div>)}{c.party === "bud" && <div className="t-sub" style={{ marginTop: 8 }}>Sakshistorikk for bud vises kun som flagg under Support → Mønstre. Ingen advarsler, poeng eller kontostatus her.</div>}<div style={{ display: "flex", gap: 6, marginTop: 10 }}>{c.party === "bud" && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.openCourier(c.partyId)}>Åpne bud</button>}{c.party === "partner" && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-partners")}>Åpne partner</button>}{c.party === "kunde" && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.openCustomer(c.partyId)}>Åpne kunde</button>}<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Duplikater slås sammen · tråden beholder eldste id")}>Slå sammen duplikat</button></div></div>}
        </div>
      </div>
      {hb && <Modal title="Gi tilbake til assistenten" icon="sparkle" onClose={() => setHb(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setHb(false)}>Avbryt</button><button className="adm-btn adm-btn--dark" onClick={doHandback}>Gi tilbake</button></React.Fragment>}>
        <Field label="Instruks til assistenten (valgfri)"><input className="adm-input" value={instr} onChange={(e) => setInstr(e.target.value)} placeholder="f.eks. Si fra når refusjonen er inne" /></Field>
        <div className="t-sub" style={{ marginTop: 8 }}>Assistenten følger opp i samme tråd og sier fortsatt bare det serveren bekrefter.</div>
      </Modal>}
    </div>
  );
}

/* ---------- KUNNSKAPSBASE ---------- */
function KbPanel({ toast }) {
  const s = MX(), tick = useSamTick();
  const [sel, setSel] = React.useState(s.KB[0].id); const [tab, setTab] = React.useState("artikler"); const [edit, setEdit] = React.useState(null);
  const a = s.kb(sel);
  const gaps = s.KB_GAPS.filter((g) => g.status === "open");
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{[["artikler", "Artikler · " + s.KB.length], ["hull", "Hull-kø · " + gaps.length]].map(([k, t]) => <Chip key={k} on={tab === k} onClick={() => setTab(k)}>{t}</Chip>)}</div>
      {tab === "artikler" && <div className="adm-sup-layout two">
        <div className="adm-tablewrap"><table className="adm-table"><thead><tr><th>Artikkel</th><th>Målgruppe</th><th>Status</th><th>Versjon</th><th>Eier</th><th>Gjelder fra</th></tr></thead><tbody>{s.KB.map((k) => <tr key={k.id} className={"is-click"} onClick={() => { setSel(k.id); setEdit(null); }} style={sel === k.id ? { background: "#F7F5F1" } : undefined}><td><div className="t-strong" style={{ color: "inherit" }}>{k.title}</div><div className="t-mono t-sub" style={{ fontSize: 11 }}>{k.id}</div></td><td><span className={"adm-badge adm-badge--" + (k.audience === "intern" ? "amber" : "gray")}>{s.AUDIENCE[k.audience]}</span></td><td><Badge color={k.status === "published" ? "green" : "gray"} label={k.status === "published" ? "Publisert" : "Utkast"} /></td><td className="num t-num">v{k.version}</td><td className="adm-muted">{k.owner}</td><td className="adm-muted">{k.from}</td></tr>)}</tbody></table></div>
        {a && <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ fontWeight: 800, fontSize: 17, flex: 1 }}>{a.title}</div><span className="t-mono t-sub">{a.id} · v{a.version}</span></div>
          <div className="t-sub" style={{ marginBottom: 10 }}>{s.AUDIENCE[a.audience]} · eier {a.owner} · gjelder fra {a.from}{a.audience === "intern" ? " · vises aldri til brukere" : ""}</div>
          {edit != null ? <textarea className="adm-input" rows={7} value={edit} onChange={(e) => setEdit(e.target.value)} style={{ width: "100%", resize: "vertical" }} /> : <div style={{ fontSize: 13.5, lineHeight: 1.55 }}>{a.body}</div>}
          {a.bodyEn && edit == null && <div style={{ marginTop: 8, fontSize: 13, lineHeight: 1.5, color: "var(--ae-gray-600)" }}><span className="adm-badge adm-badge--gray" style={{ fontSize: 10, marginRight: 6 }}>EN</span>{a.bodyEn}</div>}
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>{edit == null ? <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEdit(a.body)}><Icon name="edit" size={14} />Rediger</button> : <React.Fragment><button className="adm-btn adm-btn--dark adm-btn--sm" onClick={() => { a.body = edit; a.version += 1; a.status = "published"; setEdit(null); toast("Publisert som v" + a.version); tick(); }}>Publiser v{a.version + 1}</button><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEdit(null)}>Avbryt</button></React.Fragment>}</div>
          <div className="adm-label" style={{ marginTop: 14, marginBottom: 6 }}>Slik siterer assistenten den</div>
          <div style={{ borderRadius: "16px 16px 16px 4px", padding: "10px 13px", background: "#F7F5F1", fontSize: 13.5, fontWeight: 600, lineHeight: 1.45 }}><div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".05em", color: "#1E4F5C", marginBottom: 3 }}>{s.CONFIG.aiLabel}</div>{(edit != null ? edit : a.body).split(". ").slice(0, 2).join(". ")}.</div>
          <div className="adm-label" style={{ marginTop: 14, marginBottom: 6 }}>Versjonshistorikk</div>
          {Array.from({ length: a.version }, (_, i) => a.version - i).map((v) => <div key={v} className="adm-liste-row" style={{ padding: "6px 0" }}><span className="t-mono t-sub">v{v}</span><span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{v === a.version ? "Gjeldende" : "Erstattet"}</span><span className="t-sub">{a.owner}</span></div>)}
        </div>}
      </div>}
      {tab === "hull" && <div style={{ display: "grid", gap: 10 }}>
        <ModeNote>Spørsmål assistenten ikke kunne svare på fra kunnskapsbasen. Assistenten har skrevet et utkast; teamet godkjenner, redigerer eller avviser. Ingenting publiseres uten et menneske.</ModeNote>
        {s.KB_GAPS.map((g) => <GapCard key={g.id} g={g} toast={toast} tick={tick} />)}
      </div>}
    </div>
  );
}
function GapCard({ g, toast, tick }) {
  const s = MX(); const [edit, setEdit] = React.useState(null);
  return (
    <div className="adm-card adm-card--pad" style={{ opacity: g.status === "open" ? 1 : .6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><span className="t-mono t-sub">{g.id}</span><span className="adm-badge adm-badge--gray">Fra {g.conv}</span><span style={{ flex: 1 }}></span><Badge color={g.status === "open" ? "amber" : g.status === "approved" ? "green" : "red"} label={g.status === "open" ? "Venter" : g.status === "approved" ? "Publisert" : "Avvist"} /></div>
      <div style={{ fontWeight: 800, fontSize: 15.5, marginTop: 8 }}>«{g.question}»</div>
      <div className="adm-label" style={{ marginTop: 10 }}>Assistentens utkast · {s.AUDIENCE[g.draft.audience]} · «{g.draft.title}»</div>
      {edit != null ? <textarea className="adm-input" rows={3} value={edit} onChange={(e) => setEdit(e.target.value)} style={{ width: "100%", resize: "vertical", marginTop: 4 }} /> : <div className="adm-geo-msg"><span className="who">Utkast</span><span>{g.draft.body}</span></div>}
      {g.status === "open" && <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <button className="adm-btn adm-btn--dark adm-btn--sm" onClick={() => { g.status = "approved"; if (edit != null) g.draft.body = edit; s.KB.push({ id: "kb-" + g.id, title: g.draft.title, audience: g.draft.audience, status: "published", version: 1, owner: "Kari N.", from: "28.09.2026", body: g.draft.body }); toast("Publisert · assistenten kan sitere den nå"); tick(); }}>{edit != null ? "Publiser redigert" : "Godkjenn"}</button>
        {edit == null ? <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => setEdit(g.draft.body)}>Rediger</button> : <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEdit(null)}>Avbryt</button>}
        <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { g.status = "rejected"; toast("Avvist · spørsmålet rutes til menneske neste gang"); tick(); }}>Avvis</button>
      </div>}
    </div>
  );
}

/* ---------- KVALITET ---------- */
function QualityPanel({ toast }) {
  const s = MX(), tick = useSamTick(); const Q = s.QUALITY; const C = s.CONFIG;
  const Stat = ({ label, value, sub, tone }) => <div className="adm-geo-health"><div className="l">{label}</div><div className={"v" + (tone ? " " + tone : "")}>{value}</div>{sub && <div className="s">{sub}</div>}</div>;
  const tot = Q.escalations.reduce((a, [, n]) => a + n, 0);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ fontWeight: 800, flex: 1 }}>Assistenten · {Q.period}</div></div>
        <div className="adm-geo-hgrid" style={{ gridTemplateColumns: "repeat(6, minmax(0,1fr))", marginTop: 10 }}>
          <Stat label="CSAT" value={Q.csat.toString().replace(".", ",")} sub="av 5 · etter hver samtale" />
          <Stat label="Løst uten menneske" value={Q.deflection + " %"} />
          <Stat label="Tid til menneske" value={Q.timeToHuman} sub="median" />
          <Stat label="Løsningstid" value={Q.resolution} sub="median" />
          <Stat label="Gjenåpninger" value={Q.reopen + " %"} tone={Q.reopen > 5 ? "warn" : undefined} />
          <Stat label="Grunnlagsavvik" value={s.AUDITS.reduce((a, x) => a + x.issues, 0)} sub={"av " + s.AUDITS.length + " stikkprøver"} tone="warn" />
        </div>
      </div>
      <div className="adm-sup-layout half">
        <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Eskaleringsrate per årsak</div>{Q.escalations.map(([k, n]) => <div key={k} className="adm-liste-row" style={{ padding: "6px 0" }}><span style={{ minWidth: 170, fontSize: 13, fontWeight: 700 }}>{s.ESC[k]}</span><span style={{ flex: 1, height: 8, borderRadius: 99, background: "#EFECE6", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: Math.round(n / tot * 100) + "%", background: k === "safety" ? "#B9441A" : "#1E4F5C", borderRadius: 99 }}></span></span><span className="t-num" style={{ minWidth: 40, textAlign: "right", fontWeight: 800 }}>{Math.round(n / tot * 100)} %</span></div>)}</div>
        <div className="adm-card adm-card--pad">
          <div className="adm-label" style={{ marginBottom: 8 }}>Brytere</div>
          <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Assistent på (globalt)</div><div className="t-sub">Av = alle nye samtaler går rett til innboksen. Haster-køen er uansett aldri AI.</div></div><input type="checkbox" checked={!!C.assistantGlobal} onChange={(e) => { C.assistantGlobal = e.target.checked; tick(); toast(e.target.checked ? "Assistenten er på" : "Assistenten er av · alt går til mennesker"); }} /></label>
          {["kunde", "partner", "bud"].map((q) => <label key={q} className="adm-liste-row" style={{ cursor: "pointer", opacity: C.assistantGlobal ? 1 : .5 }}><div style={{ flex: 1 }}><div className="adm-label">Kø: {s.QUEUE[q]}</div><div className="t-sub">Åpen {C.hours[q].join("–")} · SLA {C.sla[q]} min</div></div><input type="checkbox" disabled={!C.assistantGlobal} checked={!!C.assistantEnabled[q]} onChange={(e) => { C.assistantEnabled[q] = e.target.checked; tick(); toast(s.QUEUE[q] + ": assistent " + (e.target.checked ? "på" : "av")); }} /></label>)}
          <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">Kø: Haster</div><div className="t-sub">24/7 on-call · {C.onCall.name} · {C.phone.onCall}</div></div><span className="adm-badge adm-badge--red">Aldri AI</span></div>
        </div>
      </div>
      <div className="adm-card adm-card--pad">
        <div className="adm-label" style={{ marginBottom: 6 }}>Stikkprøver · grunnlagssjekk</div>
        <div className="t-sub" style={{ marginBottom: 8, lineHeight: 1.5 }}>Tilfeldig utvalgte samtaler. Påstander som ikke er dekket av en artikkel eller serverstatus markeres i tråden og telles.</div>
        {s.AUDITS.map((x) => <div key={x.id} className="adm-liste-row" style={{ alignItems: "flex-start" }}><span className="t-mono t-sub" style={{ minWidth: 60 }}>{x.id}</span><span className="adm-badge adm-badge--gray" style={{ minWidth: 60, justifyContent: "center" }}>{s.QUEUE[x.party]}</span><div style={{ flex: 1 }}>{x.issues ? <React.Fragment><div style={{ fontWeight: 700, fontSize: 13.5, color: "#B9441A" }}>{x.issues} grunnlagsavvik · {x.claim}</div><div className="t-sub">{x.why}</div></React.Fragment> : <div style={{ fontWeight: 700, fontSize: 13.5, color: "#2E7E4F" }}>Alle påstander dekket</div>}<div className="t-sub">{x.at}{x.reviewer ? " · kontrollert av " + x.reviewer : ""}</div></div>{!x.reviewer && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { x.reviewer = "Super Admin"; toast("Kontrollert"); tick(); }}>Kontrollert</button>}</div>)}
      </div>
    </div>
  );
}

Object.assign(window, { ConvInbox, ConvView, KbPanel, QualityPanel, ChatCard, Msg });
