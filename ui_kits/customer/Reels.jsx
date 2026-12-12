/* Customer — Reels (vertical video feed) */
function CustomerReels({ onClose, onTab, toast }) {
  const reels = [
    { handle: "didrikangell", cat: "Restaurant", music: "riavesrargaard.dk", cap: "Beste ramen i Bergen akkurat nå 🍜 sveip opp for å bestille fra Mola Udon", likes: 428, comments: 12, grad: "linear-gradient(160deg,#8Fb0c8,#3f5f7e)", av: "av-a" },
    { handle: "bergenbites", cat: "Mat & fisk", music: "original lyd", cap: "Fersk fangst på Fisketorget i morges 🐟", likes: 1203, comments: 64, grad: "linear-gradient(160deg,#e8a06b,#a8542e)", av: "av-c" },
    { handle: "forstandsby", cat: "Mat & fisk", music: "Ærend · populært", cap: "Sesongens bær er her 🫐 begrenset antall", likes: 712, comments: 28, grad: "linear-gradient(160deg,#b7a0d8,#6a4f9e)", av: "av-b" },
    { handle: "nordnesmote", cat: "Mote", music: "Ærend · trend", cap: "Høstens strikk er landet 🧶 kom innom Nordnes", likes: 356, comments: 18, grad: "linear-gradient(160deg,#c8a2b8,#7e4f6a)", av: "av-b" },
    { handle: "hjem.interior", cat: "Interiør", music: "original lyd", cap: "Ny keramikk fra lokale kunstnere 🏺", likes: 289, comments: 9, grad: "linear-gradient(160deg,#a7c0b0,#4f7e64)", av: "av-a" },
    { handle: "gavehjornet", cat: "Gaver", music: "Ærend · populært", cap: "Perfekt vertinnegave pakket og klar 🎁", likes: 174, comments: 5, grad: "linear-gradient(160deg,#d8b7a0,#9e6a4f)", av: "av-c" },
  ];
  const [cat, setCat] = React.useState("all");
  const cats = window.AE_BROWSE_CATS || [{ id: "all", label: "Alle", icon: "grid3" }];
  const shown = cat === "all" ? reels : reels.filter((x) => x.cat === cat);
  const [i, setI] = React.useState(0);
  const [liked, setLiked] = React.useState({});
  const [following, setFollowing] = React.useState({});
  const [comments, setComments] = React.useState(false);
  React.useEffect(() => { setI(0); }, [cat]);
  const safeI = Math.min(i, Math.max(0, shown.length - 1));
  const r = shown[safeI];
  const next = () => setI((v) => (v + 1) % Math.max(1, shown.length));
  const reelComments = [
    { who: "ingrid_v", t: "Dette så utrolig godt ut! 😍", time: "1 t", likes: 4, av: "av-d" },
    { who: "magnus.l", t: "Må prøve denne i helgen.", time: "2 t", likes: 1, av: "av-a" },
    { who: "hamse.ali99", t: "Leverer dere til Fyllingsdalen? 🙏", time: "3 t", likes: 0, av: "av-c" },
  ];
  return (
    <div className="rl">
      <div className="rl-media" style={{ background: r ? r.grad : "#1a1030" }} onClick={next}></div>
      <div className="rl-progress">
        {shown.map((_, k) => <div className="seg" key={k}><div className="fill" style={{ width: k < safeI ? "100%" : k === safeI ? "55%" : "0%" }}></div></div>)}
      </div>
      <div className="rl-cats">
        {cats.map((c) => (
          <button key={c.id} className={"rl-cat" + (cat === c.id ? " on" : "")} onClick={(e) => { e.stopPropagation(); setCat(c.id); }}>
            <Icon name={c.icon} size={13} />{c.label}
          </button>
        ))}
      </div>
      <div className="rl-top"><button className="rl-cam" onClick={(e) => { e.stopPropagation(); toast && toast("Kamera er ikke tilgjengelig i demoen"); }}><Icon name="camera" size={18} /></button></div>
      {r ? (
      <React.Fragment>
      <div className="rl-rail">
        <div className={"act" + (liked[safeI] ? " on" : "")} onClick={() => setLiked((s) => ({ ...s, [safeI]: !s[safeI] }))}>
          <div className="bub"><Icon name="heart" size={22} fill={!!liked[safeI]} /></div>
          <span className="n">{(r.likes + (liked[safeI] ? 1 : 0))}</span>
        </div>
        <div className="act" onClick={() => setComments(true)}><div className="bub"><Icon name="message" size={22} /></div><span className="n">{r.comments}</span></div>
        <div className="act" onClick={() => toast && toast("Lenke kopiert")}><div className="bub"><Icon name="send" size={20} /></div></div>
        <div className="act" onClick={() => toast && toast("Lagret")}><div className="bub"><Icon name="dotsV" size={20} /></div></div>
        <div className={"thumb " + r.av}></div>
      </div>
      <div className="rl-author">
        <div className="who">
          <div className={"av " + r.av}></div>
          <span className="handle">{r.handle}</span>
          <button className="follow" data-following={!!following[safeI]} onClick={() => setFollowing((s) => { const n = { ...s, [safeI]: !s[safeI] }; toast && toast(n[safeI] ? ("Følger " + r.handle) : "Sluttet å følge"); return n; })}>{following[safeI] ? "Følger" : "Følg"}</button>
        </div>
        <div className="music"><Icon name="music" size={14} />{r.music}</div>
        <div className="cap">{r.cap}</div>
      </div>
      </React.Fragment>
      ) : (
        <div className="rl-empty"><Icon name="layers" size={48} /><h3>Ingen sveip her ennå</h3><p>Prøv en annen kategori.</p></div>
      )}
      <div className="rl-nav">
        <div className="b" onClick={() => onTab("home")}><Icon name="home" size={24} /></div>
        <div className="b" onClick={() => onTab("search")}><Icon name="search" size={24} /></div>
        <div className="rl-create" onClick={() => toast && toast("Lag en reel — kommer snart")}><Icon name="plus" size={22} strokeWidth={2.4} /></div>
        <div className="b on"><Icon name="grid3" size={22} /></div>
        <div className="b" onClick={() => onTab("profile")}><Icon name="user" size={24} /></div>
      </div>
      <CommentsSheet open={comments} onClose={() => setComments(false)} seed={reelComments} toast={toast} />
    </div>
  );
}
window.CustomerReels = CustomerReels;
