/* Ærend Dugnad — consent gate ("Velkommen" / godkjenn vilkår).
   First-visit overlay: the visitor must accept kjøpsvilkår +
   personvernerklæring before entering the shop. NO/EN aware, matched
   1:1 to the club-picker entry screen. Acceptance persists in
   localStorage so it only appears once. */

const WCG_KEY = "ae_consent_v1";

/* preserved across remounts (e.g. after visiting a legal page and coming back) */
let wcgLang = "no";
let wcgChecked = false;

const WCG_I18N = {
  no: {
    eyebrow: "Reen Dugnad · reendugnad.no",
    h1: "Velkommen",
    lead: "Før du handler i nettbutikken må du godta kjøpsvilkårene og personvernerklæringen.",
    terms: { t: "Kjøpsvilkår", s: "Vilkår for kjøp, betaling og levering" },
    privacy: { t: "Personvernerklæring", s: "Hvordan vi behandler opplysningene dine" },
    read: "Les",
    consentA: "Jeg har lest og godtar ",
    consentTerms: "kjøpsvilkårene",
    consentMid: " og ",
    consentPrivacy: "personvernerklæringen",
    consentB: ".",
    accept: "Godta og fortsett",
    foot: "Dugnad, levert.",
  },
  en: {
    eyebrow: "Reen Dugnad · reendugnad.no",
    h1: "Welcome",
    lead: "Before you shop, please accept our terms of purchase and privacy policy.",
    terms: { t: "Terms of purchase", s: "Purchase, payment and delivery terms" },
    privacy: { t: "Privacy policy", s: "How we handle your information" },
    read: "Read",
    consentA: "I have read and accept the ",
    consentTerms: "terms of purchase",
    consentMid: " and ",
    consentPrivacy: "privacy policy",
    consentB: ".",
    accept: "Accept and continue",
    foot: "Fundraising, delivered.",
  },
};

function WConsentGate({ onAccept }) {
  const [lang, setLangState] = React.useState(wcgLang);
  const [checked, setCheckedState] = React.useState(wcgChecked);
  const t = WCG_I18N[lang];

  const setLang = (v) => { wcgLang = v; setLangState(v); };
  const setChecked = (v) => { wcgChecked = v; setCheckedState(v); };
  const openDoc = (which) => { location.hash = which === "terms" ? "#/vilkar" : "#/personvern"; };

  // lock background scroll while the gate is up
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const accept = () => {
    if (!checked) return;
    try { localStorage.setItem(WCG_KEY, "1"); } catch (e) {}
    onAccept && onAccept();
  };

  const open = (which) => (e) => { e.preventDefault(); openDoc(which); };

  const DocRow = ({ icon, doc, which }) => (
    <a className="wcg-doc" href="#" onClick={open(which)}>
      <span className="ic"><WIcon name={icon} size={20} /></span>
      <span className="tx"><b>{doc.t}</b><span>{doc.s}</span></span>
      <span className="chev"><WIcon name="chevR" size={18} stroke={2.4} /></span>
    </a>
  );

  return (
    <div className="wcg-overlay" role="dialog" aria-modal="true" aria-label={t.h1}>
      <div className="wcg-accent"></div>

      <div className="wcg-lang" role="tablist" aria-label="Språk / Language">
        <button role="tab" aria-selected={lang === "no"} onClick={() => setLang("no")}>NO</button>
        <button role="tab" aria-selected={lang === "en"} onClick={() => setLang("en")}>EN</button>
      </div>

      <div className="wcg-card">
        <div className="wcg-brand">
          <img src="website/assets/reen-logo-white.svg" alt="Reen Dugnad" />
        </div>

        <span className="wcg-eyebrow"><WIcon name="heart" size={12} fill />{t.eyebrow}</span>
        <h1 className="wcg-h1">{t.h1}</h1>
        <p className="wcg-lead">{t.lead}</p>

        <div className="wcg-docs">
          <DocRow icon="receipt" doc={t.terms} which="terms" />
          <DocRow icon="shield" doc={t.privacy} which="privacy" />
        </div>

        <label className="wcg-check">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <span className="wcg-box"><WIcon name="check" size={15} stroke={3} /></span>
          <span className="wcg-check-tx">
            {t.consentA}
            <a href="#" onClick={open("terms")}>{t.consentTerms}</a>
            {t.consentMid}
            <a href="#" onClick={open("privacy")}>{t.consentPrivacy}</a>
            {t.consentB}
          </span>
        </label>

        <button className="wcg-btn" type="button" disabled={!checked} onClick={accept}>
          <WIcon name="check" size={18} stroke={2.6} />{t.accept}
        </button>

        <div className="wcg-foot">© 2026 Reen Dugnad · et konsept av <b>Ærend</b></div>
      </div>
    </div>
  );
}

function wcgHasAccepted() {
  try { return localStorage.getItem(WCG_KEY) === "1"; } catch (e) { return false; }
}

Object.assign(window, { WConsentGate, wcgHasAccepted, WCG_KEY });
