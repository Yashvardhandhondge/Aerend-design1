/* Ærend — loading state. Logo-basert, tilfredsstillende loop:
   Æ-strekene tegnes inn i rekkefølge, merket puster rolig, og en halo pulserer bak.
   Bruk <AeLoader /> inline i en seksjon, eller <AeLoaderScreen /> for hel skjerm. */

function AeLoader({ size = 76, label = "Laster …", markSrc }) {
  /* Prototyper som kjører på en annen merkevare kan sette window.__aeLoaderMark
     til sin egen logofil — da lastes den i stedet for det tegnede Æ-merket. */
  const src = markSrc || (typeof window !== "undefined" && window.__aeLoaderMark);
  return (
    <div className="ae-loader" role="status" aria-live="polite" aria-label={label || "Laster"}>
      <div className={"ae-loader-mark" + (src ? " ae-loader-mark--img" : "")} style={{ width: size, height: size }}>
        <span className="ae-loader-halo"></span>
        {src
          ? <img src={src} alt="" aria-hidden="true" />
          : <svg viewBox="0 0 176 176" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="aeld-sq" x1="30" y1="6" x2="150" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#b69ee8" /><stop offset="0.55" stopColor="#7f5fc4" /><stop offset="1" stopColor="#6b4fa8" />
            </linearGradient>
            <linearGradient id="aeld-gloss" x1="88" y1="0" x2="88" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#aeld-sq)" />
          <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V92H176V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="url(#aeld-gloss)" />
          <g className="ae-loader-str" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round">
            <path d="M37.6748 130.625L72.8404 45.2375" />
            <path d="M72.8403 45.2375L108.006 130.625" />
            <path d="M55.2402 91.7812H138.325" />
            <path d="M108.006 45.2375H138.325" />
            <path d="M108.006 130.625H138.325" />
          </g>
        </svg>}
      </div>
      {label && <div className="ae-loader-label">{label}</div>}
    </div>
  );
}

/* Kort lastetilstand mellom skjermer: to motgående buer og en glødende kjerne,
   alt i klubbens farger. Ingen logo — ventingen varer under et sekund, og et
   merke rekker bare å blinke.
   Fargene kommer fra --ae-purple-*, som club-theme.js overstyrer, så ringen
   følger klubben uten at komponenten vet hvilken klubb den står i. */
function DgRingLoader({ size = 58, label = "Laster …" }) {
  return (
    <div className="dg-ringload" role="status" aria-live="polite" aria-label={label || "Laster"}>
      <div className="rl-orb" style={{ width: size, height: size }}>
        <span className="rl-track"></span>
        <span className="rl-arc"></span>
        <span className="rl-arc2"></span>
        <span className="rl-core"></span>
      </div>
      {label && <div className="rl-label">{label}</div>}
    </div>
  );
}

function DgRingLoaderScreen({ label = "Laster …", size = 58 }) {
  return <div className="ae-loader-screen"><DgRingLoader label={label} size={size} /></div>;
}

function AeLoaderScreen({ label = "Laster …", size = 76 }) {
  return <div className="ae-loader-screen"><AeLoader label={label} size={size} /></div>;
}

/* Skjelett-blokker for seksjoner som laster inn under ekte innhold. */
function AeSkeleton({ lines = 3, card = true }) {
  return (
    <div className={"ae-skel" + (card ? " ae-skel--card" : "")} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <span className="ae-skel-line" key={i} style={{ width: i === lines - 1 ? "62%" : "100%" }}></span>
      ))}
    </div>
  );
}

Object.assign(window, { AeLoader, AeLoaderScreen, AeSkeleton, DgRingLoader, DgRingLoaderScreen });
