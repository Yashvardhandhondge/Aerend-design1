/* Ærend Dugnad — Min konto (kontodetaljer) + redigeringsark.
   Speiler app-skjermene som manglet i prototypen:
   account_detail.dart, edit_username.dart, edit_email.dart, edit_phonenumber.dart
   samt "Edit Number"-dialogen (erstattet med et Ærend-ark). */

const DGA_LEGAL = [
  { id: "terms", ic: "shield", t: "Vilkår for bruk" },
  { id: "avail", ic: "info", t: "Tilgjengelighetserklæring" },
  { id: "privacy", ic: "lock", t: "Personvern" },
];
function DGAccountRow({ label, value, placeholder, onEdit, mono }) {
  return (
    <div className="dga-field">
      <div className="dga-flabel">{label}</div>
      <button className="dga-fbox" onClick={onEdit}>
        <span className={"v" + (value ? "" : " ph") + (mono ? " mono" : "")}>{value || placeholder}</span>
        <span className="ed"><Icon name="edit" size={16} /></span>
      </button>
    </div>
  );
}

/* ============ MIN KONTO ============ */
function MinKontoScreen({ profile, onBack, onEditField, onEditPhoto, onDelete, onLegal, onChangePassword, toast, nav }) {
  const p = profile || {};
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Min konto</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dga-photo">
          <button className="av" onClick={onEditPhoto} aria-label="Bytt profilbilde">
            <Icon name="user" size={26} />
            <span className="cam"><Icon name="camera" size={12} /></span>
          </button>
          <div className="tx">
            <div className="nm">{p.name || "Didrik Eide"}</div>
            <div className="s">Trykk på bildet for å bytte det</div>
          </div>
          <button className="dga-pen" onClick={() => onEditField("name")} aria-label="Rediger navn"><Icon name="edit" size={16} /></button>
        </div>

        <DGAccountRow label="Telefonnummer" value={p.phone} placeholder="Legg til telefonnummer" mono onEdit={() => onEditField("phone")} />
        <DGAccountRow label="E-post" value={p.email} placeholder="Legg til e-post" onEdit={() => onEditField("email")} />
        <DGAccountRow label="Adresse" value={p.address} placeholder="Legg til leveringsadresse" onEdit={() => onEditField("address")} />

        <div>
          <div className="dg-label" style={{ margin: "4px 2px 8px" }}>Sikkerhet</div>
          <div className="dg-prof-list">
            <button className="row" onClick={onChangePassword}>
              <span className="ic"><Icon name="lock" size={18} /></span>
              <div className="tx"><div className="t">Bytt passord</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          </div>
        </div>

        <div>
          <div className="dg-label" style={{ margin: "4px 2px 8px" }}>Vilkår og personvern</div>
          <div className="dg-prof-list">
            {DGA_LEGAL.map((r) => (
              <button className="row" key={r.id} onClick={() => onLegal ? onLegal(r) : (toast && toast(r.t + " — kommer snart"))}>
                <span className="ic"><Icon name={r.ic} size={18} /></span>
                <div className="tx"><div className="t">{r.t}</div></div>
                <Icon name="chevRight" size={18} className="go" />
              </button>
            ))}
          </div>
        </div>

        <button className="dga-danger" onClick={onDelete}>
          <span className="ic"><Icon name="trash" size={17} /></span>
          <div className="tx"><div className="t">Slett konto</div><div className="s">Fjerner kontoen og alle dataene dine</div></div>
          <Icon name="chevRight" size={17} className="go" />
        </button>
      </div>
      {nav && <DGNav active="profile" {...nav} />}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ Redigeringsark — navn / e-post / telefon / adresse ============ */
const DGA_FIELDS = {
  name: { title: "Endre navn", blurb: "Navnet vises på tabellene og i ordrene dine.", label: "Nytt navn", ph: "Ditt fulle navn", ic: "user", type: "text" },
  email: { title: "Endre e-post", blurb: "Vi sender ordrebekreftelser hit.", label: "Ny e-post", ph: "deg@eksempel.no", ic: "send", type: "email" },
  phone: { title: "Endre telefonnummer", blurb: "Vi sender en engangskode til det nye nummeret.", label: "Nytt nummer", ph: "400 00 000", ic: "phone", type: "tel" },
  address: { title: "Endre adresse", blurb: "Brukes som standard leveringsadresse.", label: "Ny adresse", ph: "Gateadresse, postnr. og sted", ic: "pin", type: "text" },
};

function EditFieldSheet({ open, field, current, onSave, onClose }) {
  const cfg = DGA_FIELDS[field] || DGA_FIELDS.name;
  const isPhone = field === "phone";
  const [v, setV] = React.useState("");
  React.useEffect(() => { if (open) setV(isPhone ? String(current || "").replace(/^\+47\s*/, "") : (current || "")); }, [open, current, isPhone]);
  if (!open) return null;
  const raw = v.trim();
  const valid = field === "email" ? /.+@.+\..+/.test(raw)
    : isPhone ? raw.replace(/\D/g, "").length >= 8
    : raw.length > 1;
  const save = () => { if (valid) onSave(field, isPhone ? "+47 " + raw : raw); };
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name={cfg.ic} size={19} /></span>
          <div>
            <h2 style={{ margin: 0 }}>{cfg.title}</h2>
            <p>{cfg.blurb}</p>
          </div>
        </div>
        {current && (
          <div className="dga-cur">
            <span className="k">Nåværende</span>
            <span className="v">{current}</span>
          </div>
        )}
        <div className="ae-field" style={{ marginTop: 12 }}>
          <label className="ae-flabel">{cfg.label}</label>
          {isPhone ? (
            <div className="dga-phone">
              <span className="cc"><span className="flag">🇳🇴</span>+47</span>
              <input className="ae-input" type="tel" inputMode="tel" value={v} onChange={(ev) => setV(ev.target.value)} placeholder={cfg.ph} autoFocus />
            </div>
          ) : (
            <input className="ae-input" type={cfg.type} value={v} onChange={(ev) => setV(ev.target.value)} placeholder={cfg.ph} autoFocus />
          )}
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} disabled={!valid} onClick={save}>
          <Icon name="check" size={17} strokeWidth={2.6} />{isPhone ? "Send kode" : "Lagre endringer"}
        </button>
        <button className="dga-cancel" onClick={onClose}>Avbryt</button>
      </div>
    </div>
  );
}

/* ============ Slett konto — bekreftelsesark ============ */
function DeleteAccountSheet({ open, onConfirm, onClose }) {
  const [ack, setAck] = React.useState(false);
  React.useEffect(() => { if (open) setAck(false); }, [open]);
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-error,#dc4040)" }}><Icon name="trash" size={18} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Slett konto</h2>
            <p>Dette kan ikke angres.</p>
          </div>
        </div>
        <div className="dga-warn">
          Poengene, merkene og den faste støtten din forsvinner. Klubben mister deg som ildsjel. 💜
        </div>
        <button className={"dga-ack" + (ack ? " on" : "")} onClick={() => setAck((x) => !x)}>
          <span className="bx">{ack && <Icon name="check" size={13} strokeWidth={3} />}</span>
          <span className="lb">Jeg forstår at kontoen slettes permanent</span>
        </button>
        <button className="dga-del" disabled={!ack} onClick={onConfirm}><Icon name="trash" size={16} />Slett kontoen min</button>
        <button className="dga-cancel" onClick={onClose}>Behold kontoen</button>
      </div>
    </div>
  );
}

/* ============ Ærend-toast — erstatter den generiske snackbaren ============ */
function AeToast({ toast }) {
  if (!toast) return null;
  const t = typeof toast === "string" ? { msg: toast } : toast;
  const kind = t.kind || "info";
  const ic = kind === "success" ? "check" : kind === "error" ? "alertTriangle" : kind === "heart" ? "heart" : "info";
  return (
    <div className={"ae-toast ae-toast--" + kind} role="status">
      <span className="ic"><Icon name={ic} size={14} strokeWidth={2.8} fill={kind === "heart"} /></span>
      <span className="msg">{t.msg}</span>
    </div>
  );
}

Object.assign(window, { MinKontoScreen, EditFieldSheet, DeleteAccountSheet, AeToast, DGAccountRow, DGA_FIELDS });
