/* Ærend Dugnad website — shared data + small components.
   Self-contained (own icon set) so the site doesn't depend on the app kit. */

/* ---- Icon set (Lucide-style, 1.9px rounded) ---- */
const W_PATHS = {
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
  heart: '<path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2 5 5.2 5c2 0 3.3 1.1 4.3 2.4l1.5 2 1.5-2C13.5 6.1 14.8 5 16.8 5 20 5 21.6 8.4 22 11.7 19.5 16.4 12 21 12 21z"/>',
  truck: '<path d="M3 16V6a1 1 0 0 1 1-1h10v11"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 2.5v4M16 2.5v4"/>',
  store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  pin: '<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevR: '<path d="M9 6l6 6-6 6"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2A3.2 3.2 0 0 1 16 11M21 20c0-2.6-1.6-4.6-4-5.2"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  phone: '<path d="M5 4h4l1.5 5-2 1.5a11 11 0 0 0 5 5l1.5-2 5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.8 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  gift: '<path d="M4 11h16v9H4z"/><path d="M2 7h20v4H2z"/><path d="M12 7v13"/><path d="M12 7S10.5 3 8 4s.5 3 4 3M12 7s1.5-4 4-3-.5 3-4 3"/>',
  mega: '<path d="M3 11v2a1 1 0 0 0 1 1h2l9 5V5L6 10H4a1 1 0 0 0-1 1z"/><path d="M18 8a5 5 0 0 1 0 8"/>',
  download: '<path d="M12 3v12M7 11l5 4 5-4"/><path d="M5 20h14"/>',
  apple: '<path d="M16 13c0-2 1.6-3 1.7-3.1a3.9 3.9 0 0 0-3-1.6c-1.3-.1-2.5.7-3.1.7s-1.6-.7-2.6-.7A4 4 0 0 0 5.5 10c-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.2 2.6 2.1s1.4-.6 2.6-.6 1.5.6 2.6.6 1.8-1 2.5-2a9 9 0 0 0 1.1-2.3A3.8 3.8 0 0 1 16 13z"/><path d="M13.5 5.5A3.6 3.6 0 0 0 14.3 3a3.7 3.7 0 0 0-2.4 1.2 3.4 3.4 0 0 0-.8 2.4 3 3 0 0 0 2.4-1.1z"/>',
  play: '<path d="M5 3l16 9-16 9z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
  facebook: '<path d="M14 8h2V5h-2c-2 0-3.5 1.5-3.5 3.5V11H8v3h2.5v7h3v-7H16l.5-3h-3V8.5c0-.3.2-.5.5-.5z"/>',
  receipt: '<path d="M5 3v18l2-1.3 2 1.3 2-1.3 2 1.3 2-1.3 2 1.3V3l-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M8.5 8h7M8.5 12h7"/>',
  trash: '<path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/>',
  bag: '<path d="M6 8h12l-1 12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.2 11h10l2-8H6.5"/>',
  coins: '<ellipse cx="9" cy="6" rx="6" ry="2.5"/><path d="M3 6v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M9 13.5V17c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5c0-1.4-2.7-2.5-6-2.5"/>',
  spark2: '<path d="M12 3v18M3 12h18"/>',
  layers: '<path d="M12 3 3 8l9 5 9-5z"/><path d="M4 12l8 4.5L20 12"/><path d="M4 16l8 4.5L20 16"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  share: '<path d="M12 3v13"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  link: '<path d="M9.5 14.5l5-5"/><path d="M8 12l-2 2a3 3 0 0 0 4 4l2-2"/><path d="M16 12l2-2a3 3 0 0 0-4-4l-2 2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18"/><path d="M7 15h3"/>',
  bank: '<path d="M4 10h16M5 10l7-5 7 5M6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>',
};
function WIcon({ name, size = 22, fill = false, stroke = 2, className, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={style} dangerouslySetInnerHTML={{ __html: W_PATHS[name] || "" }} />
  );
}

/* ---- Logo ---- */
function WLogo({ onClick, foot }) {
  return (
    <div className="w-logo" onClick={onClick}>
      <img className="w-logo-mark" src="website/assets/reen-mark.svg" alt="Reen Dugnad" />
      <span className="w-logo-text">Reen Dugnad{foot ? "" : ""}</span>
    </div>
  );
}

/* ---- Campaign crest (logo image or initials badge) ---- */
function WCrest({ c, size = 56, cls = "" }) {
  if (c.logo) {
    return <span className={"w-camp-crest logo " + cls} style={{ width: size, height: size, backgroundImage: `url(${c.logo})` }}></span>;
  }
  return <span className={"w-camp-crest " + cls} style={{ width: size, height: size, background: c.crest, fontSize: Math.round(size * 0.34) }}>{c.init}</span>;
}

/* ---- Sædalen IL campaign data — sourced 1:1 from the app's MK_CAMPAIGNS
   (window.MK_CAMPAIGNS) so the website cards are IDENTICAL to the app.
   matkasse.jsx loads before this file. ---- */
const nok = (n) => n.toLocaleString("nb-NO");
const parseNok = (s) => typeof s === "number" ? s : (parseInt(String(s).replace(/\s/g, ""), 10) || 0);

const SAEDALEN_CLUB = { id: "saedalen", name: "Sædalen IL", short: "Sædalen", logo: "dugnad/assets/saedalen.png", area: "Sædalen, Bergen" };
/* The three live Sædalen campaigns, straight from the app data. */
const CAMPAIGNS = (window.MK_CAMPAIGNS || []).filter((c) => c.club === "Sædalen IL");
/* Aggregate club total across the campaigns (net to the club). */
const TOTAL_RAISED = CAMPAIGNS.reduce((s, c) => s + parseNok(c.raised), 0);
const TOTAL_FAMILIES = 84;   // families backing Sædalen's campaigns this season
const TOTAL_SEASON = 126500; // Sædalen IL collected with Ærend so far this year

/* ---- Clickable app-store badges (official-style) ---- */
function StoreBadges({ light }) {
  const Play = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#00C3FF" d="M3.6 2.3c-.3.2-.5.5-.5 1v17.4c0 .5.2.8.5 1l9.3-9.7z" />
      <path fill="#00E676" d="M3.6 2.3 15 8.6l2.6-2.7L5.8 1.6c-.9-.5-1.7-.3-2.2.7z" />
      <path fill="#FF3D00" d="M3.6 21.7 15 15.4l2.6 2.7-11.8 4.3c-.9.5-1.7.3-2.2-.7z" />
      <path fill="#FFC400" d="M17.6 5.9 15 8.6l-2.6 3.4 2.6 3.4 2.6 2.7 4.5-2.6c1-.6 1-2 0-2.6z" />
    </svg>
  );
  const wrap = { display: "flex", gap: 12, flexWrap: "wrap" };
  return (
    <div style={wrap}>
      <a className="w-storebadge" href="#" onClick={(e) => e.preventDefault()} aria-label="Last ned på App Store">
        <WIcon name="apple" size={22} fill />
        <span><span className="sub">Last ned på</span><span className="main">App Store</span></span>
      </a>
      <a className="w-storebadge" href="#" onClick={(e) => e.preventDefault()} aria-label="Få den på Google Play">
        <Play />
        <span><span className="sub">FÅ DEN PÅ</span><span className="main">Google Play</span></span>
      </a>
    </div>
  );
}

Object.assign(window, { WIcon, WLogo, WCrest, CAMPAIGNS, SAEDALEN_CLUB, TOTAL_RAISED, TOTAL_FAMILIES, TOTAL_SEASON, parseNok, nok, StoreBadges });

/* ---- Club brand themes ----
   After a club is chosen, the whole site re-skins to that club's logo +
   palette by overriding the brand tokens on a wrapper element. Each entry
   maps the brand purple ramp / lavender / midnight to the club's colors.
   Før en klubb er valgt (velgeren, samtykke, splash) brukes Reen-paletten —
   korall på marineblå. Så snart en klubb er valgt overtar klubbens egne
   farger og logo; det er kjernen i Reen-konseptet. */
const WCLUB_DEFAULT = {
  id: "reen", name: "Reen Dugnad", logo: "website/assets/reen-mark.svg", aerend: true,
  vars: {
    "--ae-midnight": "#213D61",
    "--ae-ink": "#14273F",
    "--ae-purple-700": "#C94F41",
    "--ae-purple-600": "#E86657",
    "--ae-purple-500": "#F08D80",
    "--ae-purple-400": "#F5B8AF",
    "--ae-purple-100": "#F2E7DF",
    "--ae-lavender": "#FAF6F1",
    "--ae-shiny-purple": "linear-gradient(150deg,#F08D80 0%,#E86657 55%,#C94F41 100%)",
    "--ae-shadow-button": "0 1px 2px rgba(94,42,34,.10), 0 6px 18px -8px rgba(232,102,87,.5)",
    "--ae-shiny-shadow-purple": "0 1px 1px rgba(255,255,255,.45) inset, 0 2px 6px rgba(94,42,34,.4)",
  },
};
const WCLUB_THEMES = {
  saedalen: {
    id: "saedalen", name: "Sædalen IL", logo: "dugnad/assets/saedalen.png", dataClub: "Sædalen IL", accent: "#1E4377",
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
    },
  },
  fana: {
    id: "fana", name: "Fana IL", logo: "dugnad/assets/fana-fotball.png", dataClub: "Fana Fotball", accent: "#ED1C24",
    /* Samme fordeling som appen (dugnad/club-theme.js): Fana er rød OG blå, og
       rødt på alle flater OG all tekst leste som en advarsel gjennom hele
       siden. Blått bærer tekst, flater og navigasjon; rødt er reservert for
       handling — primærknappene (--ae-shiny-purple) og aksentene.

       600 og 700 er nabotoner i SAMME kulør, siden en rekke regler blander dem
       i én gradient. Ulik kulør ga en rød-til-blå-smørje gjennom magenta. */
    vars: {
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
      /* Navigasjonen er rød — Fanas primærfarge, og det som gjør klubben
         gjenkjennelig i toppen. Resten av flatene er blå, så rødt holder seg
         til headeren og handlingene. */
      "--nav-bg": "#ED1C24",
      "--nav-fg": "#ffffff",
      "--nav-link": "rgba(255,255,255,0.92)",
      "--nav-link-hover-bg": "rgba(255,255,255,0.16)",
      "--nav-border": "rgba(0,0,0,0.10)",
      "--nav-pill-bg": "rgba(255,255,255,0.18)",
      "--nav-pill-fg": "#ffffff",
      "--nav-pill-hover-bg": "rgba(255,255,255,0.30)",
      "--nav-pill-hover-fg": "#ffffff",
      "--nav-cta-bg": "#ffffff",
      "--nav-cta-fg": "#C0141B",
    },
  },
};
Object.assign(window, { WCLUB_THEMES, WCLUB_DEFAULT });

/* Build a canonical site-club from a picker-club entry, merging in its theme. */
function wBuildClub(c) {
  const theme = WCLUB_THEMES[c.id] || {};
  return {
    id: c.id,
    name: c.name,
    short: (c.name || "").split(" ")[0],
    logo: c.logo || theme.logo || null,
    init: c.init || null,
    area: c.area || null,
    dataClub: theme.dataClub || c.name,
    accent: theme.accent || c.crest || "var(--ae-purple-600)",
    vars: theme.vars || {},
  };
}

/* The campaigns for a club: its own MK_CAMPAIGNS rebranded to its identity,
   or — if the club has no data yet — the Sædalen template rebranded to it,
   so every club shows correct name + logo + colors on its cards. */
function wClubCampaigns(club) {
  const all = window.MK_CAMPAIGNS || [];
  const own = all.filter((c) => c.club === club.dataClub);
  const src = own.length ? own : all.filter((c) => c.club === "Sædalen IL");
  return src.map((c, i) => ({
    ...c,
    id: club.id + "-" + (c.id || i),
    club: club.name,
    clubUpper: (club.name || "").toUpperCase(),
    short: club.short,
    logo: club.logo || null,
    init: club.logo ? null : (club.init || (club.name || "?").slice(0, 1)),
    crestColor: club.accent,
    accent: club.accent,
  }));
}

const WCLUB_DEFAULT_CLUB = wBuildClub({ id: "saedalen", name: "Sædalen IL", logo: "dugnad/assets/saedalen.png", area: "Sædalen, Bergen" });
Object.assign(window, { wBuildClub, wClubCampaigns, WCLUB_DEFAULT_CLUB });
