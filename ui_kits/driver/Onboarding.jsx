/* Driver (kommersiell) — onboarding + shared bits ported from the dugnad
   prototype, adapted for commercial mode. No club/team selection: a
   commercial bud verifies with BankID and picks a vehicle, that's it. */

/* ---- Vehicle glyphs + options (shared with home + vehicle sheet) ---- */
function VehGlyph({ kind, size = 30 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "bike") return <svg {...p}><circle cx="6" cy="17" r="3.2" /><circle cx="18" cy="17" r="3.2" /><path d="M6 17 10 8h4l3 5" /><path d="M10 8h5" /></svg>;
  if (kind === "ebike") return <svg {...p}><circle cx="6" cy="17" r="3.2" /><circle cx="18" cy="17" r="3.2" /><path d="M6 17 10 8h4l3 5" /><path d="M10 8h5" /><path d="M13 3l-2 3h2.5L11.5 9" /></svg>;
  if (kind === "car") return <svg {...p}><path d="M5 17h14M4 12l1.5-4.5A2 2 0 0 1 7.4 6h9.2a2 2 0 0 1 1.9 1.5L20 12M4 12h16v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><circle cx="7.5" cy="17" r="1.4" fill="currentColor" /><circle cx="16.5" cy="17" r="1.4" fill="currentColor" /></svg>;
  return <svg {...p}><circle cx="13" cy="4.5" r="1.6" fill="currentColor" /><path d="M13 8l-3 3 1 4M13 8l3 2M10 11l-2 6M11 15l3 1 1 4" /></svg>;
}
window.VehGlyph = VehGlyph;

const ONB_VEHICLES = [
  { id: "bike", nm: "Sykkel", s: "Miljøvennlig · kortere ruter", g: "bike" },
  { id: "ebike", nm: "El-sykkel", s: "Raskere · mindre slit", g: "ebike" },
  { id: "car", nm: "Bil", s: "Lengre ruter · større ordrer", g: "car" },
  { id: "foot", nm: "Til fots", s: "Sentrum · korte avstander", g: "foot" },
];
window.ONB_VEHICLES = ONB_VEHICLES;

/* ---- Bottom sheet to change delivery vehicle from the home dock ---- */
function VehicleSheet({ current, onPick, onClose }) {
  return (
    <div className="dr-sheet-overlay" onClick={onClose}>
      <div className="dr-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dr-sheet-grab"></div>
        <div className="dr-sheet-head">
          <h2>Endre kjøretøy</h2>
          <button className="dr-sheet-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="dg-onb-grid">
          {ONB_VEHICLES.map((v) => (
            <button key={v.id} className={"dg-onb-opt veh" + (current === v.id ? " on" : "")} onClick={() => onPick(v.id)}>
              <span className="g"><VehGlyph kind={v.g} size={28} /></span>
              <span className="nm">{v.nm}</span>
              <span className="s">{v.s}</span>
              <span className="rad">{current === v.id && <Icon name="check" size={13} strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
window.VehicleSheet = VehicleSheet;

/* ---- Swipe/slide-to-confirm slider (accept order, go online, …) ---- */
function SwipeToAccept({ onComplete, label = "Sveip for å akseptere", doneLabel = "Akseptert", variant = "green", icon = "chevRight" }) {
  const KNOB = 48, PAD = 5;
  const trackRef = React.useRef(null);
  const startRef = React.useRef(0);
  const [x, setX] = React.useState(0);
  const [maxX, setMaxX] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const measure = () => { if (trackRef.current) setMaxX(Math.max(0, trackRef.current.clientWidth - KNOB - PAD * 2)); };
  React.useEffect(() => { measure(); window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, []);

  const finish = () => { setDone(true); setX(maxX); setTimeout(() => onComplete && onComplete(), 360); };
  const onDown = (e) => {
    if (done) return;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    startRef.current = cx - x;
    setDragging(true);
  };
  React.useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      if (e.cancelable && e.touches) e.preventDefault();
      setX(Math.max(0, Math.min(maxX, cx - startRef.current)));
    };
    const up = () => { setDragging(false); setX((cur) => { if (cur >= maxX * 0.85) { finish(); return maxX; } return 0; }); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
    };
  }, [dragging, maxX]);

  const pct = maxX ? x / maxX : 0;
  const idle = !dragging && !done && x === 0;
  return (
    <div ref={trackRef} className={"dg-swipe" + (variant === "purple" ? " dg-swipe--purple" : "") + (dragging ? " dragging" : "") + (done ? " done" : "") + (idle ? " idle" : "")}>
      <div className="dg-swipe-trail" style={{ width: x + KNOB + PAD * 2 }}></div>
      <div className="dg-swipe-label" style={{ opacity: done ? 0 : Math.max(0, 1 - pct * 1.5) }}>
        <span className="dg-swipe-chevs"><i></i><i></i><i></i></span>{label}
      </div>
      <div className="dg-swipe-done" style={{ opacity: done ? 1 : 0 }}><Icon name="check" size={18} strokeWidth={3} />{doneLabel}</div>
      <div className="dg-swipe-knob" style={{ transform: `translateX(${x}px)` }} onMouseDown={onDown} onTouchStart={onDown}>
        <Icon name={done ? "check" : icon} size={22} strokeWidth={2.6} />
      </div>
    </div>
  );
}
window.SwipeToAccept = SwipeToAccept;

/* ---- In-app chat overlay (driver ↔ butikk/kunde) ---- */
function DriverChat({ who, onClose, toast }) {
  const isStore = who === "Forstandsby";
  const [text, setText] = React.useState("");
  const [msgs, setMsgs] = React.useState(isStore
    ? [{ me: false, t: "Hei! Bestillingen er straks klar 🙂" }, { me: true, t: "Flott, jeg er 3 min unna." }]
    : [{ me: false, t: "Hei! Er du snart her?" }, { me: true, t: "Ja, jeg er på vei nå — 8 min 🚲" }]);
  const send = () => { if (!text.trim()) return; setMsgs((m) => [...m, { me: true, t: text }]); setText(""); };
  return (
    <div className="dg-chat">
      <div className="dg-chat-head">
        <button className="ae-back" onClick={onClose}><Icon name="chevLeft" size={18} /></button>
        <div className="who"><div className="av"><Icon name={isStore ? "store" : "user"} size={18} /></div><div><div className="n">{who}</div><div className="s">{isStore ? "Butikk" : "Kunde"} · ordre #AE-2207</div></div></div>
        <button className="call" onClick={() => toast && toast("Ringer " + who + "…")}><Icon name="phone" size={17} /></button>
      </div>
      <div className="dg-chat-body">
        {msgs.map((m, i) => <div key={i} className={"dg-bub" + (m.me ? " me" : "")}>{m.t}</div>)}
      </div>
      <div className="dg-chat-input">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Skriv melding…" />
        <button onClick={send} aria-label="Send"><Icon name="navigation" size={18} /></button>
      </div>
    </div>
  );
}
window.DriverChat = DriverChat;

/* ---- Onboarding — Velkommen → BankID → Kjøretøy → Første oppdrag →
   Mathåndtering → Klar (kommersiell; ingen lagvalg) ---- */
function DriverOnboarding({ onDone }) {
  const [step, setStep] = React.useState(0); // 0 welcome · 1 bankid · 2 vehicle · 3 walkthrough · 4 food · 5 ready
  const [pnr, setPnr] = React.useState("11069012345");
  const [verified, setVerified] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);
  const [veh, setVeh] = React.useState(null);
  const STEPS = 6;

  const verify = () => { setVerifying(true); setTimeout(() => { setVerifying(false); setVerified(true); setStep(2); }, 1500); };

  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-onb">
        <div className="dg-onb-steps">
          {Array.from({ length: STEPS }).map((_, i) => <span key={i} className={"dot" + (i === step ? " on" : i < step ? " done" : "")}></span>)}
        </div>

        {step === 0 && (
          <div className="dg-onb-body dr-onb-welcome" key="w">
            <div className="dr-onb-logo ae-shiny-purple"><Icon name="navigation" size={34} fill /></div>
            <h1>Velkommen til Ærend Bud</h1>
            <p>Lever varer i Bergen og tjen penger på din egen tid.</p>
            <div className="dr-onb-values">
              <div className="dr-onb-value"><span className="g"><Icon name="clock" size={22} /></span><div><div className="t">Velg dine egne tider</div><div className="s">Gå på nett når det passer deg — ingen faste vakter.</div></div></div>
              <div className="dr-onb-value"><span className="g"><Icon name="coins" size={22} /></span><div><div className="t">Tjen på hver levering</div><div className="s">Betaling per oppdrag og distanse. Tips beholder du selv.</div></div></div>
              <div className="dr-onb-value"><span className="g"><Icon name="user" size={22} /></span><div><div className="t">Du er din egen sjef</div><div className="s">Bestem selv hvor og hvor mye du vil kjøre.</div></div></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="dg-onb-body" key="b">
            <div className="dg-onb-head">
              <div className="dg-bankid-badge">Bank<span>ID</span></div>
              <h1>Verifiser deg med BankID</h1>
              <p>For å levere med Ærend må vi bekrefte hvem du er. Det tar under ett minutt.</p>
            </div>
            <div className="ae-field" style={{ marginTop: 6 }}>
              <label className="ae-flabel">Fødselsnummer (11 siffer)</label>
              <input className="ae-input" inputMode="numeric" maxLength={11} value={pnr} onChange={(e) => setPnr(e.target.value.replace(/\D/g, ""))} placeholder="11 06 90 •••••" />
            </div>
            <div className="dg-onb-trust">
              <div className="r"><Icon name="shield" size={16} /><span>Kryptert og sikker — vi lagrer aldri BankID-koden din</span></div>
              <div className="r"><Icon name="checkCircle" size={16} /><span>Bekrefter alder, navn og at du kan jobbe lovlig</span></div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="dg-onb-body" key="v">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><VehGlyph kind="bike" size={26} /></div>
              <h1>Hvordan vil du levere?</h1>
              <p>Velg kjøretøyet ditt. Du kan endre dette senere i profilen.</p>
            </div>
            <div className="dg-onb-grid">
              {ONB_VEHICLES.map((v) => (
                <button key={v.id} className={"dg-onb-opt veh" + (veh === v.id ? " on" : "")} onClick={() => setVeh(v.id)}>
                  <span className="g"><VehGlyph kind={v.g} size={28} /></span>
                  <span className="nm">{v.nm}</span>
                  <span className="s">{v.s}</span>
                  <span className="rad">{veh === v.id && <Icon name="check" size={13} strokeWidth={3} />}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="dg-onb-body" key="f">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="navigation" size={24} /></div>
              <h1>Slik fungerer et oppdrag</h1>
              <p>Hvert oppdrag følger de samme enkle stegene — ett steg om gangen.</p>
            </div>
            <div className="dr-flowchain">
              <div className="dr-flowstep"><span className="node a"><Icon name="bell" size={20} /></span><div className="tx"><div className="t">Tilbud → Aksepter</div><div className="s">Se betaling og distanse, sveip for å ta oppdraget.</div></div></div>
              <div className="dr-flowstep"><span className="node b"><Icon name="store" size={20} /></span><div className="tx"><div className="t">Naviger → Hent</div><div className="s">Kjør til butikken og bekreft hentingen.</div></div></div>
              <div className="dr-flowstep"><span className="node b"><Icon name="pin" size={20} /></span><div className="tx"><div className="t">Naviger → Lever</div><div className="s">Kjør til kunden og bekreft leveringen.</div></div></div>
              <div className="dr-flowstep"><span className="node c"><Icon name="checkCircle" size={20} /></span><div className="tx"><div className="t">Fullført</div><div className="s">Betalingen legges rett i lommeboken din.</div></div></div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="dg-onb-body" key="fh">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="box" size={24} /></div>
              <h1>Trygg mathåndtering</h1>
              <p>Kunden skal få maten slik den forlot butikken. Følg disse enkle reglene.</p>
            </div>
            <div className="dr-food">
              <div className="dr-food-row cold"><span className="g"><Icon name="box" size={20} /></span><div><div className="t">Hold kjølekjeden</div><div className="s">Kjølevarer i kjølebag hele veien. Bekreft kjølekjeden ved henting.</div></div></div>
              <div className="dr-food-row hot"><span className="g"><Icon name="zap" size={20} /></span><div><div className="t">Hold varm mat varm</div><div className="s">Bruk isolert bag og lever så raskt som mulig etter henting.</div></div></div>
              <div className="dr-food-row care"><span className="g"><Icon name="bag" size={20} /></span><div><div className="t">Hold matkassen rett vei</div><div className="s">Ikke snu eller stable posene. Fest bagen når du sykler eller kjører.</div></div></div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="dg-onb-body dr-onb-welcome" key="r">
            <div className="dr-ready-check"><Icon name="checkCircle" size={44} /></div>
            <h1>Du er klar!</h1>
            <p>Kontoen din er verifisert og satt opp. Gå på nett når du er klar til å motta ditt første oppdrag.</p>
            <div className="dr-onb-values" style={{ marginTop: 4 }}>
              <div className="dr-onb-value"><span className="g"><Icon name="shield" size={22} /></span><div><div className="t">Identitet bekreftet</div><div className="s">Verifisert med BankID{veh ? " · " + (ONB_VEHICLES.find((v) => v.id === veh) || {}).nm : ""}</div></div></div>
            </div>
          </div>
        )}
      </div>
      <div className="dg-onb-footbar">
        {step === 0 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(verified ? 2 : 1)} style={{ width: "100%" }}>Kom i gang<Icon name="chevRight" size={18} /></button>}
        {step === 1 && <button className="dr-btn dr-btn--primary" disabled={pnr.length < 11 || verifying} onClick={verify} style={{ width: "100%", opacity: pnr.length < 11 ? 0.5 : 1 }}>{verifying ? <React.Fragment><span className="dg-spin"></span>Verifiserer…</React.Fragment> : <React.Fragment><Icon name="shield" size={18} />Identifiser deg</React.Fragment>}</button>}
        {step === 2 && <button className="dr-btn dr-btn--primary" disabled={!veh} onClick={() => setStep(3)} style={{ width: "100%", opacity: veh ? 1 : 0.5 }}>Fortsett<Icon name="chevRight" size={18} /></button>}
        {step === 3 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(4)} style={{ width: "100%" }}>Fortsett<Icon name="chevRight" size={18} /></button>}
        {step === 4 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(5)} style={{ width: "100%" }}><Icon name="check" size={18} />Jeg forstår</button>}
        {step === 5 && <button className="dr-btn dr-btn--primary" onClick={() => onDone && onDone({ veh })} style={{ width: "100%" }}><Icon name="navigation" size={18} />Fullfør og gå på nett</button>}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.DriverOnboarding = DriverOnboarding;
