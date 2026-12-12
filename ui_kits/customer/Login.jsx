/* Consumer — Login / registrering (Vipps · Google · Apple + OTP + gjest).
   markSrc/title/by lar white-label-apper (Reen Dugnad) bruke sitt eget merke
   uten å endre standard-Ærend-innloggingen som de andre prototypene deler. */
function ConsumerLogin({ onLogin, onGuest, onSignUp, onForgot, markSrc, title, by }) {
  const { t } = useLang();
  const [email, setEmail] = React.useState("didrik@gmail.com");
  const [pw, setPw] = React.useState("");
  const [emailOpen, setEmailOpen] = React.useState(false);
  const [emailTab, setEmailTab] = React.useState("login"); // login | signup
  const [refMode, setRefMode] = React.useState("link"); // demo: arrived "link" vs "organic"
  const [codeOpen, setCodeOpen] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [applied, setApplied] = React.useState(null); // { by, club }
  const [codeErr, setCodeErr] = React.useState(null);  // "invalid" | "self"
  const [chosenClub, setChosenClub] = React.useState(null);
  const [clubSheet, setClubSheet] = React.useState(false);
  // OTP phone verification (after Google/Apple/e-post). Vipps skips it.
  const [view, setView] = React.useState("start"); // start | otp
  const [otpPhase, setOtpPhase] = React.useState("phone"); // phone | code | done
  const [phone, setPhone] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const startOtp = () => { setOtp(""); setPhone(""); setOtpPhase("phone"); setView("otp"); };

  const REF_VALID = { "FANA-4827": { by: "Didrik", club: "Fana Fotball" }, "SAED-5006": { by: "Mariam", club: "Sædalen IL" } };
  const applyCode = () => {
    const c = code.trim().toUpperCase();
    if (!c) return;
    if (c === "MEG-0001") { setCodeErr("self"); setApplied(null); }
    else if (REF_VALID[c]) { setApplied(REF_VALID[c]); setCodeErr(null); }
    else { setCodeErr("invalid"); setApplied(null); }
  };
  const bodyRef = React.useRef(null);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => bodyRef.current && bodyRef.current.setAttribute("data-enter", ""));
    return () => cancelAnimationFrame(id);
  }, [view]);

  const Logo = (
    <div className="auth-logo-wrap" style={{ display: "grid", placeItems: "center", marginBottom: 18 }}>
      <span className="auth-logo-halo"></span>
      {markSrc ? <img className="auth-logo auth-logo-img" src={markSrc} alt="" /> : (
      <svg className="auth-logo" viewBox="0 0 176 176" fill="none" style={{ width: 68, height: 68 }}>
        <defs>
          <linearGradient id="auth-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#b69ee8" /><stop offset="0.55" stopColor="#7f5fc4" /><stop offset="1" stopColor="#6b4fa8" />
          </linearGradient>
          <linearGradient id="auth-gloss" x1="88" y1="0" x2="88" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#auth-sq)" />
        <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V92H176V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#auth-gloss)" />
        <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      )}
    </div>
  );

  /* ---- OTP — verifiser telefonnummer (etter Google/Apple/e-post) ---- */
  if (view === "otp") {
    return (
      <React.Fragment>
        <StatusBar />
        <LangToggle className="auth-lang" />
        <div className="ae-body auth-body" ref={bodyRef}>
          <button className="ae-back" style={{ position: "absolute", top: 8, left: 16, zIndex: 6 }} onClick={() => setView("start")} aria-label={t("common.back")}><Icon name="chevLeft" size={18} /></button>
          <div className="auth-head" style={{ marginTop: 40 }}>
            {Logo}
            {otpPhase === "done"
              ? <React.Fragment><h1>{t("otp.doneTitle")}</h1><p>{t("otp.doneSub")}</p></React.Fragment>
              : <React.Fragment><h1>{t("otp.title")}</h1><p>{otpPhase === "phone" ? t("otp.subPhone") : t("otp.subCode") + " " + (phone || "+47 ●●● ●● ●●●") + "."}</p></React.Fragment>}
          </div>

          <div className="auth-form" style={{ marginTop: 8 }}>
            {otpPhase === "phone" && (
              <div className="ae-field">
                <label className="ae-flabel">{t("otp.phone")}</label>
                <div className="otp-phone">
                  <span className="cc">+47</span>
                  <input className="ae-input" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ""))} placeholder="400 12 345" inputMode="numeric" autoFocus />
                </div>
              </div>
            )}
            {otpPhase === "code" && (
              <div className="ae-field">
                <label className="ae-flabel">{t("otp.code")}</label>
                <div className="otp-cells">
                  {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={"cell" + (otp.length === i ? " cur" : "") + (otp[i] ? " filled" : "")}>{otp[i] || ""}</span>)}
                  <input className="otp-capture" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoFocus aria-label={t("otp.code")} />
                </div>
                <button className="otp-resend" onClick={() => setOtp("")}>{t("otp.resend")}</button>
              </div>
            )}
            {otpPhase === "done" && (
              <div className="otp-done"><span className="burst"><Icon name="check" size={34} strokeWidth={2.8} /></span></div>
            )}
          </div>

          <div className="auth-bottom">
            {otpPhase === "phone" && <button className="ae-btn ae-btn--primary" disabled={phone.replace(/\D/g, "").length < 8} onClick={() => setOtpPhase("code")}>{t("otp.send")}</button>}
            {otpPhase === "code" && <button className="ae-btn ae-btn--primary" disabled={otp.length < 6} onClick={() => setOtpPhase("done")}>{t("otp.confirm")}</button>}
            {otpPhase === "done" && <button className="ae-btn ae-btn--primary" onClick={onLogin}>{t("welcome.cta")}<Icon name="arrowUpRight" size={17} /></button>}
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- START / innlogging (gjest-entry) ---- */
  return (
    <React.Fragment>
      <StatusBar />
      <LangToggle className="auth-lang" />
      <div className="ae-body auth-body" ref={bodyRef}>
        <div className="auth-head" style={{ marginTop: 24 }}>
          {Logo}
          <h1>{title || t("auth.title")}</h1>
          <p>{t("auth.sub.customer")}</p>
          {by && (
            <div className="sp-by auth-by">
              <svg viewBox="0 0 176 176" fill="none" aria-hidden="true">
                <defs><linearGradient id="auth-by-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#b69ee8" /><stop offset="0.55" stopColor="#7f5fc4" /><stop offset="1" stopColor="#6b4fa8" />
                </linearGradient></defs>
                <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#auth-by-sq)" />
                <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>et konsept av <strong>Ærend</strong></span>
            </div>
          )}
        </div>

        {/* ── Verving (demo: bytt mellom "via lenke" og "organisk") ── */}
        <div className="reg-demo" data-active={refMode}>
          <button className={refMode === "link" ? "on" : ""} onClick={() => setRefMode("link")}>{t("reg.viaLink")}</button>
          <button className={refMode === "organic" ? "on" : ""} onClick={() => setRefMode("organic")}>{t("reg.organic")}</button>
        </div>

        {refMode === "link" ? (
          <div className="reg-invite">
            <span className="crest"><img src={(window.__aeAssetBase || "") + "dugnad/assets/fana-fotball.png"} alt="Fana Fotball" /></span>
            <div className="tx">
              <div className="t">{t("reg.invitedTo")} Fana Fotball</div>
              <div className="by"><span className="ok"><Icon name="check" size={11} strokeWidth={3} /></span>{t("reg.referredBy")} Didrik</div>
            </div>
          </div>
        ) : (
          <div className="reg-organic">
            {applied ? (
              <div className="reg-applied"><span className="ok"><Icon name="check" size={12} strokeWidth={3} /></span>{t("reg.referredBy")} {applied.by}<button className="x" onClick={() => { setApplied(null); setCode(""); setCodeOpen(false); }} aria-label="Fjern"><Icon name="x" size={13} /></button></div>
            ) : codeOpen ? (
              <div className="reg-codewrap">
                <div className="reg-code">
                  <input value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(null); }} placeholder="F.eks. FANA-4827" autoFocus />
                  <button onClick={applyCode} disabled={!code.trim()}>{t("reg.useCode")}</button>
                </div>
                {codeErr === "invalid" && <p className="reg-err"><Icon name="info" size={13} />{t("reg.errInvalid")}</p>}
                {codeErr === "self" && <p className="reg-err"><Icon name="info" size={13} />{t("reg.errSelf")}</p>}
                <p className="reg-hint">{t("reg.hint")}</p>
              </div>
            ) : (
              <button className="reg-codetoggle" onClick={() => setCodeOpen(true)}><Icon name="key" size={15} />{t("reg.haveCode")}</button>
            )}
          </div>
        )}

        {/* ── Tre likestilte metoder ── */}
        <div className="auth-methods">
          <button className="ae-btn ae-btn--vipps" onClick={onLogin} aria-label="Fortsett med Vipps"></button>
          <button className="ae-btn ae-btn--secondary" onClick={startOtp}>
            <span className="sso-logo"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.8 4.8 0 0 1-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.6z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.5l3.4 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg></span>
            {t("auth.google")}
          </button>
          <button className="ae-btn ae-btn--dark" onClick={startOtp}>
            <span className="sso-logo"><svg width="18" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M17.05 12.5c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9s-1.9-.9-3.1-.9c-1.6 0-3 .9-3.9 2.4-1.6 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.5 2.9 2.4 1.2 0 1.6-.7 3-.7s1.8.7 3.1.7c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.4-1-2.4-3.3zM14.6 5.2c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2-.5 2.7-1.2z"/></svg></span>
            {t("auth.apple")}
          </button>

          {!emailOpen
            ? <button className="auth-email-link" onClick={() => setEmailOpen(true)}>{t("auth.orEmail")}</button>
            : (
              <div className="auth-email-form">
                <div className="auth-emailtabs">
                  <button className={emailTab === "login" ? "on" : ""} onClick={() => setEmailTab("login")}>{t("auth.signIn")}</button>
                  <button className={emailTab === "signup" ? "on" : ""} onClick={() => onSignUp ? onSignUp() : setEmailTab("signup")}>{t("auth.registerShort")}</button>
                </div>
                <div className="ae-field">
                  <label className="ae-flabel">{t("auth.emailOnly")}</label>
                  <input className="ae-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("auth.emailPh")} />
                </div>
                <div className="ae-field">
                  <label className="ae-flabel">{t("auth.password")}</label>
                  <input className="ae-input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={t("auth.passwordPh")} />
                </div>
                <button className="ae-btn ae-btn--primary" onClick={startOtp}>{emailTab === "signup" ? t("auth.createAccount") : t("auth.signIn")}</button>
                {onForgot && <button className="auth-forgot" onClick={onForgot}>{t("auth.forgot")}</button>}
              </div>
            )}
        </div>

        <button className="auth-guest" onClick={onGuest || onLogin}><Icon name="search" size={15} />{t("auth.browseFirst")}</button>
      </div>
      <div className="ae-home-indicator"></div>
      {typeof ClubSheet !== "undefined" && <ClubSheet open={clubSheet} current={chosenClub} memberNo={""} onPick={(c) => { setChosenClub(c); setClubSheet(false); }} onClose={() => setClubSheet(false)} onEditMember={() => {}} />}
    </React.Fragment>
  );
}
window.ConsumerLogin = ConsumerLogin;
