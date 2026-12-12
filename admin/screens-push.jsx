/* Ærend Dugnad Admin — Push-varsler.
   Komponér og publisér push-varsler til app-brukerne av Custom Dugnad-appen.
   Kjernefunksjon: velg HVILKEN seksjon i appen som åpnes når brukeren trykker
   på varselet (deep-link). Hver destinasjon mapper til en `screen` i appen. */

/* Deep-link-destinasjoner — speiler skjermene i Custom Dugnad.html (go("...")). */
const PUSH_TARGETS = [
  { id: "clubhome",   screen: "clubhome",    label: "Hjem",                icon: "flag",    group: "Konto",       hint: "Klubbens forside med poeng og moduler" },
  { id: "leaderboard",screen: "leaderboard", label: "Lagkonkurranse",      icon: "trophy",  group: "Engasjement", hint: "Tabellen — lagene kappes om premiene" },
  { id: "mypoints",   screen: "mypoints",    label: "Dine poeng",          icon: "sparkle", group: "Engasjement", hint: "Brukerens poeng, nivå og progresjon" },
  { id: "playercard", screen: "playercard",  label: "STØ-kort",            icon: "shield",  group: "Engasjement", hint: "Støttespiller-kortet med rating" },
  { id: "recap",      screen: "recap",       label: "Sesongoppsummering",  icon: "sparkle", group: "Engasjement", hint: "Årets høydepunkter for brukeren" },
  { id: "donate",     screen: "donate",      label: "Fast støtte",         icon: "heart",   group: "Bidra",       hint: "Sett opp eller endre fast månedlig støtte" },
  { id: "matkasser",  screen: "matkasser",   label: "Kampanjer",           icon: "box",     group: "Bidra",       hint: "Oversikt over aktive matkasse-kampanjer" },
  { id: "campaign",   screen: "campaign",    label: "Spesifikk kampanje",  icon: "tag",     group: "Bidra",       hint: "Åpner én valgt kampanje direkte", needsCampaign: true },
  { id: "store",      screen: "store",       label: "Klubbutikk",          icon: "store",   group: "Bidra",       hint: "Nettbutikken med klubbprodukter" },
  { id: "sveip",      screen: "sveip",       label: "Sveip-tilbud",        icon: "zap",     group: "Bidra",       hint: "Dagens sveipbare tilbud" },
  { id: "referral",   screen: "referral",    label: "Verv venner",         icon: "share",   group: "Bidra",       hint: "Vervekampanjen med delingslenke" },
  { id: "orders",     screen: "orders",      label: "Mine ordrer",         icon: "receipt", group: "Konto",       hint: "Ordrehistorikk og leveringsstatus" },
  { id: "profile",    screen: "profile",     label: "Profil",              icon: "user",    group: "Konto",       hint: "Brukerens profil og innstillinger" },
];
const PUSH_GROUPS = ["Engasjement", "Bidra", "Konto"];
const targetById = (id) => PUSH_TARGETS.find((t) => t.id === id);

/* Tidligere sendte / planlagte varsler (seed). */
const PUSH_LOG_SEED = [
  { id: "p1", title: "Sluttspurt i lagkonkurransen! 🏆", body: "Bare 3 dager igjen — sikre laget ditt en topp-3-plass før sesongen er over.", target: "leaderboard", audience: "Alle app-brukere", recipients: 1284, status: "sent", when: "I dag · 09:15", openRate: 0.42 },
  { id: "p2", title: "Ny grillkasse ute nå 🔥", body: "Sommerens Grillkasse er klar for bestilling — støtt Fana G16 med hvert kjøp.", target: "campaign", campaign: 5, audience: "Fana Fotball", recipients: 312, status: "sent", when: "I går · 17:40", openRate: 0.51 },
  { id: "p3", title: "Du er nær neste nivå ⭐", body: "20 poeng igjen til Sølv. Verv en venn og kom deg dit i dag.", target: "mypoints", audience: "Fast støtte-givere", recipients: 198, status: "sent", when: "27. jun · 12:00", openRate: 0.63 },
  { id: "p4", title: "Takk for at du støtter fast 💜", body: "Din månedlige støtte gjør en forskjell. Se hvordan klubben ligger an.", target: "donate", audience: "Fast støtte-givere", recipients: 198, status: "scheduled", when: "1. jul · 10:00", openRate: null },
];

function PushStatusBadge({ status }) {
  if (status === "sent") return <Badge label="Sendt" color="green" />;
  if (status === "scheduled") return <Badge label="Planlagt" color="amber" />;
  return <Badge label="Utkast" color="gray" />;
}

/* Live mobil-forhåndsvisning av låseskjerm-varselet. */
function PushPreview({ title, body, image, target, org }) {
  const tgt = targetById(target);
  return (
    <div className="adm-pushprev">
      <div className="ph">
        <div className="ph-time">9:41</div>
        <div className="ph-wm">torsdag 2. juli</div>
        <div className="adm-push-banner">
          <span className="ico" style={{ backgroundImage: "url(assets/aerend-mark.svg)" }}></span>
          <div className="bd">
            <div className="hd"><span className="ap">ÆREND DUGNAD</span><span className="tm">nå</span></div>
            <div className="ti">{title || "Varseltittel vises her"}</div>
            <div className="bo">{body || "Meldingsteksten til brukeren vises her."}</div>
            {image && <div className="im" style={{ backgroundImage: `url(${image})` }}></div>}
          </div>
        </div>
        <div className="adm-push-deep">
          <Icon name="navigation" size={13} />
          <span>Trykk åpner <strong>{tgt ? tgt.label : "Hjem"}</strong></span>
        </div>
      </div>
    </div>
  );
}

function PushNotifications({ nav, toast }) {
  const orgs = window.ADM.ORGS;
  const [log, setLog] = React.useState(PUSH_LOG_SEED);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [image, setImage] = React.useState(null);
  const [target, setTarget] = React.useState("leaderboard");
  const [campaign, setCampaign] = React.useState(window.ADM.CAMPAIGNS[0].id);
  const [aud, setAud] = React.useState("all");       // all | org | team | supporters
  const [orgId, setOrgId] = React.useState(orgs[0].id);
  const [teamId, setTeamId] = React.useState((window.ADM.teamsOf(orgs[0].id)[0] || {}).id || "");
  const [when, setWhen] = React.useState("now");      // now | schedule
  const [schedAt, setSchedAt] = React.useState("");
  const fileRef = React.useRef(null);

  const teams = window.ADM.teamsOf(orgId);
  const tgt = targetById(target);

  // Estimert mottakerantall fra app-brukere i seed-dataen.
  const allUsers = orgs.reduce((s, o) => s + window.ADM.teamsOf(o.id).reduce((a, t) => a + (t.users || 0), 0), 0);
  const orgUsers = window.ADM.teamsOf(orgId).reduce((a, t) => a + (t.users || 0), 0);
  const team = window.ADM.teamOf(orgId, teamId);
  const recipients = aud === "all" ? allUsers : aud === "org" ? orgUsers : aud === "team" ? (team ? team.users : 0) : Math.round(allUsers * 0.16);
  const audienceLabel = aud === "all" ? "Alle app-brukere" : aud === "org" ? window.ADM.orgById(orgId).name : aud === "team" ? `${window.ADM.orgById(orgId).short} · ${team ? team.name : ""}` : "Fast støtte-givere";

  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setImage(r.result);
    r.readAsDataURL(f);
  };

  const reset = () => { setTitle(""); setBody(""); setImage(null); };

  const publish = () => {
    if (!title.trim()) { toast("Skriv en tittel først"); return; }
    if (when === "schedule" && !schedAt) { toast("Velg tidspunkt for planlagt sending"); return; }
    const rec = {
      id: "p" + Date.now(), title: title.trim(), body: body.trim(), image,
      target, campaign: target === "campaign" ? campaign : undefined,
      audience: audienceLabel, recipients,
      status: when === "schedule" ? "scheduled" : "sent",
      when: when === "schedule" ? formatSched(schedAt) : "Akkurat nå", openRate: null,
    };
    setLog((l) => [rec, ...l]);
    toast(when === "schedule" ? "Varsel planlagt ✓" : `Varsel sendt til ${recipients.toLocaleString("nb-NO")} brukere ✓`);
    reset();
  };

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Push-varsler" }]} />
      <PageHead icon="bell" title="Push-varsler" sub="Komponér og publisér push-varsler til app-brukerne. Velg målgruppe og hvilken seksjon i appen som åpnes når varselet trykkes." />

      <div className="adm-push-grid">
        {/* ---- Komponér ---- */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Innhold</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Tittel" hint={`${title.length}/65 tegn · vises i fet skrift øverst i varselet`}>
                <input className="adm-input" maxLength={65} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="F.eks. Sluttspurt i lagkonkurransen! 🏆" />
              </Field>
              <Field label="Melding" hint={`${body.length}/140 tegn`}>
                <textarea className="adm-textarea" maxLength={140} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Kort, engasjerende tekst som forklarer hvorfor brukeren bør åpne appen." />
              </Field>
              <Field label="Bilde (valgfritt)" hint="Vises som rikt varsel på låseskjermen. 16:9 anbefales.">
                <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
                {image ? (
                  <div className="adm-push-imgrow">
                    <span className="thumb" style={{ backgroundImage: `url(${image})` }}></span>
                    <div className="meta"><div className="t-strong" style={{ fontSize: 13 }}>Bilde lagt til</div><div className="t-sub">Vises i varselet</div></div>
                    <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => fileRef.current.click()}><Icon name="refresh" size={14} />Bytt</button>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm danger" onClick={() => setImage(null)}><Icon name="x" size={14} />Fjern</button>
                  </div>
                ) : (
                  <button className="adm-push-drop" onClick={() => fileRef.current.click()}>
                    <Icon name="camera" size={18} /><span>Last opp bilde</span>
                  </button>
                )}
              </Field>
            </div>
          </div>

          {/* ---- Deep-link / destinasjon ---- */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 6 }}>Åpne i appen</h3>
            <p className="adm-muted" style={{ fontSize: 13, margin: "0 0 16px", lineHeight: 1.5 }}>Velg hvilken seksjon som åpnes når brukeren trykker på varselet. Destinasjonen avhenger av hva varselet handler om.</p>
            {PUSH_GROUPS.map((g) => (
              <div key={g} style={{ marginBottom: 16 }}>
                <div className="adm-push-grouplbl">{g}</div>
                <div className="adm-push-targets">
                  {PUSH_TARGETS.filter((t) => t.group === g).map((t) => (
                    <button key={t.id} className={"adm-push-target" + (target === t.id ? " is-on" : "")} onClick={() => setTarget(t.id)}>
                      <span className="ic"><Icon name={t.icon} size={17} /></span>
                      <span className="tx"><span className="lb">{t.label}</span><span className="hn">{t.hint}</span></span>
                      <span className="rd"></span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {tgt && tgt.needsCampaign && (
              <Field label="Hvilken kampanje?" hint="Varselet åpner denne kampanjen direkte.">
                <select className="adm-select" value={campaign} onChange={(e) => setCampaign(Number(e.target.value))}>
                  {window.ADM.CAMPAIGNS.map((c) => <option key={c.id} value={c.id}>{c.name} — {window.ADM.orgById(c.org).short}</option>)}
                </select>
              </Field>
            )}
          </div>

          {/* ---- Målgruppe + levering ---- */}
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Målgruppe & levering</h3>
            <Field label="Hvem skal motta varselet?">
              <div className="adm-seg" style={{ display: "flex", flexWrap: "wrap" }}>
                {[["all", "Alle"], ["org", "Organisasjon"], ["team", "Lag"], ["supporters", "Fast støtte-givere"]].map(([k, l]) => (
                  <button key={k} className={aud === k ? "on" : ""} onClick={() => setAud(k)}>{l}</button>
                ))}
              </div>
            </Field>
            {(aud === "org" || aud === "team") && (
              <div className="adm-form-grid" style={{ marginTop: 14 }}>
                <Field label="Organisasjon">
                  <select className="adm-select" value={orgId} onChange={(e) => { setOrgId(e.target.value); const t0 = window.ADM.teamsOf(e.target.value)[0]; setTeamId(t0 ? t0.id : ""); }}>
                    {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </Field>
                {aud === "team" && (
                  <Field label="Lag">
                    <select className="adm-select" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                      {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </Field>
                )}
              </div>
            )}
            <div className="adm-divider-h"></div>
            <Field label="Når skal det sendes?">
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

        {/* ---- Forhåndsvisning + handlinger (sticky) ---- */}
        <div className="adm-push-side">
          <PushPreview title={title} body={body} image={image} target={target} org={window.ADM.orgById(orgId)} />
          <div className="adm-card adm-card--pad" style={{ marginTop: 16 }}>
            <div className="adm-push-summary">
              <div className="row"><span className="adm-muted"><Icon name="user" size={14} />Mottakere</span><span className="v">{recipients.toLocaleString("nb-NO")}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="flag" size={14} />Målgruppe</span><span className="v">{audienceLabel}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="navigation" size={14} />Åpner</span><span className="v">{tgt ? tgt.label : "Hjem"}</span></div>
              <div className="row"><span className="adm-muted"><Icon name="clock" size={14} />Levering</span><span className="v">{when === "schedule" ? (schedAt ? formatSched(schedAt) : "Ikke valgt") : "Umiddelbart"}</span></div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
              <button className="adm-btn adm-btn--primary" style={{ width: "100%" }} onClick={publish}>
                <Icon name="send" size={16} />{when === "schedule" ? "Planlegg varsel" : "Send varsel nå"}
              </button>
              <button className="adm-btn adm-btn--soft" style={{ width: "100%" }} onClick={() => toast("Testvarsel sendt til din enhet")}>
                <Icon name="bell" size={15} />Send testvarsel til meg
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Historikk ---- */}
      <h3 className="adm-section-title" style={{ margin: "30px 0 14px" }}>Sendte & planlagte varsler</h3>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Varsel</th><th>Målgruppe</th><th>Åpner</th><th>Status</th><th>Tidspunkt</th><th className="num">Åpningsrate</th></tr></thead>
          <tbody>
            {log.map((p) => {
              const pt = targetById(p.target);
              return (
                <tr key={p.id}>
                  <td style={{ maxWidth: 340 }}>
                    <div className="adm-cellflex">
                      {p.image && <span className="adm-push-logthumb" style={{ backgroundImage: `url(${p.image})` }}></span>}
                      <div><div className="t-strong">{p.title}</div><div className="t-sub" style={{ whiteSpace: "normal" }}>{p.body}</div></div>
                    </div>
                  </td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.audience}<div className="t-sub">{p.recipients.toLocaleString("nb-NO")} mottakere</div></td>
                  <td><span className="adm-push-tchip"><Icon name={pt ? pt.icon : "flag"} size={13} />{pt ? pt.label : "Hjem"}</span></td>
                  <td><PushStatusBadge status={p.status} /></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{p.when}</td>
                  <td className="num t-num">{p.openRate != null ? Math.round(p.openRate * 100) + " %" : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatSched(v) {
  try {
    const d = new Date(v);
    return d.toLocaleDateString("nb-NO", { day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  } catch (e) { return v; }
}

Object.assign(window, { PushNotifications, PUSH_TARGETS });
