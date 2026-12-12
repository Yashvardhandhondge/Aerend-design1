/* Ærend Dugnad Admin — Delelenker (dugnadsmodus).
   Konfig (sats, vindu, av/på, tekstmaler), attribusjonsoversikt, misbruksvisning
   med hold-bryter og lenkestatistikk. Leser og skriver window.DG_SHARE
   (lib/share-links.js) — samme lager som appen, så endringer slår rett igjennom. */

function useShareStore() {
  const [, force] = React.useReducer((x) => x + 1, 0);
  React.useEffect(() => window.DG_SHARE.subscribe(force), []);
  return window.DG_SHARE;
}
const shFmt = (ts) => new Date(ts).toLocaleString("nb-NO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const SH_STATUS = { "tildelt": "green", "holdt": "amber", "kansellert": "red", "utenfor vindu": "gray", "av": "gray" };

function ShareLinksAdmin({ toast }) {
  const S = useShareStore();
  const [tab, setTab] = React.useState("config");
  const all = S.all();
  const flagged = S.anomalies().filter((a) => a.flags.length).length;
  const tabs = [
    { id: "config", label: "Konfig", icon: "settings" },
    { id: "attr", label: "Attribusjon", icon: "list", count: all.attributions.length },
    { id: "abuse", label: "Misbruk", icon: "alertTriangle", count: flagged || null },
    { id: "stats", label: "Lenkestatistikk", icon: "gauge" },
  ];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Gamification" }, { label: "Delelenker" }]} />
      <PageHead icon="share" title="Delelenker"
        sub="Personlige lenker per kampanje (reendugnad.no/s/{token}). Deleren får poeng for hvert kjøp via lenken — i appen eller på nett — aldri for selve delingen."
        actions={<span className={"adm-statchip" + (S.cfg().enabled ? " accent" : "")} style={{ fontSize: 12.5, padding: "7px 12px" }}><Icon name="power" size={13} />{S.cfg().enabled ? "Funksjonen er på" : "Funksjonen er av"}</span>} />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === "config" && <ShareConfig S={S} toast={toast} />}
      {tab === "attr" && <ShareAttribution S={S} />}
      {tab === "abuse" && <ShareAbuse S={S} toast={toast} />}
      {tab === "stats" && <ShareStats S={S} />}
    </div>
  );
}

const SH_TPL_FIELDS = [
  { group: "T16 · Pop-up når kampanjen går live", fields: [["popTitle", "Overskrift"], ["popBody", "Tekst"], ["popSub", "Presisering"]] },
  { group: "Varsel · Kampanjer/produkter", fields: [["notifCampTitle", "Tittel"], ["notifCampBody", "Tekst"]] },
  { group: "Varsel · Sosialt (kjøp via lenke)", fields: [["notifBuyTitle", "Tittel"], ["notifBuyBody", "Tekst"]] },
  { group: "Kampanjekort og delingsark", fields: [["badge", "Merke på kortet"], ["hint", "Poenglinje ved deleknappen"], ["shareText", "Ferdig delingstekst"], ["sharesExplain", "Forklaring i «Delinger»"]] },
];

function ShareConfig({ S, toast }) {
  const saved = S.cfg();
  const [f, setF] = React.useState(() => JSON.parse(JSON.stringify(saved)));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setT = (k, v) => setF((x) => ({ ...x, tpl: { ...x.tpl, [k]: v } }));
  const pts = f.followOwn ? f.ownPurchasePoints : f.customPoints;
  const preview = (s) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => ({ poeng: pts, domene: f.domain, lag: "Gutter 16–17", kampanje: "17. mai-spekemat", klubb: "Fana Fotball", kilde: f.domain, lenke: "https://" + f.domain + "/s/k3x9p2a" })[k] ?? m);
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.35fr)", gap: 18, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Funksjon</h3>
          <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
            <Toggle on={f.enabled} onClick={() => set("enabled", !f.enabled)} />
            <div><div className="adm-label">Delelenker med poeng</div><div className="t-sub">Av skjuler merket, deleknappen, T16 og «Delinger» i appen.</div></div>
          </label>
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Poeng og attribusjon</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Poeng per kjøp via lenke" hint="Ubegrenset antall kjøp. Gis kun når kjøpet er bekreftet — ikke for delingen.">
              <div className="adm-seg" style={{ marginBottom: 10 }}>
                <button className={f.followOwn ? "on" : ""} onClick={() => set("followOwn", true)}>Samme som eget kampanjekjøp</button>
                <button className={!f.followOwn ? "on" : ""} onClick={() => set("followOwn", false)}>Egen sats</button>
              </div>
              {f.followOwn
                ? <div className="t-sub">Følger eget kampanjekjøp: <b>{f.ownPurchasePoints} poeng</b> per kjøp.</div>
                : <input className="adm-input" type="number" min="0" value={f.customPoints} onChange={(e) => set("customPoints", Math.max(0, +e.target.value || 0))} />}
            </Field>
            <Field label="Attribusjonsvindu (dager)" hint="Kjøp innen så mange dager etter klikk på lenken gir poeng til deleren.">
              <input className="adm-input" type="number" min="1" max="365" value={f.attributionDays} onChange={(e) => set("attributionDays", Math.max(1, +e.target.value || 1))} />
            </Field>
            <Field label="Lenkedomene">
              <input className="adm-input" value={f.domain} onChange={(e) => set("domain", e.target.value)} />
            </Field>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="adm-btn adm-btn--ghost" disabled={!dirty} onClick={() => setF(JSON.parse(JSON.stringify(saved)))}>Forkast</button>
          <button className="adm-btn adm-btn--primary" disabled={!dirty} onClick={() => { S.setCfg(f); toast("Delelenker lagret — gjelder i appen nå"); }}><Icon name="check" size={16} />Lagre</button>
        </div>
      </div>

      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <h3 className="adm-section-title">Tekstmaler</h3>
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setF((x) => ({ ...x, tpl: { ...S.DEFAULT_CFG.tpl } }))}><Icon name="refresh" size={14} />Standardtekster</button>
        </div>
        <div className="t-sub" style={{ marginBottom: 16 }}>Variabler: <code>{"{poeng}"}</code> <code>{"{domene}"}</code> <code>{"{lag}"}</code> <code>{"{kampanje}"}</code> <code>{"{klubb}"}</code> <code>{"{kilde}"}</code> <code>{"{lenke}"}</code> — fylles fra konfig og live data.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {SH_TPL_FIELDS.map((g) => (
            <div key={g.group}>
              <div className="adm-eyebrow" style={{ marginBottom: 10 }}>{g.group}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {g.fields.map(([k, l]) => (
                  <Field key={k} label={l} hint={<span>Forhåndsvisning: {preview(f.tpl[k])}</span>}>
                    {k === "shareText" || k === "popSub" || k === "hint"
                      ? <textarea className="adm-textarea" rows={2} value={f.tpl[k]} onChange={(e) => setT(k, e.target.value)} />
                      : <input className="adm-input" value={f.tpl[k]} onChange={(e) => setT(k, e.target.value)} />}
                  </Field>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShareAttribution({ S }) {
  const [q, setQ] = React.useState("");
  const [camp, setCamp] = React.useState("all");
  const [src, setSrc] = React.useState("all");
  const [st, setSt] = React.useState("all");
  const all = S.all().attributions;
  const ql = q.trim().toLowerCase();
  const rows = all.filter((a) => (camp === "all" || a.campId === camp) && (src === "all" || a.source === src) && (st === "all" || a.status === st)
    && (!ql || (a.sharerName + " " + a.orderId + " " + S.campMeta(a.campId).title).toLowerCase().includes(ql)));
  const camps = Array.from(new Set(all.map((a) => a.campId)));
  const sum = rows.reduce((s, a) => s + a.points, 0);
  return (
    <div className="adm-tablewrap">
      <div className="adm-tabletop" style={{ flexWrap: "wrap", gap: 10 }}>
        <div className="adm-minisearch" style={{ width: 240 }}><Icon name="search" size={15} /><input placeholder="Søk deler, ordre, kampanje…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="adm-select" style={{ width: 210 }} value={camp} onChange={(e) => setCamp(e.target.value)}>
          <option value="all">Alle kampanjer</option>
          {camps.map((id) => { const c = S.campMeta(id); return <option key={id} value={id}>{c.title} · {c.team}</option>; })}
        </select>
        <div className="adm-seg">
          {[["all", "Alle kilder"], ["app", "App"], ["web", "Web"]].map(([k, l]) => <button key={k} className={src === k ? "on" : ""} onClick={() => setSrc(k)}>{l}</button>)}
        </div>
        <select className="adm-select" style={{ width: 150 }} value={st} onChange={(e) => setSt(e.target.value)}>
          <option value="all">Alle statuser</option>
          {Object.keys(SH_STATUS).map((k) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}
        </select>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{rows.length} ordre · {sum} poeng</span>
      </div>
      <table className="adm-table">
        <thead><tr><th>Deler</th><th>Kampanje</th><th>Ordre</th><th>Kilde</th><th>Tidspunkt</th><th>Status</th><th className="num">Poeng</th></tr></thead>
        <tbody>
          {rows.slice(0, 80).map((a) => { const c = S.campMeta(a.campId); return (
            <tr key={a.id}>
              <td><div className="adm-cellflex"><Avatar name={a.sharerName} size={28} /><span style={{ fontWeight: 700 }}>{a.sharerName}</span></div></td>
              <td><div className="t-strong">{c.title}</div><div className="t-sub">{c.club} · {c.team}</div></td>
              <td className="t-mono">{a.orderId}</td>
              <td><Badge label={a.source === "web" ? "Web · " + S.cfg().domain : "App"} color={a.source === "web" ? "purple" : "mid"} dot={false} /></td>
              <td className="adm-muted" style={{ fontSize: 13 }}>{shFmt(a.at)}</td>
              <td><Badge label={a.status[0].toUpperCase() + a.status.slice(1)} color={SH_STATUS[a.status] || "gray"} /></td>
              <td className="num t-num">{a.points ? "+" + a.points : "—"}</td>
            </tr>
          ); })}
          {rows.length === 0 && <tr><td colSpan={7} className="adm-muted" style={{ textAlign: "center", padding: 28 }}>Ingen attribusjoner matcher filteret.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ShareAbuse({ S, toast }) {
  const list = S.anomalies();
  const flagged = list.filter((a) => a.flags.length);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="adm-banner" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <Icon name="info" size={17} />
        <div>Hold stopper <b>fremtidige</b> utbetalinger mens saken vurderes. Allerede tildelte poeng trekkes ikke tilbake. Nye kjøp via lenken registreres med status «Holdt».</div>
      </div>
      <div className="adm-kpis">
        <Kpi icon="alertTriangle" label="Delere med avvik" value={flagged.length} variant={flagged.length ? "warn" : null} />
        <Kpi icon="pause" label="På hold" value={list.filter((a) => a.held).length} />
        <Kpi icon="user" label="Aktive delere" value={list.length} />
      </div>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Deler</th><th>Avvik</th><th className="num">Ordre</th><th className="num">Poeng tildelt</th><th>Hold</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.uid}>
                <td><div className="adm-cellflex"><Avatar name={a.name} size={30} /><span style={{ fontWeight: 700 }}>{a.name}</span></div></td>
                <td>{a.flags.length
                  ? <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{a.flags.map((fl) => <Badge key={fl.k} label={fl.label} color="amber" />)}</div>
                  : <span className="adm-muted" style={{ fontSize: 13 }}>Ingen avvik</span>}</td>
                <td className="num t-num">{a.orders}</td>
                <td className="num t-num">{a.points}</td>
                <td><label style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                  <Toggle on={a.held} onClick={() => { S.setHold(a.uid, !a.held); toast(a.held ? a.name + " er tatt av hold" : a.name + " er satt på hold — fremtidige utbetalinger stoppes"); }} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: a.held ? "var(--ae-warning, #b7791f)" : "var(--ae-gray-500)" }}>{a.held ? "På hold" : "Aktiv"}</span>
                </label></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ShareStats({ S }) {
  const rows = S.stats();
  const tot = rows.reduce((s, r) => ({ shares: s.shares + r.shares, clicks: s.clicks + r.clicks, conv: s.conv + r.conversions, pts: s.pts + r.points }), { shares: 0, clicks: 0, conv: 0, pts: 0 });
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="adm-kpis">
        <Kpi icon="share" label="Delinger" value={tot.shares} />
        <Kpi icon="link" label="Klikk" value={tot.clicks} />
        <Kpi icon="cart" label="Konverteringer" value={tot.conv} delta={pct(tot.conv, tot.clicks) + " % av klikk"} />
        <Kpi icon="star" label="Poeng tildelt" value={tot.pts} />
      </div>
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr><th>Kampanje</th><th className="num">Delere</th><th className="num">Delinger</th><th className="num">Klikk</th><th className="num">Konverteringer</th><th className="num">Konv.-rate</th><th className="num">Poeng</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.campId}>
                <td><div className="t-strong">{r.camp.title}</div><div className="t-sub">{r.camp.club} · {r.camp.team}</div></td>
                <td className="num t-num">{r.sharers}</td>
                <td className="num t-num">{r.shares}</td>
                <td className="num t-num">{r.clicks}</td>
                <td className="num t-num">{r.conversions}</td>
                <td className="num t-num">{pct(r.conversions, r.clicks)} %</td>
                <td className="num t-num">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

Object.assign(window, { ShareLinksAdmin });
