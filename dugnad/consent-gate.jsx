/* Reen Dugnad — samtykkeport i appen.
   Ligger mellom splash og innlogging: brukeren må godta vilkårene og
   personvernerklæringen FØR en konto kan opprettes. Avviser man, stopper
   flyten — det er hele poenget med en port, og den er derfor et eget steg og
   ikke en avkrysning nede i registreringsskjemaet.

   Dokumenttekstene hentes fra DG_LEGAL_DOCS, samme kilde som «Min konto»
   bruker, så vilkårene ikke finnes i to versjoner.

   Klassene er appens egne (ae-btn, ae-card), slik at .reen-pre-overstyringene
   gir porten marineblå flate og korall handling automatisk — samme behandling
   som innloggingen. */

const DGC_KEY = "reen_consent_v1";

/* Flytter et element fra en tidligere målt rektangel til sin egen plass.
   from = DOMRect fra forrige skjerms merke. Delvis startopasitet i stedet for 0:
   med 0 står skjermen uten merke i ett bilde, og det er nettopp blinket vi
   prøver å bli kvitt. */
function dgcFlipMark(el, from, opts) {
  opts = opts || {};
  if (!el || !from || !el.animate || !from.width) return false;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const to = el.getBoundingClientRect();
  if (!to.width) return false;
  const dx = (from.left + from.width / 2) - (to.left + to.width / 2);
  const dy = (from.top + from.height / 2) - (to.top + to.height / 2);
  /* Høyde, ikke bredde: ordmerket er bredt og lavt, kvadratmerket er like høyt
     som bredt. Skalerer man på bredde blir spranget i størrelse absurd. */
  const s = opts.byHeight ? (from.height / to.height) : (from.width / to.width);
  el.animate(
    [
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", opacity: opts.fadeFrom == null ? 1 : opts.fadeFrom },
      { transform: "none", opacity: 1 },
    ],
    { duration: opts.duration || 560, easing: opts.easing || "cubic-bezier(.3,.85,.28,1)", fill: "both" }
  );
  return true;
}

/* Kalles fra prototypen rett etter at innloggingen er montert. Egen funksjon og
   ikke en effekt i ConsumerLogin: den filen deles med Ærend-prototypene, som
   ikke har noen samtykkeport å komme fra. */
function dgcEnterLoginFromConsent() {
  const from = window.__reenConsentMark;
  window.__reenConsentMark = null;
  if (!from) return;
  const el = document.querySelector(".reen-from-consent .auth-logo.auth-logo-img");
  if (!el) return;
  /* Merket har en CSS-entré (dgc-markin) som kjemper med FLIP-en om samme
     transform. En inline animation: none taper mot regelens !important, så
     animasjonsOBJEKTET avlyses i stedet — det virker uansett spesifisitet. */
  if (el.getAnimations) el.getAnimations().forEach((a) => { if (a.animationName === "dgc-markin") a.cancel(); });
  dgcFlipMark(el, from, { byHeight: true, fadeFrom: 0.4, duration: 560 });
  const halo = el.parentElement && el.parentElement.querySelector(".auth-logo-halo");
  if (halo) halo.style.animation = "dgc-rise .5s cubic-bezier(.22,.85,.3,1) .22s both";
}

let dgcAccepted = false;
function dgcHasAccepted() { return dgcAccepted; }

function DgConsentGate({ onAccept, onDeclined, onBrowse, toast }) {
  const [checked, setChecked] = React.useState(false);
  const [doc, setDoc] = React.useState(null);     // åpent dokument, eller null
  const [nag, setNag] = React.useState(false);    // rister avkryssingsraden ved forsøk uten haken
  const [declined, setDeclined] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  /* Avvis-skjermen har egen avgang, så den kan legge innholdet bort før den
     byttes ut — ellers forsvinner den momentant mens porten stiger inn under. */
  const [declLeaving, setDeclLeaving] = React.useState(false);
  const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Kjører en avgang og så handlingen. Uten dette må hver knapp gjenta samme
     timeout-mønster. */
  const leaveDecl = (then) => {
    if (reduceMotion()) { then(); return; }
    setDeclLeaving(true);
    setTimeout(() => { setDeclLeaving(false); then(); }, 300);
  };
  const markRef = React.useRef(null);

  /* Sømløs overgang fra splashen: ordmerket her STARTER der splashens ordmerke
     sto, og glir opp på plass. Splashen rekker ikke å være i DOM samtidig (den
     avmonteres når authStep bytter), så posisjonen leses av splashen selv rett
     før den forsvinner og legges i window.__reenSplashMark.

     Målt geometri i stedet for faste piksler: splashmerket er 232px bredt og
     porten sitt 34px høyt, og begge flytter seg med skjermstørrelsen. */
  React.useLayoutEffect(() => {
    const from = window.__reenSplashMark;
    window.__reenSplashMark = null;
    dgcFlipMark(markRef.current, from, { duration: 620 });
  }, []);

  const accept = () => {
    if (!checked || leaving) return;
    dgcAccepted = true;
    /* Merkets posisjon gis videre, slik at innloggingens merke kan komme fram
       på samme sted i stedet for å poppe inn et nytt. */
    if (markRef.current) window.__reenConsentMark = markRef.current.getBoundingClientRect();
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { onAccept && onAccept(); return; }
    setLeaving(true);
    setTimeout(() => onAccept && onAccept(), 340);
  };

  /* Leser dokumentet inne i porten. Avkrysningen beholdes, så man ikke må
     starte på nytt etter å ha lest. */
  if (doc) {
    const d = window.DG_LEGAL_DOCS[doc];
    return (
      <React.Fragment>
        <StatusBar />
        <div className="tk-head" style={{ paddingBottom: 8 }}>
          <button className="ae-back" onClick={() => setDoc(null)}><Icon name="chevLeft" size={18} /></button>
          <h1 style={{ flex: 1 }}>{d.title}</h1>
          <span style={{ width: 38 }}></span>
        </div>
        <div className="ae-body dgc-doc" key={doc} style={{ padding: "6px 22px 30px" }}>
          <div className="dgc-doccard">
            <div className="upd">{d.updated}</div>
            {d.blocks.map((b, i) => (
              <React.Fragment key={i}>
                {b.h && <h2>{b.h}</h2>}
                {b.p && <p>{b.p}</p>}
                {b.list && <ul>{b.list.map((x, k) => <li key={k}>{x}</li>)}</ul>}
              </React.Fragment>
            ))}
          </div>
          <button className="ae-btn ae-btn--primary dgc-docback" style={{ justifyContent: "center", marginTop: 18 }} onClick={() => setDoc(null)}>
            Tilbake til vilkårene
          </button>
        </div>
      </React.Fragment>
    );
  }

  /* Avvist. Ingen konto kan opprettes — men veien tilbake står åpen, ellers er
     brukeren låst ute av appen for godt. */
  if (declined) {
    return (
      <React.Fragment>
        <StatusBar />
        <div className={"ae-body dgc dgc-decl " + (declLeaving ? "dgc-out" : "dgc-in")} key="dgc-decl" style={{ padding: "0 26px 34px" }}>
          <div className="dgc-mid">
            <span className="dgc-ic dgc-ic--stop"><Icon name="lock" size={28} /></span>
            <h1>Du kan ikke opprette konto</h1>
            <p>
              For å opprette konto må du godta vilkårene for bruk og personvernerklæringen.
              Uten samtykke kan vi ikke lagre noe om deg — men du kan fortsatt se deg rundt i appen.
            </p>
            <div className="dgc-note">
              <span className="ic"><Icon name="info" size={16} /></span>
              <div className="tx">Du kan lese dokumentene i ro og bestemme deg etterpå. Ingenting lagres før du godtar.</div>
            </div>
          </div>
          <div className="dgc-foot">
            <button className="ae-btn ae-btn--primary" style={{ justifyContent: "center" }} onClick={() => leaveDecl(() => setDeclined(false))}>
              Les vilkårene på nytt
            </button>
            {onBrowse && (
              <button className="ae-btn ae-btn--secondary" style={{ justifyContent: "center" }} onClick={() => leaveDecl(onBrowse)}>
                Fortsett uten å opprette konto
              </button>
            )}
            <button className="dgc-link" onClick={() => leaveDecl(() => { setDeclined(false); onDeclined && onDeclined(); })}>Tilbake</button>
          </div>
        </div>
      </React.Fragment>
    );
  }

  const DocRow = ({ icon, id, t, s }) => (
    <button className="dgc-doc-row" onClick={() => setDoc(id)}>
      <span className="ic"><Icon name={icon} size={19} /></span>
      <span className="tx"><b>{t}</b><span>{s}</span></span>
      <span className="chev"><Icon name="chevRight" size={18} /></span>
    </button>
  );

  return (
    <React.Fragment>
      <StatusBar />
      <div className={"ae-body dgc " + (leaving ? "dgc-out" : "dgc-in")} key="dgc-gate" style={{ padding: "0 26px 30px" }}>
        <div className="dgc-mid">
          <img className="dgc-mark" ref={markRef} src="website/assets/reen-logo-white.svg" alt="Reen Dugnad" />
          <h1>Vilkår og personvern</h1>
          <p>Før du oppretter en konto må du godta vilkårene for bruk og personvernerklæringen.</p>

          <div className="dgc-docs">
            <DocRow icon="receipt" id="terms" t="Vilkår for bruk" s="Regler for bruk av appen og tjenesten" />
            <DocRow icon="shield" id="privacy" t="Personvernerklæring" s="Hvordan vi behandler opplysningene dine" />
          </div>

          <label className={"dgc-check" + (nag ? " nag" : "")}>
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <span className="box"><Icon name="check" size={14} strokeWidth={3} /></span>
            <span className="tx">
              Jeg har lest og godtar <button type="button" className="lnk" onClick={(e) => { e.preventDefault(); setDoc("terms"); }}>vilkårene for bruk</button>
              {" og "}<button type="button" className="lnk" onClick={(e) => { e.preventDefault(); setDoc("privacy"); }}>personvernerklæringen</button>.
            </span>
          </label>
        </div>

        <div className="dgc-foot">
          <button className={"ae-btn ae-btn--primary" + (checked ? "" : " is-disabled")} style={{ justifyContent: "center" }}
            aria-disabled={!checked}
            onClick={() => {
              if (checked) { accept(); return; }
              /* Ikke disabled: da ville trykket vært stumt og brukeren ikke fått
                 vite hva som mangler. */
                      toast && toast({ kind: "error", msg: "Du må lese og godta vilkårene for bruk og personvernerklæringen" });
              setNag(false);
              requestAnimationFrame(() => setNag(true));
              setTimeout(() => setNag(false), 700);
            }}>Godta og fortsett</button>
          <button className="dgc-link" onClick={() => setDeclined(true)}>Avvis</button>
        </div>
      </div>
    </React.Fragment>
  );
}

Object.assign(window, { DgConsentGate, dgcHasAccepted, dgcFlipMark, dgcEnterLoginFromConsent, DGC_KEY });
