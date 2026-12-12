/* Ærend Dugnad Admin — shared presentational components. Exposed on window. */

/* Club crest — real PNG when the org/team has a logo, else initials badge
   in the org's brand colour. */
function Crest({ org, size = 44, fontSize, radius = "26%" }) {
  const st = { width: size, height: size, borderRadius: radius };
  if (org && org.logo) {
    return <span className="adm-crest-logo" style={{ ...st, display: "block", backgroundImage: `url(${org.logo})`,
      backgroundSize: "cover", backgroundPosition: "center", boxShadow: "0 1px 1px rgba(255,255,255,.4) inset, 0 4px 12px -4px rgba(45,27,91,.45)" }}></span>;
  }
  return (
    <span className="dg-crest" style={{ ...st, background: (org && org.crest) || "var(--ae-purple-600)",
      fontSize: fontSize || Math.round(size * 0.4) }}>
      {(org && org.init) || "?"}
    </span>
  );
}

/* Status badge — maps domain statuses to brand colours + Norwegian labels. */
const STATUS_MAP = {
  open: { c: "green", t: "Åpen" }, paused: { c: "amber", t: "Pauset" },
  active: { c: "green", t: "Aktiv" }, draft: { c: "gray", t: "Utkast" },
  ended: { c: "mid", t: "Avsluttet" }, fulfilled: { c: "purple", t: "Levert" },
  pending: { c: "amber", t: "Venter" }, paid: { c: "green", t: "Utbetalt" },
  inactive: { c: "gray", t: "Inaktiv" }, soldout: { c: "red", t: "Utsolgt" },
};
function Badge({ status, label, color, dot = true }) {
  const m = STATUS_MAP[status] || { c: color || "gray", t: label || status };
  return <span className={"adm-badge adm-badge--" + (color || m.c)}>{dot && <span className="ix"></span>}{label || m.t}</span>;
}

/* KPI tile */
function Kpi({ icon, label, value, unit, delta, deltaKind, variant }) {
  return (
    <div className={"adm-kpi" + (variant ? " is-" + variant : "")}>
      <div className="lbl"><span className="ic"><Icon name={icon} size={15} /></span>{label}</div>
      <div className="v">{value}{unit && <small>{unit}</small>}</div>
      {delta && <div className={"d" + (deltaKind ? " " + deltaKind : "")}>{delta}</div>}
    </div>
  );
}

/* Page header — squircle icon + title + subtitle + action slot */
function PageHead({ icon, title, sub, actions }) {
  return (
    <div className="adm-head">
      <div className="adm-head-ic"><Icon name={icon} size={24} /></div>
      <div className="adm-head-tx">
        <h1>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {actions && <div className="adm-head-act">{actions}</div>}
    </div>
  );
}

/* Workspace header — crest + name + meta + actions (org / team pages) */
function WsHead({ org, title, metaItems, actions, crestSize = 60 }) {
  return (
    <div className="adm-wshead">
      <Crest org={org} size={crestSize} />
      <div className="meta">
        <h1>{title}</h1>
        {metaItems && <div className="loc">{metaItems.map((m, i) => <span key={i}>{m.icon && <Icon name={m.icon} size={13} />}{m.text}</span>)}</div>}
      </div>
      {actions && <div className="adm-wshead-act">{actions}</div>}
    </div>
  );
}

/* Breadcrumbs — always visible drill-down trail */
function Crumbs({ items }) {
  return (
    <nav className="adm-crumbs">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="adm-crumb-sep"><Icon name="chevRight" size={13} /></span>}
          <button className={"adm-crumb" + (i === items.length - 1 ? " is-current" : "")}
            onClick={i === items.length - 1 ? undefined : it.onClick}>{it.label}</button>
        </React.Fragment>
      ))}
    </nav>
  );
}

/* Context tabs */
function Tabs({ tabs, active, onChange }) {
  return (
    <div className="adm-tabs">
      {tabs.map((t) => (
        <button key={t.id} className={"adm-tab" + (active === t.id ? " is-active" : "")} onClick={() => onChange(t.id)}>
          {t.icon && <Icon name={t.icon} size={15} />}{t.label}
          {t.count != null && <span className="count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* Empty state */
function Empty({ icon, title, body, action }) {
  return (
    <div className="adm-card">
      <div className="adm-empty">
        <div className="ic"><Icon name={icon || "box"} size={30} /></div>
        <h3>{title}</h3>
        {body && <p>{body}</p>}
        {action}
      </div>
    </div>
  );
}

/* Form field */
function Field({ label, hint, required, children, full }) {
  return (
    <div className={"adm-field" + (full ? " full" : "")}>
      {label && <label className="adm-label">{label}{required && <span className="req"> *</span>}</label>}
      {children}
      {hint && <div className="adm-hint">{hint}</div>}
    </div>
  );
}

/* Toggle */
function Toggle({ on, onClick }) {
  return <button className={"adm-toggle" + (on ? " on" : "")} onClick={onClick} aria-pressed={on}></button>;
}

/* Tier chip */
const TIER_LABEL = { bronse: "Bronse", solv: "Sølv", gull: "Gull", platina: "Platina" };
function Tier({ tier }) {
  return <span className={"adm-tier " + tier}><Icon name="shield" size={11} fill />{TIER_LABEL[tier] || tier}</span>;
}

/* STØ rating (0–5 dots) */
function Sto({ n }) {
  return <span className="adm-sto">{[0,1,2,3,4].map((i) => <i key={i} className={i < n ? "on" : ""}></i>)}</span>;
}

/* Avatar from initials */
function Avatar({ name, size = 38 }) {
  const init = (name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return <span className="adm-av" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>{init}</span>;
}

/* Simple confirm/info modal */
function Modal({ title, icon, children, onClose, foot }) {
  return (
    <div className="adm-modal-scrim" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head">
          {icon && <div className="adm-head-ic" style={{ width: 42, height: 42, borderRadius: 13 }}><Icon name={icon} size={20} /></div>}
          <h2>{title}</h2>
          <button className="x" onClick={onClose}><Icon name="x" size={17} /></button>
        </div>
        <div className="adm-modal-body">{children}</div>
        {foot && <div className="adm-modal-foot">{foot}</div>}
      </div>
    </div>
  );
}

Object.assign(window, { Crest, Badge, Kpi, PageHead, WsHead, Crumbs, Tabs, Empty, Field, Toggle, Tier, Sto, Avatar, Modal, STATUS_MAP });
