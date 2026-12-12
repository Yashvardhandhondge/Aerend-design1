/* Reen Dugnad — poeng-pop.
   Fyrer hver gang brukeren faktisk tjener poeng, uansett hvor i appen det skjer:
   kjøp i kampanje, kjøp i klubbshop, medlemskap, verving, oppdrag.

   Hvorfor en egen overlay når bekreftelsesskjermene allerede viser poengene:
   kortet på bekreftelsen er en KVITTERING — det står stille og leses som en
   linje i en oppsummering. Poppen er ØYEBLIKKET. Den er det som gjør at
   brukeren kobler handlingen sin til belønningen, og det er koblingen som får
   folk til å gjøre det igjen.

   Utløses med window.dgAwardPoints(75, { reason: "Kjøp i klubbshop" }).
   Flere tildelinger køes, så to kjøp etter hverandre ikke overlapper. */

function DgPointsPop() {
  const [queue, setQueue] = React.useState([]);
  const [cur, setCur] = React.useState(null);
  const [phase, setPhase] = React.useState("in"); // in | hold | out
  /* Appens egen teller i stedet for en egen rAF-løkke. useCountUp har to ting
     en naken løkke ikke har: et sikkerhetsnett som setter sluttverdien hvis
     rAF står stille (fanen i bakgrunnen — ellers blir tallet stående på 0), og
     en gren for prefers-reduced-motion som hopper rett til målet. */
  const shown = useCountUp(cur ? cur.points : 0, !!cur, cur ? Math.min(900, 260 + cur.points * 5) : 0);

  /* Global inngang. Alt annet i appen trenger bare å kalle denne. */
  React.useEffect(() => {
    const onAward = (e) => {
      const d = e.detail || {};
      if (!d.points || d.points <= 0) return;
      setQueue((q) => [...q, { points: d.points, reason: d.reason, unit: d.unit, id: Math.random() }]);
    };
    window.addEventListener("dg:points", onAward);
    window.dgAwardPoints = (points, opts) =>
      window.dispatchEvent(new CustomEvent("dg:points", { detail: { points, ...(opts || {}) } }));
    return () => window.removeEventListener("dg:points", onAward);
  }, []);

  /* Plukk neste fra køen når scenen er ledig. */
  React.useEffect(() => {
    if (cur || !queue.length) return;
    setCur(queue[0]);
    setQueue((q) => q.slice(1));
    setPhase("in");
  }, [queue, cur]);

  /* Auto-lukk etter 4,2 s — lang nok til å lese begrunnelsen uten å haste.
     X-en gir en vei ut for den som allerede har sett den; poppen krever
     fortsatt ikke et trykk. */
  React.useEffect(() => {
    if (!cur || phase === "out") return;
    const a = setTimeout(() => setPhase("out"), 4200);
    return () => clearTimeout(a);
  }, [cur, phase]);

  /* Opprydding skilt fra tidtakeren: uten dette kuttes utgangen midt i når
     brukeren lukker manuelt, fordi den faste 2,76 s-timeren fortsatt gjaldt. */
  React.useEffect(() => {
    if (phase !== "out") return;
    const t = setTimeout(() => { setCur(null); setPhase("in"); }, 680);
    return () => clearTimeout(t);
  }, [phase]);

  if (!cur) return null;
  const close = () => setPhase("out");
  /* Enhetslinjen er 12 px versaler med sperring — laget for «poeng», ikke for
     «poeng i velkomstbonus». Lange etiketter flyttes ned til begrunnelsen. */
  const longUnit = !!cur.unit && cur.unit.length > 12;

  return (
    <div className={"dgpp " + phase} onClick={close} role="status" aria-live="polite">
      <div className="dgpp-card" onClick={(e) => e.stopPropagation()}>
        <button className="dgpp-x" onClick={close} aria-label="Lukk"><Icon name="x" size={18} /></button>
        <div className="dgpp-orb">
          <span className="rays" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ transform: "rotate(" + i * 36 + "deg)" }}></i>)}
          </span>
          <span className="ring" aria-hidden="true"></span>
          <span className="coin"><Icon name="star" size={30} fill /></span>
        </div>
        <div className="dgpp-amt">+{shown}</div>
        <div className="dgpp-unit">{longUnit ? "poeng" : (cur.unit || "poeng")}</div>
        {(cur.reason || longUnit) && <div className="dgpp-reason">{cur.reason || cur.unit}</div>}
        <div className="dgpp-note">Lagt til kontoen din</div>
        <span className="dgpp-confetti" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => <i key={i} className={"c" + (i % 4)} style={{ "--i": i }}></i>)}
        </span>
      </div>
    </div>
  );
}

Object.assign(window, { DgPointsPop });
