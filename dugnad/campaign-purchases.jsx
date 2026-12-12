/* Reen Dugnad — kampanjekjøp i appen: tracker, oversikt med nedtelling,
   metodebytte og arkiv. Livssyklusen (AWAITING/LOCKED/ARCHIVED) kommer fra
   lib/campaign-purchases.js — panelet er kilden til vindu, gebyr og frist.

   Alt i klubbens tokens (--ae-purple-*, --club-accent); ingen Ærend-lilla. */

const CP = () => window.CAMP_PURCHASES;
/* Rydder bort den permanente nøkkelen fra da skjulingen lå i localStorage. */
try { localStorage.removeItem("dg_cp_tracker_hidden_v1"); } catch (e) {}
/* … og fra da den lå i sessionStorage: et «ikke nå» skal ikke overleve en ny
   lasting av appen. Avvisningene holdes i minnet i stedet. */
try { sessionStorage.removeItem("dg_cp_tracker_hidden_v1"); } catch (e) {}
let CP_DISMISSED = [];
const cpKr = (n) => n.toLocaleString("nb-NO") + " kr";

/* ---- Nedtelling: ruller sifrene og intensiveres forsiktig nær vinduet ---- */
function CpDial({ p }) {
  const [now, setNow] = React.useState(() => CP().NOW);
  React.useEffect(() => {
    /* Ett sekund er nok: det er minuttene og timene skiven viser. */
    const t0 = Date.now();
    const id = setInterval(() => setNow(CP().NOW + (Date.now() - t0)), 1000);
    return () => clearInterval(id);
  }, []);
  const r = CP().remaining(p, now), prog = CP().progress(p, now);
  const soon = r.ms < 26 * 3600 * 1000;
  const big = r.d > 0 ? { v: r.d, l: r.d === 1 ? "dag" : "dager" }
    : r.h > 0 ? { v: r.h, l: r.h === 1 ? "time" : "timer" }
    : { v: r.m, l: "min" };
  return (
    <div className={"cp-dial" + (soon ? " soon" : "")} role="timer"
      aria-label={"Tid igjen: " + r.d + " dager, " + r.h + " timer, " + r.m + " minutter"}
      style={{ "--prog": prog }}>
      <span className="ring" aria-hidden="true"></span>
      <span className="goal" aria-hidden="true"></span>
      <span className="hand" aria-hidden="true"></span>
      <span className="face">
        <b key={big.l + big.v}>{big.v}</b>
        <i>{big.l}</i>
      </span>
    </div>
  );
}

function CpCountdown({ p, size }) {
  const [now, setNow] = React.useState(() => CP().NOW);
  React.useEffect(() => {
    /* Prototypens klokke er frosset, men nedtellingen lever: sekundene går fra
       det frosne utgangspunktet, så tallene beveger seg uten å endre tilstand. */
    const t0 = Date.now();
    const id = setInterval(() => setNow(CP().NOW + (Date.now() - t0)), 1000);
    return () => clearInterval(id);
  }, []);
  const r = CP().remaining(p, now);
  const soon = r.ms < 26 * 3600 * 1000; /* siste døgn: sekunder + puls */
  const full = r.d > 0
    ? [{ v: r.d, l: r.d === 1 ? "dag" : "dager" }, { v: r.h, l: "timer" }, { v: r.m, l: "min" }]
    : [{ v: r.h, l: "timer" }, { v: r.m, l: "min" }, { v: r.s, l: "sek" }];
  /* Radvarianten står ved siden av skiven, som eier største enhet — den viser
     derfor bare de to neste. */
  const cells = size === "row" ? full.slice(1) : full;
  return (
    <div className={"cp-count" + (soon ? " soon" : "") + (size === "sm" ? " sm" : "") + (size === "row" ? " row" : "")} role="timer" aria-label={"Tid igjen: " + r.d + " dager, " + r.h + " timer, " + r.m + " minutter"}>
      {cells.map((c, i) => (
        <React.Fragment key={c.l}>
          {i > 0 && <span className="sep" aria-hidden="true">:</span>}
          <span className="cell">
            <span className="num" key={c.l + c.v}>{String(c.v).padStart(2, "0")}</span>
            <span className="lbl">{c.l}</span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* ---- Tracker: kompakt pill over navigasjonen, synlig i hele appen ---- */
function CpTracker({ onOpen }) {
  const [hidden, setHidden] = React.useState(CP_DISMISSED);
  /* Over vaktsetningen under: trackeren returnerer null når alt er skjult, og en
     hook under den returen ga færre hooks på den renderen — React kastet. */
  const [leaving, setLeaving] = React.useState(false);
  const act = CP().active(window.__dgClub);
  const p = act.find((x) => hidden.indexOf(x.id) < 0);
  if (!p) return null;
  const locked = CP().stateOf(p) === "locked";
  const rest = act.filter((x) => hidden.indexOf(x.id) < 0).length;
  const prog = CP().progress(p);
  const hide = () => {
    if (leaving) return;
    setLeaving(true);
    /* Per kjøp, ikke globalt: lukker man fiskekassen skal grillkassen fortsatt
       kunne varsle når den nærmer seg. Tilstanden settes først når utgangen er
       ferdig, ellers rives elementet vekk midt i animasjonen. */
    setTimeout(() => {
      const next = hidden.concat([p.id]);
      CP_DISMISSED = next;
      setHidden(next);
      setLeaving(false);
    }, 420);
  };
  return (
    <div className={"cp-tracker" + (leaving ? " leaving" : "")}>
      <button className="cp-tracker-main" onClick={onOpen} aria-label={"Kampanjekjøp: " + p.campaign}>
        <span className="ic">
          <Icon name={p.method === "levering" ? "truck" : "store"} size={16} />
          {locked && <span className="lock" aria-label="Låst for endring"><Icon name="lock" size={9} /></span>}
        </span>
        <span className="tx">
          <span className="top">
            <b>{p.campaign}</b>
            {rest > 1 && <span className="more">+{rest - 1}</span>}
          </span>
          <CpCountdown p={p} size="sm" />
          {/* Reisen: pakken flytter seg langs skinnen etter hvor nær vinduet er. */}
          <span className="cp-rail" style={{ "--prog": prog }} aria-hidden="true">
            <i className="fill"></i>
            <i className="dest"></i>
            <span className={"pkg" + (locked ? " near" : "")}>
              <Icon name={p.method === "levering" ? "truck" : "box"} size={10} />
            </span>
          </span>
        </span>
        <span className="chev"><Icon name="chevRight" size={15} /></span>
      </button>
      <button className="cp-tracker-x" onClick={hide} aria-label="Skjul denne">
        <Icon name="x" size={14} />
      </button>
    </div>
  );
}

/* ---- Kortet for ett aktivt kjøp: bygget som en kvittering ----
   Kvitteringsformen gjør at kjøpet leser som et bevis brukeren har i hånden —
   linjeposter med prikkeledere, perforerte skiller og et poengstempel nederst.
   Innholdet er det samme som før, bare stilt opp som en kvittering gjør det. */
function CpActiveCard({ p, onChange }) {
  const st = CP().stateOf(p);
  const locked = st === "locked";
  const lev = p.method === "levering";
  const parts = p.windowLabel.split(" · ");
  const rows = [
    { k: "Betalt", v: cpKr(p.amount) },
    { k: lev ? "Leveringsdag" : "Hentedag", v: parts[0] },
    { k: "Tidsrom", v: parts[1] || "" },
    { k: lev ? "Adresse" : "Hentested", v: lev ? p.addr : p.pickup.name + ", " + p.pickup.addr },
  ];
  return (
    <div className="cp-card">
      <div className="paper">
        <div className="hd">
          <span className="crest" style={{ backgroundImage: "url(" + p.logo + ")" }}></span>
          <div className="tx">
            <div className="eb">Kvittering · kjøpt {p.bought}</div>
            <div className="t">{p.campaign}</div>
            <div className="s">{p.box} · {p.clubName} {p.team}</div>
          </div>
        </div>
        <div className="count-wrap">
          <CpDial p={p} />
          <div className="count-tx">
            <div className="count-lbl">{lev ? "Leveres om" : "Kan hentes om"}</div>
            <CpCountdown p={p} size="row" />
          </div>
        </div>
        <div className="rc-rows">
          {rows.map((r) => (
            <div className="rc-row" key={r.k}>
              <span className="k">{r.k}</span>
              <i className="ld" aria-hidden="true"></i>
              <span className="v">{r.v}</span>
            </div>
          ))}
          <div className="rc-row">
            <span className="k">Metode</span>
            <i className="ld" aria-hidden="true"></i>
            <span className="v">
              <span className="mtag"><Icon name={lev ? "truck" : "store"} size={11} />{lev ? "Levering" : "Henting"}</span>
            </span>
          </div>
        </div>
        <div className="rc-foot">
          <span className="rc-stamp">
            <span className="pi"><Icon name="star" size={11} fill /></span>
            <b>+{p.points}</b><i>poeng</i>
          </span>
          <button className={"chg" + (locked ? " off" : "")} onClick={locked ? undefined : () => onChange(p)} disabled={locked}>
            <span className="ci">{locked ? <Icon name="lock" size={13} /> : <Icon name="repeat" size={13} />}</span>
            <span>{locked ? "Låst" : "Endre"}</span>
          </button>
        </div>
        {locked ? (
          <div className="lockmsg">
            <Icon name="info" size={13} />
            <span>Fristen for å endre er passert — den gikk ut {CP().fmtLockAt(p)}. Vi ses {lev ? "ved døren" : "på hentestedet"}!</span>
          </div>
        ) : (
          <div className={"feenote" + (p.changeFee === 0 ? " free" : "")}>
            {p.changeFee > 0 ? "Endring koster " + cpKr(p.changeFee) + " for denne kampanjen" : "Gratis å endre frem til " + CP().fmtLockAt(p)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Kvittering for et fullført kjøp ---- */
function CpArchiveSheet({ p, onClose, onHistory }) {
  const lev = p.method === "levering";
  const parts = p.windowLabel.split(" · ");
  const rows = [
    { k: "Betalt", v: cpKr(p.amount) },
    { k: "Kjøpt", v: p.bought },
    { k: lev ? "Levert" : "Hentet", v: parts[0] },
    { k: "Tidsrom", v: parts[1] || "" },
    { k: lev ? "Adresse" : "Hentested", v: lev ? p.addr : p.pickup.name + ", " + p.pickup.addr },
  ];
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet cp-arch-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={16} /></button>
        <div className="cp-card">
          <div className="paper">
            <div className="hd">
              <span className="crest" style={{ backgroundImage: "url(" + p.logo + ")" }}></span>
              <div className="tx">
                <div className="eb">Kvittering · kjøpt {p.bought}</div>
                <div className="t">{p.campaign}</div>
                <div className="s">{p.box} · {p.clubName} {p.team}</div>
              </div>
            </div>
            <div className="rc-done">
              <span className="ic"><Icon name="check" size={15} /></span>
              <div>
                <b>{lev ? "Levert" : "Hentet"} {parts[0]}</b>
                <span>Kjøpet er fullført og arkivert</span>
              </div>
            </div>
            <div className="rc-rows">
              {rows.map((r) => (
                <div className="rc-row" key={r.k}>
                  <span className="k">{r.k}</span>
                  <i className="ld" aria-hidden="true"></i>
                  <span className="v">{r.v}</span>
                </div>
              ))}
              <div className="rc-row">
                <span className="k">Metode</span>
                <i className="ld" aria-hidden="true"></i>
                <span className="v"><span className="mtag"><Icon name={lev ? "truck" : "store"} size={11} />{lev ? "Levering" : "Henting"}</span></span>
              </div>
            </div>
            <div className="rc-foot">
              <span className="rc-stamp">
                <span className="pi"><Icon name="star" size={11} fill /></span>
                <b>+{p.points}</b><i>poeng</i>
              </span>
              <span className="rc-ptnote">Lagt til kontoen din</span>
            </div>
          </div>
        </div>
        {onHistory && (
          <button className="ae-btn ae-btn--primary cp-arch-hist" onClick={onHistory}>
            <Icon name="receipt" size={16} />
            <span>Se full kjøpshistorikk</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---- Oversikten: Aktive + Arkiv ---- */
function CampaignPurchasesScreen({ club, onBack, onChange, onHistory, nav, initialTab }) {
  const [tab, setTab] = React.useState(initialTab || "aktive");
  const [openArch, setOpenArch] = React.useState(null);
  /* Å åpne oversikten er å si at du følger leveringene igjen — da skal trackeren
     tilbake for de kjøpene du har skjult. */
  React.useEffect(() => { CP_DISMISSED = []; }, []);
  const act = CP().active(club), arch = CP().archived(club);
  const totalPts = arch.reduce((s, p) => s + p.points, 0);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 10 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Kampanjekjøp</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "10px 18px 130px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className={"ae-seg cp-seg on-" + (tab === "aktive" ? 0 : 1)} role="tablist">
          <button role="tab" aria-selected={tab === "aktive"} className={tab === "aktive" ? "on" : ""} onClick={() => setTab("aktive")}>Aktive{act.length > 0 ? " · " + act.length : ""}</button>
          <button role="tab" aria-selected={tab === "arkiv"} className={tab === "arkiv" ? "on" : ""} onClick={() => setTab("arkiv")}>Arkiv</button>
        </div>

        <div className="co-swap cp-pane" key={tab}>
        {tab === "aktive" ? (
          act.length === 0 ? (
            <div className="cp-empty">
              <span className="ic"><Icon name="box" size={26} /></span>
              <b>Ingen aktive kjøp</b>
              <p>Når du kjøper en kampanje, følger du leveringen her.</p>
            </div>
          ) : (
            act.map((p) => <CpActiveCard key={p.id} p={p} onChange={onChange} />)
          )
        ) : (
          <React.Fragment>
            {arch.length > 0 && (
              <div className="cp-archsum">
                <span className="ic"><Icon name="star" size={17} fill /></span>
                <div className="tx">
                  <span className="lbl">Poeng tjent i arkivet</span>
                  <span className="row"><b>{totalPts}</b><i>poeng</i></span>
                </div>
                <span className="cnt">{arch.length} kjøp</span>
              </div>
            )}
            {arch.length === 0 && (
              <div className="cp-empty"><span className="ic"><Icon name="receipt" size={26} /></span><b>Arkivet er tomt</b><p>Fullførte kampanjekjøp havner her.</p></div>
            )}
            {arch.map((p) => (
              <button className="cp-arch" key={p.id} onClick={() => setOpenArch(p)} aria-label={"Se kvittering: " + p.campaign}>
                <span className="crest" style={{ backgroundImage: "url(" + p.logo + ")" }}></span>
                <div className="tx">
                  <b>{p.campaign}</b>
                  <span className="meta">
                    <em>{p.windowLabel.split(" · ")[0]}</em>
                    <span className={"tag " + p.method}>
                      <Icon name={p.method === "levering" ? "truck" : "store"} size={10} />
                      {p.method === "levering" ? "Levert" : "Hentet"}
                    </span>
                  </span>
                </div>
                <span className="pts"><span className="pi"><Icon name="star" size={10} fill /></span><b>+{p.points}</b></span>
                <span className="chev"><Icon name="chevRight" size={15} /></span>
              </button>
            ))}
          </React.Fragment>
        )}
        </div>
      </div>
      {openArch && <CpArchiveSheet p={openArch} onClose={() => setOpenArch(null)} onHistory={onHistory && (() => { setOpenArch(null); onHistory(); })} />}
      <DGNav active="" {...nav} />
    </React.Fragment>
  );
}

/* ---- Metodebytte-ark: form → betaling → bekreftelse ---- */
function CpChangeSheet({ p, onClose, onConfirm, toast }) {
  const lev = p.method === "levering";
  const target = lev ? "henting" : "levering";
  const fee = p.changeFee || 0;
  const [phase, setPhase] = React.useState("form");
  const [pay, setPay] = React.useState("vipps");
  /* Frosset ved bekreftelse: p.method endres av verten mens arket står åpent. */
  const [receipt, setReceipt] = React.useState(null);
  const methods = [
    { id: "vipps", nm: "Vipps", ic: "phone" },
    { id: "card", nm: "Kort · Visa •••• 4412", ic: "wallet" },
  ];
  const payName = (methods.find((x) => x.id === pay) || methods[0]).nm;
  const parts = p.windowLabel.split(" · ");
  const commit = () => {
    if (phase !== "form") return;
    const snap = {
      target: target, fee: fee, payName: payName,
      where: target === "levering" ? (p.addr || "adressen din") : p.pickup.name,
      whereLbl: target === "levering" ? "Leveres til" : "Hentes hos",
      time: parts[1] || "", day: parts[0],
    };
    setReceipt(snap);
    setPhase("busy");
    setTimeout(() => {
      onConfirm(p, snap.target, snap.fee);
      setPhase("done");
    }, fee > 0 ? 1500 : 700);
  };
  const finish = () => {
    const r = receipt || { target: target, fee: fee };
    toast && toast({ kind: "success", msg: r.fee > 0 ? "Endret til " + r.target + " — " + cpKr(r.fee) + " betalt" : "Endret til " + r.target });
    onClose();
  };
  return (
    <div className="dg-msheet-overlay" onClick={phase === "form" ? onClose : undefined}>
      <div className="dg-msheet cp-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        {phase === "done" && receipt ? (
          <React.Fragment>
            <div className="cp-done">
              <span className="ic"><Icon name="check" size={28} strokeWidth={2.6} /></span>
              <h3>Endret til {receipt.target}</h3>
              <p>{p.campaign} · {receipt.day}</p>
            </div>
            <div className="cp-done-card">
              <div className="r"><span>{receipt.whereLbl}</span><b>{receipt.where}</b></div>
              <div className="r"><span>Tidsrom</span><b>{receipt.time}</b></div>
              {receipt.fee > 0 ? (
                <React.Fragment>
                  <div className="r"><span>Betalt med</span><b>{receipt.payName}</b></div>
                  <div className="r tot"><span>Endringsgebyr</span><b>{cpKr(receipt.fee)}</b></div>
                </React.Fragment>
              ) : (
                <div className="r tot"><span>Endringsgebyr</span><b style={{ color: "var(--ae-success, #22a769)" }}>Gratis</b></div>
              )}
            </div>
            <button className="ae-btn ae-btn--primary" style={{ width: "100%", justifyContent: "center" }} onClick={finish}>Ferdig</button>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={16} /></button>
            <h3>Endre til {target}?</h3>
            <p className="cp-sheet-sub">{p.campaign} · {p.windowLabel}</p>
            <div className="cp-sheet-opt">
              <span className="ic"><Icon name={target === "levering" ? "truck" : "store"} size={17} /></span>
              <div className="tx">
                {target === "levering"
                  ? <React.Fragment><b>Leveres til {p.addr || "adressen din"}</b><span>Innen vinduet {parts[1]}</span></React.Fragment>
                  : <React.Fragment><b>Hentes hos {p.pickup.name}</b><span>{p.pickup.addr}</span></React.Fragment>}
              </div>
            </div>
            <div className={"cp-sheet-fee" + (fee === 0 ? " free" : "")}>
              <span className="fi"><Icon name={fee === 0 ? "check" : "wallet"} size={15} /></span>
              <span className="ft">
                <b>{fee === 0 ? "Gratis å endre" : "Endringsgebyr"}</b>
                <span>{fee === 0 ? "Ingen kostnad for denne kampanjen" : "Betales når du bekrefter"}</span>
              </span>
              {fee > 0 && <span className="amt">{cpKr(fee)}</span>}
            </div>
            {fee > 0 && (
              <React.Fragment>
                <div className="cp-paylbl">Betalingsmåte</div>
                <div className="cp-pays">
                  {methods.map((x) => (
                    <button key={x.id} className={"cp-pay" + (pay === x.id ? " on" : "")} onClick={() => setPay(x.id)}>
                      <span className="ic"><Icon name={x.ic} size={18} /></span>
                      <span className="nm">{x.nm}</span>
                      <span className="rad"></span>
                    </button>
                  ))}
                </div>
                <div className="cp-swipe">
                  <SwipeButton variant="purple" label="Sveip for å betale" amount={cpKr(fee)} doneLabel="Betaler…" onComplete={commit} />
                </div>
              </React.Fragment>
            )}
            {fee === 0 && (
              <button className="ae-btn ae-btn--primary" style={{ width: "100%", justifyContent: "center" }} onClick={commit} disabled={phase === "busy"}>
                {phase === "busy" ? "Behandler …" : "Bekreft endring"}
              </button>
            )}
            <button className="cp-sheet-cancel" onClick={onClose}>Avbryt</button>
            {phase === "busy" && (
              <div className="cp-processing">
                <div>
                  <div className="spin"></div>
                  <div className="t">{fee > 0 ? "Behandler betalingen …" : "Endrer …"}</div>
                  <div className="s">Lukk ikke appen</div>
                </div>
              </div>
            )}
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { CpTracker, CpCountdown, CampaignPurchasesScreen, CpChangeSheet, CpArchiveSheet });
