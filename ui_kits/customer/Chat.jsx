/* Customer — Chat list + conversation */
function CustomerChatList({ onBack, onOpen, onStory, toast }) {
  const stories = [
    { nm: "Din Historie", own: true },
    { nm: "hamse.ali99", av: "av-c", on: true },
    { nm: "moh.mokt72", av: "av-b", on: true },
    { nm: "ingrid_v", av: "av-d", on: false },
    { nm: "magnus.l", av: "av-a", on: true },
  ];
  const convos = [
    { nm: "Forstandsby Store", prev: "Bestillingen din er på vei 🚴", t: "2m", av: "av-b", unread: true },
    { nm: "Sushi no Midori", prev: "Takk for bestillingen!", t: "13m", av: "av-a", unread: true },
    { nm: "Bergen Foodies", prev: "Ingrid: noen som har prøvd den nye poken?", t: "1t", av: "av-d", group: true },
    { nm: "hamse.ali99", prev: "Hei! Lenge siden sist 👋", t: "3t", av: "av-c" },
    { nm: "moh.mokt72", prev: "Høres bra ut, sees da", t: "1d", av: "av-b" },
  ];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ch-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <div className="ttl">Meldinger</div>
        <button className="ae-back" style={{ boxShadow: "none", background: "transparent" }} onClick={() => toast && toast("Ny melding — kommer snart")}><Icon name="edit" size={18} /></button>
      </div>
      <div className="ch-search" onClick={() => toast && toast("Søk i meldinger — kommer snart")}><Icon name="search" size={16} />Søk</div>
      <div className="ae-body" style={{ padding: 0 }}>
        <div className="ch-stories">
          {stories.map((s) => (
            <div className="ch-story" key={s.nm} onClick={onStory}>
              <div className={"ring" + (s.own ? " own" : "")}>
                {s.own ? <div className="av"><Icon name="plus" size={22} /></div> : <div className={"av " + s.av}></div>}
                {!s.own && s.on && <span className="dot"></span>}
              </div>
              <span className="nm">{s.nm}</span>
            </div>
          ))}
        </div>
        {convos.length ? (
        <React.Fragment>
        <div className="ch-listhead"><h3>Meldinger</h3><span className="req" onClick={() => toast && toast("Ingen nye forespørsler")}>Forespørsler</span></div>
        {convos.map((c) => (
          <div className={"ch-row" + (c.unread ? " unread" : "")} key={c.nm} onClick={() => onOpen(c)}>
            <div className={"av " + c.av}></div>
            <div style={{ minWidth: 0 }}>
              <div className="nm">{c.nm}</div>
              <div className="prev">{c.prev}</div>
            </div>
            <div className="right">
              <span className="t">{c.t}</span>
              {c.unread ? <span className="unread-dot"></span> : <Icon name="camera" size={16} style={{ color: "var(--ae-gray-300)" }} />}
            </div>
          </div>
        ))}
        </React.Fragment>
        ) : (
          <div className="ae-empty">
            <div className="glyph"><Icon name="message" size={34} /></div>
            <h3>Ingen meldinger ennå</h3>
            <p>Meldinger fra butikker og venner du bestiller fra dukker opp her.</p>
          </div>
        )}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

function CustomerChatConvo({ convo, onBack, toast }) {
  const [msgs, setMsgs] = React.useState([
    { me: false, t: "Hei! Takk for bestillingen 🙌" },
    { me: false, t: "Driveren din henter den nå — 18 min unna." },
    { me: true, t: "Supert, tusen takk!" },
  ]);
  const [draft, setDraft] = React.useState("");
  const send = () => { if (!draft.trim()) return; setMsgs((m) => [...m, { me: true, t: draft }]); setDraft(""); };
  const c = convo || { nm: "Forstandsby Store", av: "av-b" };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="cv-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <div className="who">
          <div className={"av " + c.av}></div>
          <div><div className="nm">{c.nm}</div><div className="st">Aktiv nå</div></div>
        </div>
        <div className="acts">
          <button onClick={() => toast && toast("Samtale er ikke tilgjengelig i demoen")}><Icon name="phone" size={17} /></button>
          <button onClick={() => toast && toast("Videosamtale er ikke tilgjengelig i demoen")}><Icon name="video" size={17} /></button>
        </div>
      </div>
      <div className="ae-body cv-body">
        <div className="cv-card">
          <div className="av"><Icon name="store" size={28} /></div>
          <div className="nm">{c.nm}</div>
          <div className="stats"><b>7,1K</b> følgere · <b>2,5K</b> innlegg</div>
          <button className="view" onClick={() => toast && toast("Åpne butikkprofil — kommer snart")}>Vis profil</button>
        </div>
        <div className="cv-time">I dag 13:42</div>
        {msgs.map((m, i) => <div className={"bubble " + (m.me ? "me" : "them")} key={i}>{m.t}</div>)}
      </div>
      <div className="cv-input">
        <div className="box">
          <Icon name="paperclip" size={18} className="attach" />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Skriv en melding" style={{ border: 0, outline: 0, background: "transparent", flex: 1, font: "inherit", fontSize: 14, color: "var(--ae-ink)" }} />
        </div>
        <button className="send" onClick={send}><Icon name="send" size={18} /></button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}
window.CustomerChatList = CustomerChatList;
window.CustomerChatConvo = CustomerChatConvo;
