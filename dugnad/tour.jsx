/* Ærend — app-gjennomgang (guided tour) / app walkthrough.
   Foreslås når brukeren kommer inn i appen, og guider gjennom de viktigste
   seksjonene med spotlight + forklaring. Målene merkes med data-tour="…".

   Steg-format:
     { id, sel, go, place, no: { title, body }, en: { title, body } }
       sel   — CSS-selektor for elementet som skal markeres (utelates = midtstilt kort)
       go    — skjerm som må åpnes før steget vises
       place — "center" | "above" (ellers plasseres kortet automatisk)
*/

const DG_TOUR_KEY = "ae-tour-seen";

const DG_TOUR_STEPS = [
  { id: "welcome", place: "center",
    no: { title: "Velkommen til Ærend 💜", body: "Alt du kjøper her sender en andel tilbake til klubben din. La oss ta en rask runde gjennom hvordan det fungerer." },
    en: { title: "Welcome to Ærend 💜", body: "Everything you buy here sends a share back to your club. Let's take a quick tour of how it works." } },

  { id: "team", sel: '[data-tour="points"]', go: "clubhome",
    no: { title: "Velg laget ditt i klubben", body: "Klubben har mange lag. Trykk på poengkortet og velg laget du vil støtte — da havner poengene dine på riktig lag i topplisten." },
    en: { title: "Pick your team in the club", body: "The club has many teams. Tap the points card and choose the team you want to support — your points then land with the right team on the leaderboard." } },

  { id: "connect", sel: '[data-tour="points"]', go: "clubhome",
    no: { title: "Poengene kobles til laget", body: "Når laget er valgt, teller hvert kjøp både for deg og for laget. Kortet viser din STØ-rating og hvor laget ligger." },
    en: { title: "Your points connect to the team", body: "Once your team is set, every purchase counts for both you and the team. The card shows your STØ rating and where the team stands." } },

  { id: "earn", sel: '[data-tour="earn"]', go: "clubhome",
    no: { title: "Slik får du poeng", body: "Legg til leveringsadresse, kjøp fra kampanjer, sett opp fast støtte eller verv venner. Trykk her for å se hvor mange poeng hver handling gir." },
    en: { title: "How you earn points", body: "Add a delivery address, buy from campaigns, set up recurring support or refer friends. Tap here to see how many points each action gives." } },

  { id: "addr", sel: '[data-tour="addr"]', go: "clubhome",
    no: { title: "Legg inn adressen din", body: "Trykk her for å legge til leveringsadressen. Det er det raskeste poenget du kan ta — og gjør at bestillinger går rett hjem til deg." },
    en: { title: "Add your address", body: "Tap here to add your delivery address. It's the quickest points you can pick up — and it means orders go straight to your door." } },

  { id: "camps", sel: '[data-tour="camps"]', go: "clubhome",
    no: { title: "Kjøp fra kampanjer", body: "Klubbens egne kampanjer — matkasser, dugnadsvarer og tilbud. Størstedelen av poengene kommer herfra, og en andel går rett i klubbkassa." },
    en: { title: "Buy from campaigns", body: "The club's own campaigns — food boxes, fundraising goods and offers. Most of your points come from here, and a share goes straight into the club's coffers." } },

  { id: "donate", sel: '[data-tour="donate"]', go: "clubhome",
    no: { title: "Fast støtte", body: "Sett opp et månedlig beløp. Det gir klubben forutsigbar inntekt — og deg poeng hver måned uten at du trenger å gjøre noe." },
    en: { title: "Recurring support", body: "Set up a monthly amount. It gives the club predictable income — and you points every month without lifting a finger." } },

  { id: "refer", sel: '[data-tour="refer"]', go: "clubhome",
    no: { title: "Verv venner", body: "Del vervelenken din. Hver person som blir med gir deg poeng, og klubben får en ny støttespiller." },
    en: { title: "Refer friends", body: "Share your referral link. Everyone who joins earns you points, and the club gains another supporter." } },

  { id: "comp", sel: '[data-tour="comp"]', go: "clubhome",
    no: { title: "Lagkonkurransen", body: "Her ser du tabellen for alle lagene i klubben — pluss toppscorer, assistkonge og høyeste STØ-kort. Se hvor ditt lag ligger og hva som skiller til laget over." },
    en: { title: "The team competition", body: "Here you'll find the table for every team in the club — plus top scorer, assist leader and the highest STØ card. See where your team sits and what separates you from the one above." } },

  { id: "sto", sel: ".dg-playercard", go: "playercard",
    no: { title: "STØ-kortet ditt", body: "STØ-ratingen din vokser med poengene. Kortet skifter metall — bronse, sølv, gull, platina — og viser laget, formen og merkene dine." },
    en: { title: "Your STØ card", body: "Your STØ rating grows with your points. The card changes metal — bronze, silver, gold, platinum — and shows your team, form and badges." } },

  { id: "form", sel: ".pc-formbtn", go: "playercard",
    no: { title: "Formen din", body: "Formen viser aktiviteten din de siste ukene. Handler du jevnlig holder du god form; blir det stille, faller den." },
    en: { title: "Your form", body: "Form reflects your activity over recent weeks. Shop regularly and you stay in good form; go quiet and it drops." } },

  { id: "badges", sel: ".pc-badges", go: "playercard",
    no: { title: "Merker", body: "Merker låses opp av det du gjør — første kjøp, fast støtte, verving, sesongmål. Noen er permanente, andre fornyes hver sesong." },
    en: { title: "Badges", body: "Badges unlock from what you do — first purchase, recurring support, referrals, season goals. Some are permanent, others renew each season." } },

  { id: "done", place: "center", go: "clubhome",
    no: { title: "Da er du klar 🎉", body: "Du har tjent 50 poeng for gjennomgangen — de ligger allerede på STØ-kortet ditt. Du kan alltid ta den igjen fra profilen." },
    en: { title: "You're all set 🎉", body: "You've earned 50 points for the tour — they're already on your STØ card. You can always take it again from your profile." },
    /* Andre gang og senere: ingen poeng å tjene, så avslutningen sier noe annet. */
    againNo: { title: "Da er du oppdatert 💜", body: "Belønningen på 50 poeng er alt utbetalt, så denne runden gir ingen nye poeng. Du kan komme tilbake hit når du vil." },
    againEn: { title: "You're up to speed 💜", body: "The 50-point reward has already been paid out, so this round doesn't add new points. Come back here whenever you like." } },
];

const DG_TOUR_POINTS = 50;

const DG_TOUR_UI = {
  no: { promptTitle: "Ny i Ærend?", promptBody: "Ta en kort gjennomgang av appen — hvordan du velger lag, samler poeng og bygger STØ-kortet ditt. Tar under et minutt.",
    reward: "poeng når du er ferdig", rewardNote: "Rett inn i STØ-ratingen din",
    start: "Ta gjennomgangen", later: "Ikke nå", skip: "Hopp over", back: "Tilbake", next: "Neste", finish: "Ferdig",
    close: "Lukk gjennomgang", aria: "Gjennomgang av appen" },
  en: { promptTitle: "New to Ærend?", promptBody: "Take a short tour of the app — how you pick a team, collect points and build your STØ card. Takes under a minute.",
    reward: "points when you finish", rewardNote: "Straight into your STØ rating",
    start: "Take the tour", later: "Not now", skip: "Skip", back: "Back", next: "Next", finish: "Done",
    close: "Close tour", aria: "App walkthrough" },
};
const dgTourUi = (lang) => DG_TOUR_UI[lang === "en" ? "en" : "no"];
const dgTourCopy = (step, lang, again) => {
  if (!step) return { title: "", body: "" };
  const en = lang === "en";
  if (again) { const a = en ? step.againEn : step.againNo; if (a) return a; }
  return (en ? step.en : step.no) || { title: "", body: "" };
};

/* Forslag som møter brukeren i appen. */
function TourPrompt({ open, onStart, onSkip, again }) {
  const { lang } = useLang();
  const ui = dgTourUi(lang);
  if (!open) return null;
  return (
    <div className="dg-tourprompt-overlay">
      <div className="dg-tourprompt">
        <span className="dg-tourprompt-ic"><Icon name="sparkle" size={22} fill /></span>
        <h2>{ui.promptTitle}</h2>
        <p>{ui.promptBody}</p>
        {!again && <div className="dg-tourprompt-reward">
          <span className="coin"><Icon name="star" size={17} fill /></span>
          <span className="et"><b>+{DG_TOUR_POINTS}</b> {ui.reward}<span className="note">{ui.rewardNote}</span></span>
        </div>}
        <button className="ae-btn ae-btn--primary" onClick={onStart}><Icon name="sparkle" size={17} fill />{ui.start}</button>
        <button className="dg-tourprompt-skip" onClick={onSkip}>{ui.later}</button>
      </div>
    </div>
  );
}

/* Spotlight + forklaringskort. Måler målet relativt til telefonrammen, så det
   fungerer også når verten skalerer den. */
function TourSpotlight({ steps, index, again, onNext, onPrev, onClose }) {
  const { lang } = useLang();
  const ui = dgTourUi(lang);
  const step = steps[index];
  const copy = dgTourCopy(step, lang, again);
  const [box, setBox] = React.useState(null);
  const [ready, setReady] = React.useState(false);
  const total = steps.length;

  React.useEffect(() => {
    if (!step) return;
    let raf = 0, tid = 0, done = false;
    const read = () => {
      if (!step.sel || step.place === "center") return null;
      const el = document.querySelector(step.sel);
      if (!el) return null;
      const screen = el.closest(".ae-screen");
      if (!screen) return null;
      const sr = screen.getBoundingClientRect();
      const scale = screen.offsetWidth ? sr.width / screen.offsetWidth : 1;
      const tr = el.getBoundingClientRect();
      return { top: (tr.top - sr.top) / scale, left: (tr.left - sr.left) / scale, w: tr.width / scale, h: tr.height / scale };
    };
    /* Rull målet inn i syne uten scrollIntoView — den flytter hele vertsvinduet. */
    const bring = () => {
      if (!step.sel) return;
      const el = document.querySelector(step.sel);
      if (!el) return;
      const body = el.closest(".ae-body");
      if (!body) return;
      /* el.offsetTop er relativt til nærmeste posisjonerte forelder — for de fleste
         målene er det .h-feed, ikke rullefeltet. Summer kjeden opp til .ae-body,
         ellers ruller vi konsekvent for kort og hullet lander over målet. */
      let top = 0;
      for (let n = el; n && n !== body; n = n.offsetParent) top += n.offsetTop;
      const want = top - Math.max(0, (body.clientHeight - el.offsetHeight) / 2 - 40);
      body.scrollTo ? body.scrollTo({ top: Math.max(0, want), behavior: "smooth" }) : (body.scrollTop = Math.max(0, want));
    };

    /* Hullet må følge målet, ikke måles én gang. To feller er unngått her:
       1) Stabilitetssjekken slår til før den myke rullingen rekker å starte —
          elementet står jo stille de første framene. Derfor kreves det at det
          har gått ~400 ms før vi i det hele tatt kan konkludere med at det ligger i ro.
       2) Rullingen kan fortsette etterpå (eller brukeren ruller selv), så vi
          lytter på rullefeltet så lenge steget vises. */
    setReady(false);
    bring();
    let last = null, stable = 0, frames = 0;
    const apply = (b) => { if (b) { setBox(b); setReady(true); } };
    const settle = () => {
      if (done) return;
      const b = read();
      const same = b && last && Math.abs(b.top - last.top) < 0.5 && Math.abs(b.left - last.left) < 0.5
        && Math.abs(b.w - last.w) < 0.5 && Math.abs(b.h - last.h) < 0.5;
      apply(b);
      stable = same ? stable + 1 : 0;
      last = b;
      frames++;
      if (!b || (frames > 24 && stable >= 4) || frames > 110) { done = true; if (!b) { setBox(null); setReady(true); } return; }
      raf = requestAnimationFrame(settle);
    };
    raf = requestAnimationFrame(settle);
    /* Sikkerhetsnett: rAF kan struppes (bakgrunnsfane, strømsparing, skjult iframe).
       Det garanterer bare at kortet monteres og kan lukkes — det låser ikke
       posisjonen, så målingen får fortsette til rullingen har lagt seg. */
    tid = setTimeout(() => { apply(read()); setReady(true); }, 450);

    const tgt = step.sel ? document.querySelector(step.sel) : null;
    const scroller = tgt ? tgt.closest(".ae-body") : null;
    const onMove = () => apply(read());
    if (scroller) scroller.addEventListener("scroll", onMove, { passive: true });

    const onWin = () => { const b = read(); setBox(b); };
    window.addEventListener("resize", onWin);
    return () => {
      done = true; cancelAnimationFrame(raf); clearTimeout(tid);
      if (scroller) scroller.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onWin);
    };
  }, [step && step.id, index]);

  if (!step) return null;

  const pad = 6;
  const centered = !box;
  /* Plasser kortet under målet hvis det er plass, ellers over. */
  const below = box ? box.top + box.h + pad + 12 : 0;
  const roomBelow = box ? 812 - below - 24 : 0;
  const placeAbove = box ? (step.place === "above" || roomBelow < 190) : false;

  const cardStyle = centered
    ? { top: "50%", left: 24, right: 24, transform: "translateY(-50%)" }
    : placeAbove
      ? { bottom: 812 - (box.top - pad) + 12, left: 18, right: 18 }
      : { top: below, left: 18, right: 18 };

  return (
    <div className="dg-tour" role="dialog" aria-modal="true" aria-label={ui.aria}>
      {box
        ? <div className={"dg-tour-hole" + (ready ? " on" : "")} style={{ transform: "translate3d(" + (box.left - pad) + "px," + (box.top - pad) + "px,0)", width: box.w + pad * 2, height: box.h + pad * 2 }}></div>
        : <div className="dg-tour-dim"></div>}
      <div className={"dg-tour-card" + (ready ? " on" : "")} style={cardStyle}>
        <div className="dg-tour-top">
          <span className="dg-tour-step">{index + 1} / {total}</span>
          <button className="dg-tour-x" onClick={onClose} aria-label={ui.close}><Icon name="x" size={15} strokeWidth={2.6} /></button>
        </div>
        <h3>{copy.title}</h3>
        <p>{copy.body}</p>
        <div className="dg-tour-dots">
          {steps.map((s, i) => <span key={s.id} className={"d" + (i === index ? " on" : "") + (i < index ? " past" : "")}></span>)}
        </div>
        <div className="dg-tour-acts">
          {index > 0
            ? <button className="dg-tour-prev" onClick={onPrev}><Icon name="chevLeft" size={16} />{ui.back}</button>
            : <button className="dg-tour-prev" onClick={onClose}>{ui.skip}</button>}
          <button className="dg-tour-next" onClick={onNext}>
            {index === total - 1 ? ui.finish : ui.next}
            {index === total - 1 ? <Icon name="check" size={16} strokeWidth={2.6} /> : <Icon name="chevRight" size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DG_TOUR_STEPS, DG_TOUR_KEY, DG_TOUR_UI, DG_TOUR_POINTS, dgTourUi, dgTourCopy, TourPrompt, TourSpotlight });
