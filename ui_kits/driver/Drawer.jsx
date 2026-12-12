/* Driver — side drawer */
function DriverDrawer({ open, onClose, onNav }) {
  if (!open) return null;
  const items = [
    ["Min profil", "user", "profile"], ["Inntjening", "coins", "earnings"], ["Ordrehistorikk", "receipt", "history"],
    ["Min lommebok", "wallet", "wallet"], ["Bankinformasjon", "coins", "bank"], ["Administrer kjøretøy", "truck", "vehicle"],
    ["Preferanse", "settings", "pref"], ["Støtte", "message", "support"],
  ];
  return (
    <div className="dr-drawer-screen" style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex" }}>
      <div className="dr-drawer-bg" onClick={onClose}></div>
      <div className="dr-drawer">
        <div className="dr-drawer-hero">
          <div className="row">
            <div className="dr-avatar" data-size="lg" style={{ width: 56, height: 56 }}><Icon name="user" size={28} /></div>
            <div>
              <div className="name">Mayank C.</div>
              <div className="role"><span className="dot"></span>På nett · Bergen</div>
            </div>
          </div>
          <div className="dr-drawer-stats">
            <div className="it"><div className="v">6</div><div className="l">I dag</div></div>
            <div className="it"><div className="v">4,9</div><div className="l">Vurdering</div></div>
            <div className="it"><div className="v">428</div><div className="l">NOK</div></div>
          </div>
        </div>
        <div className="dr-drawer-section">
          {items.map(([label, ic, key]) => (
            <button key={label} className="dr-drawer-row" onClick={() => onNav(key)}>
              <span className="ic"><Icon name={ic} size={18} /></span>
              <span className="label">{label}</span>
            </button>
          ))}
        </div>
        <div className="dr-drawer-footer">Ærend Bud<span className="v">v2.4.0</span></div>
        <button className="dr-drawer-logout" onClick={onClose} style={{ margin: "0 16px 18px" }}><Icon name="logout" size={16} />Logg ut</button>
      </div>
    </div>
  );
}
window.DriverDrawer = DriverDrawer;
