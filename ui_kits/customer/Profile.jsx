/* Customer — Profile sub-screens (orders, saved, addresses, payments, notifications, help, edit) */
function ProfileSub({ kind, onBack, onOpenStore, toast }) {
  const Head = ({ title, act, onAct }) => (
    <div className="ps-head">
      <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
      <h1>{title}</h1>
      {act ? <button className="act" onClick={onAct}>{act}</button> : <span style={{ width: 38 }}></span>}
    </div>
  );

  /* ---- Orders ---- */
  if (kind === "orders") {
    const orders = [
      { id: "AE-2207", store: "Sushi no Midori", items: "Laksenigiri-sett · Misosuppe", price: "189 NOK", when: "I dag · 13:58", status: "Levert", ph: "img-sushi" },
      { id: "AE-2198", store: "Pizza Forno", items: "Margherita Forno ×2", price: "210 NOK", when: "I går · 19:21", status: "Levert", ph: "img-pizza" },
      { id: "AE-2180", store: "Mola Udon", items: "Poke bowl verde", price: "129 NOK", when: "28. mai", status: "Levert", ph: "img-bowl" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Dine bestillinger" />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          {orders.length ? (
          <React.Fragment>
          <div className="ps-card">
            {orders.map((o) => (
              <div className="ps-order" key={o.id} onClick={() => toast && toast("Bestillingsdetaljer — kommer snart")} style={{ cursor: "pointer" }}>
                <div className={"ph " + o.ph}></div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="nm">{o.store}</div>
                  <div className="meta">{o.items}</div>
                  <div className="meta" style={{ fontFamily: "var(--ae-font-mono)" }}>#{o.id} · {o.when}</div>
                </div>
                <div className="right">
                  <div className="pr">{o.price}</div>
                  <div className="status" style={{ color: "var(--ae-success)" }}>{o.status}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="ae-btn ae-btn--secondary" onClick={() => toast && toast("Bestill på nytt — kommer snart")} style={{ height: 50 }}><Icon name="refresh" size={16} />Bestill en favoritt på nytt</button>
          </React.Fragment>
          ) : (
            <div className="ps-empty"><div className="glyph"><Icon name="receipt" size={34} /></div><h3>Ingen bestillinger ennå</h3><p>Når du bestiller fra en butikk, dukker kvitteringene opp her.</p></div>
          )}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Saved places ---- */
  if (kind === "saved") {
    const saved = [
      { nm: "Sushi no Midori", loc: "Vestre Strømkaien 7", ph: "img-sushi" },
      { nm: "Shakaraku Joy", loc: "Bryggen 4", ph: "img-burger" },
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Lagrede steder" />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          {saved.length ? (
            <div className="ps-card">
              {saved.map((s) => (
                <div className="ps-order" key={s.nm} onClick={() => onOpenStore({ nm: s.nm })} style={{ cursor: "pointer" }}>
                  <div className={"ph " + s.ph}></div>
                  <div style={{ flex: 1, minWidth: 0 }}><div className="nm">{s.nm}</div><div className="meta">{s.loc}</div></div>
                  <span style={{ color: "var(--ae-error)" }}><Icon name="heart" size={20} fill /></span>
                </div>
              ))}
            </div>
          ) : (
            <div className="ps-empty"><div className="glyph"><Icon name="heart" size={34} /></div><h3>Ingen lagrede steder</h3><p>Trykk på hjertet på en butikk for å lagre den her.</p></div>
          )}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Addresses ---- */
  if (kind === "addresses") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Adresser" act="+ Ny" onAct={() => toast && toast("Legg til adresse — kommer snart")} />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          {AE_ADDRESSES.length ? (
          <div className="ps-card">
            {AE_ADDRESSES.map((a, i) => (
              <div className="ps-row" key={a.id}>
                <span className="ic"><Icon name={a.ic} size={18} /></span>
                <div className="body"><div className="t">{a.t}</div><div className="s">{a.s}</div></div>
                {i === 0 ? <span className="tag">Standard</span> : <span onClick={() => toast && toast("Angitt som standard")} style={{ cursor: "pointer", color: "var(--ae-gray-500)" }}><Icon name="dotsV" size={18} /></span>}
              </div>
            ))}
          </div>
          ) : (
            <div className="ps-empty"><div className="glyph"><Icon name="pin" size={34} /></div><h3>Ingen adresser ennå</h3><p>Legg til en leveringsadresse for raskere utsjekk.</p></div>
          )}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Payment methods ---- */
  if (kind === "payments") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Betalingsmåter" act="+ Ny" onAct={() => toast && toast("Legg til kort — kommer snart")} />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          {AE_PAYMENTS.length ? (
          <div className="ps-card">
            {AE_PAYMENTS.map((p, i) => (
              <div className="ps-row" key={p.id}>
                <span className="ic"><Icon name={p.ic} size={18} /></span>
                <div className="body"><div className="t">{p.t}</div><div className="s">{p.s}</div></div>
                {i === 0 && <span className="tag">Standard</span>}
              </div>
            ))}
          </div>
          ) : (
            <div className="ps-empty"><div className="glyph"><Icon name="wallet" size={34} /></div><h3>Ingen betalingsmåter</h3><p>Legg til et kort eller Vipps for å betale raskt.</p></div>
          )}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Notifications ---- */
  if (kind === "notifications") {
    const [view, setView] = React.useState("list"); // list | settings
    const [on, setOn] = React.useState({ orders: true, offers: true, feed: false, chat: true, news: false });
    const settingsRows = [
      ["orders", "Bestillingsoppdateringer", "Status på bestillinger og levering"],
      ["offers", "Tilbud og rabatter", "Eksklusive Ærend-tilbud"],
      ["feed", "Feed-aktivitet", "Nye innlegg fra butikker du følger"],
      ["chat", "Meldinger", "Chat fra butikker og venner"],
      ["news", "Nyheter fra Ærend", "Produktnyheter og oppdateringer"],
    ];
    const [items, setItems] = React.useState([
      { id: 1, ic: "truck", tone: "success", t: "Bestillingen er levert", s: "Sushi no Midori · #AE-2207", tm: "5 min siden", unread: true },
      { id: 2, ic: "tag", tone: "offer", t: "20 % på Pizza Forno i kveld", s: "Eksklusivt Ærend-tilbud – gjelder til 21:00", tm: "2 timer siden", unread: true },
      { id: 3, ic: "heart", tone: "feed", t: "Mola Udon la ut et nytt innlegg", s: "Ny på menyen: poke bowl verde 🥗", tm: "I går", unread: false },
      { id: 4, ic: "message", tone: "chat", t: "Ny melding fra Forstandsby Store", s: "Bestillingen din er på vei 🚴", tm: "I går", unread: false },
    ]);
    if (view === "settings") {
      return (
        <React.Fragment>
          <StatusBar />
          <Head title="Varslingsinnstillinger" act="Ferdig" onAct={() => setView("list")} />
          <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
            <div className="ps-card">
              {settingsRows.map(([k, t, s]) => (
                <div className="ps-toggle" key={k}>
                  <div className="body"><div className="t" style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ae-midnight)" }}>{t}</div><div className="s" style={{ fontSize: 12, color: "var(--ae-gray-500)", marginTop: 2 }}>{s}</div></div>
                  <span className="ps-sw" data-on={on[k]} onClick={() => setOn((v) => ({ ...v, [k]: !v[k] }))}></span>
                </div>
              ))}
            </div>
          </div>
          <div className="ae-home-indicator"></div>
        </React.Fragment>
      );
    }
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Varsler" act={items.length ? "Tøm alle" : null} onAct={() => setItems([])} />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          {items.length ? (
            <React.Fragment>
              <div className="ps-card">
                {items.map((n) => (
                  <div className={"ps-noti" + (n.unread ? " unread" : "")} key={n.id} onClick={() => setItems((x) => x.map((i) => i.id === n.id ? { ...i, unread: false } : i))}>
                    <span className={"ic tone-" + n.tone}><Icon name={n.ic} size={18} /></span>
                    <div className="body"><div className="t">{n.t}</div><div className="s">{n.s}</div><div className="tm">{n.tm}</div></div>
                    {n.unread && <span className="dot"></span>}
                  </div>
                ))}
              </div>
              <button className="ae-btn ae-btn--secondary" onClick={() => setView("settings")} style={{ marginTop: 16, height: 48 }}><Icon name="settings" size={16} />Varslingsinnstillinger</button>
            </React.Fragment>
          ) : (
            <div className="ae-empty">
              <div className="glyph"><Icon name="bell" size={34} /></div>
              <h3>Ingen varsler</h3>
              <p>Vi gir deg beskjed her når noe skjer med bestillinger, tilbud og meldinger.</p>
              <button className="ae-btn ae-btn--secondary" onClick={() => setView("settings")}><Icon name="settings" size={16} />Varslingsinnstillinger</button>
            </div>
          )}
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Help & support ---- */
  if (kind === "help") {
    const faqs = [
      ["Hvor er bestillingen min?", "receipt"],
      ["Endre eller avbryt en bestilling", "edit"],
      ["Refusjon og reklamasjon", "wallet"],
      ["Leveringsområder i Bergen", "pin"],
      ["Kontakt kundeservice", "message"],
    ];
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Hjelp og støtte" />
        <div className="ae-body" style={{ padding: "4px 18px 20px" }}>
          <div className="ps-card">
            {faqs.map(([t, ic]) => (
              <div className="ps-row" key={t} onClick={() => toast && toast("Åpner hjelpeartikkel — kommer snart")} style={{ cursor: "pointer" }}>
                <span className="ic"><Icon name={ic} size={18} /></span>
                <div className="body"><div className="t">{t}</div></div>
                <Icon name="chevRight" size={16} style={{ color: "var(--ae-gray-500)" }} />
              </div>
            ))}
          </div>
          <button className="ae-btn ae-btn--primary" onClick={() => toast && toast("Starter chat med kundeservice…")} style={{ height: 52 }}><Icon name="message" size={17} />Chat med kundeservice</button>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  /* ---- Edit profile ---- */
  if (kind === "edit") {
    return (
      <React.Fragment>
        <StatusBar />
        <Head title="Rediger profil" act="Lagre" onAct={() => { toast && toast("Profilen ble oppdatert"); onBack(); }} />
        <div className="ae-body" style={{ padding: "8px 18px 20px" }}>
          <div className="ps-avatar-edit">
            <div className="av av-a"><span className="cam" onClick={() => toast && toast("Endre bilde — kommer snart")}><Icon name="camera" size={15} /></span></div>
          </div>
          <div className="ps-field"><label>Fullt navn</label><input defaultValue="Didrik Hansen" /></div>
          <div className="ps-field"><label>E-post</label><input defaultValue="didrik@gmail.com" /></div>
          <div className="ps-field"><label>Mobilnummer</label><input defaultValue="+47 412 34 567" /></div>
        </div>
        <div className="ae-home-indicator"></div>
      </React.Fragment>
    );
  }

  return null;
}
window.ProfileSub = ProfileSub;
