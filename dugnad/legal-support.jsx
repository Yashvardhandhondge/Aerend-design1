/* Ærend Dugnad — juridiske dokumenter, varsler, hjelp & støtte, meldinger.
   Speiler repo: account/terms_statement.dart (TermsOfService + AvaibilityStatement),
   notifications/, helpAndSupport/ (m/ Ai Logistics-kontaktkort), chatHistory/. */

/* ---- Dokumenttekster (fra repoets terms_statement.dart, oversatt) ---- */
const DG_LEGAL_DOCS = {
  terms: {
    title: "Vilkår for bruk",
    updated: "Oppdatert 2. april 2026",
    blocks: [
      { h: "Velkommen til Ærend!", p: "Disse vilkårene beskriver reglene for bruk av Ærends app og leveringstjenester." },
      { p: "Ved å bruke appen godtar du disse vilkårene. Er du uenig i noe av det som står her, skal du ikke bruke Ærend." },
      { h: "Lisens", p: "Med mindre annet er oppgitt eier Ærend og våre lisensgivere alle immaterielle rettigheter til innholdet i appen. Du kan bruke innholdet til eget personlig bruk, innenfor rammene av disse vilkårene." },
      { h: "Du kan ikke", list: ["Publisere Ærends innhold på nytt", "Selge, leie ut eller viderelisensiere innholdet", "Kopiere eller duplisere innholdet", "Distribuere innholdet videre"] },
      { h: "Innhold fra brukere", p: "Deler av appen lar brukere legge ut meninger og informasjon. Ærend forhåndsgodkjenner ikke slikt innhold, og det gjenspeiler ikke Ærends syn." },
      { h: "Dugnad og klubbandel", p: "Andelen som går til klubben trekkes fra butikkens margin — du betaler aldri mer for å støtte laget ditt." },
    ],
  },
  avail: {
    title: "Tilgjengelighetserklæring",
    updated: "Oppdatert 2. april 2026",
    blocks: [
      { p: "Ærend jobber for at tjenestene våre skal være tilgjengelige til enhver tid. Selv om vi tilstreber uavbrutt drift, kan det oppstå nedetid ved vedlikehold, oppdateringer eller uforutsette tekniske feil." },
      { p: "Vi retter feil så raskt vi kan og gjenoppretter full funksjonalitet umiddelbart. Teamet vårt jobber for å minimere avbrudd, slik at du kan stole på Ærend." },
      { p: "Får du problemer med å bruke tjenesten, ta kontakt med kundestøtte. Din opplevelse er vår prioritet, og vi setter pris på tålmodigheten din." },
      { h: "Universell utforming", p: "Appen er utformet etter WCAG 2.1 nivå AA. Har du forslag til forbedringer, hører vi gjerne fra deg." },
    ],
  },
  privacy: {
    title: "Personvern",
    updated: "Oppdatert 2. april 2026",
    blocks: [
      { h: "Hva vi lagrer", p: "Navn, telefonnummer, e-post og leveringsadresse — det vi trenger for å levere bestillingen din og gi klubben din andelen." },
      { h: "Hva vi aldri gjør", p: "Vi selger aldri dataene dine. Klubben ser aldri hva du har kjøpt — bare den samlede summen laget har fått." },
      { h: "Synlighet på tabellene", p: "Du velger selv om navnet ditt vises på lagtabellene. Du kan bruke visningsnavn eller være helt anonym." },
      { h: "Dine rettigheter", p: "Du kan når som helst be om innsyn i, retting av eller sletting av dataene dine fra Min konto." },
    ],
  },
};

/* ============ DOKUMENTLESER ============ */
function LegalDocScreen({ doc, onBack, nav }) {
  const d = DG_LEGAL_DOCS[doc] || DG_LEGAL_DOCS.terms;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1, fontSize: 20 }}>{d.title}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dgl-upd"><Icon name="clock" size={13} />{d.updated}</div>
        <div className="dgl-doc">
          {d.blocks.map((b, i) => (
            <div className="blk" key={i}>
              {b.h && <h3>{b.h}</h3>}
              {b.p && <p>{b.p}</p>}
              {b.list && <ul>{b.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            </div>
          ))}
        </div>
        <div className="dg-info">
          <span className="ic"><Icon name="info" size={17} /></span>
          <p>Spørsmål? Ta kontakt på <b>ailogisticsas@gmail.com</b></p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ VARSLER ============ */
/* Fire kategorier. Varsler er sitt eget visuelle uttrykk — ingen metallnivåer
   eller poengbrikker fra STØ-kortet drar inn hit; kategorifargen er alt. */
const DG_NOTIF_CATS = [
  { id: "poeng",    label: "Poeng",     full: "Poeng og STØ",           tone: "purple", icon: "star",  desc: "Poeng du tjener, nye nivåer, merker du låser opp og sesongoppsummeringen." },
  { id: "kampanje", label: "Kampanjer", full: "Kampanjer og produkter", tone: "green",  icon: "box",   desc: "Nye kampanjer fra laget ditt og nye matkasser i klubben." },
  { id: "sosial",   label: "Sosialt",   full: "Sosialt",                tone: "amber",  icon: "share", desc: "Verving, venner som blir medlem og bevegelse på topplista." },
  { id: "system",   label: "System",    full: "System",                 tone: "slate",  icon: "info",  desc: "Ukens oppdrag og generelle beskjeder fra Ærend." },
];
const notifCat = (id) => DG_NOTIF_CATS.find((c) => c.id === id) || DG_NOTIF_CATS[3];

/* go = skjermen varselet dyplenker til i appen. */
const DG_NOTIFS = [
  { id: "n1", cat: "poeng",    ic: "star",   t: "Du fikk +20 poeng",             s: "Takk for kjøpet i klubbutikken", when: "2 t siden",   day: "I dag",     unread: true,  go: "mypoints" },
  { id: "n2", cat: "sosial",   ic: "share",  t: "Vervingen din er fullført",     s: "Mathias ble medlem — du fikk 100 poeng", when: "4 t siden", day: "I dag", unread: true, go: "referral" },
  { id: "n3", cat: "kampanje", ic: "box",    t: "Ny kampanje fra laget ditt",    s: "Gutter 16–17 har lagt ut Sommerens Grillkasse", when: "i dag 09:14", day: "I dag", unread: true, go: "matkasser" },
  { id: "n4", cat: "poeng",    ic: "shield", t: "Du nådde Gull",                 s: "Nytt nivå på STØ-kortet ditt", when: "i går 19:02", day: "I går",   unread: false, go: "playercard" },
  { id: "n5", cat: "system",   ic: "zap",    t: "Nye oppdrag denne uken",        s: "Tre nye oppdrag gir deg poeng fram til søndag", when: "i går 08:00", day: "I går", unread: false, go: "missions" },
  { id: "n6", cat: "sosial",   ic: "trophy", t: "Noen gikk forbi deg på topplista", s: "Ingrid ligger nå 40 poeng foran deg", when: "i går", day: "I går", unread: false, go: "leaderboard" },
  { id: "n7", cat: "poeng",    ic: "sparkle", t: "Nytt merke låst opp",          s: "«Fast støttespiller» er lagt til i samlingen din", when: "2 dager siden", day: "Tidligere", unread: false, go: "mypoints" },
  { id: "n8", cat: "kampanje", ic: "tag",    t: "En ny matkasse er tilgjengelig", s: "Jens Eide har lagt ut Spekematkassen på nytt", when: "3 dager siden", day: "Tidligere", unread: false, go: "matkasser" },
  { id: "n9", cat: "sosial",   ic: "user",   t: "En venn ble medlem",            s: "Sondre støtter nå Gutter 16–17", when: "4 dager siden", day: "Tidligere", unread: false, go: "leaderboard" },
  { id: "n10", cat: "system",  ic: "info",   t: "Sesongen nærmer seg slutten",   s: "Poengene fryses 30. juni — se hvor laget ditt ligger an", when: "5 dager siden", day: "Tidligere", unread: false, go: "leaderboard" },
  { id: "n11", cat: "poeng",   ic: "flag",   t: "Sesongen er over — se kortet ditt", s: "Årets oppsummering er klar", when: "1 uke siden", day: "Tidligere", unread: false, go: "recap" },
];

const DG_NOTIF_PREFS = { poeng: true, kampanje: true, sosial: true, system: true };

/* items/onChange lar verten eie lesetilstanden, slik at ulest-merket på klokka
   kan oppdateres. prefs skrur kategorier av/på; avslåtte kategorier vises ikke
   i feeden og teller ikke mot ulest-merket. */
function NotificationsScreen({ onBack, toast, nav, items: itemsProp, onChange, onOpen, onSettings, prefs }) {
  const [own, setOwn] = React.useState(DG_NOTIFS);
  const [filter, setFilter] = React.useState("alle");
  const all = itemsProp || own;
  const setItems = (fn) => { const next = typeof fn === "function" ? fn(all) : fn; onChange ? onChange(next) : setOwn(next); };
  const on = (n) => !prefs || prefs[n.cat] !== false;
  const live = all.filter(on);
  const unread = live.filter((n) => n.unread).length;
  const shown = live.filter((n) => filter === "alle" || n.cat === filter);
  const open = (n) => {
    setItems((l) => l.map((x) => x.id === n.id ? { ...x, unread: false } : x));
    if (n.go && onOpen) onOpen(n);
  };
  /* Grupper i rekkefølgen de opptrer, så nyeste dag alltid ligger øverst. */
  const groups = [];
  shown.forEach((n) => {
    const g = groups[groups.length - 1];
    if (g && g.day === n.day) g.items.push(n); else groups.push({ day: n.day, items: [n] });
  });
  const off = DG_NOTIF_CATS.filter((c) => prefs && prefs[c.id] === false);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Varsler</h1>
        {onSettings
          ? <button className="ae-back" onClick={onSettings} aria-label="Varselinnstillinger"><Icon name="settings" size={17} /></button>
          : <span style={{ width: 38 }}></span>}
      </div>
      <div className="ae-body" style={{ padding: "0 0 120px" }}>
        <div className="scl-filter scroll dgn-filters" role="tablist" aria-label="Filtrer varsler">
          <button role="tab" aria-selected={filter === "alle"} className={filter === "alle" ? "on" : ""} onClick={() => setFilter("alle")}>
            Alle{unread > 0 && <span className="n">{unread}</span>}
          </button>
          {DG_NOTIF_CATS.map((c) => {
            const u = live.filter((n) => n.cat === c.id && n.unread).length;
            if (prefs && prefs[c.id] === false) return null;
            return (
              <button role="tab" aria-selected={filter === c.id} className={filter === c.id ? "on" : ""} key={c.id} onClick={() => setFilter(c.id)}>
                {c.label}{u > 0 && <span className="n">{u}</span>}
              </button>
            );
          })}
        </div>
        {unread > 0 && (
          <div className="dgn-bar">
            <span className="c">{unread} ulest{unread === 1 ? "" : "e"}</span>
            <button className="dgn-clear" onClick={() => { setItems((l) => l.map((n) => on(n) ? { ...n, unread: false } : n)); toast && toast({ kind: "success", msg: "Alle varsler er lest" }); }}>Merk alle som lest</button>
          </div>
        )}
        <div className="dgn-list">
          {shown.length === 0 ? (
            <div className="dgn-empty">
              <span className="ic"><Icon name="bell" size={30} /></span>
              <div className="t">{filter === "alle" ? "Ingen varsler ennå" : "Ingen varsler her"}</div>
              <div className="s">{filter === "alle"
                ? "Vi sier fra når du tjener poeng, laget legger ut noe nytt, eller det skjer noe på topplista."
                : "Denne kategorien er tom akkurat nå. Prøv «Alle»."}</div>
            </div>
          ) : groups.map((g) => (
            <div className="dgn-group" key={g.day}>
              <div className="dgn-day">{g.day}</div>
              {g.items.map((n) => {
                const c = notifCat(n.cat);
                return (
                  <button className={"dgn-row" + (n.unread ? " unread" : "")} key={n.id} onClick={() => open(n)}>
                    <span className={"ic " + c.tone}><Icon name={n.ic} size={18} fill={n.ic === "star" || n.ic === "sparkle"} /></span>
                    <div className="tx">
                      <div className="t">{n.t}</div>
                      <div className="s">{n.s}</div>
                      <div className="w"><span className={"cat " + c.tone}>{c.label}</span>{n.when}</div>
                    </div>
                    {n.unread ? <span className="dot"></span> : <Icon name="chevRight" size={16} className="go" />}
                  </button>
                );
              })}
            </div>
          ))}
          {off.length > 0 && (
            <button className="dgn-off" onClick={onSettings}>
              <Icon name="eye" size={15} />
              <span>{off.map((c) => c.label).join(" og ")} er slått av</span>
              <span className="lk">Endre</span>
            </button>
          )}
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ VARSELINNSTILLINGER ============ */
function NotifSettingsScreen({ onBack, prefs, onChange, toast, nav }) {
  const p = prefs || DG_NOTIF_PREFS;
  const tog = (id) => {
    const next = { ...p, [id]: p[id] === false };
    onChange && onChange(next);
    toast && toast({ kind: "info", msg: notifCat(id).full + (next[id] ? " er på" : " er av") });
  };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Varsler i appen</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dgn-note">
          <span className="ic"><Icon name="bell" size={17} /></span>
          <div className="tx">Dette styrer hva som havner i varselfeeden bak klokka. Push-varsler på telefonen styrer du i telefonens egne innstillinger.</div>
        </div>
        <div className="dgn-prefs">
          {DG_NOTIF_CATS.map((c) => (
            <div className={"row" + (p[c.id] === false ? " off" : "")} key={c.id}>
              <span className={"ic " + c.tone}><Icon name={c.icon} size={17} fill={c.icon === "star"} /></span>
              <div className="tx">
                <div className="t">{c.full}</div>
                <div className="s">{c.desc}</div>
              </div>
              <span className="dr-toggle" data-on={p[c.id] !== false} onClick={() => tog(c.id)} style={{ cursor: "pointer", flexShrink: 0 }}></span>
            </div>
          ))}
        </div>
        <p className="dgn-foot">Slår du av en kategori, skjules varslene fra feeden og telles ikke som uleste. Du kan slå dem på igjen når som helst.</p>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ HJELP & STØTTE ============ */
const DG_FAQ = [
  { q: "Hvor mye går til klubben?", a: "Andelen varierer per butikk, men trekkes alltid fra butikkens margin. Du betaler ikke mer for å støtte laget." },
  { q: "Hvordan tjener jeg poeng?", a: "Du får poeng for kjøp, matkasser, fast støtte og for å verve venner. Poengene løfter deg og laget ditt på tabellen." },
  { q: "Kan jeg bytte klubb?", a: "Ja — gå til Profil → Min klubb → Bytt. Poengene dine følger deg." },
  { q: "Når kommer bestillingen?", a: "Butikken setter klargjøringstiden når de godtar ordren. Du ser oppdatert tid i sporingen." },
  { q: "Hvordan avbryter jeg en bestilling?", a: "Åpne bestillingen i Ordrehistorikk og trykk Avbryt. Det er mulig helt til butikken har begynt å pakke." },
  { q: "Hvem står bak Ærend?", a: "Ai Logistics AS i Bergen. Kontaktinfo finner du nederst på denne siden." },
];

function HelpSupportScreen({ onBack, onChat, toast, nav }) {
  const [openQ, setOpenQ] = React.useState(null);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Hjelp og støtte</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <h2 className="dgh-lead">Hva kan vi hjelpe med?</h2>
          <p className="dgh-sub">Velg et alternativ, eller les de vanligste spørsmålene.</p>
        </div>
        <div className="dgh-cards">
          <button className="cd" onClick={onChat}>
            <span className="ic"><Icon name="message" size={20} /></span>
            <div className="t">Meldinger</div>
            <div className="s">Chat med kundestøtte</div>
          </button>
          <button className="cd" onClick={() => toast && toast({ kind: "info", msg: "Ringer +47 451 35 576 …" })}>
            <span className="ic"><Icon name="phone" size={19} /></span>
            <div className="t">Ring oss</div>
            <div className="s">Man–fre 09–17</div>
          </button>
        </div>

        <div className="dgh-contact">
          <div className="hd">Kundestøtte</div>
          <div className="org">Ai Logistics AS</div>
          <div className="r"><Icon name="pin" size={16} /><span>Birkelundsbakken 19, 5231 Paradis</span></div>
          <button className="r link" onClick={() => toast && toast({ kind: "info", msg: "Ringer +47 451 35 576 …" })}><Icon name="phone" size={16} /><span>+47 451 35 576</span></button>
          <button className="r link" onClick={() => toast && toast({ kind: "info", msg: "Åpner e-post …" })}><Icon name="send" size={16} /><span>ailogisticsas@gmail.com</span></button>
        </div>

        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Vanlige spørsmål</div>
          <div className="dgh-faq">
            {DG_FAQ.map((f, i) => (
              <div className={"q" + (openQ === i ? " on" : "")} key={f.q}>
                <button className="hd" onClick={() => setOpenQ(openQ === i ? null : i)}>
                  <span className="tx">{f.q}</span>
                  <span className="cv"><Icon name="chevDown" size={17} /></span>
                </button>
                {openQ === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ MELDINGER (chatHistory) ============ */
const DG_CHATS = [
  { id: "c1", who: "Ærend kundestøtte", av: "purple", ic: "shield", last: "Hei! Bestillingen din er på vei — budet er 6 min unna.", when: "12:04", unread: 1 },
  { id: "c2", who: "Mayank · Bud", av: "green", ic: "truck", last: "Jeg står ved inngangen 🙌", when: "i går", unread: 0 },
  { id: "c3", who: "Fana Fotball", av: "amber", ic: "shield", last: "Takk for støtten! Matkassene hentes lørdag kl. 10.", when: "3 dager", unread: 0 },
];

function ChatHistoryScreen({ onBack, onOpen, toast, nav }) {
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Meldinger</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 10 }}>
        {DG_CHATS.map((c) => (
          <button className={"dgc-row" + (c.unread ? " unread" : "")} key={c.id} onClick={() => onOpen ? onOpen(c) : (toast && toast({ kind: "info", msg: "Åpner chat med " + c.who }))}>
            <span className={"av " + c.av}><Icon name={c.ic} size={19} /></span>
            <div className="tx">
              <div className="hd"><span className="nm">{c.who}</span><span className="w">{c.when}</span></div>
              <div className="ls">{c.last}</div>
            </div>
            {c.unread > 0 && <span className="badge">{c.unread}</span>}
          </button>
        ))}
        <div className="dg-info" style={{ marginTop: 4 }}>
          <span className="ic"><Icon name="message" size={17} /></span>
          <p>Kundestøtte svarer normalt innen 10 minutter i åpningstiden.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { LegalDocScreen, NotificationsScreen, NotifSettingsScreen, HelpSupportScreen, ChatHistoryScreen, DG_LEGAL_DOCS, DG_NOTIFS, DG_NOTIF_CATS, DG_NOTIF_PREFS, notifCat, DG_FAQ, DG_CHATS });
