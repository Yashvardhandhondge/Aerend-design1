/* Customer — store Story viewer (full-screen, tap-through). Store-published only. */
function CustomerStories({ store, onClose, toast }) {
  const s = store || { name: "Sushi no Midori", grad: "linear-gradient(135deg,#f4a36a,#c44e2f)" };
  const frames = [
    { grad: s.grad || "linear-gradient(160deg,#e8a06b,#a8542e)", cap: "Dagens råstoff er inne 🍣" },
    { grad: "linear-gradient(160deg,#8fb0c8,#3f5f7e)", cap: "Kjøkkenet i full gang 👨‍🍳" },
    { grad: "linear-gradient(160deg,#b7a0d8,#6a4f9e)", cap: "Bestill før kl. 21 i kveld" },
  ];
  const [i, setI] = React.useState(0);
  const f = frames[i];
  const next = () => { if (i < frames.length - 1) setI(i + 1); else onClose(); };
  const prev = () => setI((v) => Math.max(0, v - 1));
  return (
    <div className="st">
      <div className="st-media" style={{ background: f.grad }}></div>
      <div className="st-progress">
        {frames.map((_, k) => <div className="seg" key={k}><div className="fill" style={{ width: k < i ? "100%" : k === i ? "50%" : "0%" }}></div></div>)}
      </div>
      <div className="st-head">
        <div className="av" style={{ background: s.grad, border: "2px solid #fff" }}></div>
        <span className="nm">{s.name}</span>
        <span className="t">2 t</span>
        <span className="x" onClick={onClose}><Icon name="x" size={22} /></span>
      </div>
      <div className="st-zones">
        <div className="z" onClick={prev}></div>
        <div className="z" onClick={next}></div>
      </div>
      {f.cap && <div style={{ position: "absolute", left: 16, right: 16, bottom: 92, zIndex: 4, color: "#fff", fontSize: 16, fontWeight: 700, textShadow: "0 1px 8px rgba(0,0,0,0.4)" }}>{f.cap}</div>}
      <div className="st-reply">
        <div className="box" onClick={(e) => { e.stopPropagation(); toast && toast("Svar på historie — kommer snart"); }}>Send en melding…</div>
        <span className="ic" onClick={(e) => { e.stopPropagation(); toast && toast("Likte historien"); }}><Icon name="heart" size={24} /></span>
        <span className="ic" onClick={(e) => { e.stopPropagation(); toast && toast("Delt"); }}><Icon name="send" size={22} /></span>
      </div>
    </div>
  );
}
window.CustomerStories = CustomerStories;
