/* Ærend Dugnad — shared auth flow used by all three prototypes.
   Step 1: Login (matches the existing customer Login styling, but self-contained
   so it works in driver/partner prototypes that don't load customer/app.css).
   Step 2: Mode select — "Dugnad" (active) vs "Kommersiell" (kommer snart, låst).
   onEnter() fires only when the user picks Dugnad. */

function AeLogo() {
  return (
    <svg className="dg-auth-logo" viewBox="0 0 176 176" fill="none">
      <defs>
        <linearGradient id="dgauth-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b69ee8" /><stop offset="0.55" stopColor="#7f5fc4" /><stop offset="1" stopColor="#6b4fa8" />
        </linearGradient>
        <linearGradient id="dgauth-gloss" x1="88" y1="0" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#dgauth-sq)" />
      <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V92H176V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#dgauth-gloss)" />
      <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* role copy: title + login subtitle + mode descriptions */
const AUTH_COPY = {
  customer: {
    sub: "Støtt idrettslaget ditt — hver bestilling gir tilbake til klubben.",
    dugnad: "Bestill gjennom laget ditt og støtt klubben.",
    comm: "Vanlig bestilling fra alle butikker i Bergen.",
  },
  driver: {
    sub: "Logg inn for å levere med Ærend i Bergen.",
    dugnad: "Kjør for laget ditt — opptjening går til klubben.",
    comm: "Kjør som vanlig bud og tjen pengene selv.",
  },
  partner: {
    sub: "Logg inn for å styre butikken din i Ærend.",
    dugnad: "Ta imot bestillinger gjennom lagene du sponser.",
    comm: "Selg til alle Ærend-kunder i Bergen.",
  },
};

function DugnadAuth({ role = "customer", onEnter, skipMode }) {
  const { t, lang } = useLang();
  const [step, setStep] = React.useState("login"); // login | mode
  const proceed = skipMode ? onEnter : () => setStep("mode");
  const [email, setEmail] = React.useState(role === "customer" ? "didrik@gmail.com" : role === "driver" ? "mayank@gmail.com" : "post@forstandsby.no");
  const [pw, setPw] = React.useState("");
  const bodyRef = React.useRef(null);
  const copy = AUTH_COPY[role];

  React.useEffect(() => {
    const id = requestAnimationFrame(() => bodyRef.current && bodyRef.current.setAttribute("data-enter", ""));
    return () => cancelAnimationFrame(id);
  }, [step]);

  if (step === "login") {
    return (
      <React.Fragment>
        <StatusBar />
        <LangToggle className="dg-auth-lang" />
        <div className="ae-body dg-auth" ref={bodyRef}>          <div className="dg-auth-head">
            <div className="dg-auth-logo-wrap"><AeLogo /></div>
            <h1>{t("auth.title")}</h1>
            <p>{lang === "en" && role === "customer" ? t("auth.sub.customer") : copy.sub}</p>
          </div>
          <div className="dg-auth-form">
            <div className="ae-field">
              <label className="ae-flabel">{t("auth.email")}</label>
              <input className="ae-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("auth.emailPh")} />
            </div>
            <div className="ae-field">
              <label className="ae-flabel">{t("auth.password")}</label>
              <input className="ae-input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={t("auth.passwordPh")} />
            </div>
            <div className="dg-auth-forgot" onClick={proceed}>{t("auth.forgot")}</div>
          </div>
          <div className="dg-auth-bottom">
            <button className="ae-btn ae-btn--primary" onClick={proceed}>{t("auth.signIn")}</button>
            <div className="ae-divider" style={{ margin: "2px 0" }}>{t("auth.or")}</div>
            <button className="ae-btn ae-btn--secondary" onClick={proceed}>
              <span className="dg-sso"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.8 4.8 0 0 1-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.6z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.5l3.4 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg></span>
              {t("auth.google")}
            </button>
            <button className="ae-btn ae-btn--dark" onClick={proceed}>
              <span className="dg-sso"><svg width="18" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M17.05 12.5c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9s-1.9-.9-3.1-.9c-1.6 0-3 .9-3.9 2.4-1.6 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.5 2.9 2.4 1.2 0 1.6-.7 3-.7s1.8.7 3.1.7c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.4-1-2.4-3.3zM14.6 5.2c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2-.5 2.7-1.2z"/></svg></span>
              {t("auth.apple")}
            </button>
            <div className="dg-auth-footer">{t("auth.noAccount")} <a onClick={proceed}>{t("auth.register")}</a></div>
          </div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  // step === "mode"
  return <ModeSelect role={role} onEnter={onEnter} onBack={() => setStep("login")} />;
}

/* ---- Mode-select screen (entry gate; reused after login in every app) ---- */
function ModeSelect({ role, onEnter, onBack }) {
  const { t, lang } = useLang();
  const copy = AUTH_COPY[role] || AUTH_COPY.customer;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body dg-auth">
        {onBack && <button className="ae-back" onClick={onBack} style={{ marginTop: 6 }}><Icon name="chevLeft" size={18} /></button>}
        <div className="dg-auth-head" style={{ margin: "10px 0 26px" }}>
          <h1>{t("mode.title")}</h1>
          <p>{t("mode.sub")}</p>
        </div>
        <div className="dg-mode-list">
          <button className="dg-modecard dugnad" onClick={onEnter}>
            <span className="mi"><Icon name="heart" size={24} fill /></span>
            <span>
              <span className="mt">{t("mode.dugnad")} <span className="recommend"><Icon name="check" size={10} strokeWidth={3} />{t("mode.active")}</span></span>
              <span className="ms">{lang === "en" ? t("mode.dugnadSub") : copy.dugnad}</span>
            </span>
            <span className="mgo"><Icon name="chevRight" size={20} /></span>
          </button>
          <div className="dg-modecard soon" aria-disabled="true">
            <span className="mi"><Icon name="store" size={24} /></span>
            <span>
              <span className="mt">{t("mode.commercial")} <span className="soon-badge"><Icon name="clock" size={10} />{t("mode.soon")}</span></span>
              <span className="ms">{lang === "en" ? t("mode.commercialSub") : copy.comm}</span>
            </span>
            <span></span>
          </div>
        </div>
        <div className="dg-info" style={{ marginTop: 26 }}>
          <span className="ic"><Icon name="info" size={18} /></span>
          <p>{t("mode.note")}</p>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- In-app mode switcher (bottom sheet, opened by the ModeChip button) ---- */
function ModeSheet({ open, onClose, toast, mode = "dugnad" }) {
  const { t } = useLang();
  if (!open) return null;
  const commercial = mode === "commercial";
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        <h2>{t("mode.switch")}</h2>
        {commercial ? (
          <React.Fragment>
            <button className="dg-mrow active" onClick={onClose}>
              <span className="mi"><Icon name="store" size={20} /></span>
              <span className="tx"><span className="mt">{t("mode.commercial")}</span><span className="ms">{t("mode.commActiveSub")}</span></span>
              <span className="check"><Icon name="check" size={15} strokeWidth={3} /></span>
            </button>
            <button className="dg-mrow soon" onClick={() => toast && toast(t("mode.dugnadOwnApp"))}>
              <span className="mi"><Icon name="heart" size={20} fill /></span>
              <span className="tx"><span className="mt">{t("mode.dugnad")}</span><span className="ms">{t("mode.dugnadDriverSub")}</span></span>
              <span className="lock"><Icon name="chevRight" size={15} /></span>
            </button>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <button className="dg-mrow active" onClick={onClose}>
              <span className="mi"><Icon name="heart" size={20} fill /></span>
              <span className="tx"><span className="mt">{t("mode.dugnad")}</span><span className="ms">{t("mode.dugnadActiveSub")}</span></span>
              <span className="check"><Icon name="check" size={15} strokeWidth={3} /></span>
            </button>
            <button className="dg-mrow soon" onClick={() => toast && toast(t("mode.commSoonToast"))}>
              <span className="mi"><Icon name="store" size={20} /></span>
              <span className="tx"><span className="mt">{t("mode.commercial")} <span className="soon-badge"><Icon name="clock" size={10} />{t("mode.soon")}</span></span><span className="ms">{t("mode.commSoonSub")}</span></span>
              <span className="lock"><Icon name="shield" size={15} /></span>
            </button>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

/* ---- Mode button: shows current mode, opens the switcher ---- */
function ModeChip({ light, onClick, label, icon = "heart", fill = true }) {
  const { t } = useLang();
  return (
    <button className={"dg-modechip" + (light ? " light" : "")} onClick={onClick} aria-label={t("mode.switch")}>
      <Icon name={icon} size={13} fill={fill} />
      <span className="lbl">{label || t("mode.dugnad")}</span>
      <Icon name="chevDown" size={14} />
    </button>
  );
}

Object.assign(window, { DugnadAuth, ModeSelect, ModeSheet, ModeChip });
