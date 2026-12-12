/* Ærend Dugnad — Matkasser (app): campaign list → product list → product
   detail → cart checkout → confirmation. Cart state owned by the prototype
   shell and passed in. Fana uses the real club logo. */

const MK_CAMPAIGNS = [
  /* ---------- FANA FOTBALL — ett lag per kampanje ---------- */
  {
    id: "fana-g1617", club: "Fana Fotball", clubUpper: "FANA FOTBALL", short: "Fana", team: "Gutter 16–17",
    logo: "dugnad/assets/fana-fotball.png", accent: "#1c5fa6",
    title: "17. mai-spekemat", note: "Kjøtt fra Jens Eide Slakteri",
    blurb: "Støtt Fana Fotball G16–17 ved å kjøpe spekemat til 17. mai-feiringen — levert på døren!",
    pickup: "Nesttunvegen 94, 5221 Nesttun", orderBy: "14. mai 2026", delivery: "16. mai 2026",
    raised: "142 350", goalPct: 71, sold: 219, hrsLeft: 92,
    boxes: [
      { id: "premium", nm: "Premium 17. mai Spekematkasse", price: 649,
        desc: "Det store 17. mai-utvalget for ekte spekematelskere. Premium-kassen gir deg fem av Jens Eides mest populære spekepølser — nok til å dekke et generøst koldtbord.",
        items: ["Rødvinssnabb 300 g", "Baconsnabb 300 g", "Chorizosnabb 300 g", "Salami m/ grønn pepper 300 g", "Fenalår 200 g"] },
      { id: "liten", nm: "Liten Spekematkasse", price: 349,
        desc: "Den perfekte kassen for den lille feiringen. Tre kortreiste favoritter fra Jens Eide — nok til en koselig 17. mai-frokost.",
        items: ["Rødvinssnabb 300 g", "Chorizosnabb 300 g", "Spekeskinke 200 g"] },
    ],
  },
  {
    id: "fana-j1617", club: "Fana Fotball", clubUpper: "FANA FOTBALL", short: "Fana", team: "Jenter 16–17",
    logo: "dugnad/assets/fana-fotball.png", accent: "#1c5fa6",
    title: "Sommerens grillkasse", note: "Kjøtt fra lokale leverandører",
    blurb: "Hjelp Fana J16–17 til cupturen med en grillkasse fra lokale leverandører — perfekt til kampkvelden.",
    pickup: "Nesttunvegen 94, 5221 Nesttun", orderBy: "5. juni 2026", delivery: "7. juni 2026",
    raised: "88 600", goalPct: 54, sold: 162, hrsLeft: 74,
    boxes: [
      { id: "grill", nm: "Stor Grillkasse", price: 549,
        desc: "Alt du trenger til grillkvelden, fra lokale leverandører. Marinert og klart for grillen.",
        items: ["Entrecôte 600 g", "Grillpølser 500 g", "Marinert kyllinglår 700 g", "Grillost 200 g"] },
      { id: "grillmini", nm: "Liten Grillkasse", price: 349,
        desc: "En mindre grillkasse for den lille gjengen.",
        items: ["Grillpølser 500 g", "Marinert svinekoteletter 600 g", "Grillost 200 g"] },
    ],
  },
  {
    id: "fana-g1213", club: "Fana Fotball", clubUpper: "FANA FOTBALL", short: "Fana", team: "Gutter 12–13",
    logo: "dugnad/assets/fana-fotball.png", accent: "#1c5fa6",
    title: "Fersk fiskekasse", note: "Fisk fra Hordafisk",
    blurb: "Støtt Fana G12–13 på Dana Cup med en fersk fiskekasse fra Hordafisk.",
    pickup: "Nesttunvegen 94, 5221 Nesttun", orderBy: "20. mai 2026", delivery: "22. mai 2026",
    raised: "41 200", goalPct: 33, sold: 84, hrsLeft: 18,
    boxes: [
      { id: "fisk", nm: "Fiskekasse Familie", price: 499,
        desc: "Fersk fisk fra Vestlandet, nok til hele familien — levert rett hjem.",
        items: ["Laksefilet 800 g", "Torskefilet 600 g", "Fiskekaker 400 g", "Reker 300 g"] },
      { id: "fiskmini", nm: "Liten Fiskekasse", price: 299,
        desc: "Et mindre utvalg fersk fisk til et godt måltid.",
        items: ["Laksefilet 400 g", "Fiskekaker 400 g"] },
    ],
  },
  {
    id: "fana-j14", club: "Fana Fotball", clubUpper: "FANA FOTBALL", short: "Fana", team: "Jenter 14",
    logo: "dugnad/assets/fana-fotball.png", accent: "#1c5fa6",
    title: "Frukt- & bærkasse", note: "Frukt fra Hardanger",
    blurb: "Hjelp Fana J14 på turnering med en frisk frukt- og bærkasse fra Hardanger.",
    pickup: "Nesttunvegen 94, 5221 Nesttun", orderBy: "12. mai 2026", delivery: "14. mai 2026",
    raised: "27 900", goalPct: 45, sold: 71, hrsLeft: -60,
    boxes: [
      { id: "frukt", nm: "Stor Frukt- & bærkasse", price: 399,
        desc: "Sesongens beste frukt og bær, kortreist fra Hardanger.",
        items: ["Epler 1,5 kg", "Plommer 1 kg", "Jordbær 500 g", "Bringebær 250 g"] },
      { id: "fruktmini", nm: "Liten Fruktkasse", price: 249,
        desc: "Et mindre utvalg frisk frukt.",
        items: ["Epler 1 kg", "Plommer 500 g"] },
    ],
  },
  /* ---------- SÆDALEN IL — Jens Eide (3 versjoner) ---------- */
  {
    id: "saedalen-g16", club: "Sædalen IL", clubUpper: "SÆDALEN IL", short: "Sædalen", team: "Gutter 16",
    logo: "dugnad/assets/saedalen.png", accent: "#1b3d63",
    title: "Sommerens grillkasse", note: "Kjøtt fra Jens Eide",
    blurb: "Støtt Sædalen IL G16 til cupturen med en grillkasse fra Jens Eide — kortreist kjøtt levert på døren.",
    pickup: "Sædalsvegen 270, 5099 Bergen", orderBy: "5. juni 2026", delivery: "7. juni 2026",
    raised: "18 600", goalPct: 38, sold: 31,
    boxes: [
      { id: "grill", nm: "Stor Grillkasse", price: 599,
        desc: "Alt du trenger til grillkvelden — marinert og klart fra Jens Eide. Nok til hele familien og laget.",
        items: ["Entrecôte 600 g", "Jens Eide grillpølser 500 g", "Marinert svinenakke 700 g", "Hamburgere 4 stk"] },
      { id: "grillmini", nm: "Liten Grillkasse", price: 379,
        desc: "En mindre grillkasse for den lille gjengen — favorittene fra Jens Eide.",
        items: ["Jens Eide grillpølser 500 g", "Hamburgere 4 stk", "Marinert kyllinglår 600 g"] },
    ],
  },
  {
    id: "saedalen-ds", club: "Sædalen IL", clubUpper: "SÆDALEN IL", short: "Sædalen", team: "Damer senior",
    logo: "dugnad/assets/saedalen.png", accent: "#1b3d63",
    title: "17. mai-spekemat", note: "Kjøtt fra Jens Eide",
    blurb: "Hjelp Sædalen IL Damer senior med en spekematkasse fra Jens Eide — perfekt til 17. mai-koldtbordet.",
    pickup: "Sædalsvegen 270, 5099 Bergen", orderBy: "14. mai 2026", delivery: "16. mai 2026",
    raised: "11 900", goalPct: 52, sold: 18,
    boxes: [
      { id: "premium", nm: "Premium Spekematkasse", price: 649,
        desc: "Det store spekematutvalget fra Jens Eide — fem favoritter, nok til et generøst koldtbord.",
        items: ["Spekepølse 300 g", "Fenalår 200 g", "Spekeskinke 200 g", "Salami m/ pepper 300 g", "Morrpølse 300 g"] },
      { id: "liten", nm: "Liten Spekematkasse", price: 349,
        desc: "Tre kortreiste spekefavoritter fra Jens Eide — nok til en koselig feiring.",
        items: ["Spekepølse 300 g", "Spekeskinke 200 g", "Salami m/ pepper 300 g"] },
    ],
  },
  {
    id: "saedalen-g14", club: "Sædalen IL", clubUpper: "SÆDALEN IL", short: "Sædalen", team: "Gutter 14",
    logo: "dugnad/assets/saedalen.png", accent: "#1b3d63",
    title: "Høstens kjøttkasse", note: "Kjøtt fra Jens Eide",
    blurb: "Støtt Sædalen IL G14 på turnering med en fylt kjøttkasse fra Jens Eide — kortreist kvalitetskjøtt til hverdagsmiddagen.",
    pickup: "Sædalsvegen 270, 5099 Bergen", orderBy: "20. september 2026", delivery: "22. september 2026",
    raised: "7 400", goalPct: 24, sold: 11,
    boxes: [
      { id: "familie", nm: "Familie Kjøttkasse", price: 699,
        desc: "En velfylt kjøttkasse fra Jens Eide — middagsklart kvalitetskjøtt for en hel uke.",
        items: ["Storfekjøttdeig 800 g", "Indrefilet av svin 600 g", "Karbonadedeig 600 g", "Bacon 400 g", "Pølser 500 g"] },
      { id: "litenkjott", nm: "Liten Kjøttkasse", price: 399,
        desc: "Et mindre utvalg hverdagskjøtt fra Jens Eide.",
        items: ["Storfekjøttdeig 800 g", "Pølser 500 g", "Bacon 400 g"] },
    ],
  },
  /* ---------- SK BRANN ---------- */
  {
    id: "brann-dame", club: "SK Brann", clubUpper: "SK BRANN", short: "Brann", team: "Damelag",
    init: "B", crestColor: "var(--ae-error)", accent: "var(--ae-error)",
    title: "Sommerens grillkasse", note: "Kjøtt fra lokale leverandører",
    blurb: "Støtt Brann Damer med en grillkasse fra lokale leverandører — perfekt til kampkvelden.",
    pickup: "Kniksens plass 1, 5063 Bergen", orderBy: "5. juni 2026", delivery: "7. juni 2026",
    raised: "61 200", goalPct: 68, sold: 113,
    boxes: [
      { id: "grill", nm: "Stor Grillkasse", price: 549,
        desc: "Alt du trenger til grillkvelden, fra lokale leverandører. Marinert og klart for grillen.",
        items: ["Entrecôte 600 g", "Grillpølser 500 g", "Marinert kyllinglår 700 g", "Grillost 200 g"] },
      { id: "grillmini", nm: "Liten Grillkasse", price: 349,
        desc: "En mindre grillkasse for den lille gjengen.",
        items: ["Grillpølser 500 g", "Marinert svinekoteletter 600 g", "Grillost 200 g"] },
    ],
  },
  {
    id: "brann-g19", club: "SK Brann", clubUpper: "SK BRANN", short: "Brann", team: "Gutter 19",
    init: "B", crestColor: "var(--ae-error)", accent: "var(--ae-error)",
    title: "Høstens viltkasse", note: "Vilt fra Voss",
    blurb: "Hjelp Brann G19 til treningsleir med en viltkasse fra Voss.",
    pickup: "Kniksens plass 1, 5063 Bergen", orderBy: "1. okt 2026", delivery: "4. okt 2026",
    raised: "34 800", goalPct: 41, sold: 55,
    boxes: [
      { id: "vilt", nm: "Stor Viltkasse", price: 649,
        desc: "Smak av høsten — vilt fra Voss, klart for langtidssteking.",
        items: ["Hjortegryte 800 g", "Elgburger 600 g", "Viltpølser 400 g", "Tyttebærsyltetøy 200 g"] },
      { id: "viltmini", nm: "Liten Viltkasse", price: 379,
        desc: "Et mindre viltutvalg til søndagsmiddagen.",
        items: ["Hjortegryte 500 g", "Viltpølser 400 g"] },
    ],
  },
  /* ---------- IL GNEIST ---------- */
  {
    id: "gneist-j14", club: "IL Gneist", clubUpper: "IL GNEIST", short: "Gneist", team: "Jenter 14",
    init: "G", crestColor: "var(--ae-warning)", accent: "var(--ae-warning)",
    title: "Julekasse 2026", note: "Tradisjonsmat fra Vestlandet",
    blurb: "Hjelp Gneist J14 på cup-tur med en koselig julekasse levert hjem til deg.",
    pickup: "Søråshøgda 88, 5235 Rådal", orderBy: "10. des 2026", delivery: "18. des 2026",
    raised: "19 980", goalPct: 50, sold: 29,
    boxes: [
      { id: "jul", nm: "Julekasse Premium", price: 699,
        desc: "Gjør julebordet komplett med tradisjonsmat fra Vestlandet.",
        items: ["Pinnekjøtt 1,2 kg", "Julepølse 400 g", "Ribbe 1 kg", "Multekrem-sett"] },
    ],
  },
  {
    id: "gneist-g16", club: "IL Gneist", clubUpper: "IL GNEIST", short: "Gneist", team: "Gutter 16",
    init: "G", crestColor: "var(--ae-warning)", accent: "var(--ae-warning)",
    title: "Bakekasse", note: "Bakevarer fra Godt Brød",
    blurb: "Støtt Gneist G16 med en fersk bakekasse fra Godt Brød.",
    pickup: "Søråshøgda 88, 5235 Rådal", orderBy: "8. nov 2026", delivery: "10. nov 2026",
    raised: "12 400", goalPct: 28, sold: 36,
    boxes: [
      { id: "bake", nm: "Stor Bakekasse", price: 349,
        desc: "Nybakte brød og bakverk, levert ferskt til døren.",
        items: ["Surdeigsbrød 2 stk", "Kanelboller 6 stk", "Croissant 4 stk", "Skolebrød 4 stk"] },
    ],
  },
];
const mkNok = (n) => n.toLocaleString("nb-NO");
const mkImgIds = (c, b) => [`mkslot-${c.id}-${b.id}-1`, `mkslot-${c.id}-${b.id}-2`];

/* Bump the sticky cart icon (og telleren) når en vare lander. */
function mkBumpCart() {
  const ic = document.querySelector(".mk-cart-toggle .ic");
  if (!ic) return;
  ic.classList.remove("dg-cart-bump");
  void ic.offsetWidth;
  ic.classList.add("dg-cart-bump");
  setTimeout(() => ic.classList.remove("dg-cart-bump"), 620);
}

/* Fjern-fra-kurv — kollaps + skli ut raden før den faktisk fjernes fra state. */
function mkAnimRemove(el, done) {
  try {
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
    const cs = getComputedStyle(el);
    const h = el.offsetHeight;
    el.style.overflow = "hidden";
    el.style.pointerEvents = "none";
    const anim = el.animate([
      { opacity: 1, transform: "translateX(0)", maxHeight: h + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom },
      { opacity: 0, transform: "translateX(-32px)", maxHeight: "0px", paddingTop: "0px", paddingBottom: "0px", marginTop: "0px", marginBottom: "0px" },
    ], { duration: 320, easing: "cubic-bezier(.4,0,.2,1)" });
    anim.onfinish = done;
    anim.oncancel = done;
  } catch (e) { done(); }
}

/* «Fly to cart» — en liten pris-/produktbrikke buer opp i handlekurv-ikonet.
   sourceEl leses synkront (før React re-render); målet finnes etter commit. */
function mkFlyToCart(sourceEl, opts) {
  try {
    if (!sourceEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(mkBumpCart);
      return;
    }
    const src = sourceEl.getBoundingClientRect();
    const startX = src.left + src.width / 2;
    const startY = src.top + src.height / 2;
    const node = document.createElement("div");
    node.className = "dg-fly";
    if (opts && opts.imgUrl) {
      node.classList.add("has-img");
      node.style.backgroundImage = `url(${opts.imgUrl})`;
    } else {
      node.textContent = (opts && opts.label) || "";
    }
    node.style.left = startX + "px";
    node.style.top = startY + "px";
    document.body.appendChild(node);
    requestAnimationFrame(() => {
      const tgtEl = document.querySelector(".mk-cart-toggle .ic") || document.querySelector(".mk-cartbar");
      const t = tgtEl ? tgtEl.getBoundingClientRect() : { left: startX - 20, top: window.innerHeight - 60, width: 40, height: 40 };
      const endX = t.left + t.width / 2;
      const endY = t.top + t.height / 2;
      const midX = startX + (endX - startX) * 0.5;
      const peakY = Math.min(startY, endY) - 140;
      const anim = node.animate([
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0 },
        { transform: `translate(calc(-50% + ${midX - startX}px), calc(-50% + ${peakY - startY}px)) scale(.92) rotate(-6deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${endX - startX}px), calc(-50% + ${endY - startY}px)) scale(.18) rotate(4deg)`, opacity: 0.35, offset: 1 },
      ], { duration: 760, easing: "cubic-bezier(.55,-.25,.35,1)" });
      anim.onfinish = () => { node.remove(); mkBumpCart(); };
      anim.oncancel = () => node.remove();
    });
  } catch (e) { requestAnimationFrame(mkBumpCart); }
}

/* Hent produktbildet brukeren evt. har lagt inn på et image-slot (for fly-brikken). */
function mkSlotImg(id) {
  try {
    const el = document.querySelector(`image-slot[id="${id}"] img`);
    if (el && el.src) return el.src;
  } catch (e) {}
  return null;
}

/* Leverandør-info som vises i slide-upen. Per-kampanje `noteInfo` (satt i
   admin) overstyrer; ellers slås teksten opp per leverandør. */
const MK_SUPPLIER_INFO = {
  "Kjøtt fra Jens Eide": "Jens Eide er en familiedrevet slakter fra Sørlandet med lange tradisjoner for kortreist kvalitetskjøtt. Dyrene kommer fra gårder i nærområdet, og alt skjæres og pakkes ferskt før det leveres rett hjem til deg.",
  "Kjøtt fra Jens Eide Slakteri": "Jens Eide Slakteri er en familiedrevet slakter med lange tradisjoner for kortreist kvalitetskjøtt. Dyrene kommer fra gårder i nærområdet, og alt skjæres og pakkes ferskt før levering.",
  "Kjøtt fra lokale leverandører": "Kjøttet kommer fra utvalgte lokale gårder og slaktere på Vestlandet. Kortreist råvare, høy dyrevelferd og fersk pakking før det leveres rett hjem til deg.",
  "Fisk fra Hordafisk": "Hordafisk leverer fersk fisk og sjømat fra Vestlandskysten. Fangsten håndteres kortreist og pakkes samme dag, så du får sjømaten så fersk som mulig.",
  "Frukt fra Hardanger": "Frukten er dyrket i Hardanger — kjent for noen av landets beste epler, plommer og bær. Sesongens råvare plukkes moden og leveres rett hjem.",
  "Vilt fra Voss": "Viltet kommer fra skogene rundt Voss, håndtert av lokale jegere og partert etter tradisjon. Kortreist, magert og fullt av smak.",
  "Tradisjonsmat fra Vestlandet": "Et utvalg tradisjonsmat fra lokale produsenter på Vestlandet — håndlaget etter gamle oppskrifter og pakket ferskt før levering.",
  "Bakevarer fra Godt Brød": "Godt Brød baker økologisk og håndverksmessig hver morgen. Bakevarene er ferske fra ovnen og leveres samme dag.",
};
function mkSupplierInfo(c) {
  return c.noteInfo || MK_SUPPLIER_INFO[c.note] || "Kortreist kvalitet fra en lokal leverandør. Hvert kjøp gir laget en andel — takk for at du støtter lokalt.";
}

/* Slide-up med informasjon om leverandøren bak kampanjen. */
function SupplierSheet({ open, campaign: c, onClose }) {
  if (!open || !c) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(e) => e.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 13, display: "grid", placeItems: "center", background: "rgba(34,167,105,0.14)", color: "var(--ae-success)" }}><Icon name="shield" size={20} /></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ae-success)" }}>Leverandør</div>
            <h2 style={{ margin: "2px 0 0", fontSize: 19, letterSpacing: "-.01em", color: "var(--ae-midnight, #221a3d)" }}>{c.note}</h2>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: "var(--ae-gray-600,#4b4458)", fontWeight: 500, textWrap: "pretty" }}>{mkSupplierInfo(c)}</p>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18, justifyContent: "center" }} onClick={onClose}>Skjønner</button>
      </div>
    </div>
  );
}

/* Crest: club logo image if present, else initials badge */
function MkCrest({ c, size = 44 }) {
  if (c.logo) return <span className="mk-logo" style={{ width: size, height: size, backgroundImage: `url(${c.logo})` }}></span>;
  return <span className="dg-crest" style={{ width: size, height: size, background: c.crestColor, fontSize: Math.round(size * 0.4) }}>{c.init}</span>;
}

/* Rich campaign card — banner, fundraising progress, price-from, CTA.
   Shared by the dedicated club home and the Matkasser list. */
function MkCampCard({ c, onOpen, web }) {
  const minPrice = Math.min.apply(null, c.boxes.map((b) => b.price));
  const expired = campState(c).state === "expired";
  return (
    <button className={"mk-camp2" + (expired ? " is-expired" : "")} onClick={() => onOpen(c)}>
      <div className="mk-camp2-banner" style={{ background: `var(--mk-banner, linear-gradient(150deg, ${c.accent}, var(--ae-purple-700)))` }}>
        <image-slot id={`mkslot-${c.id}-hero`} shape="rect" placeholder="Dra inn kampanjebilde"></image-slot>
        <span className="mk-camp2-grad"></span>
        <span className="mk-camp2-club"><MkCrest c={c} size={30} />Støtt {c.short}</span>
        {!expired && <span style={{ position: "absolute", top: 12, right: 12, zIndex: 3 }}><CampaignCountdown campaign={c} variant="chip" /></span>}
        <span className="mk-camp2-team"><Icon name="shield" size={13} />{c.team}</span>
        {!expired && !web && typeof DgShareBadge !== "undefined" && <DgShareBadge />}
        <span className="mk-camp2-shine"></span>
        {expired && <div className="dg-expired-veil"><span className="stamp"><Icon name="x" size={14} strokeWidth={2.6} />Stengt</span></div>}
      </div>
      <div className="mk-camp2-body">
        <div className="club">{c.club}</div>
        <div className="ttl">{c.title}</div>
        <div className="note"><Icon name="box" size={12} />{c.note}</div>
        <div className="mk-camp2-prog">
          <div className="bar"><span style={{ width: c.goalPct + "%" }}></span></div>
          <div className="cap"><span className="r"><Icon name="box" size={11} />{c.sold} produkter solgt</span><span className="g">{c.goalPct} % av målet</span></div>
        </div>
        <div className="mk-camp2-foot">
          <div className="mk-pricetag"><span className="lbl">Fra</span><b>{minPrice} kr</b></div>
          <span className="cta">{expired ? "Se kampanjen" : (web ? "Se produkter" : "Se kassene")}<Icon name="chevRight" size={15} /></span>
        </div>
      </div>
    </button>
  );
}

/* Image carousel of drag-drop slots */
function MkCarousel({ ids, cls }) {
  const [i, setI] = React.useState(0);
  const n = ids.length;
  /* Bildene byttes ved \u00e5 sveipe \u2014 ingen sideknapper over motivet. */
  const drag = React.useRef(null);
  const start = (e) => { drag.current = { x: e.clientX, y: e.clientY }; };
  const end = (e) => {
    const d = drag.current; drag.current = null;
    if (!d || n < 2) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    setI((x) => (x + (dx < 0 ? 1 : -1) + n) % n);
  };
  return (
    <div className={cls || "mk-pcar"} onPointerDown={start} onPointerUp={end} onPointerCancel={() => { drag.current = null; }}>
      {ids.map((id, k) => (
        <div className={"mk-pcar-slide" + (k === i ? " on" : "")} key={id}>
          <image-slot id={id} shape="rect" placeholder="Dra inn produktbilde"></image-slot>
        </div>
      ))}
      {n > 1 && <div className="mk-pcar-dots">{ids.map((id, k) => <span key={id} className={"dot" + (k === i ? " on" : "")}></span>)}</div>}
    </div>
  );
}

/* add / stepper */
function MkQty({ value }) {
  const prev = React.useRef(value);
  const dir = value > prev.current ? "up" : value < prev.current ? "down" : "up";
  React.useEffect(() => { prev.current = value; });
  return <span className="mk-cstep-num"><span className={"mk-qtynum " + dir} key={value}>{value}</span></span>;
}

function MkAdd({ qty, onAdd, onSet, flyImgId, flyLabel }) {
  if (qty > 0) return (
    <div className="mk-cstep">
      <button onClick={() => onSet(qty - 1)}><Icon name="minus" size={15} /></button>
      <MkQty value={qty} />
      <button onClick={() => onSet(qty + 1)}><Icon name="plus" size={15} /></button>
    </div>
  );
  return <button className="mk-addbtn" onClick={(e) => { mkFlyToCart(e.currentTarget, { imgUrl: flyImgId ? mkSlotImg(flyImgId) : null, label: flyLabel }); onAdd(1); }}><Icon name="plus" size={14} strokeWidth={2.6} />Legg i kurv</button>;
}

/* sticky cart bar — expandable to adjust quantities */
function MkCartBar({ cart, total, onCheckout, onClear, setCartQty }) {
  const [open, setOpen] = React.useState(false);
  if (!cart.length) return null;
  const count = cart.reduce((s, it) => s + it.qty, 0);
  return (
    <div className="mk-cartwrap">
      <div className={"mk-cartsheet" + (open ? " open" : "")} aria-hidden={!open}>
          <div className="hd"><span>Din kurv</span><button className="clr" onClick={(e) => { const sheet = e.currentTarget.closest(".mk-cartsheet"); const rows = sheet ? [...sheet.querySelectorAll(".row")] : []; if (!rows.length) { onClear(); return; } let n = rows.length; rows.forEach((r) => mkAnimRemove(r, () => { if (--n === 0) onClear(); })); }}>Tøm kurv</button></div>
          {cart.map((it) => (
            <div className="row" key={it.key}>
              <span className="mk-cart-thumb"><image-slot id={mkImgIds(it.campaign, it.box)[0]} shape="rounded" radius="10" placeholder=""></image-slot></span>
              <div className="info"><div className="nm">{it.box.nm}</div><div className="cl">{it.campaign.short} · {it.box.price} kr</div></div>
              <div className="mk-cstep">
                <button onClick={(e) => { if (it.qty <= 1) { mkAnimRemove(e.currentTarget.closest(".row"), () => setCartQty(it.key, 0)); } else setCartQty(it.key, it.qty - 1); }} aria-label="Færre"><Icon name="minus" size={14} /></button>
                <MkQty value={it.qty} />
                <button onClick={() => setCartQty(it.key, it.qty + 1)} aria-label="Flere"><Icon name="plus" size={14} /></button>
              </div>
              <div className="pr">{mkNok(it.box.price * it.qty)} kr</div>
            </div>
          ))}
        </div>
      <div className="mk-cartbar">
        <button className="mk-cart-toggle" onClick={() => setOpen((o) => !o)} aria-label="Vis kurv">
          <span className="ic"><Icon name="cart" size={20} /><span className="ct">{count}</span></span>
          <Icon name="chevDown" size={15} className={"chev" + (open ? " up" : "")} />
        </button>
        <div className="items" onClick={() => setOpen((o) => !o)}>
          <div className="sum">{count} {count === 1 ? "vare" : "varer"} i kurven</div>
          <div className="total">{mkNok(total)} kr</div>
        </div>
        <button className="mk-cart-go" onClick={onCheckout}><Icon name="bag" size={16} />Til betaling</button>
      </div>
    </div>
  );
}

/* ============ SCREEN — campaign list ============ */
function MatkasseList({ onBack, onCampaign, club, nav, noClub, noAccount, onSwitch, onCreateAccount }) {
  const [q, setQ] = React.useState("");
  const [team, setTeam] = React.useState("alle");
  const base = club ? MK_CAMPAIGNS.filter((c) => c.club === club.name) : MK_CAMPAIGNS;
  /* Lagene (kategoriene) — unike, i datarekkefølge */
  const teams = React.useMemo(() => {
    const seen = [];
    base.forEach((c) => { if (c.team && !seen.includes(c.team)) seen.push(c.team); });
    return seen;
  }, [base]);
  const ql = q.trim().toLowerCase();
  const camps = base.filter((c) => {
    if (team !== "alle" && c.team !== team) return false;
    if (!ql) return true;
    return (c.team + " " + c.title + " " + c.note + " " + (c.boxes || []).map((b) => b.nm + " " + (b.items || []).join(" ")).join(" ")).toLowerCase().includes(ql);
  });
  const teamMode = !!club;
  /* Kortene selger og gir poeng, så de krever både klubb og konto — samme port
     som hjemskjermen og profilen bruker. */
  const gate = (typeof dgGate === "function")
    ? dgGate({ noClub: noClub, noAccount: noAccount, onSwitch: onSwitch, onCreateAccount: onCreateAccount }, "kjøpe og tjene poeng")
    : { locked: false };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 10 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Kampanjer</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "14px 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dg-green-banner">
          <span className="ic"><Icon name="box" size={19} /></span>
          <div>
            <div className="t">{teamMode ? `Støtt lagene i ${club.name}` : "Kjøp en matkasse — støtt en lokal klubb"}</div>
            <div className="s">{teamMode ? "Hvert lag selger sin egen matkasse" : "En andel av kjøpet går til laget"}</div>
          </div>
        </div>
        <label className="lb-search" style={{ marginBottom: 0 }}>
          <Icon name="search" size={17} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={teamMode ? "Søk etter lag, kampanje eller vare …" : "Søk etter klubb, kampanje eller vare …"} />
          {q && <button className="clr" onClick={() => setQ("")} aria-label="Tøm"><Icon name="x" size={14} /></button>}
        </label>
        {teams.length > 1 && (
          <div className="scl-filter scroll" role="tablist" aria-label="Filtrer etter lag">
            <button role="tab" aria-selected={team === "alle"} className={team === "alle" ? "on" : ""} onClick={() => setTeam("alle")}>Alle lag</button>
            {teams.map((t) => (
              <button role="tab" aria-selected={team === t} className={team === t ? "on" : ""} onClick={() => setTeam(t)} key={t}>
                <Icon name="shield" size={15} />{t}
              </button>
            ))}
          </div>
        )}
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>{teamMode ? `Lag i ${club.short || club.name}` : "Aktive kampanjer"}</div>
        <DgLocked {...gate}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {camps.length === 0 && (
            <div className="lb-pick-empty"><Icon name="search" size={22} /><p>{q ? `Fant ingen treff på «${q}»` : "Ingen kampanjer her"}{team !== "alle" ? " for " + team : ""}.</p>{(q || team !== "alle") && <button className="ae-btn ae-btn--ghost" style={{ marginTop: 4 }} onClick={() => { setQ(""); setTeam("alle"); }}>Nullstill filter</button>}</div>
          )}
          {camps.map((c) => (
            <MkCampCard c={c} key={c.id} onOpen={onCampaign} />
          ))}
        </div>
        </DgLocked>
      </div>
      {nav ? <DGNav active="kampanje" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SCREEN — campaign (product list) ============ */
function MatkasseCampaign({ campaign: c, onBack, onProduct, cart, cartTotal, cartQty, addToCart, setCartQty, clearCart, onCheckout }) {
  const expired = campState(c).state === "expired";
  const [shareOpen, setShareOpen] = React.useState(false);
  const teamObj = { name: c.club + " · " + c.team, logo: c.logo, crest: c.crestColor || c.accent, init: c.init };
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 6 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="mk-chero" style={{ background: `var(--mk-banner, linear-gradient(155deg, ${c.accent}, var(--ae-purple-700)))` }}>
          <button className="sd-icon-btn" style={{ position: "absolute", top: 52, left: 16, zIndex: 3 }} onClick={onBack}><Icon name="chevLeft" size={18} /></button>
          <div className="wm">{c.clubUpper}</div>
          <div style={{ height: 30 }}></div>
          <div className="crestwrap"><MkCrest c={c} size={70} /></div>
          <div className="supp">Støtt {c.clubUpper}</div>
          <div className="ttl">{c.title}</div>
          <div className="team">{c.team}</div>
        </div>
        <div style={{ padding: "16px 18px 8px", display: "flex", flexDirection: "column", gap: 13 }}>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: "var(--ae-midnight)", fontWeight: 600, textAlign: "center" }}>{c.blurb}</p>
          <div className="dg-green-banner" style={{ padding: "11px 13px" }}>
            <span className="ic"><Icon name="heart" size={18} fill /></span>
            <div><div className="t">Støtt ditt lokale lag — kjøp fra kampanjen</div><div className="s">{c.goalPct} % av målet</div></div>
          </div>
          {!expired && <DgShareCampaignBtn campaign={c} onOpen={() => setShareOpen(true)} />}
          <CampaignCountdown campaign={c} variant="panel" />
          <div style={{ display: "flex", gap: 9, alignItems: "stretch" }}>
            <div className="dg-session" style={{ flex: 1, marginTop: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 11, padding: "12px" }}>
              <span className="ic" style={{ width: 32, height: 32, borderRadius: 9 }}><Icon name="clock" size={16} /></span>
              <div style={{ minWidth: 0 }}><div className="s" style={{ marginTop: 0, whiteSpace: "nowrap" }}>Bestill innen</div><div className="t" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{dgDateStr(campDeadline(c))}</div></div>
            </div>
            <div className="dg-session" style={{ flex: 1, marginTop: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 11, padding: "12px" }}>
              <span className="ic" style={{ width: 32, height: 32, borderRadius: 9 }}><Icon name="truck" size={16} /></span>
              <div style={{ minWidth: 0 }}><div className="s" style={{ marginTop: 0, whiteSpace: "nowrap" }}>Levering/Henting</div><div className="t" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{c.delivery}</div></div>
            </div>
          </div>
        </div>
        <div style={{ padding: "8px 18px 14px" }}>
          <div className="dg-label" style={{ margin: "8px 2px 12px" }}>{expired ? "Bestillingen er stengt" : "Velg din matkasse"}</div>
          {c.boxes.map((b) => {
            const key = c.id + "-" + b.id;
            const qty = cartQty(key);
            return (
              <div className="mk-prodcard" key={b.id}>
                <MkCarousel ids={mkImgIds(c, b)} />
                <div className="mk-pbody">
                  <div className="mk-pnm">{b.nm}</div>
                  <div className="mk-pcont">Inneholder: {b.items.join(" · ")}</div>
                  <div className="mk-prow">
                    <div className="mk-pprice-wrap">
                      <div className="mk-pprice">{b.price} kr</div>
                      {!expired && <PointsChip points={dgBoxPoints(1)} size="sm" />}
                    </div>
                    {expired
                      ? <button className="mk-addbtn" disabled style={{ opacity: .6, cursor: "not-allowed", background: "var(--ae-gray-100)", color: "var(--ae-gray-500)", boxShadow: "none" }}><Icon name="x" size={14} strokeWidth={2.6} />Stengt</button>
                      : <MkAdd qty={qty} onAdd={(q) => addToCart(c, b, q)} onSet={(q) => setCartQty(key, q)} flyImgId={mkImgIds(c, b)[0]} flyLabel={b.price + " kr"} />}
                  </div>
                  <div className="mk-pfoot">
                    <button className="mk-pdetails" onClick={() => onProduct(b)}>Se detaljer<Icon name="chevRight" size={14} /></button>
                    {qty > 0 && <span className="mk-incart">{qty} i kurv</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {cart.length > 0
        ? <MkCartBar cart={cart} total={cartTotal} onCheckout={onCheckout} onClear={clearCart} setCartQty={setCartQty} />
        : <div className="ae-home-indicator"></div>}
      <DgCampaignShareSheet open={shareOpen} campaign={c} onClose={() => setShareOpen(false)} />
    </React.Fragment>
  );
}

/* ============ SCREEN — product detail ============ */
function MatkasseProduct({ campaign: c, box: b, onBack, cart, cartTotal, cartQty, addToCart, setCartQty, clearCart, onCheckout }) {
  const key = c.id + "-" + b.id;
  const qty = cartQty(key);
  const expired = campState(c).state === "expired";
  const [supOpen, setSupOpen] = React.useState(false);
  const [shareOpen, setShareOpen] = React.useState(false);
  const teamObj = { name: c.club + " · " + c.team, logo: c.logo, crest: c.crestColor || c.accent, init: c.init };
  return (
    <React.Fragment>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 6 }}><StatusBar light /></div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="mk-pd-img">
          <button className="sd-icon-btn" style={{ position: "absolute", top: 52, left: 16, zIndex: 3 }} onClick={onBack}><Icon name="chevLeft" size={18} /></button>
          <MkCarousel ids={mkImgIds(c, b)} cls="mk-pcar" />
        </div>
        <div className="mk-pd-body">
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.02em", color: "var(--ae-purple-600)", textTransform: "uppercase" }}>{c.club} · {c.team}</div>
          <div className="mk-pd-nm" style={{ marginTop: 4 }}>{b.nm}</div>
          <div className="mk-pd-price">{b.price} kr</div>
          <div className="mk-pd-h4">Beskrivelse</div>
          <p className="mk-pd-desc">{b.desc || c.blurb}</p>
          <div className="mk-pd-h4">Innhold</div>
          <ul className="mk-pd-list">{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
          {c.note && (
            <button type="button" className="dg-green-banner" onClick={() => setSupOpen(true)} style={{ marginTop: 18, padding: "11px 13px", width: "100%", textAlign: "left", border: "1px solid rgba(34,167,105,0.22)", background: "rgba(34,167,105,0.10)", cursor: "pointer", font: "inherit", gap: 12 }}>
              <span className="ic"><Icon name="shield" size={17} /></span>
              <div className="t" style={{ flex: 1, minWidth: 0 }}>{c.note}</div>
              <span style={{ flexShrink: 0, display: "grid", placeItems: "center", width: 24, height: 24, borderRadius: "50%", background: "rgba(34,167,105,0.16)", color: "var(--ae-success)" }}><Icon name="chevRight" size={15} /></span>
            </button>
          )}
          <div style={{ marginTop: 18 }}><CampaignCountdown campaign={c} variant="panel" /></div>
          <div className="mk-pd-buycard">
            <div className="top">
              <div><div className="lbl">Pris per kasse</div><div className="amt">{b.price} kr</div></div>
              {qty > 0 && !expired && (
                <div className="mk-cstep">
                  <button onClick={() => setCartQty(key, qty - 1)} aria-label="Færre"><Icon name="minus" size={16} /></button>
                  <MkQty value={qty} />
                  <button onClick={() => setCartQty(key, qty + 1)} aria-label="Flere"><Icon name="plus" size={16} /></button>
                </div>
              )}            </div>
            {!expired && (
              <PointsEarn points={dgBoxPoints(qty)}
                title={qty > 1 ? "Du tjener poeng på " + qty + " kasser" : "Du tjener poeng på dette"}
                sub="Poengene legges til kontoen din når kjøpet er bekreftet" />
            )}
            {expired
              ? <div className="mk-pd-closed"><Icon name="x" size={16} strokeWidth={2.6} />Stengt — fristen er ute</div>
              : qty > 0
                ? <button className="ae-btn ae-btn--secondary mk-pd-cardbtn" onClick={onCheckout} style={{ justifyContent: "center", gap: 8 }}><Icon name="check" size={17} strokeWidth={2.6} />I kurven · {qty} {qty === 1 ? "vare" : "varer"}</button>
                : <button className="ae-btn ae-btn--primary mk-pd-cardbtn" onClick={(e) => { const el = e.currentTarget; mkFlyToCart(el, { imgUrl: mkSlotImg(mkImgIds(c, b)[0]), label: b.price + " kr" }); addToCart(c, b, 1); }} style={{ justifyContent: "center", gap: 8 }}><Icon name="plus" size={18} strokeWidth={2.6} />Legg i kurv</button>}
            <div className="note"><Icon name="heart" size={14} fill />En andel av kjøpet går til {c.club}</div>
          </div>
          {!expired && <DgShareCampaignBtn campaign={c} style={{ marginTop: 14 }} onOpen={() => setShareOpen(true)} />}
        </div>
      </div>
      <div className={"mk-pd-cta" + (cart.length > 0 ? " with-cart" : "")}>
        {expired
          ? <button className="ae-btn" disabled style={{ justifyContent: "center", gap: 8, background: "var(--ae-gray-100)", color: "var(--ae-gray-500)", cursor: "not-allowed" }}><Icon name="x" size={17} strokeWidth={2.6} />Stengt — fristen er ute</button>
          : qty > 0
            ? <div className="mk-pd-cta-row">
                <div className="mk-cstep">
                  <button onClick={() => setCartQty(key, qty - 1)} aria-label="Færre"><Icon name="minus" size={16} /></button>
                  <MkQty value={qty} />
                  <button onClick={() => setCartQty(key, qty + 1)} aria-label="Flere"><Icon name="plus" size={16} /></button>
                </div>
                <button className="ae-btn ae-btn--secondary" onClick={onCheckout} style={{ flex: 1, justifyContent: "center", gap: 8 }}><Icon name="check" size={17} strokeWidth={2.6} />I kurven · {qty} {qty === 1 ? "vare" : "varer"}</button>
              </div>
            : <button className="ae-btn ae-btn--primary" onClick={(e) => { const el = e.currentTarget; mkFlyToCart(el, { imgUrl: mkSlotImg(mkImgIds(c, b)[0]), label: b.price + " kr" }); addToCart(c, b, 1); }} style={{ justifyContent: "center", gap: 8 }}><Icon name="plus" size={18} strokeWidth={2.6} />Legg i kurv</button>}
        {cart.length === 0 && <div className="ae-home-indicator"></div>}
      </div>
      {cart.length > 0 && <MkCartBar cart={cart} total={cartTotal} onCheckout={onCheckout} onClear={clearCart} setCartQty={setCartQty} />}
      <SupplierSheet open={supOpen} campaign={c} onClose={() => setSupOpen(false)} />
      <DgCampaignShareSheet open={shareOpen} campaign={c} onClose={() => setShareOpen(false)} />
    </React.Fragment>
  );
}

/* ============ SCREEN — checkout (cart) ============ */
function MatkasseCheckout({ cart, cartTotal, onBack, onPlace, setCartQty, noAccount, onCreateAccount }) {
  const [mode, setMode] = React.useState("levering");
  const club = cart.length ? cart[0].campaign : null;
  const delivery = mode === "levering" ? 49 : 0;
  /* saved delivery addresses — delt med hjem-skjermen via samme localStorage-nøkler */
  const MK_ADDR_KEY = "dg_addr_list_v1", MK_ADDR_SEL_KEY = "dg_addr_sel_v1";
  const MK_ADDR_SEED = [
    { id: "hjem", nm: "Hjem", ic: "home", line: "Vestre Strømkaien 7, 5012 Bergen" },
    { id: "jobb", nm: "Jobb", ic: "bag", line: "Lars Hilles gate 30, 5008 Bergen" },
  ];
  const [addrs, setAddrs] = React.useState(() => { try { const s = JSON.parse(localStorage.getItem(MK_ADDR_KEY)); return Array.isArray(s) && s.length ? s : MK_ADDR_SEED; } catch (e) { return MK_ADDR_SEED; } });
  const [addrSel, setAddrSel] = React.useState(() => { try { return localStorage.getItem(MK_ADDR_SEL_KEY) || "hjem"; } catch (e) { return "hjem"; } });
  const [addrOpen, setAddrOpen] = React.useState(false);
  React.useEffect(() => { try { localStorage.setItem(MK_ADDR_KEY, JSON.stringify(addrs)); } catch (e) {} }, [addrs]);
  React.useEffect(() => { try { localStorage.setItem(MK_ADDR_SEL_KEY, addrSel); } catch (e) {} }, [addrSel]);
  const curAddr = addrs.find((a) => a.id === addrSel) || addrs[0];
  const needsAddr = mode === "levering" && !curAddr;
  if (!cart.length) return (
    <React.Fragment>
      <StatusBar />
      <div className="co-head"><button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button><h1>Din bestilling</h1><span></span></div>
      <div className="ae-body co-body"><div className="dg-info"><span className="ic"><Icon name="box" size={18} /></span><p>Kurven er tom. Legg til en matkasse for å fortsette.</p></div></div>
    </React.Fragment>
  );
  return (
    <React.Fragment>
      <StatusBar />
      <div className="co-head"><button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button><h1>Din bestilling</h1><span></span></div>
      <div className="ae-body co-body">
        <div className="co-card">
          <div className="co-label">Din bestilling</div>
          {cart.map((it) => (
            <div className="co-item mk-coitem" key={it.key} style={{ gridTemplateColumns: "44px 1fr auto auto", alignItems: "center" }}>
              <span className="mk-cart-thumb"><image-slot id={mkImgIds(it.campaign, it.box)[0]} shape="rounded" radius="10" placeholder=""></image-slot></span>
              <div className="mk-coinfo">
                <div className="nm">{it.box.nm}</div>
                <div className="qty">{it.box.price} kr · {it.campaign.short}</div>
              </div>
              <div className="mk-cstep sm">
                <button onClick={(e) => { if (it.qty <= 1) { mkAnimRemove(e.currentTarget.closest(".co-item"), () => setCartQty(it.key, 0)); } else setCartQty(it.key, it.qty - 1); }} aria-label="Færre"><Icon name="minus" size={13} /></button>
                <MkQty value={it.qty} />
                <button onClick={() => setCartQty(it.key, it.qty + 1)} aria-label="Flere"><Icon name="plus" size={13} /></button>
              </div>
              <div className="pr" style={{ whiteSpace: "nowrap" }}>{mkNok(it.box.price * it.qty)} kr</div>
            </div>
          ))}
        </div>

        <div className="dg-donate">
          <MkCrest c={club} size={42} />
          <div className="body"><div className="t">En andel av kjøpet går til klubben</div><div className="s">{club.club} · {club.team}</div></div>
        </div>

        <div className="co-card">
          <div className="co-label">Leveringsmåte</div>
          <div className={"co-seg co-seg--anim " + (mode === "levering" ? "on-0" : "on-1")} style={{ marginBottom: 14 }}>
            <button aria-selected={mode === "levering"} onClick={() => setMode("levering")}><Icon name="truck" size={16} />Levering</button>
            <button aria-selected={mode === "henting"} onClick={() => setMode("henting")}><Icon name="store" size={16} />Henting</button>
          </div>
          <div className="co-swap" key={mode === "levering" ? "lev:" + addrSel : "hent"}>
            {mode === "levering"
              ? (curAddr
                ? <React.Fragment>
                  <div className="co-row"><div className="ic"><Icon name="pin" size={18} /></div><div className="body"><div className="t">{curAddr.line.split(",")[0]}</div><div className="s">{curAddr.line.split(",").slice(1).join(",").trim() || "Bergen"}</div></div><button className="edit" onClick={() => setAddrOpen(true)} style={{ appearance: "none", border: 0, background: "none", font: "inherit", cursor: "pointer" }}>Endre</button></div>
                  <div className="co-when"><span className="ic"><Icon name="truck" size={14} /></span><span>Leveres <b>{club.delivery}</b></span></div>
                </React.Fragment>
                : <React.Fragment>
                  <div className="co-noaddr">
                    <span className="ic"><Icon name="pin" size={17} /></span>
                    <div className="tx"><div className="t">Legg til en leveringsadresse</div><div className="s">Du må registrere en adresse før du kan bestille med levering. Velg <b>Henting</b> hvis du vil hente selv.</div></div>
                  </div>
                  <button className="co-addaddr" onClick={() => setAddrOpen(true)}><Icon name="plus" size={17} strokeWidth={2.6} />Legg til adresse</button>
                </React.Fragment>)
              : <React.Fragment>
                  <div className="co-row"><div className="ic"><Icon name="store" size={18} /></div><div className="body"><div className="t">Hentes hos {club.club}</div><div className="s">{club.pickup}</div></div></div>
                  <div className="co-when"><span className="ic"><Icon name="clock" size={14} /></span><span>Kan hentes <b>{club.delivery}</b> · {club.pickupTime || "kl. 15:00–19:00"}</span></div>
                </React.Fragment>}
          </div>
        </div>

        <div className="co-card">
          <div className="co-label">Betaling</div>
          <div className="co-row"><div className="ic dg-vipps-ic"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></div><div className="body"><div className="t">Vipps</div><div className="s">•••• 4421</div></div><span className="edit">Endre</span></div>
        </div>

        <div className="co-card co-totals">
          <div className="ln"><span>Delsum</span><span>{mkNok(cartTotal)} NOK</span></div>
          <div className="ln"><span>Levering</span><span>{delivery ? delivery + " NOK" : "Gratis"}</span></div>
          <div className="ln grand"><span>Totalt</span><span>{mkNok(cartTotal + delivery)} NOK</span></div>
        </div>

        <PointsEarn points={dgCartPoints(cart)}
          title="Du tjener poeng på denne bestillingen"
          sub="Poengene legges til når betalingen er bekreftet" />
      </div>
      <div className="co-foot">
        {noAccount
          ? <button className="ae-btn ae-btn--primary" style={{ width: "100%", justifyContent: "center" }} onClick={onCreateAccount}><Icon name="user" size={17} />Opprett konto for å fullføre bestilling</button>
          : needsAddr
          ? <button className="ae-btn ae-btn--primary" style={{ width: "100%" }} onClick={() => setAddrOpen(true)}><Icon name="pin" size={17} />Legg til adresse for å bestille</button>
          : <SwipeButton variant="purple" label="Sveip for å betale" amount={mkNok(cartTotal + delivery) + " kr"} doneLabel="Betaler…" onComplete={onPlace} />}
      </div>
      <div className="ae-home-indicator"></div>
      {typeof AddressSheet !== "undefined" && <AddressSheet open={addrOpen} addrs={addrs} sel={addrSel} onSelect={setAddrSel} onAdd={(a) => { setAddrs((prev) => [...prev, a]); setAddrSel(a.id); }} onDelete={(id) => { setAddrs((prev) => { const next = prev.filter((a) => a.id !== id); if (id === addrSel && next.length) setAddrSel(next[0].id); return next; }); }} onClose={() => setAddrOpen(false)} />}
    </React.Fragment>
  );
}

/* ============ SCREEN — confirmation (cart) ============ */
function MatkassePlaced({ cart, onHome }) {
  const club = cart.length ? cart[0].campaign : MK_CAMPAIGNS[0];
  const count = cart.reduce((s, it) => s + it.qty, 0);
  const teamObj = { name: club.club + " · " + club.team, logo: club.logo, crest: club.crestColor || club.accent, init: club.init };
  const [shareOpen, setShareOpen] = React.useState(false);
  React.useEffect(() => { dgHaptic("big"); }, []);
  return (
    <div className="dg-placed" style={{ justifyContent: "flex-start", paddingTop: 46, paddingBottom: 30, overflowY: "auto" }}>
      <Confetti />
      <div className="burst"><Icon name="check" size={44} strokeWidth={2.6} /></div>
      <h2>Takk for støtten!</h2>
      <p>{count} {count === 1 ? "matkasse" : "matkasser"} er bestilt.</p>
      <div className="dg-pts-placed"><PointsReward points={dgCartPoints(cart)} reason="Kjøp i kampanje" /></div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, background: "#fff", borderRadius: 14, padding: "12px 16px", boxShadow: "0 1px 2px rgba(45,27,91,.06)" }}>
        <MkCrest c={club} size={40} />
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ae-midnight)" }}>{club.club} · {club.team}</div>
          <div style={{ fontSize: 12, color: "var(--ae-success)", fontWeight: 700, marginTop: 2 }}>En andel av kjøpet går til klubben ❤️</div>
        </div>
      </div>
      <div className="dg-ctx-pill" style={{ marginTop: 14 }}><Icon name="truck" size={12} />Levering {club.delivery}</div>
      <div className="mk-ordsum">
        <div className="mk-ordsum-hd"><Icon name="receipt" size={14} />Ordresammendrag</div>
        {cart.map((it) => (
          <div className="mk-ordsum-row" key={it.key}>
            <span className="q">{it.qty}×</span>
            <span className="nm">{it.box.nm}</span>
            <span className="pr">{mkNok(it.box.price * it.qty)} kr</span>
          </div>
        ))}
        <div className="mk-ordsum-row total"><span className="nm">Totalt</span><span className="pr">{mkNok(cart.reduce((s, it) => s + it.box.price * it.qty, 0))} kr</span></div>
      </div>
      <div style={{ marginTop: 14, maxWidth: 270, fontSize: 12.5, lineHeight: 1.5, color: "var(--ae-gray-500)", fontWeight: 600, textAlign: "center", textWrap: "pretty" }}><Icon name="receipt" size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />Ordrebekreftelse og detaljer er sendt til <b style={{ color: "var(--ae-midnight)", fontWeight: 800, whiteSpace: "nowrap" }}>didrik@gmail.com</b></div>
      <div style={{ width: "100%", maxWidth: 290, marginTop: 22 }}>
        <ShareCard team={teamObj} message={"Jeg støtter nettopp " + club.team + " 💜"} />
      </div>
      <button className="ae-btn ae-btn--secondary dg-sharebtn" style={{ marginTop: 22, maxWidth: 290, justifyContent: "center", gap: 8 }} onClick={() => setShareOpen(true)}><Icon name="share" size={17} />Del støtten din<span className="dg-share-reward">+20 poeng</span></button>
      <button className="ae-btn ae-btn--primary" style={{ marginTop: 12, maxWidth: 290, whiteSpace: "nowrap" }} onClick={onHome}><Icon name="home" size={18} />Tilbake til hjem</button>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} team={teamObj} message={"Jeg støtter nettopp " + club.team + " 💜"} points={20} />
    </div>
  );
}

Object.assign(window, { MK_CAMPAIGNS, MkCrest, MkCampCard, MatkasseList, MatkasseCampaign, MatkasseProduct, MatkasseCheckout, MatkassePlaced });
