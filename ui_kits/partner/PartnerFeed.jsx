/* Partner — Ærend Feed: butikkens egen feed-profil + publisering av innhold.
   Butikken ser profilen sin (innlegg, følgere, historie) og kan publisere nye
   innlegg og historier rett inn i den sosiale Ærend-feeden kundene ser. */

const PF_STORE = { name: "Forstandsby Store", grad: "linear-gradient(135deg,#9b7fd4,#6a4f9e)", followers: "12K", bio: "Restaurant · Se innlegg og historier" };
const PF_CATEGORIES = [
  { name: "Restaurant", ic: "store" }, { name: "Mote", ic: "shirt" }, { name: "Mat & fisk", ic: "box" },
  { name: "Kunst", ic: "sparkle" }, { name: "Gaver", ic: "tag" }, { name: "Interiør", ic: "home" },
];
const PF_GRADS = [
  "linear-gradient(135deg,#f4a36a,#c44e2f)",
  "linear-gradient(135deg,#e8b04a,#b5701c)",
  "linear-gradient(135deg,#7fbfa8,#3f7e68)",
  "linear-gradient(135deg,#e89bb8,#b8557e)",
  "linear-gradient(135deg,#9b7fd4,#6a4f9e)",
  "linear-gradient(135deg,#8a9bd8,#4b5da8)",
];
const PF_SEED = [
  { id: "s1", bg: "linear-gradient(135deg,#f4a36a,#c44e2f)", cap: "Dagens laksenigiri er klar 🍣 Friskt råstoff levert i morges.", likes: 142, comments: 12, time: "2 timer siden" },
  { id: "s2", bg: "linear-gradient(135deg,#e89bb8,#b8557e)", cap: "Kjøp 2 desserter, få 1 gratis i helgen 🍰", likes: 31, comments: 2, time: "1 dag siden" },
  { id: "s3", bg: "linear-gradient(135deg,#7fbfa8,#3f7e68)", cap: "Ny på menyen: poke bowl verde 🥗", likes: 54, comments: 3, time: "3 dager siden" },
];

/* ---- Compose: nytt innlegg / historie ---- */
function PFCompose({ kind, onBack, onPublish }) {
  const isStory = kind === "story";
  const [bg, setBg] = React.useState(PF_GRADS[0]);
  const [img, setImg] = React.useState(null);
  const [cap, setCap] = React.useState("");
  const [cat, setCat] = React.useState(PF_CATEGORIES[0]);
  const fileRef = React.useRef(null);
  const onFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setImg(r.result); r.readAsDataURL(f); };
  const bgVal = img ? `url(${img}) center/cover` : bg;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>{isStory ? "Ny historie" : "Nytt innlegg"}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="psub-body">
        <div style={{ borderRadius: 18, background: bgVal, height: isStory ? 320 : 220, marginBottom: 16, position: "relative", overflow: "hidden" }}>
          <button onClick={() => fileRef.current.click()} style={{ position: "absolute", bottom: 12, right: 12, background: "rgba(255,255,255,.92)", border: "none", borderRadius: 999, padding: "8px 14px", fontWeight: 700, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", color: "var(--ae-midnight)" }}><Icon name="camera" size={15} />{img ? "Bytt bilde" : "Last opp bilde"}</button>
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
        </div>
        {!img && (
          <React.Fragment>
            <div className="psub-label">Velg farge</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
              {PF_GRADS.map((g) => (
                <button key={g} onClick={() => setBg(g)} style={{ width: 44, height: 44, borderRadius: 12, background: g, cursor: "pointer", border: bg === g ? "3px solid var(--ae-purple-600)" : "3px solid transparent" }}></button>
              ))}
            </div>
          </React.Fragment>
        )}
        {!isStory && (
          <React.Fragment>
            <div className="psub-label">Kategori</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
              {PF_CATEGORIES.map((k) => (
                <button key={k.name} onClick={() => setCat(k)} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: "none", cursor: "pointer", borderRadius: 999, padding: "9px 14px", fontSize: 13, fontWeight: 700, background: cat.name === k.name ? "var(--ae-purple-600)" : "var(--ae-gray-100,#efecf6)", color: cat.name === k.name ? "#fff" : "var(--ae-gray-600,#5a5470)" }}><Icon name={k.ic} size={14} />{k.name}</button>
              ))}
            </div>
            <div className="psub-label">Bildetekst</div>
            <textarea value={cap} onChange={(e) => setCap(e.target.value)} placeholder="Skriv en bildetekst til innlegget…" rows={4}
              style={{ width: "100%", border: "1.5px solid var(--ae-gray-200,#e2ddf0)", borderRadius: 14, padding: "12px 14px", fontSize: 14, fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box" }}></textarea>
          </React.Fragment>
        )}
        <button className="ae-btn ae-btn--primary" style={{ width: "100%", marginTop: 18 }} onClick={() => onPublish({ bg: img ? bgVal : bg, cap: cap.trim(), cat: cat.name })}>
          <Icon name="send" size={17} />{isStory ? "Del historie" : "Publiser innlegg"}
        </button>
        <div className="pc-ov-note" style={{ marginTop: 16 }}>
          <Icon name="info" size={18} />
          <span>{isStory ? "Historien vises i 24 timer øverst i Ærend-feeden." : "Innlegget vises i Ærend-feeden til kunder som følger butikken."}</span>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- Post detail ---- */
function PFPostDetail({ post, onBack, onShare }) {
  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Innlegg</h1>
        <button className="ae-back" onClick={onShare} title="Del"><Icon name="share" size={18} /></button>
      </div>
      <div className="psub-body" style={{ padding: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
          <span style={{ width: 34, height: 34, borderRadius: 999, background: PF_STORE.grad }}></span>
          <span style={{ fontWeight: 800, fontSize: 14, color: "var(--ae-midnight)" }}>{PF_STORE.name}</span>
        </div>
        <div style={{ height: 300, background: post.bg }}></div>
        <div style={{ padding: "12px 16px" }}>
          <div style={{ display: "flex", gap: 16, marginBottom: 8, color: "var(--ae-midnight)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 700, fontSize: 14 }}><Icon name="heart" size={22} fill />{post.likes}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 700, fontSize: 14 }}><Icon name="message" size={21} />{post.comments}</span>
          </div>
          {post.cat && <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "var(--ae-purple-100,#ece5fb)", color: "var(--ae-purple-700,#5b3fa0)", borderRadius: 999, padding: "4px 11px", fontSize: 12, fontWeight: 700, marginBottom: 8 }}><Icon name="tag" size={12} />{post.cat}</span>}
          {post.cap && <div style={{ fontSize: 14, color: "var(--ae-midnight)", lineHeight: 1.5 }}><b>{PF_STORE.name}</b> {post.cap}</div>}
          <div style={{ fontSize: 12.5, color: "var(--ae-gray-500)", marginTop: 8 }}>{post.time}</div>
          <button className="ae-btn ae-btn--primary" style={{ width: "100%", marginTop: 16 }} onClick={onShare}><Icon name="share" size={17} />Del til sosiale medier</button>
        </div>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ---- Del til sosiale medier — ruter følgere til tilbudet i Ærend-appen ---- */
function PFShareSheet({ post, onClose, toast }) {
  const link = "aerend.no/f/forstandsby" + (post && post.id ? "/" + post.id : "");
  const chans = [
    { id: "instagram", label: "Instagram Story", grad: "linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)", ic: "camera" },
    { id: "facebook", label: "Facebook", grad: "linear-gradient(135deg,#4267B2,#2b4a8b)", ic: "user" },
    { id: "x", label: "X", grad: "linear-gradient(135deg,#111,#333)", ic: "send" },
    { id: "snap", label: "Snapchat", grad: "linear-gradient(135deg,#fffc00,#e6c700)", ic: "sparkle" },
  ];
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end", background: "rgba(20,16,40,.42)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: "22px 22px 0 0", padding: "10px 18px 24px" }}>
        <div style={{ width: 40, height: 5, borderRadius: 999, background: "var(--ae-gray-200,#e2ddf0)", margin: "0 auto 14px" }}></div>
        <div style={{ fontWeight: 800, fontSize: 17, color: "var(--ae-midnight)", marginBottom: 2 }}>Del innlegget</div>
        <div style={{ fontSize: 13, color: "var(--ae-gray-500)", marginBottom: 16 }}>Følgerne dine sendes rett til tilbudet i Ærend-appen.</div>
        <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
          {chans.map((ch) => (
            <button key={ch.id} onClick={() => { onClose(); toast("Deler til " + ch.label + " ✓"); }} style={{ flex: 1, border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
              <span style={{ width: 54, height: 54, borderRadius: 16, background: ch.grad, color: "#fff", display: "grid", placeItems: "center" }}><Icon name={ch.ic} size={22} /></span>
              <span style={{ fontSize: 11, color: "var(--ae-gray-600,#5a5470)", fontWeight: 600 }}>{ch.label}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--ae-lavender,#f3f0fb)", borderRadius: 13, padding: "12px 14px", marginBottom: 12 }}>
          <Icon name="link" size={17} style={{ color: "var(--ae-purple-600)" }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: "var(--ae-midnight)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{link}</span>
          <button className="ae-btn ae-btn--secondary" style={{ height: 36, padding: "0 14px", fontSize: 13 }} onClick={() => { onClose(); toast("Lenke kopiert ✓"); }}><Icon name="copy" size={14} />Kopier</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "var(--ae-gray-500)" }}><Icon name="info" size={14} />Lenken åpner butikken din og tilbudet i Ærend-appen.</div>
      </div>
    </div>
  );
}

/* ---- Feed profile (hoved) ---- */
function PartnerFeed({ onBack, toast }) {
  const [view, setView] = React.useState("profile"); // profile | compose-post | compose-story | post
  const [posts, setPosts] = React.useState(PF_SEED);
  const [hasStory, setHasStory] = React.useState(true);
  const [active, setActive] = React.useState(null);
  const [sharePost, setSharePost] = React.useState(null);

  const publishPost = (data) => {
    const np = { id: "n" + Date.now(), bg: data.bg, cap: data.cap, cat: data.cat, likes: 0, comments: 0, time: "Akkurat nå" };
    setPosts((ps) => [np, ...ps]);
    setView("profile");
    toast("Innlegg publisert i Ærend Feed ✓");
    setSharePost(np);
  };
  const publishStory = () => { setHasStory(true); setView("profile"); toast("Historie publisert ✓"); };

  if (view === "compose-post") return <PFCompose kind="post" onBack={() => setView("profile")} onPublish={publishPost} />;
  if (view === "compose-story") return <PFCompose kind="story" onBack={() => setView("profile")} onPublish={publishStory} />;
  if (view === "post" && active) return (
    <React.Fragment>
      <PFPostDetail post={active} onBack={() => setView("profile")} onShare={() => setSharePost(active)} />
      {sharePost && <PFShareSheet post={sharePost} onClose={() => setSharePost(null)} toast={toast} />}
    </React.Fragment>
  );

  return (
    <React.Fragment>
      <StatusBar />
      <div className="psub-head">
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1>Ærend Feed</h1>
        <button className="ae-back" onClick={() => setView("compose-post")} title="Nytt innlegg"><Icon name="plus" size={20} /></button>
      </div>
      <div className="psub-body">
        {/* profilkort */}
        <div className="psub-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
            <span onClick={() => hasStory && setView("compose-story")} style={{ width: 66, height: 66, borderRadius: 999, padding: 3, background: hasStory ? "linear-gradient(135deg,#f0a868,#c4622e)" : "var(--ae-gray-200,#e2ddf0)", display: "inline-flex", cursor: hasStory ? "pointer" : "default" }}>
              <span style={{ flex: 1, borderRadius: 999, background: PF_STORE.grad, border: "2.5px solid #fff" }}></span>
            </span>
            <div style={{ display: "flex", flex: 1, justifyContent: "space-around", textAlign: "center" }}>
              <div><div style={{ fontWeight: 800, fontSize: 17, color: "var(--ae-midnight)" }}>{posts.length}</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)" }}>Innlegg</div></div>
              <div><div style={{ fontWeight: 800, fontSize: 17, color: "var(--ae-midnight)" }}>{PF_STORE.followers}</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)" }}>Følgere</div></div>
              <div><div style={{ fontWeight: 800, fontSize: 17, color: "var(--ae-midnight)" }}>4,9</div><div style={{ fontSize: 12, color: "var(--ae-gray-500)" }}>Vurdering</div></div>
            </div>
          </div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ae-midnight)" }}>{PF_STORE.name}</div>
          <div style={{ fontSize: 13, color: "var(--ae-gray-500)", marginBottom: 14 }}>{PF_STORE.bio}</div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="ae-btn ae-btn--primary" style={{ flex: 1, height: 42, fontSize: 14 }} onClick={() => setView("compose-post")}><Icon name="plus" size={15} />Nytt innlegg</button>
            <button className="ae-btn ae-btn--secondary" style={{ flex: 1, height: 42, fontSize: 14 }} onClick={() => setView("compose-story")}><Icon name="sparkle" size={15} />Del historie</button>
          </div>
        </div>

        <div className="psub-label">Dine innlegg</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
          {posts.map((p) => (
            <div key={p.id} style={{ position: "relative" }}>
              <button onClick={() => { setActive(p); setView("post"); }} style={{ width: "100%", aspectRatio: "1", border: "none", borderRadius: 8, background: p.bg, cursor: "pointer", position: "relative", overflow: "hidden" }}>
                {p.time === "Akkurat nå" && <span style={{ position: "absolute", top: 6, left: 6, background: "rgba(255,255,255,.92)", borderRadius: 6, padding: "2px 6px", fontSize: 8.5, fontWeight: 800, color: "var(--ae-purple-700,#5b3fa0)" }}>NY</span>}
              </button>
              <button onClick={() => setSharePost(p)} title="Del" style={{ position: "absolute", bottom: 6, right: 6, width: 28, height: 28, borderRadius: 999, border: "none", background: "rgba(255,255,255,.92)", color: "var(--ae-purple-700,#5b3fa0)", display: "grid", placeItems: "center", cursor: "pointer", boxShadow: "0 1px 4px rgba(20,16,40,.2)" }}><Icon name="share" size={14} /></button>
            </div>
          ))}
        </div>
        <div style={{ height: 20 }}></div>
      </div>
      <div className="ae-home-indicator"></div>
      {sharePost && <PFShareSheet post={sharePost} onClose={() => setSharePost(null)} toast={toast} />}
    </React.Fragment>
  );
}
window.PartnerFeed = PartnerFeed;
