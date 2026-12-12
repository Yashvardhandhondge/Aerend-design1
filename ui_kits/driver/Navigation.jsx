/* Ærend Navigasjon — a live map (Leaflet + OpenStreetMap tiles, no API key)
   with the Ærend turn-by-turn layer on top: one big next-maneuver card, a
   calm route, a moving vehicle, spoken guidance and a clean trip sheet.
   In production the same layer sits on the Google Maps JS API; here we use
   open tiles so the kit runs without a key. Exposes window.DriverNav. */

/* ---- Turn-by-turn legs (Bergen coordinates for the demo) ---- */
const NAV_PICKUP = {
  meters: 2100, minutes: 8, destName: "Forstandsby", destSub: "Dag Hammarskjolds v. 7",
  path: [[60.3565, 5.3075], [60.3552, 5.3040], [60.3536, 5.3006], [60.3514, 5.2980], [60.3496, 5.2966], [60.3489, 5.2960]],
  steps: [
    { at: 0, icon: "straight", text: "Kjør ut på Dag Hammarskjolds vei" },
    { at: 0.42, icon: "right", text: "Sving til høyre inn på Folke Bernadottes vei" },
    { at: 0.74, icon: "left", text: "Ta til venstre mot Fyllingsdalen" },
    { at: 1, icon: "arrive", text: "Framme ved Forstandsby" },
  ],
};
const NAV_DROPS = [
  {
    meters: 3400, minutes: 12, destName: "Didrik H.", destSub: "Vestre Strømkaien 7",
    path: [[60.3489, 5.2960], [60.3540, 5.3020], [60.3610, 5.3095], [60.3700, 5.3160], [60.3800, 5.3205], [60.3903, 5.3245]],
    steps: [
      { at: 0, icon: "straight", text: "Følg Fjøsangerveien mot sentrum" },
      { at: 0.4, icon: "round", text: "I rundkjøringen, ta 2. avkjørsel" },
      { at: 0.72, icon: "right", text: "Sving til høyre inn på Strømgaten" },
      { at: 1, icon: "arrive", text: "Framme hos Didrik H." },
    ],
  },
  {
    meters: 1800, minutes: 9, destName: "Ingrid S.", destSub: "Konsul Børs gate 4",
    path: [[60.3903, 5.3245], [60.3885, 5.3210], [60.3865, 5.3182], [60.3848, 5.3165], [60.3838, 5.3155]],
    steps: [
      { at: 0, icon: "straight", text: "Kjør vestover langs Nøstegaten" },
      { at: 0.5, icon: "left", text: "Ta til venstre inn på Konsul Børs gate" },
      { at: 1, icon: "arrive", text: "Framme hos Ingrid S." },
    ],
  },
];

/* ---- Maneuver arrows (simple, on-brand) ---- */
function Maneuver({ kind, size = 30 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "right") return <svg {...p}><path d="M8 21v-9a3 3 0 0 1 3-3h6" /><path d="M14 6l4 3-4 3" /></svg>;
  if (kind === "left") return <svg {...p}><path d="M16 21v-9a3 3 0 0 0-3-3H7" /><path d="M10 6L6 9l4 3" /></svg>;
  if (kind === "round") return <svg {...p}><circle cx="9" cy="14" r="4" /><path d="M12.5 11.5 16 7" /><path d="M12 5h4v4" /></svg>;
  if (kind === "arrive") return <svg {...p}><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.4" fill="currentColor" stroke="none" /></svg>;
  return <svg {...p}><path d="M12 21V5" /><path d="M6 11l6-6 6 6" /></svg>; // straight
}

/* interpolate a point at fraction t (0..1) along a lat/lng polyline */
function alongPath(path, t) {
  const segs = []; let total = 0;
  for (let i = 0; i < path.length - 1; i++) { const d = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); segs.push(d); total += d; }
  let d = Math.max(0, Math.min(1, t)) * total, i = 0;
  while (i < segs.length && d > segs[i]) { d -= segs[i]; i++; }
  if (i >= segs.length) return path[path.length - 1];
  const f = segs[i] ? d / segs[i] : 0;
  return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
}

const fmtDist = (m) => (m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.max(0, Math.round(m / 10) * 10) + " m");
const clock = (minsFromNow) => { const d = new Date(Date.now() + minsFromNow * 60000); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); };

/* ============ SCREENS 3 & 5 — Ærend Navigasjon (live map) ============ */
function DriverNav({ phase, order, stopIdx = 0, onAdvance, onMenu, toast, onChat }) {
  const o = order || DR_ORDER_SINGLE;
  const pickup = phase === "pickup";
  const leg = pickup ? NAV_PICKUP : (NAV_DROPS[stopIdx] || NAV_DROPS[0]);
  const who = pickup ? o.storeShort : leg.destName;
  const legKey = pickup ? "pickup" : "drop" + stopIdx;

  const [t, setT] = React.useState(0);
  const [follow, setFollow] = React.useState(true);
  const [voice, setVoice] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const mapEl = React.useRef(null);
  const map = React.useRef(null);
  const veh = React.useRef(null);
  const followRef = React.useRef(true);
  React.useEffect(() => { followRef.current = follow; }, [follow]);

  // (Re)build the map + route whenever the leg changes.
  React.useEffect(() => {
    setT(0); setExpanded(false);
    const L = window.L;
    if (!L || !mapEl.current) return;
    const m = L.map(mapEl.current, { zoomControl: false, attributionControl: true, dragging: true, doubleClickZoom: false });
    map.current = m;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
    L.polyline(leg.path, { color: "#ffffff", weight: 12, opacity: 0.95, lineCap: "round", lineJoin: "round" }).addTo(m);
    L.polyline(leg.path, { color: "#7F5FC4", weight: 7, opacity: 0.95, lineCap: "round", lineJoin: "round" }).addTo(m);
    const end = leg.path[leg.path.length - 1];
    const pinHtml = '<div class="nav-pin"><span></span></div>';
    L.marker(end, { icon: L.divIcon({ className: "nav-pin-wrap", html: pinHtml, iconSize: [30, 38], iconAnchor: [15, 36] }) }).addTo(m);
    veh.current = L.marker(leg.path[0], { icon: L.divIcon({ className: "nav-veh-wrap", html: '<div class="nav-veh"></div>', iconSize: [26, 26], iconAnchor: [13, 13] }), zIndexOffset: 1000 }).addTo(m);
    m.fitBounds(leg.path, { padding: [60, 60] });
    const inval = setTimeout(() => { m.invalidateSize(); m.setView(leg.path[0], 15, { animate: false }); }, 220);
    // stop following once the driver pans the map
    m.on("dragstart", () => setFollow(false));
    return () => { clearTimeout(inval); m.remove(); map.current = null; veh.current = null; };
  }, [legKey]); // eslint-disable-line

  // Drive the animation.
  React.useEffect(() => {
    const legSeconds = 20;
    const id = setInterval(() => {
      setT((prev) => {
        const next = Math.min(1, prev + 100 / (legSeconds * 1000));
        const pos = alongPath(leg.path, next);
        if (veh.current) veh.current.setLatLng(pos);
        if (map.current && followRef.current) map.current.setView(pos, map.current.getZoom(), { animate: false });
        if (next >= 1) clearInterval(id);
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [legKey]); // eslint-disable-line

  // upcoming maneuver
  const upIdx = Math.min(leg.steps.findIndex((s) => s.at > t + 1e-6), leg.steps.length - 1);
  const arrived = t >= 0.999 || upIdx === -1;
  const cur = arrived ? leg.steps[leg.steps.length - 1] : leg.steps[upIdx];
  const then = arrived ? null : leg.steps[upIdx + 1];
  const distToTurn = arrived ? 0 : Math.max(0, (cur.at - t) * leg.meters);
  const remMin = Math.max(0, Math.ceil((1 - t) * leg.minutes));
  const remKm = ((1 - t) * leg.meters / 1000).toFixed(1).replace(".", ",");

  // spoken guidance (fires once per maneuver when voice is on)
  React.useEffect(() => {
    if (!voice || arrived) return;
    try {
      const u = new SpeechSynthesisUtterance("Om " + fmtDist(distToTurn) + ", " + cur.text);
      u.lang = "nb-NO"; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } catch (e) { /* no TTS — fine */ }
  }, [upIdx, voice, legKey]); // eslint-disable-line

  return (
    <div className="nav-screen">
      <div className="nav-map" ref={mapEl}></div>

      <div className="nav-top">
        <StatusBar />
        <div className="nav-top-row">
          <button className="nav-fab" onClick={onMenu} aria-label="Meny"><Icon name="menu" size={19} /></button>
          {!pickup && o.multi && <LegPill order={o} stopIdx={stopIdx} />}
        </div>
        <div className={"nav-maneuver" + (arrived ? " arrived" : "")}>
          <div className="arrow"><Maneuver kind={cur.icon} size={34} /></div>
          <div className="body">
            {!arrived && <div className="dist">{fmtDist(distToTurn)}</div>}
            <div className="instr">{cur.text}</div>
          </div>
        </div>
        {then && (
          <div className="nav-then"><span className="lbl">Deretter</span><Maneuver kind={then.icon} size={16} /><span className="tx">{then.text}</span></div>
        )}
      </div>

      <div className="nav-side">
        <button className={"nav-sidebtn" + (voice ? " on" : "")} onClick={() => setVoice((v) => !v)} aria-label="Taleveiledning"><Icon name={voice ? "bell" : "bell"} size={18} /></button>
        <button className={"nav-sidebtn" + (follow ? " on" : "")} onClick={() => { setFollow(true); if (map.current && veh.current) map.current.setView(veh.current.getLatLng(), 15, { animate: true }); }} aria-label="Sentrer"><Icon name="navigation" size={18} /></button>
      </div>

      <div className="nav-sheet">
        <div className="grab"></div>
        <div className="trip">
          <div className="eta">
            <div className="v">{arrived ? "Framme" : remMin + " min"}</div>
            <div className="l">{arrived ? "Du er ved " + who : remKm.replace("0,0", "0") + " km · ankomst " + clock(remMin)}</div>
          </div>
          <button className="steps-toggle" onClick={() => setExpanded((v) => !v)} aria-label="Alle svinger"><Icon name={expanded ? "chevDown" : "list"} size={18} /></button>
        </div>
        <div className="dest"><span className="ic"><Icon name={pickup ? "store" : "pin"} size={15} /></span>{pickup ? "Hent hos " + who : "Lever til " + who} · {leg.destSub}</div>

        {expanded && (
          <div className="nav-steps">
            {leg.steps.map((s, i) => (
              <div className={"nav-step" + (i === upIdx ? " on" : i < upIdx || arrived ? " done" : "")} key={i}>
                <span className="g"><Maneuver kind={s.icon} size={18} /></span>
                <span className="tx">{s.text}</span>
              </div>
            ))}
          </div>
        )}

        <div className="nav-acts">
          <button onClick={() => toast && toast("Ringer " + who + "…")}><Icon name="phone" size={17} />Ring</button>
          <button onClick={() => onChat && onChat(who)}><Icon name="message" size={17} />Chat</button>
          <button onClick={() => toast && toast("Åpner i Google Kart…")}><Icon name="navigation" size={17} />Google Kart</button>
        </div>
        <button className="nav-arrive" onClick={onAdvance}><Icon name={arrived ? "checkCircle" : "pin"} size={19} />{arrived ? "Bekreft ankomst" : "Jeg er framme"}</button>
      </div>

      <div className="ae-home-indicator"></div>
    </div>
  );
}
window.DriverNav = DriverNav;
