/* Customer — helskjerms søk som folder seg ut av søkeknappen i navlinjen.
   Overgangen er portet fra Biorvault 2026: clip-path-sirkel fra knappens
   senter, søkefeltet skyter ut fra samme punkt, og knappen roterer til «X». */
const SV_SECTIONS = [
  { key: "home", label: "Hjem", sub: "Utforsk butikker nær deg", ic: "home" },
  { key: "feed", label: "Feed", sub: "Nytt fra butikkene", ic: "heart" },
  { key: "surprise", label: "Overraskelsespose", sub: "Redd mat til halv pris", ic: "bag" },
  { key: "spMine", label: "Mine poser", sub: "Reservasjoner og koder", ic: "tag" },
  { key: "cart", label: "Kurv", sub: "Fullfør bestillingen", ic: "cart" },
  { key: "profile", label: "Profil", sub: "Konto og innstillinger", ic: "user" },
];

const SV_STORES = [
  { nm: "Sushi no Midori", sub: "Restaurant · Sushi", ic: "store" },
  { nm: "Pizza Forno", sub: "Restaurant · Steinovnspizza", ic: "store" },
  { nm: "Mola Udon", sub: "Restaurant · Udon", ic: "store" },
  { nm: "Shakaraku Joy", sub: "Restaurant · Smashburger", ic: "store" },
  { nm: "Forstandsby Store", sub: "Dagligvarer", ic: "bag" },
  { nm: "Bergen Optikk", sub: "Mote · Briller", ic: "shirt" },
];

function CustomerSearchOverlay({ out, onClose, onGo, onOpenStore, onAI }) {
  const [q, setQ] = React.useState("");
  const [recents, setRecents] = React.useState(["Sushi no Midori", "Overraskelsespose", "Pizza Forno"]);
  const inputRef = React.useRef(null);
  React.useEffect(() => { const t = setTimeout(() => inputRef.current && inputRef.current.focus(), 520); return () => clearTimeout(t); }, []);

  const query = q.trim().toLowerCase();
  const hit = (s) => !query || s.toLowerCase().includes(query);
  const secs = SV_SECTIONS.filter((x) => hit(x.label + " " + x.sub));
  const stores = query ? SV_STORES.filter((s) => hit(s.nm + " " + s.sub)) : [];
  const rec = query ? [] : recents;
  const none = !secs.length && !stores.length && !rec.length;

  const pick = (label, run) => { setRecents((r) => [label, ...r.filter((x) => x !== label)].slice(0, 4)); run(); };

  return (
    <div className={"sv" + (out ? " out" : "")}>
      <div className={"sv-body" + (out ? " out" : "")}>
        <div className="sv-ai" onClick={onAI}>
          <span className="ic"><Icon name="sparkle" size={24} fill /></span>
          <div className="tx">
            <div className="t">{query ? "Spør Ærend AI om «" + q.trim() + "»" : "Spør Ærend AI"}</div>
            <div className="s">Få svar og forslag med en gang</div>
          </div>
          <Icon name="chevRight" size={20} />
        </div>

        {rec.length > 0 && (
          <div>
            <div className="sv-label"><span>Nylige søk</span><button onClick={() => setRecents([])}>Tøm</button></div>
            <div className="sv-list">
              {rec.map((r) => (
                <div className="sv-row" key={r} onClick={() => setQ(r)}>
                  <span className="ic"><Icon name="clock" size={19} /></span>
                  <div className="tx"><div className="t">{r}</div><div className="s">Nylig søk</div></div>
                  <button className="rm" aria-label="Fjern" onClick={(e) => { e.stopPropagation(); setRecents((x) => x.filter((y) => y !== r)); }}><Icon name="x" size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {stores.length > 0 && (
          <div>
            <div className="sv-label"><span>Butikker</span></div>
            <div className="sv-list">
              {stores.map((s) => (
                <div className="sv-row" key={s.nm} onClick={() => pick(s.nm, () => onOpenStore({ nm: s.nm }))}>
                  <span className="ic"><Icon name={s.ic} size={19} /></span>
                  <div className="tx"><div className="t">{s.nm}</div><div className="s">{s.sub}</div></div>
                  <Icon name="chevRight" size={19} />
                </div>
              ))}
            </div>
          </div>
        )}

        {secs.length > 0 && (
          <div>
            <div className="sv-label"><span>Gå til</span></div>
            <div className="sv-list">
              {secs.map((x) => (
                <div className="sv-row" key={x.key} onClick={() => pick(x.label, () => onGo(x.key))}>
                  <span className="ic"><Icon name={x.ic} size={19} /></span>
                  <div className="tx"><div className="t">{x.label}</div><div className="s">{x.sub}</div></div>
                  <Icon name="chevRight" size={19} />
                </div>
              ))}
            </div>
          </div>
        )}

        {none && (
          <div className="sv-none">
            <div className="t">Ingen treff for «{q.trim()}»</div>
            <div className="s">Prøv navnet på en butikk, kategori eller skjerm.</div>
          </div>
        )}
      </div>

      <div className={"sv-field" + (out ? " out" : "")}>
        <span className="ic"><Icon name="search" size={21} /></span>
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk i hele appen" />
      </div>
      <button className="sv-fab" onClick={onClose} aria-label="Lukk søk"><Icon name="x" size={24} strokeWidth={2.4} /></button>
    </div>
  );
}
window.CustomerSearchOverlay = CustomerSearchOverlay;
