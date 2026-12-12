/* Ærend Dugnad Admin — GAMIFICATION control module (part 2).
   Tabs C (missions), D (special cards) and E (transfer window & seasons).
   Shares helpers (GamiOffBanner, GamiMiniCard, GamiNum) from
   screens-gamification.jsx. Additive; reuses the admin design system and never
   modifies points calculation. Mission rewards register as new point-rule config
   entries alongside existing rules — PointsEngine is untouched. */

/* ===================================================================
   CHUNK C — Missions management. [DEPRECATED]
   Utfaset til fordel for den forenklede modellen: form utledes nå av de
   eksisterende poeng-aktivitetene, og «Ukens kamper» består av streaks +
   formstatus + noen få sesongmål (se GamiForm → «Form & Sesongmål»-fanen).
   Funksjonen og missions/mission_templates-tabellene beholdes (ikke slettet,
   additiv disiplin) men er ikke lenger montert i shell-en. season_goals er
   den aktive kilden for sesongmål.
   =================================================================== */
const GOAL_TYPES = {
  buy_campaign: "Kjøp i kampanje", refer_member: "Verv medlem", share_card: "Del kort",
  open_days: "Aktive dager", donate_month: "Fast støtte", attend_dugnad: "Delta på dugnad",
};

function GamiMissions({ on, toast }) {
  const [missions, setMissions] = React.useState([
    { id: "m1", title: "Kjøp fra en lagkampanje", desc: "Støtt et lag ved å kjøpe noe fra kampanjen deres.", type: "weekly", goal: "buy_campaign", count: 1, rp: 50, rf: 10, badge: "Kampstøtte", enabled: true },
    { id: "m2", title: "Verv en venn", desc: "Få en venn til å bli med i klubben.", type: "weekly", goal: "refer_member", count: 1, rp: 100, rf: 15, badge: "", enabled: true },
    { id: "m3", title: "Del STØ-kortet ditt", desc: "Vis frem kortet ditt for laget.", type: "weekly", goal: "share_card", count: 1, rp: 30, rf: 6, badge: "", enabled: true },
    { id: "s1", title: "Sesongens ildsjel", desc: "Fullfør 20 ukesoppdrag i løpet av sesongen.", type: "seasonal", goal: "open_days", count: 20, rp: 500, rf: 30, badge: "Sesongens ildsjel", from: "2026-01-01", to: "2026-06-30", enabled: true },
  ]);
  const setM = (i, k, v) => setMissions((ms) => ms.map((row, j) => j === i ? { ...row, [k]: v } : row));
  const num = (v) => String(v).replace(/[^\d]/g, "");

  // weekly rotation — pick 3 active from the pool
  const weeklyPool = missions.filter((m) => m.type === "weekly");
  const [rotation, setRotation] = React.useState(["m1", "m2", "m3"]);
  const setRot = (i, id) => setRotation((r) => r.map((x, j) => j === i ? id : x));

  const [streak, setStreak] = React.useState([
    { weeks: 2, bonus: 25 }, { weeks: 4, bonus: 75 }, { weeks: 8, bonus: 200 },
  ]);
  const setStreakRow = (i, k, v) => setStreak((s) => s.map((row, j) => j === i ? { ...row, [k]: num(v) } : row));

  return (
    <div style={{ paddingTop: 4 }}>
      <GamiOffBanner on={on} label="Oppdrag-modulen" />
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Oppdragsbelønninger registreres som <strong>nye poengregel-oppføringer</strong> ved siden av de eksisterende reglene under <em>Poeng</em> — samme config-mekanisme, ingen endring i beregningen. Alle mål er aktivitetsbaserte.</div></div>

      {/* Weekly rotation scheduler */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Ukens oppdrag</h3>
          <span className="adm-statchip accent" style={{ marginLeft: "auto" }}><Icon name="clock" size={12} />Roterer mandag 00:00</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 16 }}>Velg de tre oppdragene som er aktive denne uken — fra malene under, eller sett dem manuelt.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[0, 1, 2].map((slot) => {
            const m = weeklyPool.find((x) => x.id === rotation[slot]);
            return (
              <div key={slot} style={{ border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: 14, background: "#fbfafe" }}>
                <div className="adm-eyebrow" style={{ marginBottom: 8 }}>Plass {slot + 1}</div>
                <select className="adm-select" style={{ width: "100%", marginBottom: 10 }} value={rotation[slot]} onChange={(e) => setRot(slot, e.target.value)}>
                  {weeklyPool.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
                </select>
                {m && <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span className="adm-statchip"><Icon name="coins" size={11} />{m.rp} p</span>
                  <span className="adm-statchip"><Icon name="zap" size={11} />+{m.rf} form</span>
                </div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Missions CRUD list */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 14 }}>
          <h3 className="adm-section-title">Alle oppdrag</h3>
          <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Nytt oppdrag")}><Icon name="plus" size={14} />Nytt oppdrag</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {missions.map((m, i) => (
            <div key={m.id} style={{ border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: "14px 16px", opacity: m.enabled ? 1 : 0.6 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: m.type === "weekly" ? "rgba(217,119,87,.12)" : "var(--ae-purple-100)", color: m.type === "weekly" ? "#c2683f" : "var(--ae-purple-700)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name={m.type === "weekly" ? "flame" : "trophy"} size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span className="t-strong" style={{ fontSize: 14.5 }}>{m.title}</span>
                    <span className={"adm-badge adm-badge--" + (m.type === "weekly" ? "orange" : "purple")} style={{ padding: "2px 8px" }}>{m.type === "weekly" ? "Ukentlig" : "Sesong"}</span>
                    {m.badge && <span className="adm-statchip"><Icon name="shield" size={11} fill />{m.badge}</span>}
                  </div>
                  <div className="t-sub" style={{ marginTop: 3 }}>{m.desc}</div>
                </div>
                <Toggle on={m.enabled} onClick={() => setM(i, "enabled", !m.enabled)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: m.type === "seasonal" ? "1.4fr 90px 96px 96px 1fr" : "1.4fr 90px 96px 96px", gap: 10, alignItems: "end" }}>
                <Field label="Mål"><div style={{ display: "flex", gap: 8 }}>
                  <select className="adm-select" style={{ flex: 1 }} value={m.goal} onChange={(e) => setM(i, "goal", e.target.value)}>{Object.entries(GOAL_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                  <input className="adm-input" style={{ width: 56, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.count} onChange={(e) => setM(i, "count", num(e.target.value))} inputMode="numeric" />
                </div></Field>
                <Field label="Poeng"><input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.rp} onChange={(e) => setM(i, "rp", num(e.target.value))} inputMode="numeric" /></Field>
                <Field label="Form"><input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={m.rf} onChange={(e) => setM(i, "rf", num(e.target.value))} inputMode="numeric" /></Field>
                <Field label="Merke"><input className="adm-input" value={m.badge || ""} placeholder="—" onChange={(e) => setM(i, "badge", e.target.value)} /></Field>
                {m.type === "seasonal" && <Field label="Aktiv periode"><div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                  <input className="adm-input" type="date" style={{ padding: "7px 8px" }} value={m.from} onChange={(e) => setM(i, "from", e.target.value)} />
                  <span className="adm-muted">→</span>
                  <input className="adm-input" type="date" style={{ padding: "7px 8px" }} value={m.to} onChange={(e) => setM(i, "to", e.target.value)} />
                </div></Field>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Streak bonus */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Streak-bonus</h3>
        <div className="t-sub" style={{ marginBottom: 14 }}>Ekstra poeng når et medlem fullfører alle ukesoppdrag flere uker på rad. Brutt uke nullstiller streaken.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 60px", gap: 12, padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Etter (uker på rad)</div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Bonuspoeng</div><div></div>
        </div>
        {streak.map((s, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 60px", gap: 12, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={s.weeks} onChange={(e) => setStreakRow(i, "weeks", e.target.value)} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>uker</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontWeight: 700, color: "var(--ae-success)" }}>+</span><input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={s.bonus} onChange={(e) => setStreakRow(i, "bonus", e.target.value)} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>poeng</span></div>
            <button className="adm-iconbtn" title="Fjern trinn" onClick={() => setStreak((st) => st.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
          </div>
        ))}
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 14 }} onClick={() => setStreak((s) => [...s, { weeks: "", bonus: "" }])}><Icon name="plus" size={15} />Legg til trinn</button>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={() => toast("Oppdrag lagret")}><Icon name="check" size={16} />Lagre oppdrag</button>
      </div>
    </div>
  );
}

/* ===================================================================
   CHUNK D — Merker (badges).
   badges (badge_key, name_no, criteria_no, icon, tone, trigger_type,
   badge_group [permanent/seasonal], sto_value, enabled, season_id nullable) +
   user_badges grants + audit log. Speiler merkene som vises i appen
   («Dine poeng og merker»). STØ-bidraget registreres som en config-oppføring
   i eksisterende poengberegning — ingen egen utregning.
   =================================================================== */
const BADGE_TONES = {
  purple: { bg: "var(--ae-purple-100)", fg: "var(--ae-purple-700)", ring: "var(--ae-purple-600)" },
  green:  { bg: "rgba(34,167,105,.14)", fg: "var(--ae-success)", ring: "var(--ae-success)" },
  gold:   { bg: "rgba(216,169,46,.18)", fg: "#a9781a", ring: "#d8a92e" },
  silver: { bg: "rgba(141,156,198,.20)", fg: "#5b6b96", ring: "#8d9cc6" },
};
const BADGE_TRIGGERS = {
  tenure:   { label: "Medlemstid", hint: "Basert på hvor lenge medlemskapet har vært aktivt." },
  activity: { label: "Aktivitet", hint: "Låses opp av poenggivende handlinger — verving, deltakelse, deling, innlogging." },
  locality: { label: "Klubbtilhørighet", hint: "Aktiv for klubben sin gjennom sesongen." },
};

function GamiBadgeMedal({ tone = "purple", icon = "star", locked }) {
  const t = BADGE_TONES[tone] || BADGE_TONES.purple;
  return (
    <div style={{ width: 46, height: 46, borderRadius: "50%", flexShrink: 0, display: "grid", placeItems: "center",
      background: locked ? "var(--ae-gray-100)" : t.bg, color: locked ? "var(--ae-gray-400)" : t.fg,
      boxShadow: locked ? "none" : "inset 0 0 0 2px " + t.ring + ", 0 4px 12px -7px " + t.ring }}>
      <Icon name={icon} size={20} fill={icon === "heart" || icon === "star"} />
    </div>
  );
}

const BADGE_ICONS = ["heart", "shield", "boot", "flame", "star", "share", "zap", "flag", "trophy"];

function BadgeEditModal({ badge, onClose, onSave }) {
  const [f, setF] = React.useState({ ...badge });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <Modal title="Rediger merke" icon="edit" onClose={onClose}
      foot={<><button className="adm-btn adm-btn--ghost" onClick={onClose}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => onSave(f)}><Icon name="check" size={16} />Lagre merke</button></>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13, padding: 14, borderRadius: 14, background: "#fbfafe", border: "1px solid var(--ae-gray-100)" }}>
          <GamiBadgeMedal tone={f.tone} icon={f.ic} />
          <div style={{ minWidth: 0 }}>
            <div className="t-strong" style={{ fontSize: 15 }}>{f.name || "Merkenavn"}</div>
            <div className="adm-muted" style={{ fontSize: 12.5 }}>{f.crit || "Kriterium"}</div>
          </div>
          <span className="adm-badge adm-badge--purple" style={{ marginLeft: "auto", padding: "3px 9px", display: "inline-flex", alignItems: "center", gap: 3 }}><Icon name="star" size={11} fill />+{f.sto || 0} STØ</span>
        </div>
        <Field label="Navn" required><input className="adm-input" value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Kriterium" hint="Kort tekst som vises under merket i appen."><input className="adm-input" value={f.crit} onChange={(e) => set("crit", e.target.value)} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Gruppe"><select className="adm-select" value={f.group} onChange={(e) => set("group", e.target.value)}><option value="permanent">Permanent</option><option value="seasonal">Sesong</option></select></Field>
          <Field label="Trigger"><select className="adm-select" value={f.trigger} onChange={(e) => set("trigger", e.target.value)}>{Object.entries(BADGE_TRIGGERS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
        </div>
        <Field label="STØ-bidrag" hint="Poeng merket gir til ratingen — registreres i eksisterende poengberegning."><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontWeight: 700, color: "var(--ae-success)" }}>+</span><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={f.sto} onChange={(e) => set("sto", String(e.target.value).replace(/[^\d]/g, ""))} inputMode="numeric" /><span className="adm-muted">STØ</span></div></Field>
        <Field label="Farge">
          <div style={{ display: "flex", gap: 10 }}>
            {Object.keys(BADGE_TONES).map((t) => (
              <button key={t} onClick={() => set("tone", t)} title={t} style={{ border: f.tone === t ? "2px solid var(--ae-purple-600)" : "2px solid transparent", background: "none", borderRadius: "50%", padding: 2, cursor: "pointer" }}>
                <GamiBadgeMedal tone={t} icon={f.ic} />
              </button>
            ))}
          </div>
        </Field>
        <Field label="Ikon">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {BADGE_ICONS.map((ic) => (
              <button key={ic} onClick={() => set("ic", ic)} title={ic} style={{ width: 40, height: 40, borderRadius: 11, display: "grid", placeItems: "center", cursor: "pointer",
                border: f.ic === ic ? "2px solid var(--ae-purple-600)" : "1px solid var(--ae-gray-200)",
                background: f.ic === ic ? "var(--ae-purple-100)" : "#fff", color: f.ic === ic ? "var(--ae-purple-700)" : "var(--ae-gray-500)" }}>
                <Icon name={ic} size={18} fill={ic === "heart" || ic === "star"} />
              </button>
            ))}
          </div>
        </Field>
      </div>
    </Modal>
  );
}

function GamiBadges({ on, toast }) {
  const [badges, setBadges] = React.useState([
    // permanente merker — grunnmuren
    { key: "support",    name: "Fast medlem",       crit: "Sett opp medlemskap",    ic: "heart",  tone: "purple", trigger: "tenure",   group: "permanent", sto: 8,  enabled: true },
    { key: "lagspiller", name: "Lagspiller",         crit: "3 mnd som medlem",       ic: "shield", tone: "green",  trigger: "tenure",   group: "permanent", sto: 6,  enabled: true },
    { key: "first",      name: "Første overgang",    crit: "Gjennomfør en overgang", ic: "boot",   tone: "purple", trigger: "activity", group: "permanent", sto: 5,  enabled: true },
    { key: "hattrick",   name: "Hat-trick",          crit: "3 vervinger",            ic: "flame",  tone: "gold",   trigger: "activity", group: "permanent", sto: 10, enabled: true },
    { key: "veteran",    name: "Veteran · 12 mnd",   crit: "1 år som medlem",        ic: "star",   tone: "silver", trigger: "tenure",   group: "permanent", sto: 12, enabled: true },
    { key: "loyal",      name: "Trofast",            crit: "5 sesonger i én klubb",  ic: "shield", tone: "gold",   trigger: "tenure",   group: "permanent", sto: 15, enabled: true },
    // sesongmerker — fornyes hver sesong
    { key: "sesongambassador", name: "Sesongens ambassadør", crit: "Verv 5 i sesongen",     ic: "share",  tone: "gold",   trigger: "activity", group: "seasonal", sto: 10, enabled: true },
    { key: "oppdragsmester",   name: "Oppdragsmester",        crit: "Fullfør 8 ukesoppdrag", ic: "zap",    tone: "purple", trigger: "activity", group: "seasonal", sto: 8,  enabled: true },
    { key: "klubbengasjert",   name: "Klubbengasjert",        crit: "Aktiv for klubben din", ic: "flag",   tone: "purple", trigger: "locality", group: "seasonal", sto: 6,  enabled: true },
    { key: "formuke",          name: "Full form-uke ×10",     crit: "10 uker i form",        ic: "flame",  tone: "green",  trigger: "activity", group: "seasonal", sto: 9,  enabled: true },
    { key: "sesongtopp",       name: "Sesongtopp",            crit: "Topp 3 på laget",       ic: "trophy", tone: "gold",   trigger: "activity", group: "seasonal", sto: 12, enabled: false },
  ]);
  const setB = (key, k, v) => setBadges((bs) => bs.map((row) => row.key === key ? { ...row, [k]: v } : row));
  const [editKey, setEditKey] = React.useState(null);
  const saveBadge = (f) => { setBadges((bs) => bs.map((row) => row.key === f.key ? { ...f, sto: Number(f.sto) || 0 } : row)); setEditKey(null); toast("Merke lagret · " + f.name); };

  // manual grant
  const [q, setQ] = React.useState("");
  const [grantBadge, setGrantBadge] = React.useState("support");
  const [audit, setAudit] = React.useState([
    { user: "Ingrid Halvorsen", badge: "Sesongens ambassadør", by: "super.admin", when: "12. jun 2026 · 14:20" },
    { user: "Jonas Berg", badge: "Første overgang", by: "auto", when: "3. jun 2026 · 09:02" },
  ]);
  const grant = () => {
    if (!q.trim()) { toast("Skriv inn en bruker først"); return; }
    const b = badges.find((x) => x.key === grantBadge);
    setAudit((a) => [{ user: q.trim(), badge: b ? b.name : grantBadge, by: "super.admin", when: "Nå nettopp" }, ...a]);
    toast("Merke tildelt " + q.trim() + " · logget");
    setQ("");
  };

  const groups = [
    { id: "permanent", label: "Permanente merker", hint: "Grunnmuren og minnene — mistes aldri.", icon: "shield" },
    { id: "seasonal",  label: "Sesongmerker",       hint: "Fornyes hver sesong. Kun aktivitet — aldri et medlemskapskrav.", icon: "flag" },
  ];

  return (
    <div style={{ paddingTop: 4 }}>
      <GamiOffBanner on={on} label="Merker-modulen" />
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Merker er prestasjonsmerkene medlemmene låser opp gjennom aktivitet, og vises under <strong>«Dine poeng og merker»</strong> i appen. Hvert merke gir et STØ-bidrag som registreres som en <strong>config-oppføring i eksisterende poengberegning</strong> — ingen egen utregning. Manuell tildeling skriver en oppføring i revisjonsloggen.</div></div>

      {groups.map((g) => (
        <div key={g.id} className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
          <div className="adm-section-head" style={{ marginBottom: 4 }}>
            <h3 className="adm-section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name={g.icon} size={16} />{g.label}</h3>
            <span className="adm-statchip" style={{ marginLeft: "auto" }}>{badges.filter((b) => b.group === g.id && b.enabled).length} av {badges.filter((b) => b.group === g.id).length} på</span>
          </div>
          <div className="t-sub" style={{ marginBottom: 14 }}>{g.hint}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {badges.filter((b) => b.group === g.id).map((b) => (
              <div key={b.key} style={{ display: "flex", gap: 13, alignItems: "flex-start", border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: 13, opacity: b.enabled ? 1 : 0.55 }}>
                <GamiBadgeMedal tone={b.tone} icon={b.ic} locked={!b.enabled} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <span className="t-strong" style={{ flex: 1, fontSize: 14, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.name}</span>
                    <div style={{ flexShrink: 0 }}><Toggle on={b.enabled} onClick={() => setB(b.key, "enabled", !b.enabled)} /></div>
                  </div>
                  <div className="adm-muted" style={{ fontSize: 12, marginBottom: 8 }}>{b.crit}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span className="adm-statchip"><Icon name="zap" size={11} />{BADGE_TRIGGERS[b.trigger].label}</span>
                    <span className="adm-badge adm-badge--purple" style={{ padding: "2px 8px", display: "inline-flex", alignItems: "center", gap: 3 }}><Icon name="star" size={10} fill />+{b.sto} STØ</span>
                    <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => setEditKey(b.key)}><Icon name="edit" size={13} />Rediger</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 18, alignItems: "start" }}>
        {/* manual grant */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Manuell tildeling</h3>
          <div className="t-sub" style={{ marginBottom: 14 }}>Del ut et merke direkte til en bruker. Handlingen logges.</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Finn bruker"><div className="adm-search" style={{ width: "100%" }}><Icon name="search" size={16} /><input placeholder="Navn, e-post eller medlems-ID…" value={q} onChange={(e) => setQ(e.target.value)} /></div></Field>
            <Field label="Merke"><select className="adm-select" style={{ width: "100%" }} value={grantBadge} onChange={(e) => setGrantBadge(e.target.value)}>{badges.map((b) => <option key={b.key} value={b.key}>{b.name}</option>)}</select></Field>
            <button className="adm-btn adm-btn--primary" style={{ alignSelf: "flex-start" }} onClick={grant}><Icon name="gift" size={16} />Tildel merke</button>
          </div>
        </div>

        {/* audit log */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Revisjonslogg · tildelinger</h3>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {audit.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: i > 0 ? "1px solid var(--ae-gray-100)" : "none" }}>
                <Avatar name={a.user} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-strong" style={{ fontSize: 13.5 }}>{a.user}</div>
                  <div className="t-sub">{a.badge}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className={"adm-badge adm-badge--" + (a.by === "auto" ? "gray" : "purple")} style={{ padding: "2px 8px" }}>{a.by === "auto" ? "Automatisk" : a.by}</span>
                  <div className="adm-muted" style={{ fontSize: 11, marginTop: 3 }}>{a.when}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {editKey && <BadgeEditModal badge={badges.find((b) => b.key === editKey)} onClose={() => setEditKey(null)} onSave={saveBadge} />}
    </div>
  );
}

/* ===================================================================
   CHUNK E — Transfer window & seasons.
   seasons (name, starts_at, ends_at, status) + transfer_windows +
   user_team_affiliations history + promotion mapping + activity view.
   Season counters reset on transfer; lifetime untouched (existing config).
   =================================================================== */
function GamiTransfer({ on, toast }) {
  const [seasons, setSeasons] = React.useState([
    { id: "s26", name: "Sesong 2026", from: "2026-01-01", to: "2026-06-30", status: "active" },
    { id: "s25", name: "Sesong 2025", from: "2025-01-01", to: "2025-06-30", status: "ended" },
  ]);
  const [win, setWin] = React.useState({ season: "s26", opens: "2026-06-20T00:00", closes: "2026-06-30T23:59", type: "season_end", enabled: true, deadlineDay: true });
  const setW = (k, v) => setWin((w) => ({ ...w, [k]: v }));

  const [autoPromote, setAutoPromote] = React.useState(true);
  const [mapping, setMapping] = React.useState([
    { from: "G13", to: "G14" }, { from: "G14", to: "G15" }, { from: "G15", to: "G16" }, { from: "J13", to: "J14" },
  ]);
  const setMap = (i, k, v) => setMapping((m) => m.map((row, j) => j === i ? { ...row, [k]: v } : row));

  const transfers = [
    { user: "Mathea Ruud", from: "G13", to: "G14", type: "Opprykk", when: "22. jun · 18:04" },
    { user: "Oliver Sand", from: "Sædalen IL", to: "Fana Fotball", type: "Klubbytte", when: "22. jun · 19:20" },
    { user: "Nora Lie", from: "G15", to: "G16", type: "Opprykk", when: "23. jun · 08:12" },
  ];

  return (
    <div style={{ paddingTop: 4 }}>
      <GamiOffBanner on={on} label="Overgangsvindu-modulen" />
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Ved overgang <strong>nullstilles sesongtellerne, mens livstidstellerne er urørt</strong> — dette bruker det eksisterende skillet i poeng-configen; tellerlogikken endres ikke, kun overgangs-triggeren legges til. Tilhørighet lagres nå som historikk (<span className="t-mono">user_team_affiliations</span>); det gamle enkeltfeltet beholdes og synkes.</div></div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, alignItems: "start", marginBottom: 18 }}>
        {/* seasons */}
        <div className="adm-card adm-card--pad">
          <div className="adm-section-head" style={{ marginBottom: 14 }}>
            <h3 className="adm-section-title">Sesonger</h3>
            <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Ny sesong")}><Icon name="plus" size={14} />Ny sesong</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {seasons.map((s, i) => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12, background: "#fbfafe", border: "1px solid var(--ae-gray-100)" }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: "var(--ae-purple-100)", color: "var(--ae-purple-700)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="flag" size={17} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-strong" style={{ fontSize: 14 }}>{s.name}</div>
                  <div className="t-sub">{s.from} → {s.to}</div>
                </div>
                <Badge status={s.status === "active" ? "active" : "ended"} label={s.status === "active" ? "Aktiv" : "Avsluttet"} />
              </div>
            ))}
          </div>
        </div>

        {/* transfer window scheduling */}
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Overgangsvindu</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Sesong"><select className="adm-select" value={win.season} onChange={(e) => setW("season", e.target.value)}>{seasons.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
              <Field label="Type"><select className="adm-select" value={win.type} onChange={(e) => setW("type", e.target.value)}><option value="season_end">Sesongslutt</option><option value="winter">Vinter</option></select></Field>
              <Field label="Åpner"><input className="adm-input" type="datetime-local" style={{ padding: "8px 10px" }} value={win.opens} onChange={(e) => setW("opens", e.target.value)} /></Field>
              <Field label="Stenger"><input className="adm-input" type="datetime-local" style={{ padding: "8px 10px" }} value={win.closes} onChange={(e) => setW("closes", e.target.value)} /></Field>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <Toggle on={win.enabled} onClick={() => setW("enabled", !win.enabled)} />
              <div><div className="adm-label">Vindu aktivt</div><div className="t-sub">Brukere kan gjøre overganger i perioden.</div></div>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <Toggle on={win.deadlineDay} onClick={() => setW("deadlineDay", !win.deadlineDay)} />
              <div><div className="adm-label">Deadline Day-nedtelling</div><div className="t-sub">Vis nedtelling i appen de siste dagene.</div></div>
            </label>
          </div>
        </div>
      </div>

      {/* promotion mapping */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Automatisk opprykk — aldersklasser</h3>
          <label style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <span className="adm-muted" style={{ fontSize: 12.5, fontWeight: 600 }}>Foreslå opprykk</span>
            <Toggle on={autoPromote} onClick={() => setAutoPromote(!autoPromote)} />
          </label>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Ved sesongslutt foreslås medlemmer flyttet fra ett lag til det neste. Brukeren bekrefter selv — ingenting skjer automatisk uten samtykke.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, opacity: autoPromote ? 1 : 0.5, pointerEvents: autoPromote ? "auto" : "none" }}>
          {mapping.map((m, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "#fbfafe", border: "1px solid var(--ae-gray-100)" }}>
              <input className="adm-input" style={{ width: 74, textAlign: "center" }} value={m.from} onChange={(e) => setMap(i, "from", e.target.value)} />
              <Icon name="arrowUpRight" size={16} className="adm-muted" />
              <input className="adm-input" style={{ width: 74, textAlign: "center" }} value={m.to} onChange={(e) => setMap(i, "to", e.target.value)} />
              <button className="adm-iconbtn" style={{ marginLeft: "auto" }} title="Fjern" onClick={() => setMapping((ms) => ms.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
            </div>
          ))}
        </div>
        <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 14 }} onClick={() => setMapping((m) => [...m, { from: "", to: "" }])} disabled={!autoPromote}><Icon name="plus" size={15} />Legg til mapping</button>
      </div>

      {/* transfer activity (read-only) */}
      <div className="adm-tablewrap" style={{ marginBottom: 18 }}>
        <div className="adm-tabletop"><h3 className="adm-section-title">Overgangsaktivitet · gjeldende vindu</h3>
          <span style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ae-gray-500)", fontWeight: 600 }}>{transfers.length} overganger · kun lesing</span></div>
        <table className="adm-table">
          <thead><tr><th>Bruker</th><th>Fra</th><th>Til</th><th>Type</th><th className="num">Tidspunkt</th></tr></thead>
          <tbody>
            {transfers.map((t, i) => (
              <tr key={i}>
                <td><div className="adm-cellflex"><Avatar name={t.user} size={30} /><span className="t-strong" style={{ fontSize: 13.5 }}>{t.user}</span></div></td>
                <td className="adm-muted" style={{ fontSize: 13 }}>{t.from}</td>
                <td><span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}><Icon name="arrowUpRight" size={13} className="adm-muted" />{t.to}</span></td>
                <td><span className={"adm-badge adm-badge--" + (t.type === "Opprykk" ? "green" : "purple")} style={{ padding: "2px 9px" }}>{t.type}</span></td>
                <td className="num adm-muted" style={{ fontSize: 12.5 }}>{t.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adm-banner" style={{ padding: "11px 14px", background: "var(--ae-purple-100)", color: "var(--ae-purple-700)" }}>
        <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.5)" }}><Icon name="layers" size={15} /></div>
        <div style={{ fontSize: 12.5 }}><strong>Utsatt:</strong> flere-lags-tilhørighet (ett primært + flere lag) er ikke bygget nå — historikk-tabellen tåler det senere. Dokumentert i handoff.</div>
      </div>
    </div>
  );
}

/* ===================================================================
   CHUNK F — STØ-rating fra merker (badge-drevet rating).
   badge_sto_values (badge_key, sto_rating_value, trigger_class) +
   sto_rating_config (component_key, max_contribution, cap_strategy, enabled).
   Additiv komponent i eksisterende scoring — rører IKKE PointsEngine.
   Opptjente merker er permanente: rating-tap er kun koblet til form. Verdiene
   serveres via eksisterende config-endepunkt (samme payload-struktur).
   =================================================================== */
const STO_TRIGGERS = { activity: "Aktivitet", tenure: "Medlemskap / varighet" };

function GamiRating({ toast }) {
  const num = (v) => String(v).replace(/[^\d]/g, "");
  const [badges, setBadges] = React.useState([
    { id: "support", name: "Fast medlem", ic: "heart", sto: 2, trigger: "tenure" },
    { id: "ambassador", name: "Klubbambassadør", ic: "share", sto: 3, trigger: "activity" },
    { id: "lagspiller", name: "Lagspiller", ic: "shield", sto: 2, trigger: "tenure" },
    { id: "veteran", name: "Veteran", ic: "star", sto: 4, trigger: "tenure" },
    { id: "hattrick", name: "Hat-trick", ic: "zap", sto: 2, trigger: "activity" },
    { id: "assistkonge", name: "Assist-konge", ic: "share", sto: 3, trigger: "activity" },
    { id: "first", name: "Første overgang", ic: "refresh", sto: 2, trigger: "activity" },
    { id: "loyal", name: "Trofast", ic: "shield", sto: 3, trigger: "tenure" },
    { id: "hopper", name: "Klubbhopper", ic: "refresh", sto: 1, trigger: "activity" },
  ]);
  const setB = (i, k, v) => setBadges((bs) => bs.map((row, j) => j === i ? { ...row, [k]: v } : row));
  const [cap, setCap] = React.useState(15);
  const [strategy, setStrategy] = React.useState("hard"); // hard | scale

  const capNum = parseInt(cap, 10) || 0;
  const rawSum = badges.reduce((s, b) => s + (parseInt(b.sto, 10) || 0), 0);
  const over = rawSum > capNum;
  const applied = Math.min(rawSum, capNum);

  const tryRetract = () => toast("Merker kan ikke trekkes tilbake — rating-tap er kun koblet til form (aktivitet), aldri til betaling.");

  // read-only rating-komponenter (sto_rating_config)
  const components = [
    { key: "base", name: "Grunnform", sub: "Aktivitet: poeng, verving og kjøp", ic: "zap", tone: "purple", max: "opptil 99", note: "Hoveddel" },
    { key: "form", name: "Form", sub: "Dynamisk — stiger og faller", ic: "flame", tone: "orange", max: "± 20", note: "Kan falle" },
    { key: "badges", name: "Merker", sub: "Additivt, permanent grunnmur", ic: "shield", tone: "green", max: "maks " + capNum, note: "Faller aldri" },
  ];

  const payload = "{\n  \"sto_rating\": {\n    \"badge_cap\": " + capNum + ",\n    \"cap_strategy\": \"" + strategy + "\",\n    \"badges\": [" + badges.map((b) => "\n      { \"key\": \"" + b.id + "\", \"sto_rating_value\": " + (parseInt(b.sto, 10) || 0) + ", \"trigger_class\": \"" + b.trigger + "\", \"permanent\": true }").join(",") + "\n    ]\n  }\n}";

  return (
    <div style={{ paddingTop: 4 }}>
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Merker bidrar til STØ-ratingen som en <strong>additiv, permanent grunnmur</strong> innenfor et samlet tak. Verdiene legges til i eksisterende scoring-config og serveres via <strong>samme config-endepunkt</strong> — <span className="t-mono">PointsEngine</span>, <span className="t-mono">CampaignService</span> og <span className="t-mono">DonationFeeService</span> er urørt. Opptjente merker mistes aldri; rating-tap er kun koblet til form.</div></div>

      {/* Tak + kapp-strategi */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Samlet badge-tak</h3>
          <span className={"adm-statchip" + (over ? " danger" : " accent")} style={{ marginLeft: "auto" }}><Icon name={over ? "alertTriangle" : "check"} size={12} />Sum {rawSum} / tak {capNum} → {applied} STØ</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 16 }}>Maksimalt bidrag alle merker kan gi til ratingen til sammen (av 99). Aktivitet og form driver fortsatt hoveddelen.</div>
        <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 18, alignItems: "start" }}>
          <Field label="Badge-tak (STØ)"><div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={cap} onChange={(e) => setCap(num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>av 99</span></div></Field>
          <Field label="Kapp-strategi ved overskridelse">
            <div style={{ display: "flex", gap: 8 }}>
              {[["hard", "Hard cap", "Stopp ved tak"], ["scale", "Proporsjonal", "Skaler ned til tak"]].map(([k, t, s]) => (
                <button key={k} onClick={() => setStrategy(k)} className="adm-segbtn" style={{ flex: 1, textAlign: "left", padding: "10px 13px", borderRadius: 12, border: "1.5px solid " + (strategy === k ? "var(--ae-purple-600)" : "var(--ae-gray-200)"), background: strategy === k ? "var(--ae-purple-100)" : "#fff", cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 15, height: 15, borderRadius: "50%", border: "1.5px solid " + (strategy === k ? "var(--ae-purple-600)" : "var(--ae-gray-300)"), display: "grid", placeItems: "center" }}>{strategy === k && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--ae-purple-600)" }}></span>}</span><span className="t-strong" style={{ fontSize: 13.5 }}>{t}</span></div>
                  <div className="adm-muted" style={{ fontSize: 11.5, marginTop: 3, marginLeft: 22 }}>{s}</div>
                </button>
              ))}
            </div>
          </Field>
        </div>
        {over && (
          <div className="adm-banner" style={{ marginTop: 16, padding: "11px 14px", background: "rgba(201,138,26,.1)", color: "var(--ae-warning)" }}>
            <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.5)" }}><Icon name="alertTriangle" size={15} /></div>
            <div style={{ fontSize: 12.5 }}>Summen av badge-verdier ({rawSum}) overstiger taket ({capNum}) — bidrag {strategy === "hard" ? "kappes ved taket" : "skaleres proporsjonalt ned til taket"}.</div>
          </div>
        )}
      </div>

      {/* Per-badge sto + trigger_class */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">STØ-verdi per merke</h3>
          <span className="adm-statchip" style={{ marginLeft: "auto" }}><Icon name="shield" size={12} />{badges.length} merker</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Rediger hvor mye hvert merke bidrar. Merk hvert merke som aktivitets- eller medlemskaps-/varighetsutløst — kun for oversikt. Ingen merker kan trekkes tilbake.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 220px 116px 120px", gap: 12, padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          {["Merke", "Utløses av", "STØ-verdi", "Status"].map((h) => <div key={h} style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{h}</div>)}
        </div>
        {badges.map((b, i) => (
          <div key={b.id} style={{ display: "grid", gridTemplateColumns: "1fr 220px 116px 120px", gap: 12, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: b.trigger === "tenure" ? "var(--ae-purple-100)" : "rgba(22,163,74,.12)", color: b.trigger === "tenure" ? "var(--ae-purple-700)" : "var(--ae-success)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name={b.ic} size={16} /></div>
              <span className="t-strong" style={{ fontSize: 14 }}>{b.name}</span>
            </div>
            <select className="adm-select" value={b.trigger} onChange={(e) => setB(i, "trigger", e.target.value)}>{Object.entries(STO_TRIGGERS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ fontWeight: 800, color: "var(--ae-success)" }}>+</span><input className="adm-input" style={{ width: 62, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={b.sto} onChange={(e) => setB(i, "sto", num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 12.5 }}>STØ</span></div>
            <button className="adm-statchip" onClick={tryRetract} title="Merker er permanente — klikk for hvorfor" style={{ cursor: "pointer", justifySelf: "start" }}><Icon name="lock" size={11} />Permanent</button>
          </div>
        ))}
      </div>

      {/* Read-only komponent-oversikt */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Ratingens komponenter</h3>
          <span className="adm-badge adm-badge--gray" style={{ marginLeft: "auto", padding: "2px 9px" }}>Kun lesing</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Ratingen bygges av tre separate komponenter, hver med sitt eget tak. Form og merker er atskilt: merker faller aldri.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {components.map((c) => (
            <div key={c.key} style={{ border: "1px solid var(--ae-gray-200)", borderRadius: 14, padding: 14, background: "#fbfafe" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: c.tone === "orange" ? "rgba(217,119,87,.12)" : c.tone === "green" ? "rgba(22,163,74,.12)" : "var(--ae-purple-100)", color: c.tone === "orange" ? "#c2683f" : c.tone === "green" ? "var(--ae-success)" : "var(--ae-purple-700)", display: "grid", placeItems: "center" }}><Icon name={c.ic} size={16} /></div>
                <span className="t-strong" style={{ fontSize: 14 }}>{c.name}</span>
              </div>
              <div className="t-sub" style={{ marginBottom: 10, minHeight: 32 }}>{c.sub}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="adm-statchip"><Icon name="gauge" size={11} />{c.max}</span>
                <span className="adm-muted" style={{ fontSize: 11.5, fontWeight: 700 }}>{c.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Config API payload preview */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Config-API · leses av appen</h3>
          <span className="adm-statchip" style={{ marginLeft: "auto" }}><Icon name="code" size={12} />GET /config</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Badge-verdiene og taket legges til i eksisterende config-payload — appen leser dem ved oppstart. Ingen endring i eksisterende felt.</div>
        <pre style={{ margin: 0, padding: "14px 16px", borderRadius: 12, background: "#1e1b2e", color: "#d7d2ec", fontSize: 12, lineHeight: 1.55, overflow: "auto", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{payload}</pre>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={() => toast(over && strategy === "hard" ? "Lagret — bidrag kappes ved taket (" + capNum + ")" : "STØ-rating lagret")}><Icon name="check" size={16} />Lagre STØ-rating</button>
      </div>
    </div>
  );
}

/* ===================================================================
   CHUNK G — Sesong-carryover (rating-skalert poeng-carryover).
   season_carryover_config (rating_min, rating_max, carryover_percent, enabled)
   + carryover_settings (absolute_cap_points, rookie_boost_points,
   new_to_club_boost_points, enabled). Additiv sesongovergangs-regel: kun
   sesongpoeng carryover-es (delvis), skalert av STØ-ratingen. Ratingen SELV
   bæres ikke over — den gjenopptjenes hver sesong. Lifetime-poeng er urørt
   (bruker eksisterende lifetime/season-skille). PointsEngine/CampaignService/
   DonationFeeService er urørt. Verdiene serveres via eksisterende config-API.
   =================================================================== */
function GamiCarryover({ toast }) {
  const num = (v) => String(v).replace(/[^\d]/g, "");
  const [tiers, setTiers] = React.useState([
    { min: 40, max: 59, pct: 10 },
    { min: 60, max: 74, pct: 20 },
    { min: 75, max: 89, pct: 30 },
    { min: 90, max: 99, pct: 40 },
  ]);
  const setT = (i, k, v) => setTiers((ts) => ts.map((row, j) => j === i ? { ...row, [k]: v } : row));
  const addTier = () => { const last = tiers[tiers.length - 1]; const from = last ? Math.min(99, (parseInt(last.max, 10) || 0) + 1) : 40; setTiers((ts) => [...ts, { min: from, max: 99, pct: 40 }]); };
  const rmTier = (i) => setTiers((ts) => ts.filter((_, j) => j !== i));

  const [absoluteCap, setAbsoluteCap] = React.useState(250);
  const [rookieBoost, setRookieBoost] = React.useState(50);
  const [newToClubBoost, setNewToClubBoost] = React.useState(25);

  // ---- dekningsvalidering: tiers må dekke 40–99 uten hull/overlapp ----
  const sorted = [...tiers].map((t) => ({ min: parseInt(t.min, 10) || 0, max: parseInt(t.max, 10) || 0, pct: parseInt(t.pct, 10) || 0 })).sort((a, b) => a.min - b.min);
  const issues = [];
  sorted.forEach((t, i) => {
    if (t.min > t.max) issues.push("Tier " + (i + 1) + ": fra (" + t.min + ") er større enn til (" + t.max + ")");
    if (i > 0) {
      if (t.min <= sorted[i - 1].max) issues.push("Overlapp: " + t.min + " dekkes av forrige tier (…–" + sorted[i - 1].max + ")");
      else if (t.min > sorted[i - 1].max + 1) issues.push("Hull mellom " + sorted[i - 1].max + " og " + t.min);
    }
  });
  if (sorted.length) {
    if (sorted[0].min > 40) issues.push("Dekker ikke ned til 40 (starter på " + sorted[0].min + ")");
    if (sorted[0].min < 40) issues.push("Starter under 40 (" + sorted[0].min + ")");
    if (sorted[sorted.length - 1].max < 99) issues.push("Dekker ikke opp til 99 (stopper på " + sorted[sorted.length - 1].max + ")");
    if (sorted[sorted.length - 1].max > 99) issues.push("Går over 99 (" + sorted[sorted.length - 1].max + ")");
  } else issues.push("Ingen tiers definert");
  const valid = issues.length === 0;

  // ---- simulator (ren klientside; ingen kall til PointsEngine) ----
  const [simRating, setSimRating] = React.useState(84);
  const [simPts, setSimPts] = React.useState(320);
  const capN = parseInt(absoluteCap, 10) || 0;
  const rNum = parseInt(simRating, 10) || 0, pNum = parseInt(simPts, 10) || 0;
  const simTier = sorted.find((t) => rNum >= t.min && rNum <= t.max) || null;
  const simPct = simTier ? simTier.pct : 0;
  const simRaw = Math.round(pNum * simPct / 100);
  const simApplied = Math.min(simRaw, capN);
  const simCapped = simRaw > capN;

  const payload = "{\n  \"carryover\": {\n    \"enabled\": true,\n    \"absolute_cap_points\": " + capN + ",\n    \"rookie_boost_points\": " + (parseInt(rookieBoost, 10) || 0) + ",\n    \"new_to_club_boost_points\": " + (parseInt(newToClubBoost, 10) || 0) + ",\n    \"tiers\": [" + sorted.map((t) => "\n      { \"rating_min\": " + t.min + ", \"rating_max\": " + t.max + ", \"carryover_percent\": " + t.pct + " }").join(",") + "\n    ]\n  }\n}";

  const save = () => { if (!valid) { toast("Kan ikke lagre — tiers må dekke 40–99 uten hull eller overlapp."); return; } toast("Sesong-carryover lagret · kjøres ved sesongovergang"); };

  return (
    <div style={{ paddingTop: 4 }}>
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="info" size={16} /></div>
        <div>Ved sesongslutt følger en <strong>andel av sesongpoengene</strong> med inn i neste sesong, skalert av STØ-ratingen — høyere rating gir større forsprang. <strong>Kun sesongpoeng</strong> carryover-es (delvis); STØ-ratingen selv bæres ikke over, og <span className="t-mono">lifetime</span>-poeng er urørt (bruker eksisterende lifetime/season-skille). Additiv sesongovergangs-regel — <span className="t-mono">PointsEngine</span>, <span className="t-mono">CampaignService</span> og <span className="t-mono">DonationFeeService</span> er urørt.</div></div>

      {/* Rating-tiers → carryover-% */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Rating-tiers → carryover-%</h3>
          <span className={"adm-statchip" + (valid ? " accent" : " danger")} style={{ marginLeft: "auto" }}><Icon name={valid ? "check" : "alertTriangle"} size={12} />{valid ? "Dekker 40–99" : issues.length + " problem" + (issues.length === 1 ? "" : "er")}</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Andelen sesongpoeng som følger med, per rating-intervall. Tiers må dekke 40–99 uten hull eller overlapp.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 44px", gap: 12, padding: "0 2px 10px", borderBottom: "1px solid var(--ae-gray-100)" }}>
          {["STØ fra", "STØ til", "Carryover-%", ""].map((h, i) => <div key={i} style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>{h}</div>)}
        </div>
        {tiers.map((t, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 44px", gap: 12, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid var(--ae-gray-100)" }}>
            <input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={t.min} onChange={(e) => setT(i, "min", num(e.target.value))} inputMode="numeric" />
            <input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={t.max} onChange={(e) => setT(i, "max", num(e.target.value))} inputMode="numeric" />
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}><input className="adm-input" style={{ width: 74, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={t.pct} onChange={(e) => setT(i, "pct", num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 13 }}>%</span></div>
            <button className="adm-iconbtn" onClick={() => rmTier(i)} title="Fjern tier" style={{ cursor: "pointer", color: "var(--ae-gray-400)" }} disabled={tiers.length <= 1}><Icon name="trash" size={15} /></button>
          </div>
        ))}
        <button className="adm-btn adm-btn--ghost" onClick={addTier} style={{ marginTop: 14 }}><Icon name="plus" size={15} />Legg til tier</button>
        {!valid && (
          <div className="adm-banner" style={{ marginTop: 16, padding: "11px 14px", background: "rgba(201,138,26,.1)", color: "var(--ae-warning)", alignItems: "flex-start" }}>
            <div className="ic" style={{ width: 30, height: 30, background: "rgba(255,255,255,.5)", flexShrink: 0 }}><Icon name="alertTriangle" size={15} /></div>
            <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>{issues.map((x, i) => <div key={i}>{x}</div>)}</div>
          </div>
        )}
      </div>

      {/* Absolutt tak + rookie-boosts */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <h3 className="adm-section-title" style={{ marginBottom: 4 }}>Tak og startbonus</h3>
        <div className="t-sub" style={{ marginBottom: 16 }}>Det absolutte taket kapper carryover uansett prosent — så forspranget aldri compounder ut av kontroll over flere sesonger.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          <Field label="Absolutt tak" hint="Inntil X poeng — bryter compounding">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={absoluteCap} onChange={(e) => setAbsoluteCap(num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 12.5 }}>poeng</span></div>
          </Field>
          <Field label="Rookie-boost" hint="Startbonus for nye brukere">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={rookieBoost} onChange={(e) => setRookieBoost(num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 12.5 }}>poeng</span></div>
          </Field>
          <Field label="Ny i klubb-boost" hint="Startbonus for ny i en klubb">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><input className="adm-input" style={{ width: 100, textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={newToClubBoost} onChange={(e) => setNewToClubBoost(num(e.target.value))} inputMode="numeric" /><span className="adm-muted" style={{ fontSize: 12.5 }}>poeng</span></div>
          </Field>
        </div>
      </div>

      {/* Read-only simulator */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Simulator</h3>
          <span className="adm-badge adm-badge--gray" style={{ marginLeft: "auto", padding: "2px 9px" }}>Kun forhåndsvisning</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 16 }}>Skriv inn en STØ-rating og sesongpoeng — se beregnet carryover (prosent, kappet mot tak). Ren klientside-utregning, ingen kall til <span className="t-mono">PointsEngine</span>.</div>
        <div style={{ display: "grid", gridTemplateColumns: "180px 180px 1fr", gap: 16, alignItems: "end" }}>
          <Field label="STØ-rating">
            <input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={simRating} onChange={(e) => setSimRating(num(e.target.value))} inputMode="numeric" />
          </Field>
          <Field label="Sesongpoeng">
            <input className="adm-input" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} value={simPts} onChange={(e) => setSimPts(num(e.target.value))} inputMode="numeric" />
          </Field>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", borderRadius: 14, background: "var(--ae-purple-100)", border: "1px solid var(--ae-purple-200, #ddd0f7)" }}>
            <div style={{ flex: 1 }}>
              <div className="adm-muted" style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>Tar med seg</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 3 }}>
                <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: "-.02em", color: "var(--ae-purple-700)", fontVariantNumeric: "tabular-nums" }}>{simApplied}</span>
                <span className="t-strong" style={{ fontSize: 13, color: "var(--ae-purple-700)" }}>poeng</span>
              </div>
            </div>
            <div style={{ textAlign: "right", fontSize: 12, lineHeight: 1.6, color: "var(--ae-gray-600)", fontVariantNumeric: "tabular-nums" }}>
              <div>{simTier ? simPct + "% av " + pNum : "Under laveste tier → 0 %"}</div>
              <div>= {simRaw} poeng {simCapped ? <span style={{ color: "var(--ae-warning)", fontWeight: 800 }}>→ kappet til {capN}</span> : <span className="adm-muted">(under tak {capN})</span>}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Kobling til sesong-/overgangsstyring */}
      <div className="adm-banner info" style={{ marginBottom: 18 }}><div className="ic"><Icon name="refresh" size={16} /></div>
        <div>Carryover kjøres <strong>ved sesongovergang</strong> — knyttet til sesong- og overgangsstyringen (<span className="t-mono">seasons</span>-tabellen i Overgangsvindu-fanen). Anvendt carryover per bruker logges additivt (<span className="t-mono">applied_carryover</span>) for revisjon.</div></div>

      {/* Config API payload preview */}
      <div className="adm-card adm-card--pad" style={{ marginBottom: 18 }}>
        <div className="adm-section-head" style={{ marginBottom: 4 }}>
          <h3 className="adm-section-title">Config-API · leses av appen</h3>
          <span className="adm-statchip" style={{ marginLeft: "auto" }}><Icon name="code" size={12} />GET /config</span>
        </div>
        <div className="t-sub" style={{ marginBottom: 14 }}>Carryover-config legges til i eksisterende config-payload — appen leser den for «du tar med deg X»-forhåndsvisningen. Ingen endring i eksisterende felt.</div>
        <pre style={{ margin: 0, padding: "14px 16px", borderRadius: 12, background: "#1e1b2e", color: "#d7d2ec", fontSize: 12, lineHeight: 1.55, overflow: "auto", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{payload}</pre>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="adm-btn adm-btn--ghost" onClick={() => toast("Endringer forkastet")}>Avbryt</button>
        <button className="adm-btn adm-btn--primary" onClick={save}><Icon name="check" size={16} />Lagre sesong-carryover</button>
      </div>
    </div>
  );
}

Object.assign(window, { GamiMissions, GamiBadges, GamiTransfer, GamiRating, GamiCarryover });