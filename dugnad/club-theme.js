/* Ærend Dugnad — club brand themes for the APP (mirrors the website themes).
   After a club is chosen the whole app re-skins to that club's palette by
   overriding the brand tokens on the app root. Club logos already swap via
   the <Crest> component, so this only handles colour. */
(function () {
  const THEMES = {
    /* Reen selv — brukes når brukeren ikke har valgt klubb. Marineblå flater,
       korall handling; samme palett som splash, samtykkeport og innlogging, så
       appen henger sammen fra første skjerm til klubben overtar. */
    reen: {
      id: "reen", name: "Reen Dugnad", logo: null,
      vars: {
        "--ae-midnight": "#16304F",
        "--ae-ink": "#16304F",
        "--ae-purple-700": "#16304F",
        "--ae-purple-600": "#1E4064",
        "--ae-purple-500": "#5C7B9C",
        "--ae-purple-400": "#A7BACD",
        "--ae-purple-100": "#E2E9F0",
        "--ae-lavender": "#EEF2F6",
        "--ae-shiny-purple": "linear-gradient(150deg,#F0866F 0%,#E86657 55%,#C94F41 100%)",
        "--ae-shadow-button": "0 1px 2px rgba(150,50,40,.12), 0 6px 18px -8px rgba(232,102,87,.5)",
        "--ae-shiny-shadow-purple": "0 1px 1px rgba(255,255,255,.45) inset, 0 2px 6px rgba(150,50,40,.4)",
        "--club-accent": "#E86657",
        "--mk-banner": "linear-gradient(150deg, #1E4064, #12283F)",
      },
    },
    saedalen: {
      id: "saedalen", name: "Sædalen IL", logo: "dugnad/assets/saedalen.png",
      vars: {
        "--ae-midnight": "#0E2742",
        "--ae-ink": "#13243a",
        "--ae-purple-700": "#15375F",
        "--ae-purple-600": "#1E4377",
        "--ae-purple-500": "#5A82AE",
        "--ae-purple-400": "#9DB6D2",
        "--ae-purple-100": "#DCE8F3",
        "--ae-lavender": "#EAF1F8",
        "--ae-shiny-purple": "linear-gradient(150deg,#3D6196 0%,#1E4377 55%,#143053 100%)",
        "--ae-shadow-button": "0 1px 2px rgba(14,39,66,.10), 0 6px 18px -8px rgba(30,67,119,.5)",
        "--ae-shiny-shadow-purple": "0 1px 1px rgba(255,255,255,.45) inset, 0 2px 6px rgba(14,39,66,.4)",
        "--mk-banner": "linear-gradient(150deg, var(--ae-purple-600), var(--ae-purple-700))",
      },
    },
    fana: {
      id: "fana", name: "Fana Fotball", logo: "dugnad/assets/fana-fotball.png",
      vars: {
        /* Fana er rød OG blå. Rødt på alle flater og all tekst leste som en
           advarsel gjennom hele appen.

           600 og 700 er nabotoner i SAMME kulør — fjorten regler blander dem i
           én gradient, så ulik kulør på de to gir en rød-til-blå-smørje gjennom
           magenta. Begge er derfor blå. Rødt ligger i --ae-shiny-purple, som er
           primærknappen, og i --club-accent: handling er rød, alt annet blått. */
        "--ae-midnight": "#16295C",
        "--ae-ink": "#16295C",
        "--ae-purple-700": "#16357F",
        "--ae-purple-600": "#1E4AA8",
        "--ae-purple-500": "#5C77C4",
        "--ae-purple-400": "#A9B8E2",
        "--ae-purple-100": "#E3E9F8",
        "--ae-lavender": "#EFF3FB",
        "--ae-shiny-purple": "linear-gradient(150deg,#F24249 0%,#ED1C24 55%,#C0141B 100%)",
        "--ae-shadow-button": "0 1px 2px rgba(150,18,24,.12), 0 6px 18px -8px rgba(237,28,36,.45)",
        "--ae-shiny-shadow-purple": "0 1px 1px rgba(255,255,255,.45) inset, 0 2px 6px rgba(150,18,24,.4)",
        "--club-accent": "#ED1C24",
        "--mk-banner": "linear-gradient(150deg, var(--ae-purple-600), var(--ae-purple-700))",
      },
    },
  };

  /* every token any theme touches — cleared before applying so switching
     between clubs never leaves stale overrides behind. */
  const KEYS = [
    "--ae-midnight", "--ae-ink", "--ae-purple-700", "--ae-purple-600", "--ae-purple-500",
    "--ae-purple-400", "--ae-purple-100", "--ae-lavender", "--ae-shiny-purple",
    "--ae-shadow-button", "--ae-shiny-shadow-purple", "--club-accent", "--mk-banner",
  ];

  function setVars(el, club) {
    KEYS.forEach((k) => el.style.removeProperty(k));
    const t = club && THEMES[club.id];
    if (t && t.vars) Object.keys(t.vars).forEach((k) => el.style.setProperty(k, t.vars[k]));
  }

  /* Custom properties kan ikke animeres, så et klubbytte skifter alle flater i
     ett bilde. Byttet gjøres derfor bak et kort dekke: laget legges på, tokens
     settes, og laget tones bort — selve fargeskiftet skjer usett. */
  function apply(el, club) {
    if (!el) return;
    const id = club ? club.id : "";
    const prev = el.getAttribute("data-club-theme");
    const first = prev === null;
    el.setAttribute("data-club-theme", id);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* Første montering og uendret klubb skal ikke ha overgang. */
    if (first || prev === id || reduce) { setVars(el, club); return; }

    let veil = el.querySelector(":scope > .dg-themeveil");
    if (!veil) {
      veil = document.createElement("span");
      veil.className = "dg-themeveil";
      veil.setAttribute("aria-hidden", "true");
      el.appendChild(veil);
    }
    veil.classList.remove("out");
    void veil.offsetWidth;
    veil.classList.add("in");
    /* 150 ms: laget er dekkende når tokens byttes. */
    setTimeout(() => {
      setVars(el, club);
      veil.classList.remove("in");
      veil.classList.add("out");
    }, 150);
  }

  window.DG_CLUB_THEMES = THEMES;
  window.dgApplyClubTheme = apply;
})();
