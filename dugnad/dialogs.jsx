/* Ærend Dugnad — dialoger og varsler som manglet i prototypen.
   Speiler repo-dialogene: simple_dialog_util.dart, warning_dialog.dart,
   orderCancelDialog/, applyPromoCodeDialog/, reviewDialog/, addTipsDialog/.
   Ingen Hare-arv: all kopi er Ærend-norsk. */

/* ---- Generisk bekreftelsesark — grunnmuren for alle ja/nei-varsler ---- */
function DGConfirmSheet({ open, tone = "purple", icon = "info", title, message, confirmLabel = "Bekreft", cancelLabel = "Avbryt", onConfirm, onClose }) {
  if (!open) return null;
  const bg = tone === "danger" ? "var(--ae-error,#d9534f)" : tone === "success" ? "var(--ae-success,#1f8a5b)" : "var(--ae-shiny-purple)";
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: bg }}><Icon name={icon} size={19} /></span>
          <div>
            <h2 style={{ margin: 0 }}>{title}</h2>
            {message && <p>{message}</p>}
          </div>
        </div>
        <button className={"dgd-confirm" + (tone === "danger" ? " danger" : "")} onClick={onConfirm}>{confirmLabel}</button>
        <button className="dga-cancel" onClick={onClose}>{cancelLabel}</button>
      </div>
    </div>
  );
}

/* ---- Logg ut ---- */
function LogoutSheet({ open, onConfirm, onClose }) {
  return <DGConfirmSheet open={open} tone="danger" icon="logout" title="Vil du logge ut?"
    message="Du må logge inn igjen for å bestille og samle poeng."
    confirmLabel="Logg ut" cancelLabel="Bli værende" onConfirm={onConfirm} onClose={onClose} />;
}

/* ---- Avbryt ordre — med begrunnelse (order_cancel_dialog.dart) ---- */
const DG_CANCEL_REASONS = ["Bestilte ved et uhell", "Endret mening", "For lang leveringstid", "Feil adresse", "Annet"];

function OrderCancelSheet({ open, orderId, onConfirm, onClose }) {
  const [reason, setReason] = React.useState("");
  const [other, setOther] = React.useState("");
  React.useEffect(() => { if (open) { setReason(""); setOther(""); } }, [open]);
  if (!open) return null;
  const valid = reason && (reason !== "Annet" || other.trim().length > 2);
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-error,#d9534f)" }}><Icon name="x" size={19} strokeWidth={2.6} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Avbryt bestilling</h2>
            <p>{orderId ? "Ordre " + orderId + " — hvorfor avbryter du?" : "Fortell oss hvorfor."}</p>
          </div>
        </div>
        <div className="dgd-reasons">
          {DG_CANCEL_REASONS.map((r) => (
            <button className={"dgd-reason" + (reason === r ? " on" : "")} key={r} onClick={() => setReason(r)}>
              <span className="rb">{reason === r && <span className="dot"></span>}</span>
              <span className="lb">{r}</span>
            </button>
          ))}
        </div>
        {reason === "Annet" && (
          <div className="ae-field" style={{ marginTop: 12 }}>
            <label className="ae-flabel">Din begrunnelse</label>
            <input className="ae-input" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Skriv kort hva som skjedde" autoFocus />
          </div>
        )}
        <button className="dgd-confirm danger" disabled={!valid} onClick={() => onConfirm(reason === "Annet" ? other.trim() : reason)}>Avbryt bestillingen</button>
        <button className="dga-cancel" onClick={onClose}>Behold bestillingen</button>
      </div>
    </div>
  );
}

/* ---- Rabattkode (apply_promocode_dialog.dart) ---- */
const DG_PROMOS = [
  { code: "DUGNAD20", t: "20 % på matkasser", s: "Gyldig t.o.m. 31. mai" },
  { code: "FRIFRAKT", t: "Gratis levering", s: "Over 349 kr" },
];

function PromoCodeSheet({ open, onApply, onClose }) {
  const [v, setV] = React.useState("");
  React.useEffect(() => { if (open) setV(""); }, [open]);
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name="tag" size={19} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Rabattkode</h2>
            <p>Legg inn koden din, eller velg et tilbud.</p>
          </div>
        </div>
        <div className="ae-field" style={{ marginTop: 6 }}>
          <label className="ae-flabel">Kode</label>
          <input className="ae-input" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} placeholder="DUGNAD20" autoFocus />
        </div>
        <div className="dgd-promos">
          {DG_PROMOS.map((p) => (
            <button className="dgd-promo" key={p.code} onClick={() => setV(p.code)}>
              <span className="cd">{p.code}</span>
              <span className="tx"><span className="t">{p.t}</span><span className="s">{p.s}</span></span>
              <span className="use">Bruk</span>
            </button>
          ))}
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 16 }} disabled={v.trim().length < 3} onClick={() => onApply(v.trim())}><Icon name="check" size={17} strokeWidth={2.6} />Bruk koden</button>
        <button className="dga-cancel" onClick={onClose}>Avbryt</button>
      </div>
    </div>
  );
}

/* ---- Gi vurdering (review_dialog.dart) ---- */
function ReviewSheet({ open, who = "Butikken", onSubmit, onClose }) {
  const [stars, setStars] = React.useState(0);
  const [txt, setTxt] = React.useState("");
  React.useEffect(() => { if (open) { setStars(0); setTxt(""); } }, [open]);
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name="star" size={19} fill /></span>
          <div>
            <h2 style={{ margin: 0 }}>Hvordan gikk det?</h2>
            <p>Gi {who} en vurdering.</p>
          </div>
        </div>
        <div className="dgd-stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button className={"st" + (n <= stars ? " on" : "")} key={n} onClick={() => setStars(n)} aria-label={n + " av 5"}>
              <Icon name="star" size={30} fill={n <= stars} />
            </button>
          ))}
        </div>
        <div className="ae-field" style={{ marginTop: 4 }}>
          <label className="ae-flabel">Kommentar <span style={{ fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>(valgfritt)</span></label>
          <input className="ae-input" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Del opplevelsen din" />
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 16 }} disabled={!stars} onClick={() => onSubmit(stars, txt.trim())}><Icon name="check" size={17} strokeWidth={2.6} />Send vurdering</button>
        <button className="dga-cancel" onClick={onClose}>Ikke nå</button>
      </div>
    </div>
  );
}

/* ---- Legg til tips (add_tips_dialog.dart) ---- */
const DG_TIPS = [0, 10, 20, 30, 50];

function TipsSheet({ open, onSubmit, onClose }) {
  const [amt, setAmt] = React.useState(20);
  React.useEffect(() => { if (open) setAmt(20); }, [open]);
  if (!open) return null;
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-success,#1f8a5b)" }}><Icon name="heart" size={18} fill /></span>
          <div>
            <h2 style={{ margin: 0 }}>Tips til budet</h2>
            <p>100 % går til budet — ikke til Ærend.</p>
          </div>
        </div>
        <div className="dgd-tips">
          {DG_TIPS.map((t) => (
            <button className={"tp" + (amt === t ? " on" : "")} key={t} onClick={() => setAmt(t)}>{t === 0 ? "Ingen" : t + " kr"}</button>
          ))}
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} onClick={() => onSubmit(amt)}><Icon name="check" size={17} strokeWidth={2.6} />{amt ? "Gi " + amt + " kr i tips" : "Fortsett uten tips"}</button>
        <button className="dga-cancel" onClick={onClose}>Avbryt</button>
      </div>
    </div>
  );
}

Object.assign(window, { DGConfirmSheet, LogoutSheet, OrderCancelSheet, PromoCodeSheet, ReviewSheet, TipsSheet, DG_CANCEL_REASONS, DG_PROMOS, DG_TIPS });
