/* Ærend Dugnad — Donasjons-abonnement («fast støtte»).
   Fast støtte er BASELINE — handel gjennom sponsorene er den større, gratis måten.
   Gebyret er åpent og todelt (Spleis-modell): transaksjonsgebyr + driftsavgift.
   Screens: DonateSetup · WhyFeeSheet · DonateConfirm · DonateStatusScreen
   Reuses Icon, StatusBar, DGNav, ORG, lbTeam, LB_TEAMS from other scripts. */

const subNok = (n) => n.toLocaleString("nb-NO");

/* Supporter tiers — colour reflects level, gated on monthly amount (kr/mnd). */
const SUB_TIERS = [
  { id: "bronse",  name: "Bronse",  min: 50 },
  { id: "solv",    name: "Sølv",    min: 100 },
  { id: "gull",    name: "Gull",    min: 200 },
  { id: "platina", name: "Platina", min: 500 },
];
const subTierFor = (amt) => { let t = null; for (const x of SUB_TIERS) if (amt >= x.min) t = x; return t; };
const subTierNext = (amt) => SUB_TIERS.find((x) => amt < x.min) || null;
/* Coloured tier pill (metallic gradient per level). */
function TierChip({ amount, small }) {
  const t = subTierFor(amount);
  if (!t) return null;
  return (
    <span className={"dn-tier t-" + t.id + (small ? " sm" : "")}>
      <Icon name="star" size={small ? 10 : 12} fill />{t.name}
    </span>
  );
}
/* Open, two-part fee (Spleis-style). ~6 % split between payment + drift. */
const subFee = (amt) => {
  const fee = Math.max(2, Math.round(amt * 0.06));
  const tx = Math.round(fee * 0.5);
  return { fee, net: amt - fee, tx, drift: fee - Math.round(fee * 0.5) };
};
/* recipient descriptor from a sub-like { recipient: "team"|"org", team } */
const subTarget = (kind, teamId, club) => {
  if (kind === "team") { const t = lbTeam(teamId) || LB_TEAMS[0]; return { name: t.name, short: t.name, id: t.id }; }
  return { name: (club && club.name) || ORG.name, short: (club && club.short) || ORG.short, id: "org" };
};

/* ============ 2) SETT OPP FAST STØTTE ============ */
function DonateSetup({ club, myTeam, initial, taken = [], onBack, onWhyFee, onConfirm, onMatkasse, toast }) {
  const teamId = myTeam || LB_TEAMS[0].id;
  const editing = !!(initial && initial.id);
  const editKey = initial ? (initial.kind === "org" ? "org" : initial.team) : null;
  const clubName = (club && club.name) || ORG.name;
  const clubShort = (club && club.short) || ORG.short || clubName;
  /* Recipient options: the whole club + every team — minus the ones already supported. */
  const allRcpts = [
    { kind: "org", id: "org", name: clubName, sub: "Hele klubben", icon: "heart", fill: true },
    ...LB_TEAMS.map((t) => ({ kind: "team", id: t.id, name: t.name, sub: "Lag i " + ((club && club.short) || ORG.short || ORG.name), icon: "shield", fill: false })),
  ];
  const recipients = allRcpts.filter((o) => { const k = o.kind === "org" ? "org" : o.id; return k === editKey || !taken.includes(k); });
  const def = initial
    ? { kind: initial.kind, team: initial.kind === "team" ? initial.team : null }
    : (() => { const t = recipients.find((o) => o.kind === "team" && o.id === myTeam) || recipients.find((o) => o.kind === "team") || recipients[0]; return t ? { kind: t.kind, team: t.kind === "team" ? t.id : null } : { kind: "org", team: null }; })();
  const [kind, setKind] = React.useState(def.kind);
  const [selTeam, setSelTeam] = React.useState(def.team || teamId);
  const [rcptOpen, setRcptOpen] = React.useState(false);
  const [rcptQ, setRcptQ] = React.useState("");
  const [amount, setAmount] = React.useState(initial ? initial.amount : 100);
  const [custom, setCustom] = React.useState(false);
  const [customVal, setCustomVal] = React.useState("");
  const chips = [50, 100, 200];
  const amt = custom ? (parseInt(customVal, 10) || 0) : amount;
  const f = subFee(amt);
  const tgt = subTarget(kind, selTeam, club);
  const earmarkTarget = kind === "team" ? tgt.short : "hvert lag";
  const supportTail = kind === "team" ? "laget" : "lagene i klubben";
  const valid = amt >= 10;
  const isSel = (o) => o.kind === kind && (kind === "org" || o.id === selTeam);
  const selName = kind === "org" ? clubName : (lbTeam(selTeam) ? lbTeam(selTeam).name : "Ditt lag");
  const pick = (o) => { setKind(o.kind); if (o.kind === "team") setSelTeam(o.id); setRcptOpen(false); };
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org"><img src={ORG.logo} alt={ORG.name} />{ORG.name}</span>
            <span style={{ width: 38 }}></span>
          </div>
          <h1 className="lb-hero-title">{editing ? "Endre fast støtte" : "Støtt fast"}</h1>
          <div className="lb-hero-sub"><Icon name="heart" size={13} fill />Fast månedlig støtte til laget</div>
        </div>

        <div className="dn-feed">
          {/* recipient */}
          <div>
            <div className="dg-label" style={{ marginBottom: 9 }}>Hvem vil du støtte?</div>
            <div className="dn-rcpt-wrap">
              <button className={"dn-rcpt" + (rcptOpen ? " open" : "")} onClick={() => setRcptOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={rcptOpen}>
                <span className="ic"><Icon name={kind === "org" ? "heart" : "shield"} size={16} fill={kind === "org"} /></span>
                <span className="lbl">{selName}</span>
                <span className="sub">{kind === "org" ? "Hele klubben" : "Lag"}</span>
                <Icon name="chevDown" size={19} className="chev" />
              </button>
              {rcptOpen && (
                <React.Fragment>
                  <div className="dn-rcpt-back" onClick={() => setRcptOpen(false)}></div>
                  <div className="dn-rcpt-menu" role="listbox">
                    <label className="dn-rcpt-search">
                      <Icon name="search" size={16} />
                      <input value={rcptQ} onChange={(e) => setRcptQ(e.target.value)} placeholder="Søk etter lag …" autoFocus />
                    </label>
                    {recipients.filter((o) => !rcptQ.trim() || o.name.toLowerCase().includes(rcptQ.trim().toLowerCase())).map((o) => (
                      <button key={o.kind + o.id} role="option" aria-selected={isSel(o)} className={"item" + (isSel(o) ? " on" : "")} onClick={() => pick(o)}>
                        <span className="ic"><Icon name={o.icon} size={15} fill={o.fill} /></span>
                        <span className="tx"><span className="nm">{o.name}</span><span className="s">{o.sub}</span></span>
                        {isSel(o) && <span className="chk"><Icon name="check" size={14} strokeWidth={3} /></span>}
                      </button>
                    ))}
                  </div>
                </React.Fragment>
              )}
            </div>
          </div>

          {/* amount */}
          <div>
            <div className="dg-label" style={{ marginBottom: 9 }}>Månedsbeløp</div>
            <div className="dn-chips">
              {chips.map((c) => (
                <button key={c} className={(!custom && amount === c) ? "on" : ""} onClick={() => { setCustom(false); setAmount(c); }}>{c} kr</button>
              ))}
              <button className={custom ? "on" : ""} onClick={() => setCustom(true)}>Annet</button>
            </div>
            {custom && (
              <div className="dn-custom">
                <input type="number" inputMode="numeric" value={customVal} onChange={(e) => setCustomVal(e.target.value)} placeholder="Skriv beløp" autoFocus />
                <span className="suf">kr/mnd</span>
              </div>
            )}
            {/* månedlige medlemspoeng dette beløpet gir */}
            <div className="dn-mpts">
              <span className="ic"><Icon name="star" size={13} fill /></span>
              <span className="tx">Du tjener <b>{dgMemberPoints(amt)} poeng</b> i måneden som fast støttespiller</span>
            </div>
          </div>

          {/* live fee split */}
          <div className="dn-fee">
            <div className="dn-fee-bar">
              <span className="net" style={{ width: (amt ? (f.net / amt * 100) : 94) + "%" }}></span>
              <span className="fee" style={{ width: (amt ? (f.fee / amt * 100) : 6) + "%" }}></span>
            </div>
            <div className="dn-fee-tx">
              Av <b>{subNok(amt)} kr/mnd</b> øremerkes <b className="g">{subNok(f.net)} kr</b> til {tgt.short}
              <span className="dot"> · </span><b>{subNok(f.fee)} kr</b> dekker betaling og drift
            </div>
            <button className="dn-why" onClick={onWhyFee}><Icon name="info" size={14} />Hvorfor et gebyr?</button>
          </div>

          {/* sponsor-model clarification — Ærend betaler klubben som sponsorat, klubben fordeler */}
          <div className="dn-nudge">
            <span className="ic"><Icon name="shield" size={18} /></span>
            <div className="tx">
              <div className="t">Slik utbetales støtten</div>
              <div className="s">Ærend er sponsor og betaler beløpet til {clubName} som et sponsorat. Vi holder full oversikt over hva som er øremerket {earmarkTarget}, mens {clubShort} står for den endelige utbetalingen til {supportTail}.</div>
            </div>
          </div>

          {/* payment */}
          <div>
            <div className="dg-label" style={{ marginBottom: 9 }}>Betaling</div>
            <div className="dn-pay">
              <span className="vipps"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></span>
              <div className="tx"><div className="t">Vipps</div><div className="s">•••• 4421</div></div>
              <span className="chk"><Icon name="check" size={15} strokeWidth={3} /></span>
            </div>
          </div>

          {/* terms */}
          <p className="dn-terms">Første trekk om én måned. Kan avsluttes når som helst. Et mislykket trekk hoppes over. Allerede betalt refunderes ikke.</p>

          <PointsEarn points={dgMemberPoints(amt)}
            title="Du tjener poeng hver måned"
            sub="Medlemspoengene legges til hver gang månedsbeløpet trekkes — aktivitet og kampanjekjøp gir enda mer" />

          <button className="ae-btn ae-btn--primary dn-submit" disabled={!valid} onClick={() => onConfirm({ id: initial && initial.id, kind, amount: amt, team: selTeam })}>
            <Icon name="heart" size={18} fill />{editing ? "Lagre endringer" : "Sett opp fast støtte"}
          </button>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ 3) ARK «Hvorfor et gebyr?» ============ */
function WhyFeeSheet({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet dn-why-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        <h2 className="dn-why-title">Hvorfor et gebyr?</h2>
        <p className="dn-why-lead">Nesten hele beløpet går videre til klubben som sponsing. Et lite, åpent gebyr trekkes og forklares ærlig:</p>
        <div className="dn-why-part">
          <span className="ic"><Icon name="cash" size={18} /></span>
          <div className="tx"><div className="t">Transaksjonsgebyr</div><div className="s">Dekker betaling (Vipps/kort) og trygg håndtering.</div></div>
        </div>
        <div className="dn-why-part">
          <span className="ic"><Icon name="zap" size={18} fill /></span>
          <div className="tx"><div className="t">Driftsavgift</div><div className="s">Dekker drift, support og utvikling av Ærend.</div></div>
        </div>
        <div className="dn-why-honest"><Icon name="heart" size={15} fill />Vi tar gebyret for å holde Ærend i gang — ikke for å tjene på gaven din.</div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 16 }} onClick={onClose}>Skjønner</button>
      </div>
    </div>
  );
}

/* ============ 4) BEKREFTELSE ============ */
function DonateConfirm({ sub, club, onDone, onEgon, onStatus }) {
  const tgt = subTarget(sub.kind, sub.team, club);
  const clubName = (club && club.name) || ORG.name;
  const clubShort = (club && club.short) || ORG.short || clubName;
  const f = subFee(sub.amount);
  const teamObj = { name: tgt.name, logo: club && club.logo, crest: (club && club.crest) || "var(--ae-purple-600)", init: (club && club.init) || "F" };
  const shareMsg = (sub.kind === "team" ? "Jeg støtter " + tgt.name : "Jeg støtter " + tgt.name) + " fast 💜";
  const [shareOpen, setShareOpen] = React.useState(false);
  React.useEffect(() => { dgHaptic("big"); }, []);
  return (
    <div className="dn-confirm">
      <Confetti />
      <div className="dn-confirm-scroll">
        <div className="burst"><Icon name="heart" size={40} fill /></div>
        <h2>Takk! 💜</h2>
        <p>Du støtter <b>{tgt.name}</b> med <b>{subNok(sub.amount)} kr/mnd</b></p>

        <div className="dg-pts-placed"><PointsReward points={dgMemberPoints(sub.amount)} label="medlemspoeng i måneden" reason="Fast månedlig støtte" /></div>

        <div className="dn-split">
          <div className="row"><span className="k"><Icon name="shield" size={14} />Øremerket {tgt.short}</span><span className="v">{subNok(f.net)} kr</span></div>
          <div className="row sub"><span className="k"><Icon name="cash" size={14} />Drift & betaling</span><span className="v">{subNok(f.fee)} kr</span></div>
        </div>
        <p className="dn-terms" style={{ marginTop: 8 }}>Ærend sponser {clubName} og betaler ut beløpet som et sponsorat, øremerket {tgt.short}. {clubShort} står for den endelige støtten til laget.</p>

        <div className="dn-badge-unlock">
          <span className="dn-medal"><BadgeEmblem icon="heart" tone="gold" size={48} /></span>
          <div className="tx">
            <div className="k">Ny badge låst opp</div>
            <div className="t">Fast medlem</div>
            <div className="s">Synlig i «Dine poeng» · <b>STØ-rating +2</b></div>
          </div>
        </div>

        <div style={{ width: "100%", marginTop: 14 }}>
          <ShareCard team={teamObj} message={shareMsg} />
        </div>
        <button className="ae-btn ae-btn--secondary dg-sharebtn dg-sharebtn--row" style={{ marginTop: 12 }} onClick={() => setShareOpen(true)}><span className="lead"><Icon name="share" size={18} /></span><span className="lbl">Del støtten din</span><span className="dg-share-reward">+20 poeng</span></button>

        <div className="dn-egon">
          <span className="ic"><Icon name="box" size={17} /></span>
          <div className="tx">
            <div className="t">Vil du gi enda mer?</div>
            <div className="s">Kjøp en matkasse fra laget — en andel går til klubben.</div>
          </div>
          <button className="go" onClick={onEgon}><Icon name="chevRight" size={18} /></button>
        </div>
      </div>
      <div className="dn-confirm-foot">
        <button className="ae-btn ae-btn--ghost" onClick={onStatus}>Se min støtte</button>
        <button className="ae-btn ae-btn--primary" onClick={onDone}>Ferdig</button>
      </div>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} team={teamObj} message={shareMsg} points={20} />
    </div>
  );
}

/* ============ 5) STATUS & ADMINISTRER — hub for up to 3 supported teams ============ */
function DonateStatusScreen({ subs, club, onBack, onAdd, onEditSub, onPause, onResume, onCancel, nav }) {
  const list = subs || [];
  const [confirmCancel, setConfirmCancel] = React.useState(null); // sub id pending cancel
  const activeTotal = list.filter((s) => s.status !== "paused").reduce((n, s) => n + s.amount, 0);
  const canAdd = list.length < 3;
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org"><img src={ORG.logo} alt={ORG.name} />{ORG.name}</span>
            <span style={{ width: 38 }}></span>
          </div>
          <h1 className="lb-hero-title">Fast støtte</h1>
        </div>
        <div className="dn-feed">
          {/* summary */}
          <div className="dn-sum">
            <div className="b">
              <div className="k">Du støtter</div>
              <div className="v">{list.length} <span>av 3 lag</span></div>
            </div>
            <div className="b right">
              <div className="k">Totalt</div>
              <div className="v">{subNok(activeTotal)} <span>kr/mnd</span></div>
            </div>
          </div>

          {/* one card per supported recipient */}
          {list.map((s) => {
            const tgt = subTarget(s.kind, s.team, club);
            const paused = s.status === "paused";
            return (
              <div className={"dn-subcard" + (paused ? " paused" : "")} key={s.id}>
                <div className="hd">
                  <span className="ic"><Icon name={s.kind === "org" ? "heart" : "shield"} size={18} fill={s.kind === "org"} /></span>
                  <div className="tx">
                    <div className="nm">{tgt.name}</div>
                    <div className="amt">{subNok(s.amount)} kr/mnd · {paused ? "pauset" : "neste trekk " + s.next}</div>
                  </div>
                  <div className="badges">
                    <span className="dn-mpts sm"><Icon name="star" size={10} fill />{dgMemberPoints(s.amount)}/mnd</span>
                    <span className={"pill " + (paused ? "paused" : "active")}>{paused ? "Pauset" : "Aktiv"}</span>
                  </div>
                </div>
                <div className="acts">
                  <button onClick={() => onEditSub(s)}><Icon name="edit" size={14} />Endre</button>
                  {paused
                    ? <button onClick={() => onResume(s.id)}><Icon name="check" size={14} strokeWidth={2.6} />Gjenoppta</button>
                    : <button onClick={() => onPause(s.id)}><Icon name="clock" size={14} />Pause</button>}
                  <button className="danger" onClick={() => setConfirmCancel(s.id)}><Icon name="x" size={14} />Avslutt</button>
                </div>
              </div>
            );
          })}

          {/* add another (max 3) */}
          {canAdd ? (
            <button className="dn-addteam" onClick={onAdd}>
              <span className="ic"><Icon name="plus" size={19} /></span>
              <div className="tx"><div className="t">Støtt et lag til</div><div className="s">Du kan støtte inntil 3 lag samtidig</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          ) : (
            <div className="dn-maxnote"><Icon name="info" size={14} />Du støtter maks 3 lag. Avslutt ett for å bytte ut.</div>
          )}

          <p className="dn-terms">Endringer gjelder fra neste trekk. Allerede betalt refunderes ikke.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>

      {confirmCancel && (
        <div className="dg-msheet-overlay" onClick={() => setConfirmCancel(null)}>
          <div className="dg-msheet dn-cancel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="dg-msheet-grab"></div>
            <h2 className="dn-why-title">Avslutte denne støtten?</h2>
            <p className="dn-why-lead">Du kan når som helst sette den opp igjen. Husk at du fortsatt støtter laget gratis når du handler gjennom sponsorene.</p>
            <button className="ae-btn dn-danger-btn" onClick={() => { const id = confirmCancel; setConfirmCancel(null); onCancel(id); }}>Ja, avslutt</button>
            <button className="ae-btn ae-btn--ghost" style={{ marginTop: 10 }} onClick={() => setConfirmCancel(null)}>Behold</button>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}

Object.assign(window, { subFee, subTarget, SUB_TIERS, subTierFor, subTierNext, TierChip, DonateSetup, WhyFeeSheet, DonateConfirm, DonateStatusScreen });
