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
  const editing = !!(initial && initial.id);
  const [amount, setAmount] = React.useState(initial ? initial.amount : 100);
  const [custom, setCustom] = React.useState(false);
  const [customVal, setCustomVal] = React.useState("");
  const chips = [50, 100, 200];
  const amt = custom ? (parseInt(customVal, 10) || 0) : amount;
  const valid = amt >= 10;
  return (
    <React.Fragment>
      <div style={{ background: "var(--ae-purple-600)" }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
        <div className="lb-hero" style={{ paddingBottom: 20 }}>
          <div className="lb-hero-top">
            <button className="lb-back" onClick={onBack} aria-label="Tilbake"><Icon name="chevLeft" size={20} /></button>
            <span className="lb-org"><img src="assets/aerend-mark.svg" alt="Ærend" />Ærend-medlemskap</span>
            <span style={{ width: 38 }}></span>
          </div>
          <h1 className="lb-hero-title">{editing ? "Endre medlemskap" : "Bli Ærend-medlem"}</h1>
          <div className="lb-hero-sub"><Icon name="heart" size={13} fill />Fast månedlig medlemskap</div>
        </div>

        <div className="dn-feed">
          {/* amount */}
          <div>
            <div className="dg-label" style={{ marginBottom: 9 }}>Velg medlemskap</div>
            <div className="dn-chips">
              {chips.map((c) => {
                const ct = subTierFor(c);
                return <button key={c} className={(!custom && amount === c) ? "on tier-" + ct.id : ""} onClick={() => { setCustom(false); setAmount(c); }}>{c} kr</button>;
              })}
              <button className={custom ? ("on" + (subTierFor(amt) ? " tier-" + subTierFor(amt).id : "")) : ""} onClick={() => setCustom(true)}>Annet</button>
            </div>
            {custom && (
              <div className={"dn-custom" + (subTierFor(amt) ? " tier-" + subTierFor(amt).id : "")}>
                <input type="number" inputMode="numeric" value={customVal} onChange={(e) => setCustomVal(e.target.value)} placeholder="Skriv beløp" autoFocus />
                <span className="suf">kr/mnd</span>
              </div>
            )}
            {/* supporter tier this amount unlocks */}
            <div className="dn-tierrow">
              {subTierFor(amt)
                ? <TierChip amount={amt} />
                : <span className="dn-tier-none">Gi minst 50 kr/mnd for Bronse</span>}
              {subTierNext(amt) && <span className="next">{subNok(subTierNext(amt).min - amt)} kr til {subTierNext(amt).name}</span>}
            </div>
          </div>

          {/* what the membership is — no team, no kroner-split, no earmarking */}
          <div className="dn-nudge">
            <span className="ic"><Icon name="heart" size={18} fill /></span>
            <div className="tx">
              <div className="t">Ærend-medlemskap</div>
              <div className="s">Få ditt eget supporterkort, tjen poeng, stig i nivå og lås opp medlemsfordeler i appen.</div>
            </div>
          </div>

          {/* positioning nudge */}
          <div className="dn-nudge">
            <span className="ic"><Icon name="store" size={18} /></span>
            <div className="tx">
              <div className="t">Dette er ditt faste medlemskap</div>
              <div className="s">Du får flere poeng og fordeler når du er aktiv i appen og verver venner.</div>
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
          <p className="dn-terms">Første trekk om én måned, deretter månedlig. Ingen bindingstid — kan avsluttes når som helst under Min profil. Et mislykket trekk hoppes over. Allerede betalt refunderes ikke.</p>

          <PointsEarn points={dgSubPoints()}
            title="Du tjener poeng som fast medlem"
            sub={"Poengene legges til kontoen din når " + (editing ? "endringen" : "medlemskapet") + " er bekreftet"} />

          <button className="ae-btn ae-btn--primary dn-submit" disabled={!valid} onClick={() => onConfirm({ id: initial && initial.id, kind: "org", amount: amt, team: null })}>
            <Icon name="heart" size={18} fill />{editing ? "Lagre endringer" : "Sett opp medlemskap"}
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
        <p className="dn-why-lead">Hele intensjonen din går til laget. Et lite, åpent gebyr trekkes og forklares ærlig:</p>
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
  const teamObj = { name: "Ærend-medlemskap", logo: "assets/aerend-mark.svg", crest: "var(--ae-purple-600)", init: "Æ" };
  const shareMsg = "Jeg er Ærend-medlem 💜";
  const [shareOpen, setShareOpen] = React.useState(false);
  React.useEffect(() => { dgHaptic("big"); }, []);
  return (
    <div className="dn-confirm">
      <Confetti />
      <div className="dn-confirm-scroll">
        <div className="burst"><Icon name="heart" size={40} fill /></div>
        <h2>Takk! 💜</h2>
        <p>Du er nå <b>Ærend-medlem</b> — <b>{subNok(sub.amount)} kr/mnd</b></p>
        {subTierFor(sub.amount) && <div className="dn-confirm-tier"><TierChip amount={sub.amount} />medlem</div>}

        <div className="dg-pts-placed"><PointsReward points={dgSubPoints()} reason="Fast månedlig støtte" /></div>

        <div className="dn-split">
          <div className="row"><span className="k"><Icon name="heart" size={14} fill />Ærend-medlemskap</span><span className="v">{subNok(sub.amount)} kr/mnd</span></div>
        </div>

        <div className="dn-badge-unlock">
          <BadgeEmblem icon="heart" tone="gold" size={52} />
          <div className="tx"><div className="t">Badge låst opp</div><div className="s">«Fast medlem» · synlig i Dine poeng</div><div className="rate"><Icon name="star" size={11} fill />STØ-ratingen din økte med +2</div></div>
        </div>

        <div style={{ width: "100%", marginTop: 14 }}>
          <ShareCard team={teamObj} message={shareMsg} tierAmount={sub.amount} eyebrow="Medlem" />
        </div>
        <button className="ae-btn ae-btn--secondary dg-sharebtn dg-sharebtn--row" style={{ marginTop: 12 }} onClick={() => setShareOpen(true)}><span className="lead"><Icon name="share" size={18} /></span><span className="lbl">Del medlemskapet ditt</span><span className="dg-share-reward">+20 poeng</span></button>

        <div className="dn-egon">
          <span className="ic"><Icon name="box" size={17} /></span>
          <div className="tx">
            <div className="t">Vil du ha mer?</div>
            <div className="s">Kjøp en matkasse fra Ærend.</div>
          </div>
          <button className="go" onClick={onEgon}><Icon name="chevRight" size={18} /></button>
        </div>
      </div>
      <div className="dn-confirm-foot">
        <button className="ae-btn ae-btn--ghost" onClick={onStatus}>Se medlemskap</button>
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
            <span className="lb-org"><img src="assets/aerend-mark.svg" alt="Ærend" />Ærend-medlemskap</span>
            <span style={{ width: 38 }}></span>
          </div>
          <h1 className="lb-hero-title">Mitt medlemskap</h1>
        </div>
        <div className="dn-feed">
          {/* summary */}
          <div className="dn-sum">
            <div className="b">
              <div className="k">Medlemskap</div>
              <div className="v">{list.length} <span>aktiv{list.length === 1 ? "t" : "e"}</span></div>
            </div>
            <div className="b right">
              <div className="k">Totalt</div>
              <div className="v">{subNok(activeTotal)} <span>kr/mnd</span></div>
            </div>
          </div>

          {/* one card per membership */}
          {list.map((s) => {
            const paused = s.status === "paused";
            return (
              <div className={"dn-subcard" + (paused ? " paused" : (subTierFor(s.amount) ? " tier-" + subTierFor(s.amount).id : ""))} key={s.id}>
                <div className="hd">
                  <span className="ic"><Icon name="heart" size={18} fill /></span>
                  <div className="tx">
                    <div className="nm">Ærend-medlemskap</div>
                    <div className="amt">{subNok(s.amount)} kr/mnd · {paused ? "pauset" : "neste trekk " + s.next}</div>
                  </div>
                  <div className="badges">
                    <TierChip amount={s.amount} small />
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

          <p className="dn-terms">Endringer gjelder fra neste trekk. Allerede betalt refunderes ikke.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>

      {confirmCancel && (
        <div className="dg-msheet-overlay" onClick={() => setConfirmCancel(null)}>
          <div className="dg-msheet dn-cancel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="dg-msheet-grab"></div>
            <h2 className="dn-why-title">Avslutte medlemskapet?</h2>
            <p className="dn-why-lead">Du kan når som helst sette det opp igjen. Allerede betalt refunderes ikke.</p>
            <button className="ae-btn dn-danger-btn" onClick={() => { const id = confirmCancel; setConfirmCancel(null); onCancel(id); }}>Ja, avslutt</button>
            <button className="ae-btn ae-btn--ghost" style={{ marginTop: 10 }} onClick={() => setConfirmCancel(null)}>Behold</button>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}

Object.assign(window, { subFee, subTarget, SUB_TIERS, subTierFor, subTierNext, TierChip, DonateSetup, WhyFeeSheet, DonateConfirm, DonateStatusScreen });
