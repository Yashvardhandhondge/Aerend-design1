/* Partner — side drawer (merchant) */
function PartnerDrawer({ open, active, onClose, onNav }) {
  if (!open) return null;
  const items = [
    ["Aktive ordrer", "receipt", "orders"], ["Oversikt", "sparkle", "overview"],
    ["Salgsanalyse", "coins", "analytics"],
    ["Min profil", "user", "profile"], ["Bytt passord", "key", "password"],
    ["Ærend Feed", "layers", "feed"],
    ["Produkter og tilbud", "box", "products"], ["Forundringsposer", "gift", "surprise"], ["Bankinformasjon", "wallet", "bank"],
    ["Velg butikk", "store", "stores"], ["Ordrehistorikk", "receipt", "history"],
    ["Lommebok", "coins", "wallet"],
    ["Støtte", "info", "support"],
  ];
  return (
    <div className="dr-drawer-screen" style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex" }}>
      <div className="dr-drawer-bg" onClick={onClose}></div>
      <div className="dr-drawer">
        <div className="dr-drawer-hero">
          <div className="row">
            <div className="pt-storefront" style={{ width: 56, height: 56 }}><Icon name="store" size={28} /></div>
            <div>
              <div className="name">Forstandsby Store</div>
              <div className="role"><span className="dot"></span>Butikkeier</div>
            </div>
          </div>
          <div className="dr-drawer-stats">
            <div className="it"><div className="v">128</div><div className="l">Ordre</div></div>
            <div className="it"><div className="v">4,9</div><div className="l">Vurdering</div></div>
            <div className="it"><div className="v">98%</div><div className="l">Aksept</div></div>
          </div>
        </div>
        <div className="dr-drawer-section">
          {items.map(([label, ic, key]) => (
            <button key={key} className={"dr-drawer-row" + (active === key ? " active" : "")} onClick={() => onNav(key)}>
              <span className="ic"><Icon name={ic} size={18} /></span>
              <span className="label">{label}</span>
              {key === "history" && <span className="badge">3</span>}
            </button>
          ))}
        </div>
        <div className="dr-drawer-footer">Ærend Partner<span className="v">v2.4.0</span></div>
        <button className="dr-drawer-logout" onClick={onClose} style={{ margin: "0 16px 18px" }}><Icon name="logout" size={16} />Logg ut</button>
      </div>
    </div>
  );
}
window.PartnerDrawer = PartnerDrawer;
