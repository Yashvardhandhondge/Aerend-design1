/* Customer — floating pill bottom nav (Dribbble "App Style Navbar Animated").
   The ACTIVE item expands into a filled pill showing icon + label inline —
   everything stays inside the bar, so it never overlaps page content.
   The hamburger is replaced by an Ærend AI button. */
function ConsumerNav({ tab, onTab, cartCount, onSearch, hushed }) {
  const items = [
    { name: "home", label: "Hjem", ic: "home" },
    { name: "feed", label: "Feed", img: true },
    { name: "ai", label: "Ærend AI", ic: "sparkle", fill: true },
    { name: "cart", label: "Kurv", ic: "cart", badge: true },
    { name: "profile", label: "Profil", ic: "user" },
  ];
  return (
    <div className={"ae-pillnav" + (hushed ? " hushed" : "")}>
      <div className="pill">
        <div className="pn-track">
          {items.map((it) => {
            const on = tab === it.name;
            return (
              <button key={it.name} className={"pn-item" + (on ? " on" : "")} onClick={() => onTab(it.name)} aria-label={it.label}>
                <span className={"pn-ico" + (it.img ? " pn-ico-logo" : "")}>
                  {it.img
                    ? <svg viewBox="0 0 176 176" fill="none" width="25" height="25"><path d="M37.6748 130.625L72.8404 45.2375" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M72.8403 45.2375L108.006 130.625" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M55.2402 91.7812H138.325" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M108.006 45.2375H138.325" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M108.006 130.625H138.325" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    : <Icon name={it.ic} size={23} fill={it.fill && on} />}
                  {it.badge && cartCount > 0 && <span className="pn-badge">{cartCount}</span>}
                </span>
                <span className="pn-label">{it.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <button className="pn-fab" onClick={onSearch} aria-label="Søk">
        <Icon name="search" size={24} strokeWidth={2.2} />
      </button>
    </div>
  );
}
window.ConsumerNav = ConsumerNav;
