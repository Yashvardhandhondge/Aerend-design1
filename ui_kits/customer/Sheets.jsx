/* Customer — reusable bottom sheets */

function BottomSheet({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="sh-overlay" onClick={onClose}>
      <div className="sh" onClick={(e) => e.stopPropagation()}>
        <div className="sh-grab"></div>
        <div className="sh-head">
          <h2>{title}</h2>
          <button className="x" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="sh-body">{children}</div>
        {footer && <div className="sh-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* Address picker */
const AE_ADDRESSES = [
  { id: "home", t: "Hjemme", s: "Vestre Strømkaien 7, 5012 Bergen", ic: "home" },
  { id: "work", t: "Jobb", s: "Lars Hilles gate 30, 5008 Bergen", ic: "store" },
  { id: "cabin", t: "Hytta", s: "Fløyfjellet 12, 5018 Bergen", ic: "pin" },
];
function AddressSheet({ open, onClose, value, onSelect, toast }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Velg leveringsadresse">
      {AE_ADDRESSES.map((a) => (
        <div className="sh-opt" key={a.id} data-on={value === a.id} onClick={() => { onSelect(a); onClose(); }}>
          <span className="ic"><Icon name={a.ic} size={20} /></span>
          <div className="body"><div className="t">{a.t}</div><div className="s">{a.s}</div></div>
          <span className="radio"></span>
        </div>
      ))}
      <button className="sh-add" onClick={() => toast && toast("Legg til adresse — kommer snart")}><Icon name="plus" size={16} strokeWidth={2.4} />Legg til ny adresse</button>
    </BottomSheet>
  );
}

/* Payment picker */
const AE_PAYMENTS = [
  { id: "vipps", t: "Vipps", s: "•••• 4421", ic: "phone" },
  { id: "card", t: "Bankkort", s: "Visa •••• 8830", ic: "wallet" },
  { id: "wallet", t: "Ærend-lommebok", s: "Saldo: 240 NOK", ic: "coins" },
  { id: "cash", t: "Kontant ved levering", s: "Betal sjåføren direkte", ic: "cash" },
];
function PaymentSheet({ open, onClose, value, onSelect, toast }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Velg betalingsmåte">
      {AE_PAYMENTS.map((p) => (
        <div className="sh-opt" key={p.id} data-on={value === p.id} onClick={() => { onSelect(p); onClose(); }}>
          <span className="ic"><Icon name={p.ic} size={20} /></span>
          <div className="body"><div className="t">{p.t}</div><div className="s">{p.s}</div></div>
          <span className="radio"></span>
        </div>
      ))}
      <button className="sh-add" onClick={() => toast && toast("Legg til kort — kommer snart")}><Icon name="plus" size={16} strokeWidth={2.4} />Legg til betalingsmåte</button>
    </BottomSheet>
  );
}

/* Store info */
function StoreInfoSheet({ open, onClose, store }) {
  const hours = [
    ["Mandag", "10–22"], ["Tirsdag", "10–22"], ["Onsdag", "10–22"],
    ["Torsdag", "10–22"], ["Fredag", "10–23"], ["Lørdag", "11–23"], ["Søndag", "12–21"],
  ];
  const todayIdx = 4; // Friday for demo
  return (
    <BottomSheet open={open} onClose={onClose} title={store?.nm || "Forstandsby Store"}>
      <div className="sh-info-row">
        <span className="ic"><Icon name="pin" size={18} /></span>
        <div><div className="k">Adresse</div><div className="v">Vestre Strømkaien 7, 5012 Bergen</div></div>
      </div>
      <div className="sh-info-row">
        <span className="ic"><Icon name="phone" size={18} /></span>
        <div><div className="k">Telefon</div><div className="v">+47 55 12 34 56</div></div>
      </div>
      <div className="sh-info-row">
        <span className="ic"><Icon name="star" size={18} /></span>
        <div><div className="k">Vurdering</div><div className="v">4,9 av 5 · 12K vurderinger</div></div>
      </div>
      <div style={{ paddingTop: 14 }}>
        <div className="k" style={{ fontSize: 12, color: "var(--ae-gray-500)", fontWeight: 700, marginBottom: 6 }}>Åpningstider</div>
        {hours.map(([d, h], i) => (
          <div className={"sh-hours" + (i === todayIdx ? " today" : "")} key={d}>
            <span className="d">{d}{i === todayIdx ? " (i dag)" : ""}</span><span className="h">{h}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 8 }}></div>
    </BottomSheet>
  );
}

/* Comments */
function CommentsSheet({ open, onClose, seed, toast }) {
  const [list, setList] = React.useState(seed || []);
  const [draft, setDraft] = React.useState("");
  React.useEffect(() => { if (open) setList(seed || []); }, [open]);
  const send = () => {
    if (!draft.trim()) return;
    setList((l) => [...l, { who: "didrik", t: draft, time: "nå", likes: 0, av: "av-a" }]);
    setDraft("");
  };
  const avColor = { "av-a": "linear-gradient(135deg,#d9a589,#97633f)", "av-b": "linear-gradient(135deg,#b7a0d8,#6a4f9e)", "av-c": "linear-gradient(135deg,#e8a06b,#a8542e)", "av-d": "linear-gradient(135deg,#7fbfa8,#3f7e68)" };
  if (!open) return null;
  return (
    <div className="sh-overlay" onClick={onClose}>
      <div className="sh" onClick={(e) => e.stopPropagation()} style={{ height: "72%" }}>
        <div className="sh-grab"></div>
        <div className="sh-head"><h2>Kommentarer</h2><button className="x" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <div className="sh-body">
          {list.map((c, i) => (
            <div className="sh-comment" key={i}>
              <div className="av" style={{ background: avColor[c.av] || avColor["av-a"] }}>{c.who[0].toUpperCase()}</div>
              <div>
                <div className="body"><b>{c.who}</b> {c.t}</div>
                <div className="meta"><span>{c.time}</span>{c.likes > 0 && <span>{c.likes} likerklikk</span>}<span onClick={() => toast && toast("Svar — kommer snart")}>Svar</span></div>
              </div>
            </div>
          ))}
          <div style={{ height: 8 }}></div>
        </div>
        <div className="sh-cinput">
          <div className="box"><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Legg til en kommentar…" /></div>
          <button className="send" disabled={!draft.trim()} onClick={send}><Icon name="send" size={18} /></button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { BottomSheet, AddressSheet, PaymentSheet, StoreInfoSheet, CommentsSheet, AE_ADDRESSES, AE_PAYMENTS });
