/* Ærend Dugnad Admin — In-app varsler.
   Styrer varselfeeden i Custom Dugnad-appen: maler per varseltype (så copy kan
   endres uten app-release), generelle System-beskjeder, og en read-only
   oversikt for support. Dette er IKKE push — push ligger i egen modul. */

const NCATS = [
  { id: "poeng",    label: "Poeng og STØ",           short: "Poeng",     color: "purple", icon: "star",  desc: "Poeng, nivåer, merker og sesongoppsummering." },
  { id: "kampanje", label: "Kampanjer og produkter", short: "Kampanjer", color: "green",  icon: "box",   desc: "Nye kampanjer og matkasser fra klubben." },
  { id: "sosial",   label: "Sosialt",                short: "Sosialt",   color: "amber",  icon: "share", desc: "Verving, venner og bevegelse på topplista." },
  { id: "system",   label: "System",                 short: "System",    color: "blue",   icon: "info",  desc: "Ukens oppdrag og beskjeder fra Ærend." },
];
const ncat = (id) => NCATS.find((c) => c.id === id) || NCATS[3];

/* Dyplenke-mål — kun dugnad-skjermer. Ingen kommersielle destinasjoner. */
const NTARGETS = [
  { id: "mypoints",    label: "Dine poeng",         icon: "sparkle" },
  { id: "playercard",  label: "STØ-kort",           icon: "shield" },
  { id: "leaderboard", label: "Lagkonkurransen",    icon: "trophy" },
  { id: "recap",       label: "Sesongoppsummering", icon: "flag" },
  { id: "matkasser",   label: "Kampanjer",          icon: "box" },
  { id: "campaign",    label: "Spesifikk kampanje", icon: "tag" },
  { id: "store",       label: "Klubbutikk",         icon: "store" },
  { id: "referral",    label: "Verv venner",        icon: "share" },
  { id: "missions",    label: "Oppdrag",            icon: "zap" },
  { id: "clubhome",    label: "Klubbhjem",          icon: "flag" },
  { id: "delinger",    label: "Delinger (profil)",  icon: "share" },
];
const ntarget = (id) => NTARGETS.find((t) => t.id === id) || NTARGETS[NTARGETS.length - 1];

/* Malene appen bruker. {krøllparenteser} fylles av hendelsen som utløser varselet. */
const NOTIF_TEMPLATES_SEED = [
  { id: "t1",  cat: "poeng",    name: "Poeng tjent",        title: "Du fikk +{poeng} poeng",        body: "Takk for kjøpet {sted}",                          target: "mypoints",    vars: ["poeng", "sted"],        on: true,  sent7d: 842 },
  { id: "t2",  cat: "poeng",    name: "Nytt nivå",          title: "Du nådde {nivå}",               body: "Nytt nivå på STØ-kortet ditt",                    target: "playercard",  vars: ["nivå"],                 on: true,  sent7d: 61 },
  { id: "t3",  cat: "poeng",    name: "Merke låst opp",     title: "Nytt merke låst opp",           body: "«{merke}» er lagt til i samlingen din",           target: "mypoints",    vars: ["merke"],                on: true,  sent7d: 118 },
  { id: "t4",  cat: "poeng",    name: "Sesongen er over",   title: "Sesongen er over — se kortet ditt", body: "Årets oppsummering er klar",                  target: "recap",       vars: [],                       on: false, sent7d: 0 },
  { id: "t5",  cat: "kampanje", name: "Ny kampanje",        title: "Ny kampanje fra laget ditt",    body: "{lag} har lagt ut {kampanje}",                    target: "matkasser",   vars: ["lag", "kampanje"],      on: true,  sent7d: 1204 },
  { id: "t6",  cat: "kampanje", name: "Ny matkasse",        title: "En ny matkasse er tilgjengelig", body: "{butikk} har lagt ut {produkt} på nytt",          target: "matkasser",   vars: ["butikk", "produkt"],    on: true,  sent7d: 388 },
  { id: "t7",  cat: "kampanje", name: "Kampanje avsluttes", title: "Siste sjanse: {kampanje}",      body: "Kampanjen stenger om {timer} timer",              target: "campaign",    vars: ["kampanje", "timer"],    on: true,  sent7d: 96 },
  { id: "t8",  cat: "sosial",   name: "Verving fullført",   title: "Vervingen din er fullført",     body: "{navn} ble medlem — du fikk {poeng} poeng",       target: "referral",    vars: ["navn", "poeng"],        on: true,  sent7d: 74 },
  { id: "t9",  cat: "sosial",   name: "Venn ble medlem",    title: "En venn ble medlem",            body: "{navn} støtter nå {lag}",                         target: "leaderboard", vars: ["navn", "lag"],          on: true,  sent7d: 152 },
  { id: "t10", cat: "sosial",   name: "Forbigått på tabellen", title: "Noen gikk forbi deg på topplista", body: "{navn} ligger nå {poeng} poeng foran deg",   target: "leaderboard", vars: ["navn", "poeng"],        on: true,  sent7d: 431 },
  { id: "t11", cat: "system",   name: "Ukens oppdrag",      title: "Nye oppdrag denne uken",        body: "{antall} nye oppdrag gir deg poeng fram til søndag", target: "missions",  vars: ["antall"],               on: true,  sent7d: 1284 },
  { id: "t12", cat: "system",   name: "Generell beskjed",   title: "{tittel}",                      body: "{tekst}",                                         target: "clubhome",    vars: ["tittel", "tekst"],      on: true,  sent7d: 2 },
  /* Delelenker — teksten redigeres under Delelenker › Konfig (én kilde). */
  ...(window.DG_SHARE ? [
    { id: "t13", cat: "kampanje", name: "Ny kampanje · del og tjen", title: window.DG_SHARE.cfg().tpl.notifCampTitle, body: window.DG_SHARE.cfg().tpl.notifCampBody, target: "campaign", vars: ["lag", "kampanje", "poeng"], on: true, sent7d: 318 },
    { id: "t14", cat: "sosial",   name: "Kjøp via delelenke",        title: window.DG_SHARE.cfg().tpl.notifBuyTitle,  body: window.DG_SHARE.cfg().tpl.notifBuyBody,  target: "delinger", vars: ["poeng", "kampanje", "kilde"], on: true, sent7d: 74 },
  ] : []),
];

const BROADCAST_SEED = [
  { id: "b1", title: "Sesongen nærmer seg slutten", body: "Poengene fryses 30. juni — se hvor laget ditt ligger an.", audience: "Alle app-brukere", recipients: 1284, status: "sent", when: "I dag · 08:00", target: "leaderboard", read: 0.58 },
  { id: "b2", title: "Ny funksjon: sesongoppsummering", body: "Se hva du og laget fikk til i år. Ligger under Dine poeng.", audience: "Sædalen IL", recipients: 412, status: "sent", when: "I går · 16:30", target: "recap", read: 0.41 },
  { id: "b3", title: "Dugnadshelg 12.–13. juli", body: "Ekstra poeng på alle matkasser gjennom helgen.", audience: "Alle app-brukere", recipients: 1284, status: "scheduled", when: "10. jul · 09:00", target: "matkasser", read: null },
];

const NLOG_SEED = [
  { id: "l1",  user: "Didrik Eide",    club: "Sædalen IL",   cat: "poeng",    title: "Du fikk +20 poeng",             when: "I dag · 12:04", read: false },
  { id: "l2",  user: "Didrik Eide",    club: "Sædalen IL",   cat: "sosial",   title: "Vervingen din er fullført",     when: "I dag · 10:18", read: false },
  { id: "l3",  user: "Ingrid Sæle",    club: "Fana Fotball", cat: "kampanje", title: "Ny kampanje fra laget ditt",    when: "I dag · 09:14", read: true },
  { id: "l4",  user: "Mathias Rong",   club: "Sædalen IL",   cat: "kampanje", title: "Ny kampanje fra laget ditt",    when: "I dag · 09:14", read: false },
  { id: "l5",  user: "Ingrid Sæle",    club: "Fana Fotball", cat: "poeng",    title: "Du nådde Gull",                 when: "I går · 19:02", read: true },
  { id: "l6",  user: "Sondre Vik",     club: "Sædalen IL",   cat: "system",   title: "Nye oppdrag denne uken",        when: "I går · 08:00", read: true },
  { id: "l7",  user: "Didrik Eide",    club: "Sædalen IL",   cat: "sosial",   title: "Noen gikk forbi deg på topplista", when: "I går · 07:41", read: true },
  { id: "l8",  user: "Hanne Lid",      club: "BSK Brann",    cat: "poeng",    title: "Nytt merke låst opp",           when: "2 dager siden", read: true },
  { id: "l9",  user: "Mathias Rong",   club: "Sædalen IL",   cat: "kampanje", title: "En ny matkasse er tilgjengelig", when: "3 dager siden", read: false },
  { id: "l10", user: "Sondre Vik",     club: "Sædalen IL",   cat: "system",   title: "Sesongen nærmer seg slutten",   when: "3 dager siden", read: true },
];

/* Live-forhåndsvisning av raden slik den ser ut i appens feed. */
function NotifPreview({ cat, title, body, target }) {
  const c = ncat(cat), t = ntarget(target);
  const fill = (s) => (s || "").replace(/\{(\w+)\}/g, (_, k) => "‹" + k + "›");
  return (
    <div className="adm-nprev">
      <div className="hd"><Icon name="bell" size={13} />Slik ser den ut i appen</div>
      <div className="row">
        <span className={"ic " + c.color}><Icon name={c.icon} size={17} /></span>
        <div className="tx">
          <div className="t">{fill(title) || "Varseltittel"}</div>
          <div className="s">{fill(body) || "Meldingsteksten vises her."}</div>
          <div className="w"><span className={"cat " + c.color}>{c.short}</span>2 t siden</div>
        </div>
        <span className="dot"></span>
      </div>
      <div className="deep"><Icon name="navigation" size={12} /><span>Trykk åpner <strong>{t.label}</strong></span></div>
    </div>
  );
}

/* ---- Fane 1: varseltyper og maler ---- */
function NotifTemplates({ list, setList, toast }) {
  const [sel, setSel] = React.useState(list[0].id);
  const cur = list.find((t) => t.id === sel) || list[0];
  const patch = (p) => setList(list.map((t) => t.id === cur.id ? { ...t, ...p } : t));
  const insert = (v) => patch({ body: (cur.body || "") + "{" + v + "}" });
  const onCount = list.filter((t) => t.on).length;
  return (
    <div className="adm-notif-grid">
      <div className="adm-notif-list">
        <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.5 }}>
          Malene appen bruker når en hendelse utløser et varsel. Endringer her slår inn uten ny app-release. {onCount} av {list.length} typer er aktive.
        </p>
        {NCATS.map((c) => (
          <div className="adm-card adm-card--pad" key={c.id} style={{ marginBottom: 14 }}>
            <div className="adm-notif-cathead">
              <span className={"ic " + c.color}><Icon name={c.icon} size={15} /></span>
              <div><div className="nm">{c.label}</div><div className="ds">{c.desc}</div></div>
            </div>
            <div className="adm-notif-rows">
              {list.filter((t) => t.cat === c.id).map((t) => (
                <button key={t.id} className={"adm-notif-row" + (sel === t.id ? " is-on" : "") + (t.on ? "" : " is-off")} onClick={() => setSel(t.id)}>
                  <div className="tx">
                    <div className="nm">{t.name}{!t.on && <span className="pause">Av</span>}</div>
                    <div className="tm">{t.title}</div>
                  </div>
                  <span className="ct">{t.sent7d.toLocaleString("nb-NO")}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="adm-notif-side">
        <div className="adm-card adm-card--pad">
          <div className="adm-notif-edithead">
            <div>
              <div className="adm-notif-editcat"><span className={"pip " + ncat(cur.cat).color}></span>{ncat(cur.cat).label}</div>
              <h3 className="adm-section-title" style={{ margin: "4px 0 0" }}>{cur.name}</h3>
            </div>
            <Toggle on={cur.on} onClick={() => { patch({ on: !cur.on }); toast(cur.name + (cur.on ? " er slått av" : " er slått på")); }} />
          </div>
          <div className="adm-divider-h"></div>
          <Field label="Tittel-mal" full>
            <input className="adm-input" value={cur.title} onChange={(e) => patch({ title: e.target.value })} />
          </Field>
          <Field label="Tekst-mal" hint="Én linje. Vises under tittelen i feeden." full>
            <textarea className="adm-input" rows={2} value={cur.body} onChange={(e) => patch({ body: e.target.value })}></textarea>
          </Field>
          {cur.vars.length > 0 && (
            <div className="adm-notif-vars">
              <span className="lb">Variabler</span>
              {cur.vars.map((v) => <button key={v} className="vr" onClick={() => insert(v)}>{"{" + v + "}"}</button>)}
            </div>
          )}
          <Field label="Åpner i appen" hint="Skjermen brukeren sendes til ved trykk." full>
            <select className="adm-select" value={cur.target} onChange={(e) => patch({ target: e.target.value })}>
              {NTARGETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
          <NotifPreview cat={cur.cat} title={cur.title} body={cur.body} target={cur.target} />
          <button className="adm-btn adm-btn--primary" style={{ width: "100%", marginTop: 16 }} onClick={() => toast("Malen for «" + cur.name + "» er lagret")}>
            <Icon name="check" size={16} />Lagre mal
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---- Fane 2: generelle beskjeder ---- */
function NotifBroadcasts({ toast }) {
  const orgs = window.ADM.ORGS;
  const [log, setLog] = React.useState(BROADCAST_SEED);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [target, setTarget] = React.useState("clubhome");
  const [aud, setAud] = React.useState("all");
  const [orgId, setOrgId] = React.useState(orgs[0].id);
  const [seg, setSeg] = React.useState("supporters");
  const [when, setWhen] = React.useState("now");
  const [schedAt, setSchedAt] = React.useState("");

  const audienceLabel = aud === "all" ? "Alle app-brukere" : aud === "org" ? window.ADM.orgById(orgId).name : seg === "supporters" ? "Fast støtte-givere" : "Nye brukere (siste 30 dager)";
  const recipients = aud === "all" ? 1284 : aud === "org" ? 412 : seg === "supporters" ? 198 : 141;

  const publish = () => {
    if (!title.trim()) { toast("Skriv en tittel først"); return; }
    setLog([{ id: "b" + Date.now(), title, body, audience: audienceLabel, recipients, target, status: when === "schedule" ? "scheduled" : "sent", when: when === "schedule" ? (schedAt || "Ikke valgt") : "Nå", read: null }, ...log]);
    setTitle(""); setBody("");
    toast(when === "schedule" ? "Beskjeden er planlagt" : "Beskjeden er sendt til " + recipients.toLocaleString("nb-NO") + " brukere");
  };

  return (
    <React.Fragment>
      <div className="adm-notif-grid">
        <div className="adm-notif-list">
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Ny beskjed</h3>
            <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 16px", lineHeight: 1.5 }}>
              Generelle beskjeder havner i System-kategorien i appen. Brukere som har slått av System, får dem ikke.
            </p>
            <Field label="Tittel" hint="Maks omtrent 40 tegn — lengre titler brytes i feeden." full>
              <input className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="f.eks. Dugnadshelg 12.–13. juli" />
            </Field>
            <Field label="Tekst" hint="Én linje i feeden. Hold den kort og konkret." full>
              <textarea className="adm-input" rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Ekstra poeng på alle matkasser gjennom helgen."></textarea>
            </Field>
            <Field label="Åpner i appen" full>
              <select className="adm-select" value={target} onChange={(e) => setTarget(e.target.value)}>
                {NTARGETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </Field>
          </div>

          <div className="adm-card adm-card--pad" style={{ marginTop: 16 }}>
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Målgruppe og tidspunkt</h3>
            <Field label="Hvem skal motta beskjeden?">
              <div className="adm-seg" style={{ display: "flex", flexWrap: "wrap" }}>
                {[["all", "Alle"], ["org", "Én klubb"], ["segment", "Segment"]].map(([k, l]) => (
                  <button key={k} className={aud === k ? "on" : ""} onClick={() => setAud(k)}>{l}</button>
                ))}
              </div>
            </Field>
            {aud === "org" && (
              <Field label="Klubb" full>
                <select className="adm-select" value={orgId} onChange={(e) => setOrgId(e.target.value)}>
                  {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </Field>
            )}
            {aud === "segment" && (
              <Field label="Segment" full>
                <select className="adm-select" value={seg} onChange={(e) => setSeg(e.target.value)}>
                  <option value="supporters">Fast støtte-givere</option>
                  <option value="new">Nye brukere (siste 30 dager)</option>
                </select>
              </Field>
            )}
            <div className="adm-divider-h"></div>
            <Field label="Når skal den sendes?">
              <div className="adm-seg">
                {[["now", "Send nå"], ["schedule", "Planlegg"]].map(([k, l]) => (
                  <button key={k} className={when === k ? "on" : ""} onClick={() => setWhen(k)}>{l}</button>
                ))}
              </div>
            </Field>
            {when === "schedule" && (
              <Field label="Tidspunkt" full>
                <input className="adm-input" type="datetime-local" value={schedAt} onChange={(e) => setSchedAt(e.target.value)} />
              </Field>
            )}
          </div>
        </div>

        <div className="adm-notif-side">
          <div className="adm-card adm-card--pad">
            <NotifPreview cat="system" title={title} body={body} target={target} />
            <div className="adm-push-summary" style={{ marginTop: 16 }}>
              <div className="row"><span className="adm-muted"><Icon name="user" size={14} />Mottakere</span><span className="v">{recipients.toLocaleString("nb-NO")}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="flag" size={14} />Målgruppe</span><span className="v">{audienceLabel}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="clock" size={14} />Levering</span><span className="v">{when === "schedule" ? (schedAt || "Ikke valgt") : "Umiddelbart"}</span></div>
            </div>
            <button className="adm-btn adm-btn--primary" style={{ width: "100%", marginTop: 18 }} onClick={publish}>
              <Icon name="send" size={16} />{when === "schedule" ? "Planlegg beskjed" : "Send beskjed nå"}
            </button>
          </div>
        </div>
      </div>

      <h3 className="adm-section-title" style={{ margin: "30px 0 14px" }}>Sendte og planlagte beskjeder</h3>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Beskjed</th><th>Målgruppe</th><th>Åpner</th><th>Status</th><th>Tidspunkt</th><th className="num">Lest</th></tr></thead>
          <tbody>
            {log.map((b) => (
              <tr key={b.id}>
                <td style={{ maxWidth: 360 }}><div className="t-strong">{b.title}</div><div className="t-sub" style={{ whiteSpace: "normal" }}>{b.body}</div></td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{b.audience}<div className="t-sub">{b.recipients.toLocaleString("nb-NO")} mottakere</div></td>
                <td><span className="adm-push-tchip"><Icon name={ntarget(b.target).icon} size={13} />{ntarget(b.target).label}</span></td>
                <td>{b.status === "sent" ? <Badge label="Sendt" color="green" /> : <Badge label="Planlagt" color="amber" />}</td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{b.when}</td>
                <td className="num t-num">{b.read != null ? Math.round(b.read * 100) + " %" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </React.Fragment>
  );
}

/* ---- Fane 3: oversikt (read-only) ---- */
function NotifLog() {
  const [cat, setCat] = React.useState("all");
  const [q, setQ] = React.useState("");
  const rows = NLOG_SEED.filter((r) => (cat === "all" || r.cat === cat) && (!q || (r.user + r.title + r.club).toLowerCase().includes(q.toLowerCase())));
  const unread = NLOG_SEED.filter((r) => !r.read).length;
  return (
    <React.Fragment>
      <div className="adm-kpis" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 18 }}>
        <Kpi icon="bell" label="Varsler siste 7 dager" value="4 852" />
        <Kpi icon="check" label="Lest" value="63" unit="%" />
        <Kpi icon="navigation" label="Trykket videre" value="21" unit="%" />
        <Kpi icon="eye" label="Uleste nå" value={unread.toString()} />
      </div>
      <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.5 }}>
        Read-only logg for support: hvem fikk hva, når, og om det er lest. Ingen redigering her.
      </p>
      <div className="adm-tablewrap">
        <div className="adm-tabletop">
          <div className="adm-seg">
            <button className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>Alle</button>
            {NCATS.map((c) => <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.short}</button>)}
          </div>
          <input className="adm-input" style={{ maxWidth: 260 }} placeholder="Søk bruker eller varsel …" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <table className="adm-table">
          <thead><tr><th>Bruker</th><th>Klubb</th><th>Varsel</th><th>Kategori</th><th>Tidspunkt</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6}><div className="adm-muted" style={{ padding: "26px 0", textAlign: "center", fontSize: 13 }}>Ingen treff.</div></td></tr>
            ) : rows.map((r) => (
              <tr key={r.id}>
                <td><div className="adm-cellflex"><Avatar name={r.user} size={30} /><span className="t-strong">{r.user}</span></div></td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{r.club}</td>
                <td className="t-strong">{r.title}</td>
                <td><span className={"adm-ncat " + ncat(r.cat).color}><Icon name={ncat(r.cat).icon} size={12} />{ncat(r.cat).short}</span></td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{r.when}</td>
                <td>{r.read ? <Badge label="Lest" color="gray" /> : <Badge label="Ulest" color="purple" />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </React.Fragment>
  );
}

function InAppNotifications({ nav, toast }) {
  const [tab, setTab] = React.useState("templates");
  const [list, setList] = React.useState(NOTIF_TEMPLATES_SEED);
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Varsler" }]} />
      <PageHead icon="bell" title="Varsler" sub="In-app varselfeeden i Custom Dugnad-appen — maler, generelle beskjeder og logg. Push-varsler ligger i egen modul." />
      <Tabs
        tabs={[{ id: "templates", label: "Varseltyper og maler" }, { id: "broadcasts", label: "Generelle beskjeder" }, { id: "log", label: "Oversikt" }]}
        active={tab} onChange={setTab} />
      {tab === "templates" && <NotifTemplates list={list} setList={setList} toast={toast} />}
      {tab === "broadcasts" && <NotifBroadcasts toast={toast} />}
      {tab === "log" && <NotifLog />}
    </div>
  );
}

Object.assign(window, { InAppNotifications, NCATS, NTARGETS });
