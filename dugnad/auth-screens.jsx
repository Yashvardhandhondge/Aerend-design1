/* Ærend Dugnad — auth-skjermer som manglet i prototypen.
   Speiler repo: sign_up.dart, otp_verify.dart (4-sifret PIN, «Send kode på nytt»
   + «Endre telefonnummer»), forgotPasswordDialog/, changePasswordDialog/,
   create_profile.dart. All kopi er Ærend-norsk — ingen Hare-arv. */

/* ---- Registrering ---- */
/* `sub` lar white-label-apper (Reen Dugnad) sette sin egen undertittel uten
   å endre standard-Ærend-teksten de andre prototypene deler. */
function SignUpScreen({ onSignUp, onLogin, onBack, toast, sub }) {
  const [f, setF] = React.useState({ name: "", phone: "", email: "", pw: "" });
  const [terms, setTerms] = React.useState(false);
  /* Dokumentet leses i et overlegg over skjemaet, ikke ved å navigere bort:
     navigasjon ville tømt feltene brukeren alt har fylt ut. */
  const [doc, setDoc] = React.useState(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const valid = f.name.trim().length > 1 && f.phone.replace(/\D/g, "").length >= 8 && /.+@.+\..+/.test(f.email) && f.pw.length >= 6 && terms;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-auth" style={{ padding: "0 26px 30px" }}>
        {onBack && <button className="ae-back" onClick={onBack} style={{ marginTop: 6 }}><Icon name="chevLeft" size={18} /></button>}
        <div className="dg-auth-head" style={{ margin: "10px 0 22px" }}>
          <h1>Opprett konto</h1>
          <p>{sub || "Bli med i Ærend og støtt laget ditt med hver bestilling."}</p>
        </div>
        <div className="ae-field"><label className="ae-flabel">Fullt navn</label><input className="ae-input" value={f.name} onChange={set("name")} placeholder="Didrik Eide" /></div>
        <div className="ae-field" style={{ marginTop: 12 }}>
          <label className="ae-flabel">Telefonnummer</label>
          <div className="dga-phone"><span className="cc"><span className="flag">🇳🇴</span>+47</span><input className="ae-input" type="tel" inputMode="tel" value={f.phone} onChange={set("phone")} placeholder="400 00 000" /></div>
        </div>
        <div className="ae-field" style={{ marginTop: 12 }}><label className="ae-flabel">E-post</label><input className="ae-input" type="email" value={f.email} onChange={set("email")} placeholder="deg@eksempel.no" /></div>
        <div className="ae-field" style={{ marginTop: 12 }}><label className="ae-flabel">Passord</label><input className="ae-input" type="password" value={f.pw} onChange={set("pw")} placeholder="Minst 6 tegn" /></div>
        <button className={"dga-ack" + (terms ? " on" : "")} onClick={() => setTerms((x) => !x)} style={{ marginTop: 16 }}>
          <span className="bx" style={terms ? { background: "var(--ae-purple-600)", borderColor: "var(--ae-purple-600)" } : null}>{terms && <Icon name="check" size={13} strokeWidth={3} />}</span>
          <span className="lb" style={{ fontWeight: 600 }}>Jeg godtar{" "}
            <span className="dga-lnk" role="link" tabIndex={0}
              onClick={(e) => { e.stopPropagation(); setDoc("terms"); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); setDoc("terms"); } }}>vilkårene</span>
            {" og "}
            <span className="dga-lnk" role="link" tabIndex={0}
              onClick={(e) => { e.stopPropagation(); setDoc("privacy"); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); setDoc("privacy"); } }}>personvernerklæringen</span>
          </span>
        </button>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} disabled={!valid} onClick={() => onSignUp(f)}>Opprett konto</button>
        {doc && window.DG_LEGAL_DOCS && (
          <div className="dga-docsheet" onClick={() => setDoc(null)}>
            <div className="in" onClick={(e) => e.stopPropagation()}>
              <div className="hd">
                <h2>{window.DG_LEGAL_DOCS[doc].title}</h2>
                <button className="x" onClick={() => setDoc(null)} aria-label="Lukk"><Icon name="x" size={18} /></button>
              </div>
              <div className="bd">
                <div className="dgc-doccard">
                <div className="upd">{window.DG_LEGAL_DOCS[doc].updated}</div>
                {window.DG_LEGAL_DOCS[doc].blocks.map((b, i) => (
                  <React.Fragment key={i}>
                    {b.h && <h2>{b.h}</h2>}
                    {b.p && <p>{b.p}</p>}
                    {b.list && <ul>{b.list.map((x, k) => <li key={k}>{x}</li>)}</ul>}
                  </React.Fragment>
                ))}
                </div>
              </div>
            </div>
          </div>
        )}
        <button className="dg-auth-alt" onClick={onLogin}>Har du konto allerede? <b>Logg inn</b></button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- OTP-verifisering — 4 siffer, som repoets PinCodeTextField ---- */
function OtpVerifyScreen({ phone = "+47 412 88 301", onVerify, onBack, onChangeNumber, toast }) {
  const [d, setD] = React.useState(["", "", "", ""]);
  const [secs, setSecs] = React.useState(38);
  const [resend, setResend] = React.useState(false);
  const refs = React.useRef([]);
  React.useEffect(() => { const t = setInterval(() => setSecs((s) => s > 0 ? s - 1 : 0), 1000); return () => clearInterval(t); }, []);
  const code = d.join("");
  const put = (i, v) => {
    const c = v.replace(/\D/g, "").slice(-1);
    setD((p) => { const n = [...p]; n[i] = c; return n; });
    if (c && i < 3 && refs.current[i + 1]) refs.current[i + 1].focus();
  };
  const key = (i, e) => { if (e.key === "Backspace" && !d[i] && i > 0 && refs.current[i - 1]) refs.current[i - 1].focus(); };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-auth" style={{ padding: "0 26px 30px", justifyContent: "center" }}>
        {onBack && <button className="ae-back" onClick={onBack} style={{ marginTop: 6 }}><Icon name="chevLeft" size={18} /></button>}
        <div className="dg-auth-head" style={{ margin: "10px 0 8px" }}>
          <h1>Skriv inn koden</h1>
          <p>Vi sendte en 4-sifret kode til <b style={{ color: "var(--ae-midnight)" }}>{phone}</b></p>
        </div>
        <div className="dgo-hint">Demo: bruk <b>1234</b></div>
        <div className="dgo-pins">
          {d.map((v, i) => (
            <input key={i} ref={(el) => { refs.current[i] = el; }} className={"dgo-pin" + (v ? " on" : "")} value={v} inputMode="numeric" maxLength={1}
              onChange={(e) => put(i, e.target.value)} onKeyDown={(e) => key(i, e)} autoFocus={i === 0} />
          ))}
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 22 }} disabled={code.length < 4} onClick={() => onVerify(code)}>Bekreft</button>
        <button className="dgo-resend" disabled={secs > 0 && !resend} onClick={() => { setSecs(38); setResend(false); toast && toast({ kind: "success", msg: "Ny kode sendt til " + phone }); }}>
          {secs > 0 ? "Send kode på nytt om " + secs + " s" : "Send kode på nytt"}
        </button>
        <button className="dgo-change" onClick={onChangeNumber}><Icon name="edit" size={15} />Endre telefonnummer</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- Glemt passord ---- */
function ForgotPasswordSheet({ open, onSend, onClose }) {
  const [v, setV] = React.useState("");
  React.useEffect(() => { if (open) setV(""); }, [open]);
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name="key" size={19} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Glemt passord?</h2>
            <p>Vi sender en lenke for å lage nytt passord.</p>
          </div>
        </div>
        <div className="ae-field" style={{ marginTop: 6 }}>
          <label className="ae-flabel">E-post</label>
          <input className="ae-input" type="email" value={v} onChange={(e) => setV(e.target.value)} placeholder="deg@eksempel.no" autoFocus />
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} disabled={!/.+@.+\..+/.test(v)} onClick={() => onSend(v.trim())}><Icon name="send" size={16} />Send lenke</button>
        <button className="dga-cancel" onClick={onClose}>Avbryt</button>
      </div>
    </div>
  );
}

/* ---- Bytt passord ---- */
function ChangePasswordSheet({ open, onSave, onClose }) {
  const [f, setF] = React.useState({ old: "", nw: "", cf: "" });
  React.useEffect(() => { if (open) setF({ old: "", nw: "", cf: "" }); }, [open]);
  if (!open) return null;
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const mismatch = f.cf.length > 0 && f.nw !== f.cf;
  const valid = f.old.length >= 6 && f.nw.length >= 6 && f.nw === f.cf;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name="lock" size={19} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Bytt passord</h2>
            <p>Minst 6 tegn.</p>
          </div>
        </div>
        <div className="ae-field" style={{ marginTop: 6 }}><label className="ae-flabel">Nåværende passord</label><input className="ae-input" type="password" value={f.old} onChange={set("old")} autoFocus /></div>
        <div className="ae-field" style={{ marginTop: 12 }}><label className="ae-flabel">Nytt passord</label><input className="ae-input" type="password" value={f.nw} onChange={set("nw")} /></div>
        <div className="ae-field" style={{ marginTop: 12 }}><label className="ae-flabel">Gjenta nytt passord</label><input className="ae-input" type="password" value={f.cf} onChange={set("cf")} /></div>
        {mismatch && <div className="dgo-err"><Icon name="alertTriangle" size={13} />Passordene er ikke like</div>}
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} disabled={!valid} onClick={() => onSave(f.nw)}><Icon name="check" size={17} strokeWidth={2.6} />Lagre passord</button>
        <button className="dga-cancel" onClick={onClose}>Avbryt</button>
      </div>
    </div>
  );
}

Object.assign(window, { SignUpScreen, OtpVerifyScreen, ForgotPasswordSheet, ChangePasswordSheet });
