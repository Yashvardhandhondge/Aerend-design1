/* Ærend Dugnad Admin — GAMIFICATION control module.
   Control surface for the four customer-app gamification modules built around
   the STØ card: (A) feature flags, (B) form mechanic, (C) weekly missions,
   (D) special cards, (E) transfer window & seasons.

   Design note: additive only — matches the existing admin design system, reuses
   the shared components (PageHead/Tabs/Field/Toggle/Kpi/Badge) and never touches
   the points calculation. All triggers are activity-based; membership appears
   only as a positive multiplier. This file holds the shell + tabs A & B; the
   heavier tabs (C/D/E) live in screens-gamification2.jsx. */

/* ------- shared little helpers (used across gamification tabs) ------- */
function GamiOffBanner({ on, label }) {
  if (on) return null;
  return (
    <div className="adm-banner" style={{ marginBottom: 18, padding: "11px 14px", background: "rgba(201,138,26,.1)", color: "var(--ae-warning)" }}>
      <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.5)" }}><Icon name="pause" size={15} /></div>
      <div style={{ fontSize: 12.5 }}><strong>{label} er skrudd av.</strong> Du kan fortsatt konfigurere modulen her — endringene lagres, men vises ikke i appen før modulen slås på under <em>Innstillinger</em>.</div>
    </div>
  );
}

/* Mini STØ-card preview swatch (gradient by hex). */
function gamiGrad(c) { return `linear-gradient(135deg, color-mix(in srgb, ${c} 42%, #fff) 0%, ${c} 52%, color-mix(in srgb, ${c} 60%, #000) 100%)`; }
function GamiMiniCard({ color, kicker, title, icon }) {
  return (
    <div style={{ width: 120, height: 72, borderRadius: 13, background: gamiGrad(color), boxShadow: "0 1px 1px rgba(255,255,255,.6) inset, 0 10px 20px -14px rgba(0,0,0,.55)", padding: "10px 12px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, boxShadow: "0 0 0 2px rgba(255,255,255,.6)" }}></span>
        <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".06em", color: "rgba(0,0,0,.55)", textTransform: "uppercase" }}>{kicker || "SPESIAL"}</span>
      </div>
      <div style={{ fontSize: 12, fontWeight: 800, color: "rgba(0,0,0,.74)", lineHeight: 1.1 }}>{title || "—"}</div>
      <span style={{ position: "absolute", top: 7, right: 9, color: "rgba(0,0,0,.4)" }}><Icon name={icon || "sparkle"} size={13} fill /></span>
    </div>
  );
}

/* Small labelled number stepper reused for form points / caps. */
function GamiNum({ value, onChange, unit, width = 64, accent }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", flexShrink: 0, background: "#fff", border: "1.5px solid var(--ae-gray-200)", borderRadius: 11, overflow: "hidden" }}>
      <input className="adm-pointsinput" style={{ width, textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 800, fontSize: 15, color: accent || "var(--ae-purple-700)", border: "none", background: "transparent", padding: "9px 4px 9px 10px", outline: "none" }} value={value} onChange={onChange} inputMode="numeric" />
      {unit && <span style={{ fontSize: 11, fontWeight: 700, color: "var(--ae-gray-500)", padding: "0 11px 0 4px", letterSpacing: ".02em" }}>{unit}</span>}
    </div>
  );
}

/* ===================================================================
   SHELL — Gamification section with 5 tabs. Feature flags live here so
   every tab can reflect its on/off state.
   =================================================================== */
function GlobalGamification({ toast }) {
  const [tab, setTab] = React.useState("settings");
  const [flags, setFlags] = React.useState({
    form_enabled: true, streaks_enabled: true, season_goals_enabled: true, badges_enabled: true, transfer_window: false,
  });
  const setFlag = (k, v) => setFlags((f) => ({ ...f, [k]: v }));

  const tabs = [
    { id: "settings", label: "Innstillinger", icon: "settings" },
    { id: "rating", label: "STØ-rating", icon: "gauge" },
    { id: "formgoals", label: "Form & Sesongmål", icon: "zap" },
    { id: "cards", label: "Merker", icon: "shield" },
    { id: "transfer", label: "Overgangsvindu", icon: "refresh" },
    { id: "carryover", label: "Sesong-carryover", icon: "flag" },
  ];
  const onCount = Object.values(flags).filter(Boolean).length;

  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Gamification" }]} />
      <PageHead icon="gamepad" title="Gamification" sub="Konfigurer modulene rundt STØ-kortet. Form utledes av aktivitetene som allerede gir poeng — «Ukens kamper» er streaks, formstatus og noen få sesongmål, ikke et parallelt oppdragssystem. Alt er aktivitetsbasert; medlemskap gir kun positiv bonus."
        actions={<span className="adm-statchip accent" style={{ fontSize: 12.5, padding: "7px 12px" }}><Icon name="power" size={13} />{onCount} av {GAMI_MODULES.length} moduler på</span>} />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === "settings" && <GamiSettings flags={flags} setFlag={setFlag} toast={toast} goTab={setTab} />}
      {tab === "rating" && <GamiRating toast={toast} />}
      {tab === "formgoals" && <GamiForm form={flags.form_enabled} streaks={flags.streaks_enabled} goals={flags.season_goals_enabled} toast={toast} />}
      {tab === "cards" && <GamiBadges on={flags.badges_enabled} toast={toast} />}
      {tab === "transfer" && <GamiTransfer on={flags.transfer_window} toast={toast} />}
      {tab === "carryover" && <GamiCarryover toast={toast} />}
    </div>
  );
}

/* ===================================================================
   CHUNK A — Feature flags & config API surface.
   Table gamification_features (feature_key, enabled, config_json, updated_by).
   =================================================================== */
const GAMI_MODULES = [
  { key: "form_enabled", icon: "zap", name: "Form", desc: "Dynamisk form utledet av aktivitetene som allerede gir poeng — kjøp, verving, deling, innlogging, deltakelse. Forfaller ved inaktivitet.", by: "super.admin", when: "2 t siden" },
  { key: "streaks_enabled", icon: "flame", name: "Streaks", desc: "Retensjon: teller uker på rad med aktivitet (minst én poenggivende handling) og gir terskelbonuser.", by: "super.admin", when: "i går" },
  { key: "season_goals_enabled", icon: "trophy", name: "Sesongmål", desc: "Noen få større strekk-mål over hele sesongen, koblet til poeng og merker. Erstatter det gamle ukesoppdrag-systemet.", by: "super.admin", when: "i går" },
  { key: "badges_enabled", icon: "shield", name: "Merker", desc: "Prestasjonsmerker medlemmene låser opp gjennom aktivitet — permanente og sesongmerker. Vises under «Dine poeng og merker» i appen.", by: "super.admin", when: "3 d siden" },
  { key: "transfer_window", icon: "refresh", name: "Overgangsvindu", desc: "Sesongslutt-vindu for opprykk med laget eller klubbytte. Rating følger med brukeren.", by: "—", when: "aldri aktivert" },
];

function GamiSettings({ flags, setFlag, toast, goTab }) {
  const payload = {
    gamification_features: GAMI_MODULES.map((m) => ({ feature_key: m.key, enabled: flags[m.key] })),
  };
  return (
    <div style={{ paddingTop: 4 }}>
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Hver modul styres uavhengig. Skrur du en av, forsvinner den fra appen ved neste oppstart — <strong>konfigurasjonen beholdes</strong>. Flaggene leveres gjennom det eksisterende app-config-endepunktet; strukturen er additiv, så resten av config-payloaden er uendret.</div></div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
        {GAMI_MODULES.map((m) => {
          const on = flags[m.key];
          return (
            <div key={m.key} className="adm-card adm-card--pad" style={{ display: "flex", alignItems: "flex-start", gap: 14, opacity: on ? 1 : 0.82 }}>
              <div className="adm-head-ic" style={{ width: 46, height: 46, borderRadius: 13, background: on ? "var(--ae-shiny-purple)" : "var(--ae-gray-100)", color: on ? "#fff" : "var(--ae-gray-500)", boxShadow: on ? undefined : "none", flexShrink: 0 }}><Icon name={m.icon} size={20} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
                  <h3 className="adm-section-title" style={{ margin: 0 }}>{m.name}</h3>
                  <span className={"adm-badge adm-badge--" + (on ? "green" : "gray")} style={{ padding: "2px 9px" }}>{on ? "På" : "Av"}</span>
                </div>
                <div className="t-sub" style={{ marginBottom: 12 }}>{m.desc}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Toggle on={on} onClick={() => { setFlag(m.key, !on); toast(m.name + (on ? " skrudd av" : " skrudd på")); }} />
                  <span className="adm-muted" style={{ fontSize: 11.5 }}>Sist endret {m.when} · {m.by}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="adm-card adm-card--pad">
        <div className="adm-section-head" style={{ marginBottom: 6 }}>
          <h3 className="adm-section-title">Config-API · forhåndsvisning</h3>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Payload kopiert")}><Icon name="copy" size={14} />Kopier payload</button>
        </div>
        <div className="t-sub" style={{ marginBottom: 12 }}>Dette blokken legges til i den eksisterende oppstarts-configen appen henter. Ingen felt fjernes eller endres — kun <span className="t-mono">gamification_features</span> kommer i tillegg.</div>
        <pre style={{ margin: 0, padding: "16px 18px", borderRadius: 14, background: "var(--ae-midnight)", color: "#e7e3f5", fontSize: 12.5, lineHeight: 1.7, overflowX: "auto", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{JSON.stringify(payload, null, 2)}</pre>
      </div>
    </div>
  );
}

/* ===================================================================
   CHUNK B — Form mechanic configuration.
   Tables form_rules (action_key, form_points, daily_cap, enabled) and
   form_decay_config (inactivity_threshold_days, decay_rate_per_week,
   floor_value, warning_threshold) + member multiplier (>= 1.0).
   =================================================================== */
const FORM_ACTION_META = {
  login: { label: "Innlogging", hint: "Åpner appen på en ny dag.", icon: "power", bg: "var(--ae-purple-100)", fg: "var(--ae-purple-700)" },
  campaign_participation: { label: "Kampanjekjøp", hint: "Kjøp eller bidrag i en lagkampanje.", icon: "coins", bg: "var(--ae-purple-100)", fg: "var(--ae-purple-700)" },
  referral: { label: "Verving", hint: "Et vervet medlem blir aktivt.", icon: "share", bg: "rgba(34,167,105,.13)", fg: "var(--ae-success)" },
  card_shared: { label: "Kortdeling", hint: "Medlemmet deler STØ-kortet sitt.", icon: "sparkle", bg: "rgba(180,80,150,.12)", fg: "#b4509c" },
  attend: { label: "Deltakelse", hint: "Deltar på dugnad eller lagaktivitet.", icon: "flag", bg: "rgba(217,119,87,.12)", fg: "#c2683f" },
};

function GamiForm({ form, streaks, goals, toast }) {
  const on = form;
  const [rules, setRules] = React.useState([
    { key: "login", points: 4, cap: 4, enabled: true },
    { key: "campaign_participation", points: 12, cap: 36, enabled: true },
    { key: "referral", points: 15, cap: 45, enabled: true },
    { key: "card_shared", points: 6, cap: 12, enabled: true },
    { key: "attend", points: 10, cap: 20, enabled: true },
  ]);
  const setRule = (i, k, v) => setRules((r) => r.map((row, j) => j === i ? { ...row, [k]: v } : row));
  const num = (v) => v.replace(/[^\d]/g, "");

  const [decay, setDecay] = React.useState({ threshold: 4, rate: 8, floor: 40, warn: 55 });
  const setDec = (k) => (e) => setDecay((d) => ({ ...d, [k]: num(e.target.value) }));

  const [mult, setMult] = React.useState("2.0");
  const multNum = parseFloat(mult);
  const multInvalid = isNaN(multNum) || multNum < 1.0;

  // Client-side simulator (illustrative — does NOT call PointsEngine).
  const [sim, setSim] = React.useState({ logins: 5, campaigns: 1, referrals: 1, shares: 1, attend: 1, idle: 0, member: true });
  const setSim2 = (k, v) => setSim((s) => ({ ...s, [k]: v }));
  const ruleBy = (key) => rules.find((r) => r.key === key) || { points: 0, cap: 0, enabled: false };
  const earn = (key, n) => { const r = ruleBy(key); return r.enabled ? Math.min(r.points * n, r.cap) : 0; };
  const rawEarned = earn("login", sim.logins) + earn("campaign_participation", sim.campaigns) + earn("referral", sim.referrals) + earn("card_shared", sim.shares) + earn("attend", sim.attend);
  const mFactor = sim.member && !multInvalid ? multNum : 1;
  const decayHit = sim.idle > (Number(decay.threshold) || 0) ? Math.round((Number(decay.rate) || 0) * Math.ceil((sim.idle - (Number(decay.threshold) || 0)) / 7)) : 0;
  const floorV = Number(decay.floor) || 0;
  const rawForm = 50 + Math.round(rawEarned * mFactor) - decayHit;
  const formVal = Math.max(floorV, Math.min(99, rawForm));
  const warnV = Number(decay.warn) || 0;
  const status = formVal >= warnV + 10 ? { k: "opp", t: "I form", c: "var(--ae-success)", ic: "arrowUpRight" } : formVal <= warnV ? { k: "ned", t: "Ute av form", c: "var(--ae-warning)", ic: "refresh" } : { k: "noyt", t: "Nøytral", c: "var(--ae-gray-500)", ic: "refresh" };

  // streak_config (retensjon — uker på rad med aktivitet)
  const [activeDef, setActiveDef] = React.useState("any_points_action");
  const [streak, setStreak] = React.useState([
    { weeks: 3, form: 10, points: 25 },
    { weeks: 6, form: 20, points: 75 },
    { weeks: 10, form: 30, points: 200 },
  ]);
  const setStreakRow = (i, k, v) => setStreak((s) => s.map((row, j) => j === i ? { ...row, [k]: num(v) } : row));

  // season_goals (strekk-mål — erstatter «missions»)
  const GOAL_TYPES = { active_weeks: "Aktive uker", buy_campaign: "Kjøp i kampanje", refer_member: "Verv medlem", share_card: "Del kort", attend_dugnad: "Delta på dugnad" };
  const [sgoals, setSgoals] = React.useState([
    { id: "g1", title: "Fullfør en aktiv uke ×10 i sesongen", desc: "Ti uker med aktivitet gjennom sesongen.", goal: "active_weeks", count: 10, rp: 300, rf: 30, badge: "Sesongkriger", from: "2026-01-01", to: "2026-06-30", enabled: true },
    { id: "g2", title: "Kjøp 4 kampanjer i sesongen", desc: "Støtt lagene gjennom sesongen.", goal: "buy_campaign", count: 4, rp: 200, rf: 20, badge: "", from: "2026-01-01", to: "2026-06-30", enabled: true },
  ]);
  const setSG = (i, k, v) => setSgoals((gs) => gs.map((row, j) => j === i ? { ...row, [k]: v } : row));

  const HEAD = { fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" };
  const cols = "minmax(0,1fr) 118px 118px 66px 44px";

  return (
    <div style={{ paddingTop: 4 }}>
      <GamiOffBanner on={on} label="Form-modulen" />
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Formen utledes <strong>av de aktivitetene som allerede gir poeng</strong> (kjøp, verving, kortdeling, innlogging, deltakelse) — det finnes ikke lenger et parallelt oppdragssystem som gjentar de samme handlingene. Hver kilde refererer en eksisterende <span className="t-mono">activity_key</span> og plugges inn i den config-drevne scoringen; <span className="t-mono">PointsEngine</span> endres ikke. Medlemskap er en ren positiv multiplikator.</div></div>

      {/* form_source_config */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Form-kilder</h3>
          <span className="adm-statchip" style={{ marginLeft: "auto" }}><Icon name="zap" size={12} />Eksisterende poeng-aktiviteter</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Hvor mye form hver <strong>eksisterende poeng-handling</strong> gir, og et daglig tak. Ingen nye handlinger opprettes — dette er de samme aktivitetene som allerede gir poeng.</div>
        <div style={{ display: "grid", gridTemplateColumns: cols, gap: 12, padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          <div style={HEAD}>Handling</div><div style={{ ...HEAD, textAlign: "right" }}>Formpoeng</div><div style={{ ...HEAD, textAlign: "right" }}>Daglig tak</div><div style={{ ...HEAD, textAlign: "center" }}>Aktiv</div><div></div>
        </div>
        {rules.map((r, i) => {
          const m = FORM_ACTION_META[r.key] || { label: r.key, hint: "", icon: "zap", bg: "var(--ae-gray-100)", fg: "var(--ae-gray-500)" };
          return (
            <div key={r.key} style={{ display: "grid", gridTemplateColumns: cols, gap: 12, alignItems: "center", padding: "13px 2px", borderBottom: "1px solid var(--ae-gray-100)", opacity: r.enabled ? 1 : 0.55 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: m.bg, color: m.fg, display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name={m.icon} size={17} /></div>
                <div style={{ minWidth: 0 }}><div className="t-strong" style={{ fontSize: 14 }}>{m.label}</div><div className="t-sub">{m.hint}</div><div className="adm-muted t-mono" style={{ fontSize: 10.5, marginTop: 1 }}>{r.key}</div></div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}><GamiNum value={r.points} onChange={(e) => setRule(i, "points", num(e.target.value))} unit="pt" width={52} /></div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}><GamiNum value={r.cap} onChange={(e) => setRule(i, "cap", num(e.target.value))} unit="pt" width={52} accent="var(--ae-midnight)" /></div>
              <div style={{ display: "flex", justifyContent: "center" }}><Toggle on={r.enabled} onClick={() => setRule(i, "enabled", !r.enabled)} /></div>
              <button className="adm-iconbtn" title="Fjern handling" onClick={() => setRules((rs) => rs.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, alignItems: "start", marginBottom: 18 }}>
        {/* form_decay_config */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Formfall ved inaktivitet</h3>
          <div className="t-sub" style={{ marginBottom: 16 }}>Når et medlem er inaktivt faller formen gradvis — aldri under gulvet.</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field label="Terskel før fall" hint="Dager uten aktivitet før formen begynner å falle."><div style={{ display: "flex", alignItems: "center", gap: 9 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={decay.threshold} onChange={setDec("threshold")} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>dager</span></div></Field>
            <Field label="Fallrate" hint="Hvor mye form som tapes per uke med inaktivitet."><div style={{ display: "flex", alignItems: "center", gap: 9 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={decay.rate} onChange={setDec("rate")} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>pt / uke</span></div></Field>
            <Field label="Gulv" hint="Formen faller aldri under denne verdien."><div style={{ display: "flex", alignItems: "center", gap: 9 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={decay.floor} onChange={setDec("floor")} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>form</span></div></Field>
            <Field label="Varselterskel" hint="Under denne verdien vises «Ute av form»-varselet i appen."><div style={{ display: "flex", alignItems: "center", gap: 9 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={decay.warn} onChange={setDec("warn")} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>form</span></div></Field>
          </div>
        </div>

        {/* member multiplier + simulator */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Medlemsbonus</h3>
            <div className="t-sub" style={{ marginBottom: 14 }}>Positiv multiplikator på opptjent form for betalende medlemmer. <strong>Aldri under 1.0</strong> — medlemskap kan bare gi fordel, aldri straff.</div>
            <Field label="Medlemsbonus (positiv multiplikator, min 1.0)">
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <span style={{ fontWeight: 800, color: "var(--ae-success)", fontSize: 16 }}>×</span>
                <input className="adm-input" style={{ width: 110, textAlign: "right", fontVariantNumeric: "tabular-nums", borderColor: multInvalid ? "var(--ae-danger, #d9534f)" : undefined }} value={mult} onChange={(e) => setMult(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" />
                <span className="adm-badge adm-badge--green" style={{ padding: "2px 9px" }}>+{Math.round((Math.max(1, multNum || 1) - 1) * 100)}% form</span>
              </div>
            </Field>
            {multInvalid && <div style={{ marginTop: 9, fontSize: 12.5, color: "var(--ae-danger, #d9534f)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}><Icon name="info" size={14} />Må være minst 1.0. Medlemskap kan ikke redusere form.</div>}
          </div>

          <div className="adm-card adm-card--pad">
            <div className="adm-section-head" style={{ marginBottom: 4 }}>
              <h3 className="adm-section-title">Simuler en brukers form</h3>
              <span className="adm-badge adm-badge--gray" style={{ marginLeft: "auto", padding: "2px 9px" }}>Forhåndsvisning</span>
            </div>
            <div className="t-sub" style={{ marginBottom: 14 }}>Ren klient-utregning — kaller ikke PointsEngine.</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[["logins", "Innlogginger"], ["campaigns", "Kampanjekjøp"], ["referrals", "Vervinger"], ["shares", "Delinger"], ["attend", "Deltakelser"], ["idle", "Dager inaktiv"]].map(([k, l]) => (
                <label key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 13 }}>
                  <span className="adm-muted">{l}</span>
                  <input className="adm-input" style={{ width: 62, textAlign: "right", fontVariantNumeric: "tabular-nums", padding: "6px 8px" }} value={sim[k]} onChange={(e) => setSim2(k, Number(e.target.value.replace(/[^\d]/g, "")) || 0)} inputMode="numeric" />
                </label>
              ))}
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", marginBottom: 16 }}>
              <Toggle on={sim.member} onClick={() => setSim2("member", !sim.member)} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Betalende medlem (×{multInvalid ? "1.0" : multNum.toFixed(1)})</span>
            </label>
            <div style={{ padding: "16px 18px", background: "var(--ae-purple-50, #f4f1fd)", borderRadius: 14, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div className="adm-eyebrow" style={{ marginBottom: 3 }}>Resultat-form</div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: status.c, fontWeight: 800, fontSize: 13.5 }}><Icon name={status.ic} size={15} />{status.t}</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <span className="t-num" style={{ fontSize: 30, fontWeight: 800, color: "var(--ae-purple-700)", lineHeight: 1 }}>{formVal}</span>
                <span className="adm-muted" style={{ fontSize: 14, fontWeight: 700 }}> / 99</span>
                {decayHit > 0 && <div className="adm-muted" style={{ fontSize: 11.5, marginTop: 3 }}>−{decayHit} fall</div>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* streak_config — retensjon */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        {!streaks && <GamiOffBanner on={streaks} label="Streaks" />}
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Streaks</h3>
          <span className="adm-statchip accent" style={{ marginLeft: "auto" }}><Icon name="flame" size={12} />Retensjon</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 16 }}>En <strong>aktiv uke</strong> teller når medlemmet gjør minst én poenggivende handling. Terskler gir bonus i form og poeng — brutt uke nullstiller streaken. Enkelt, ikke en oppdragsmotor.</div>
        <Field label="Hva teller som en «aktiv uke»">
          <select className="adm-select" style={{ maxWidth: 340 }} value={activeDef} onChange={(e) => setActiveDef(e.target.value)}>
            <option value="any_points_action">Minst én poenggivende handling</option>
            <option value="two_points_actions">Minst to poenggivende handlinger</option>
            <option value="login_only">Minst én innlogging</option>
          </select>
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 44px", gap: 12, padding: "16px 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          {["Etter (uker på rad)", "Bonus form", "Bonuspoeng", ""].map((h, i) => <div key={i} style={HEAD}>{h}</div>)}
        </div>
        {streak.map((s, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 44px", gap: 12, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={s.weeks} onChange={(e) => setStreakRow(i, "weeks", e.target.value)} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>uker</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontWeight: 700, color: "var(--ae-success)" }}>+</span><input className="adm-input" style={{ width: 80, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={s.form} onChange={(e) => setStreakRow(i, "form", e.target.value)} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>form</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontWeight: 700, color: "var(--ae-success)" }}>+</span><input className="adm-input" style={{ width: 80, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={s.points} onChange={(e) => setStreakRow(i, "points", e.target.value)} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>poeng</span></div>
            <button className="adm-iconbtn" title="Fjern trinn" onClick={() => setStreak((st) => st.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
          </div>
        ))}
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 14 }} onClick={() => setStreak((s) => [...s, { weeks: "", form: "", points: "" }])}><Icon name="plus" size={15} />Legg til trinn</button>
      </div>

      {/* season_goals — strekk-mål (erstatter «missions») */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        {!goals && <GamiOffBanner on={goals} label="Sesongmål" />}
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Sesongmål</h3>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setSgoals((g) => [...g, { id: "g" + Date.now(), title: "", desc: "", goal: "active_weeks", count: 1, rp: 0, rf: 0, badge: "", from: "2026-01-01", to: "2026-06-30", enabled: true }])}><Icon name="plus" size={14} />Nytt sesongmål</button>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Noen få større milepæler som spenner over hele sesongen — knyttet til poeng og merker. Belønning registreres som config-oppføring i eksisterende poeng-regler; ingen ny motor. Kobles til <span className="t-mono">seasons</span>-tabellen (Overgangsvindu).</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sgoals.map((m, i) => (
            <div key={m.id} style={{ border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: "14px 16px", opacity: m.enabled ? 1 : 0.6 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="trophy" size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <input className="adm-input" style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }} value={m.title} placeholder="Tittel (norsk)" onChange={(e) => setSG(i, "title", e.target.value)} />
                  <input className="adm-input" style={{ fontSize: 13 }} value={m.desc} placeholder="Kort beskrivelse (norsk)" onChange={(e) => setSG(i, "desc", e.target.value)} />
                </div>
                <Toggle on={m.enabled} onClick={() => setSG(i, "enabled", !m.enabled)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 74px 74px 1.15fr 1.1fr", gap: 10, alignItems: "end" }}>
                <Field label="Mål"><div style={{ display: "flex", gap: 8 }}>
                  <select className="adm-select" style={{ flex: 1 }} value={m.goal} onChange={(e) => setSG(i, "goal", e.target.value)}>{Object.entries(GOAL_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                  <input className="adm-input" style={{ width: 56, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.count} onChange={(e) => setSG(i, "count", num(e.target.value))} inputMode="numeric" />
                </div></Field>
                <Field label="Poeng"><input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.rp} onChange={(e) => setSG(i, "rp", num(e.target.value))} inputMode="numeric" /></Field>
                <Field label="Form"><input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.rf} onChange={(e) => setSG(i, "rf", num(e.target.value))} inputMode="numeric" /></Field>
                <Field label="Merke"><input className="adm-input" style={{ fontSize: 13, textOverflow: "ellipsis" }} value={m.badge || ""} placeholder="—" onChange={(e) => setSG(i, "badge", e.target.value)} /></Field>
                <Field label="Aktiv periode"><div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                  <input className="adm-input" type="date" style={{ padding: "7px 8px" }} value={m.from} onChange={(e) => setSG(i, "from", e.target.value)} />
                  <span className="adm-muted">→</span>
                  <input className="adm-input" type="date" style={{ padding: "7px 8px" }} value={m.to} onChange={(e) => setSG(i, "to", e.target.value)} />
                </div></Field>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button className="adm-iconbtn" title="Fjern sesongmål" onClick={() => setSgoals((gs) => gs.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={() => toast(multInvalid ? "Rett medlemsbonusen først" : "Form & Sesongmål lagret")}><Icon name="check" size={16} />Lagre Form & Sesongmål</button>
      </div>
    </div>
  );
}

Object.assign(window, { GlobalGamification, GamiSettings, GamiForm, GamiOffBanner, GamiMiniCard, GamiNum, gamiGrad });
