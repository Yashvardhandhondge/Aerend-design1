/* Partner — onboarding (samme steg-for-steg-struktur som Ærend Bud):
   Velkommen → BankID → Butikkinfo & åpningstider → Første ordre →
   Pakking & kjølekjede → Klar. Base-klasser fra dugnad.css (dg-onb-*). */
const PT_HOURS = [
  ["Mandag–fredag", "10:00", "22:00", true],
  ["Lørdag", "11:00", "23:00", true],
  ["Søndag", "12:00", "20:00", true],
];

function PartnerOnboarding({ onDone }) {
  const [step, setStep] = React.useState(0); // 0 velkommen · 1 bankid · 2 info · 3 flyt · 4 pakking · 5 klar
  const [pnr, setPnr] = React.useState("09088712345");
  const [verifying, setVerifying] = React.useState(false);
  const [verified, setVerified] = React.useState(false);
  const [name, setName] = React.useState("Forstandsby Store");
  const [addr, setAddr] = React.useState("Vestre Strømkaien 7, 5012 Bergen");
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
          <div className="dg-onb-body pc-onb-welcome" key="w">
            <div className="pc-onb-logo ae-shiny-purple"><Icon name="store" size={34} /></div>
            <h1>Velkommen til Ærend Partner</h1>
            <p>Ta imot ordrer, nå flere kunder og styr butikken med full kontroll.</p>
            <div className="pc-values">
              <div className="pc-value"><span className="g"><Icon name="receipt" size={22} /></span><div><div className="t">Motta ordrer direkte</div><div className="s">Nye bestillinger dukker opp i kontrollsenteret ditt.</div></div></div>
              <div className="pc-value"><span className="g"><Icon name="user" size={22} /></span><div><div className="t">Nå flere kunder</div><div className="s">Bli synlig for tusenvis av kunder i Bergen.</div></div></div>
              <div className="pc-value"><span className="g"><Icon name="settings" size={22} /></span><div><div className="t">Full kontroll</div><div className="s">Styr åpningstider, klargjøringstid og sortiment selv.</div></div></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="dg-onb-body" key="b">
            <div className="dg-onb-head">
              <div className="dg-bankid-badge">Bank<span>ID</span></div>
              <h1>Verifiser ansvarlig person</h1>
              <p>Vi bekrefter hvem som står ansvarlig for butikk-kontoen. Det tar under ett minutt.</p>
            </div>
            <div className="ae-field" style={{ marginTop: 6 }}>
              <label className="ae-flabel">Fødselsnummer (11 siffer)</label>
              <input className="ae-input" inputMode="numeric" maxLength={11} value={pnr} onChange={(e) => setPnr(e.target.value.replace(/\D/g, ""))} placeholder="09 08 87 •••••" />
            </div>
            <div className="dg-onb-trust">
              <div className="r"><Icon name="shield" size={16} /><span>Kryptert og sikker — vi lagrer aldri BankID-koden din</span></div>
              <div className="r"><Icon name="checkCircle" size={16} /><span>Bekrefter at du kan opptre på vegne av butikken</span></div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="dg-onb-body" key="i">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="store" size={24} /></div>
              <h1>Butikkinfo & åpningstider</h1>
              <p>Åpningstidene styrer når butikken åpner og stenger automatisk.</p>
            </div>
            <div className="ae-field"><label className="ae-flabel">Butikknavn</label><input className="ae-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="ae-field" style={{ marginTop: 10 }}><label className="ae-flabel">Adresse</label><input className="ae-input" value={addr} onChange={(e) => setAddr(e.target.value)} /></div>
            <div className="dg-label" style={{ margin: "16px 2px 10px", fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--ae-gray-500)" }}>Åpningstider</div>
            <div className="pc-hours">
              {PT_HOURS.map(([d, o, c]) => (
                <div className="row" key={d}><span className="day">{d}</span><span className="time">{o}</span><span className="time">{c}</span></div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="dg-onb-body" key="f">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="receipt" size={24} /></div>
              <h1>Slik fungerer en ordre</h1>
              <p>Hver ordre beveger seg gjennom de samme enkle stegene.</p>
            </div>
            <div className="pc-chain">
              <div className="pc-step"><span className="node a"><Icon name="bell" size={20} /></span><div className="tx"><div className="t">Ny → Godta</div><div className="s">Se ordren, sett klargjøringstid og godta.</div></div></div>
              <div className="pc-step"><span className="node b"><Icon name="clock" size={20} /></span><div className="tx"><div className="t">Klargjøring</div><div className="s">Lag maten innen tiden du satte.</div></div></div>
              <div className="pc-step"><span className="node c"><Icon name="bag" size={20} /></span><div className="tx"><div className="t">Klar → Hentet / Levert</div><div className="s">Trykk «Klar» — bud eller kunde varsles automatisk.</div></div></div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="dg-onb-body" key="p">
            <div className="dg-onb-head">
              <div className="dg-onb-ic"><Icon name="box" size={24} /></div>
              <h1>Pakking & kjølekjede</h1>
              <p>Riktig pakking gir fornøyde kunder og færre klager.</p>
            </div>
            <div className="pc-pack">
              <div className="pc-pack-row cold"><span className="g"><Icon name="box" size={20} /></span><div><div className="t">Hold kjølekjeden</div><div className="s">Kjølevarer pakkes separat i kjølebag helt til bud henter.</div></div></div>
              <div className="pc-pack-row seal"><span className="g"><Icon name="checkCircle" size={20} /></span><div><div className="t">Forsegl posen</div><div className="s">Bruk forseglingsklistremerke så kunden ser at ordren er urørt.</div></div></div>
              <div className="pc-pack-row label"><span className="g"><Icon name="tag" size={20} /></span><div><div className="t">Merk med ordrenummer</div><div className="s">Fest ordrenummeret godt synlig på pakken.</div></div></div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="dg-onb-body pc-onb-welcome" key="r">
            <div className="pc-ready-check"><Icon name="checkCircle" size={44} /></div>
            <h1>Du er klar!</h1>
            <p>Butikken er verifisert og satt opp. Åpne når du er klar til å ta imot ordrer.</p>
            <div className="pc-values" style={{ marginTop: 4 }}>
              <div className="pc-value"><span className="g"><Icon name="shield" size={22} /></span><div><div className="t">{name}</div><div className="s">Verifisert med BankID</div></div></div>
            </div>
          </div>
        )}
      </div>
      <div className="dg-onb-footbar">
        {step === 0 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(verified ? 2 : 1)} style={{ width: "100%" }}>Kom i gang<Icon name="chevRight" size={18} /></button>}
        {step === 1 && <button className="dr-btn dr-btn--primary" disabled={pnr.length < 11 || verifying} onClick={verify} style={{ width: "100%", opacity: pnr.length < 11 ? 0.5 : 1 }}>{verifying ? <React.Fragment><span className="dg-spin"></span>Verifiserer…</React.Fragment> : <React.Fragment><Icon name="shield" size={18} />Identifiser deg</React.Fragment>}</button>}
        {step === 2 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(3)} style={{ width: "100%" }}>Fortsett<Icon name="chevRight" size={18} /></button>}
        {step === 3 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(4)} style={{ width: "100%" }}>Fortsett<Icon name="chevRight" size={18} /></button>}
        {step === 4 && <button className="dr-btn dr-btn--primary" onClick={() => setStep(5)} style={{ width: "100%" }}><Icon name="check" size={18} />Jeg forstår</button>}
        {step === 5 && <button className="dr-btn dr-btn--primary" onClick={() => onDone && onDone()} style={{ width: "100%" }}><Icon name="store" size={18} />Åpne butikken</button>}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.PartnerOnboarding = PartnerOnboarding;
