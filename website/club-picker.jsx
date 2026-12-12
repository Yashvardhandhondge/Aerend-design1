/* Ærend Dugnad — "Velg din klubb" club picker.
   Public entry on reendugnad.no: pick a club, then see its active matkasser.
   Uses the website icon set (WIcon) + brand tokens. NO/EN aware, live search. */

/* ---- Clubs (representative Bergen-area dugnad clubs).
   Sædalen + Fana use their real crests; the rest use a brand-harmonious
   monogram badge (same L/C in oklch, hue varied) so the list reads as one set. */
const CP_CLUBS = [
  { id: "saedalen",      name: "Sædalen IL",       area: "Sædalen, Bergen",       logo: "dugnad/assets/saedalen.png",      boxes: 3, teams: 6, raised: 126500 },
  { id: "fana",          name: "Fana IL",          area: "Fana, Bergen",          logo: "dugnad/assets/fana-fotball.png",  boxes: 2, teams: 5, raised: 98200 },
  { id: "fyllingsdalen", name: "FK Fyllingsdalen", area: "Fyllingsdalen, Bergen", init: "FF", crest: "oklch(0.52 0.13 280)", boxes: 4, teams: 8, raised: 154800 },
  { id: "loddefjord",    name: "Loddefjord IL",    area: "Loddefjord, Bergen",    init: "LI", crest: "oklch(0.55 0.12 235)", boxes: 1, teams: 3, raised: 42300 },
  { id: "nymark",        name: "Nymark IL",        area: "Nymark, Bergen",        init: "NY", crest: "oklch(0.56 0.11 165)", boxes: 2, teams: 4, raised: 73900 },
  { id: "gneist",        name: "Gneist IL",        area: "Nesttun, Bergen",       init: "GN", crest: "oklch(0.52 0.14 320)", boxes: 3, teams: 7, raised: 111400 },
  { id: "bjarg",         name: "Bjarg IL",         area: "Landås, Bergen",        init: "BJ", crest: "oklch(0.56 0.12 40)",  boxes: 1, teams: 2, raised: 38600 },
  { id: "varegg",        name: "Varegg Fotball",   area: "Fjellsiden, Bergen",    init: "VF", crest: "oklch(0.55 0.12 145)", boxes: 2, teams: 4, raised: 67500 },
];

const CP_NOK = (n) => n.toLocaleString("nb-NO");

const CP_I18N = {
  no: {
    eyebrow: "Reen Dugnad · reendugnad.no",
    h1: "Velg din klubb",
    lead: "Hvilket lag vil du støtte? Velg klubben din for å se aktive kampanjer.",
    search: "Søk etter klubb eller område…",
    count: (n) => `${n} ${n === 1 ? "klubb" : "klubber"} med aktiv dugnad`,
    boxes: (n) => `${n} ${n === 1 ? "kampanje" : "kampanjer"}`,
    teams: (n) => `${n} aktive lag`,
    raised: (s) => `${s} kr i år`,
    emptyH: "Fant ingen klubber",
    emptyP: "Ingen klubber matchet søket. Prøv et annet navn eller område.",
    clear: "Nullstill søk",
    helpB: "Finner du ikke laget ditt?",
    helpS: "Vi legger til nye klubber fortløpende. Tips oss, så hjelper vi laget i gang med en dugnad.",
    helpBtn: "Start en dugnad",
    terms: "Kjøpsvilkår", privacy: "Personvernerklæring", tag: "levering med sjel",
    form: {
      title: "Start en dugnad",
      sub: "Fortell oss litt om laget, så tar vi kontakt og hjelper dere i gang.",
      club: "Klubb / lag", clubPh: "F.eks. Sædalen IL G14",
      name: "Ditt navn", namePh: "Fornavn Etternavn",
      email: "E-post", emailPh: "deg@epost.no",
      phone: "Telefon", phonePh: "+47 …", phoneOpt: "valgfritt",
      msg: "Melding", msgPh: "Hvor mange er dere, og når vil dere starte?",
      send: "Send forespørsel", cancel: "Avbryt",
      okTitle: "Takk! Forespørselen er klar",
      okBody: "E-postprogrammet ditt åpnes med forespørselen ferdig utfylt. Send den, så hører dere fra oss innen kort tid.",
      okClose: "Lukk",
      mailSubject: (club) => `Ny dugnad-forespørsel${club ? " – " + club : ""}`,
    },
  },
  en: {
    eyebrow: "Reen Dugnad · reendugnad.no",
    h1: "Choose your club",
    lead: "Which team do you want to support? Pick your club to see its active campaigns.",
    search: "Search for a club or area…",
    count: (n) => `${n} ${n === 1 ? "club" : "clubs"} fundraising now`,
    boxes: (n) => `${n} ${n === 1 ? "campaign" : "campaigns"}`,
    teams: (n) => `${n} active teams`,
    raised: (s) => `kr ${s} this yr`,
    emptyH: "No clubs found",
    emptyP: "No clubs matched your search. Try another name or area.",
    clear: "Clear search",
    helpB: "Can't find your team?",
    helpS: "We add new clubs all the time. Tip us off and we'll help your team get a fundraiser going.",
    helpBtn: "Start a fundraiser",
    terms: "Terms", privacy: "Privacy policy", tag: "delivery with soul",
    form: {
      title: "Start a fundraiser",
      sub: "Tell us a bit about your team and we'll get in touch to help you get going.",
      club: "Club / team", clubPh: "e.g. Sædalen IL U14",
      name: "Your name", namePh: "First Last",
      email: "Email", emailPh: "you@email.com",
      phone: "Phone", phonePh: "+47 …", phoneOpt: "optional",
      msg: "Message", msgPh: "How many are you, and when do you want to start?",
      send: "Send request", cancel: "Cancel",
      okTitle: "Thanks! Your request is ready",
      okBody: "Your email app will open with the request pre-filled. Send it and we'll be in touch shortly.",
      okClose: "Close",
      mailSubject: (club) => `New fundraiser request${club ? " – " + club : ""}`,
    },
  },
};

/* curated accent themes — Reen-korall er standard på klubbvelgeren, som er
   Reens egen flate. Klubbenes egne farger overtar først etter valg. */
const CP_ACCENTS = {
  "#e86657":         { c6: "#E86657", c7: "#C94F41", c1: "#F2E7DF", sh: "linear-gradient(150deg,#F08D80 0%,#E86657 55%,#C94F41 100%)" },
  "rgb(127,95,196)": { c6: "rgb(127,95,196)", c7: "rgb(107,79,168)", c1: "rgb(232,222,245)", sh: "linear-gradient(150deg,#a98fe0 0%,#7f5fc4 55%,#6b4fa8 100%)" },
  "#5b5fd6":         { c6: "#5b5fd6", c7: "#4a4eb8", c1: "#e3e3f8", sh: "linear-gradient(150deg,#9396e6 0%,#5b5fd6 55%,#4a4eb8 100%)" },
  "#1f9c8a":         { c6: "#1f9c8a", c7: "#177e70", c1: "#d8efeb", sh: "linear-gradient(150deg,#5cc4b6 0%,#1f9c8a 55%,#177e70 100%)" },
  "#a23e8c":         { c6: "#a23e8c", c7: "#853274", c1: "#f4def0", sh: "linear-gradient(150deg,#cf7ec0 0%,#a23e8c 55%,#853274 100%)" },
};

function CPCrest({ c }) {
  if (c.logo) return <span className="cp-crest logo" style={{ backgroundImage: `url(${c.logo})` }}></span>;
  return <span className="cp-crest" style={{ background: c.crest }}>{c.init}</span>;
}

function CPCard({ c, t, showRaised, onPick }) {
  return (
    <button className="cp-card" type="button" aria-label={c.name} onClick={() => onPick && onPick(c)}>
      <CPCrest c={c} />
      <div className="cp-info">
        <div className="cp-name">{c.name}</div>
        <div className="cp-loc"><WIcon name="pin" size={14} />{c.area}</div>
        <div className="cp-meta">
          <span className="cp-boxes"><WIcon name="box" size={13} />{t.boxes(c.boxes)}</span>
          {showRaised && <span className="cp-raised"><WIcon name="users" size={13} />{t.teams(c.teams)}</span>}
        </div>
      </div>
      <span className="cp-chev"><WIcon name="chevR" size={18} stroke={2.4} /></span>
    </button>
  );
}

const CP_CONTACT_EMAIL = "ailogisticsas@gmail.com";

function CPContactModal({ t, onClose }) {
  const f = t.form;
  const [v, setV] = React.useState({ club: "", name: "", email: "", phone: "", msg: "" });
  const [sent, setSent] = React.useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  React.useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    const body =
      `${f.club}: ${v.club}\n` +
      `${f.name}: ${v.name}\n` +
      `${f.email}: ${v.email}\n` +
      `${f.phone}: ${v.phone || "–"}\n\n` +
      `${f.msg}:\n${v.msg}\n`;
    const href =
      `mailto:${CP_CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(f.mailSubject(v.club))}` +
      `&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setSent(true);
  };

  return (
    <div className="cp-modal" role="dialog" aria-modal="true" aria-label={f.title} onMouseDown={onClose}>
      <div className="cp-modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <button className="cp-modal-x" type="button" onClick={onClose} aria-label={f.cancel}>
          <WIcon name="x" size={18} stroke={2.4} />
        </button>

        {sent ? (
          <div className="cp-modal-ok">
            <span className="ic"><WIcon name="heart" size={28} fill /></span>
            <h3>{f.okTitle}</h3>
            <p>{f.okBody}</p>
            <button className="cp-modal-send" type="button" onClick={onClose}>{f.okClose}</button>
          </div>
        ) : (
          <form className="cp-form" onSubmit={submit}>
            <div className="cp-modal-head">
              <span className="ic"><WIcon name="mega" size={22} /></span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.sub}</p>
              </div>
            </div>

            <label className="cp-field">
              <span>{f.club}</span>
              <input type="text" required value={v.club} onChange={set("club")} placeholder={f.clubPh} />
            </label>
            <div className="cp-field-row">
              <label className="cp-field">
                <span>{f.name}</span>
                <input type="text" required value={v.name} onChange={set("name")} placeholder={f.namePh} />
              </label>
              <label className="cp-field">
                <span>{f.email}</span>
                <input type="email" required value={v.email} onChange={set("email")} placeholder={f.emailPh} />
              </label>
            </div>
            <label className="cp-field">
              <span>{f.phone} <i>{f.phoneOpt}</i></span>
              <input type="tel" value={v.phone} onChange={set("phone")} placeholder={f.phonePh} />
            </label>
            <label className="cp-field">
              <span>{f.msg}</span>
              <textarea required rows={3} value={v.msg} onChange={set("msg")} placeholder={f.msgPh}></textarea>
            </label>

            <div className="cp-modal-actions">
              <button className="cp-modal-cancel" type="button" onClick={onClose}>{f.cancel}</button>
              <button className="cp-modal-send" type="submit"><WIcon name="heart" size={15} fill />{f.send}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function ClubPicker({ onPick }) {
  const [tw, setTweak] = useTweaks(CP_TWEAKS);
  const [lang, setLang] = React.useState("no");
  const [q, setQ] = React.useState("");
  const [contact, setContact] = React.useState(false);
  const t = CP_I18N[lang];

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const query = norm(q.trim());
  const list = query
    ? CP_CLUBS.filter((c) => norm(c.name).includes(query) || norm(c.area).includes(query))
    : CP_CLUBS;

  const accent = CP_ACCENTS[tw.accent] || CP_ACCENTS["#e86657"];
  const accentVars = {
    "--ae-purple-600": accent.c6,
    "--ae-purple-700": accent.c7,
    "--ae-purple-100": accent.c1,
    "--ae-shiny-purple": accent.sh,
  };
  const single = tw.layout === "list";

  return (
    <div className="cp-body" style={accentVars}>
      <div className="cp-accent"></div>

      <nav className="cp-nav">
        <div className="cp-nav-in">
          <div className="cp-logo">
            <img className="cp-logo-reen" src="website/assets/reen/mark-coral.svg" alt="Reen" />
            <span className="cp-logo-txt">
              <span className="nm">Reen Dugnad</span>
              <span className="by">utviklet av <strong>Ærend</strong></span>
            </span>
          </div>
          <div className="cp-lang" role="tablist" aria-label="Språk / Language">
            <button role="tab" aria-selected={lang === "no"} onClick={() => setLang("no")}>NO</button>
            <button role="tab" aria-selected={lang === "en"} onClick={() => setLang("en")}>EN</button>
          </div>
        </div>
      </nav>

      <main className="cp-hero">
        <div className="cp-wrap">
          <div className="cp-head">
            <span className="cp-eyebrow"><WIcon name="heart" size={13} fill />{t.eyebrow}</span>
            <h1 className="cp-h1">{t.h1}</h1>
            <p className="cp-lead">{t.lead}</p>
          </div>

          <div className="cp-search">
            <span className="cp-search-ic"><WIcon name="search" size={20} /></span>
            <input className="cp-search-input" type="search" value={q} placeholder={t.search}
              onChange={(e) => setQ(e.target.value)} aria-label={t.search} />
            {q && <button className="cp-search-clear" onClick={() => setQ("")} aria-label={t.clear}><WIcon name="x" size={16} stroke={2.4} /></button>}
          </div>

          <p className="cp-count"><b>{list.length}</b>&nbsp;{t.count(list.length).replace(/^\d+\s/, "")}</p>

          <div className={"cp-list" + (single ? " single" : "")}>
            {list.length === 0 ? (
              <div className="cp-empty">
                <span className="ic"><WIcon name="search" size={26} /></span>
                <h3>{t.emptyH}</h3>
                <p>{t.emptyP}</p>
              </div>
            ) : list.map((c) => <CPCard key={c.id} c={c} t={t} showRaised={tw.showRaised} onPick={onPick} />)}
          </div>

          <div className="cp-help">
            <span className="ic"><WIcon name="mega" size={22} /></span>
            <div className="tx">
              <b>{t.helpB}</b>
              <span>{t.helpS}</span>
            </div>
            <button className="cp-help-btn" onClick={() => setContact(true)}><WIcon name="heart" size={15} fill />{t.helpBtn}</button>
          </div>

          <footer className="cp-foot">
            <div className="cp-foot-links">
              <a>{t.terms}</a><span className="sep">·</span><a>{t.privacy}</a>
            </div>
            <div className="cp-foot-site">reendugnad.no</div>
            <div className="cp-foot-copy">© 2026 Reen Dugnad — et konsept av Ærend · {t.tag}</div>
          </footer>
        </div>
      </main>

      <TweaksPanel>
        <TweakSection label={lang === "no" ? "Oppsett" : "Layout"} />
        <TweakRadio label={lang === "no" ? "Visning" : "Cards"} value={tw.layout}
          options={["grid", "list"]} onChange={(v) => setTweak("layout", v)} />
        <TweakToggle label={lang === "no" ? "Vis aktive lag" : "Show active teams"} value={tw.showRaised}
          onChange={(v) => setTweak("showRaised", v)} />
        <TweakSection label={lang === "no" ? "Farge" : "Accent"} />
        <TweakColor label={lang === "no" ? "Aksent" : "Accent"} value={tw.accent}
          options={Object.keys(CP_ACCENTS)} onChange={(v) => setTweak("accent", v)} />
      </TweaksPanel>

      {contact && <CPContactModal t={t} onClose={() => setContact(false)} />}
    </div>
  );
}

const CP_TWEAKS = /*EDITMODE-BEGIN*/{
  "layout": "grid",
  "showRaised": true,
  "accent": "#e86657"
}/*EDITMODE-END*/;

Object.assign(window, { ClubPicker, CP_CLUBS, CP_I18N });
