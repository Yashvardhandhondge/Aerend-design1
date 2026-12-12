/* Ærend Feed — accurate recreation of the built Customer feed.
   Instagram-style feed of posts from partner STORES (customers consume only).
   Source of truth: Aerend-Customer/lib/screens/feed/**  */

const FEED_STORES = {
  midori:   { id: "midori",   name: "Sushi no Midori", grad: "linear-gradient(135deg,#f4a36a,#c44e2f)", bio: "Fersk sushi i Bergen sentrum · Se innlegg og historier", posts: 48, followers: "7,1K", story: true },
  forno:    { id: "forno",    name: "Pizza Forno",     grad: "linear-gradient(135deg,#e8b04a,#b5701c)", bio: "Steinovnsbakt pizza · Markedet 3", posts: 32, followers: "4,3K", story: true },
  forstand: { id: "forstand", name: "Forstandsby Store", grad: "linear-gradient(135deg,#f0a07a,#c4653a)", bio: "Restaurant · Se innlegg og historier", posts: 61, followers: "12K", story: true },
  shakaraku:{ id: "shakaraku",name: "Shakaraku Joy",    grad: "linear-gradient(135deg,#d98a5a,#9c4e2e)", bio: "Smashburgere & sides · Bryggen 4", posts: 27, followers: "3,8K", story: false },
  mola:     { id: "mola",     name: "Mola Udon",        grad: "linear-gradient(135deg,#7fbfa8,#3f7e68)", bio: "Håndlaget udon · Torget 6", posts: 19, followers: "2,1K", story: true },
};

const FEED_POSTS = [
  { id: "p1", store: FEED_STORES.midori, source: "store", img: "img-sushi", cat: "Restaurant", likes: 142, comments: 12, cap: "Dagens laksenigiri er klar 🍣 Friskt råstoff levert i morges fra Fisketorget.", time: "2 timer siden", liked: false },
  { id: "p2", store: FEED_STORES.shakaraku, source: "store", img: "img-burger", cat: "Restaurant", likes: 98, comments: 7, cap: "Trøffel-smashburgeren er tilbake denne uken 🔥", time: "4 timer siden", liked: true },
  { id: "p3", store: FEED_STORES.forno, source: "store", img: "img-pizza", cat: "Restaurant", likes: 76, comments: 5, cap: "Margherita rett fra steinovnen. Hvem blir sulten? 🍕", time: "6 timer siden", liked: false },
  { id: "p4", store: FEED_STORES.mola, source: "store", img: "img-bowl", cat: "Mat & fisk", likes: 54, comments: 3, cap: "Ny på menyen: poke bowl verde 🥗", time: "8 timer siden", liked: false },
  // Publisert av Ærend på vegne av butikkene (vises IKKE på butikkens egen feed-profil)
  { id: "a1", store: FEED_STORES.midori, source: "aerend", media: "video", img: "img-sushi", cat: "Restaurant", likes: 340, comments: 21, cap: "Ærend-eksklusivt 🍣 20% på alle sushifat hos Sushi no Midori — kun denne uken!", time: "1 time siden", liked: false },
  { id: "a2", store: FEED_STORES.forno, source: "aerend", media: "image", img: "img-pizza", cat: "Restaurant", likes: 210, comments: 9, cap: "Ukens Ærend-tilbud 🔥 2 steinovnspizzaer til 199 kr hos Pizza Forno.", time: "3 timer siden", liked: false },
  { id: "a3", store: FEED_STORES.mola, source: "aerend", media: "image", img: "img-udon", cat: "Mat & fisk", likes: 156, comments: 6, cap: "Kald dag? Ærend spanderer gratis toppings på all udon hos Mola Udon i dag 🍜", time: "5 timer siden", liked: false },
];

/* Browse categories — mirrors the admin category wheel (Restaurant, Mote, …). */
const AE_BROWSE_CATS = window.AE_BROWSE_CATS || (window.AE_BROWSE_CATS = [
  { id: "all", label: "Alle", icon: "grid3" },
  { id: "Restaurant", label: "Restaurant", icon: "store" },
  { id: "Mote", label: "Mote", icon: "tag" },
  { id: "Mat & fisk", label: "Mat & fisk", icon: "cart" },
  { id: "Kunst", label: "Kunst", icon: "sparkle" },
  { id: "Gaver", label: "Gaver", icon: "heart" },
  { id: "Interiør", label: "Interiør", icon: "home" },
]);

const FEED_COMMENTS = [
  { who: "ingrid_v", t: "Dette ser utrolig godt ut! 😍", time: "1 t", likes: 4 },
  { who: "magnus.l", t: "Bestilte i går — anbefales sterkt.", time: "2 t", likes: 2 },
  { who: "hamse.ali99", t: "Leverer dere til Fyllingsdalen?", time: "3 t", likes: 0 },
];

/* ---- Post card ---- */
function FeedPostCard({ post, onStore, onComments, onVisit, onLike }) {
  const byAerend = post.source === "aerend";
  return (
    <div className="fd-post">
      <div className="phead">
        <div className="av" style={{ background: post.store.grad }} onClick={onStore}></div>
        <div className="nmwrap" onClick={onStore}>
          <span className="nm">{post.store.name}</span>
          {byAerend && <span className="byae"><img src="../../assets/aerend-mark-coral.svg" alt="" />Publisert av Ærend</span>}
        </div>
        <button className="keb"><Icon name="dotsV" size={20} /></button>
      </div>
      <div className={"pimg " + post.img}>
        {post.media === "video" && <span className="fd-play"><Icon name="video" size={24} /></span>}
      </div>
      <div className="pbody">
        <div className="pacts">
          <span className={"act" + (post.liked ? " liked" : " muted")} onClick={onLike}>
            <span className="ic"><Icon name="heart" size={26} fill={post.liked} /></span>{post.likes}
          </span>
          <span className="act muted" onClick={onComments}>
            <span className="ic"><Icon name="message" size={24} /></span>{post.comments}
          </span>
          <button className="visit" onClick={onVisit}>Besøk butikken</button>
        </div>
        {post.cat && <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(232,102,87,.12)", color: "var(--fd-primary-ink,#B84937)", borderRadius: 999, padding: "3px 10px", fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}><Icon name="tag" size={11} />{post.cat}</div>}
        {post.cap && <div className="cap"><b>{post.store.name}</b> {post.cap}</div>}
        {post.comments > 0 && <div className="cmt" onClick={onComments}>Se {post.comments} kommentarer</div>}
        <div className="tm">{post.time}</div>
      </div>
    </div>
  );
}

/* ---- Store profile ---- */
function FeedStoreProfile({ store, onBack, onVisit, onStory }) {
  const [following, setFollowing] = React.useState(false);
  const s = store || FEED_STORES.midori;
  const grid = ["img-sushi", "img-bowl", "img-cake", "img-pizza", "img-burger", "img-udon"];
  return (
    <div className="fd">
      <div className="fd-head">
        <button className="back" onClick={onBack}><Icon name="chevLeft" size={20} /></button>
        <span className="title" style={{ fontSize: 18, color: "var(--fd-text)" }}>{s.name}</span>
      </div>
      <div className="fd-scroll">
        <div className="fd-prof-card">
          <div className="fd-prof-top">
            <div className="fd-prof-av" onClick={s.story ? onStory : undefined} style={s.story ? {} : { background: "var(--fd-border)" }}>
              <div className="inner" style={{ background: s.grad }}></div>
            </div>
            <div className="fd-prof-stats">
              <div className="col"><div className="v">{s.posts}</div><div className="l">Innlegg</div></div>
              <div className="div"></div>
              <div className="col"><div className="v">{s.followers}</div><div className="l">Følgere</div></div>
              <div className="div"></div>
              <div className="col"><div className="v">—</div><div className="l">Følger</div></div>
            </div>
          </div>
          <div className="fd-prof-name">{s.name}</div>
          <div className="fd-prof-bio">{s.bio}</div>
          <div className="fd-prof-btns">
            <button className="follow" data-following={following} onClick={() => setFollowing((v) => !v)}>{following ? "Følger" : "Følg"}</button>
            <button className="visit" onClick={onVisit}>Besøk butikken</button>
          </div>
        </div>
        <div className="fd-grid">
          {grid.map((g, i) => <div className={"cell " + g} key={i}></div>)}
        </div>
        <div style={{ height: 24 }}></div>
      </div>
    </div>
  );
}

/* ---- Post detail (comments) ---- */
function FeedPostDetail({ post, onBack, onStore }) {
  const p = post || FEED_POSTS[0];
  return (
    <div className="fd">
      <div className="fd-detail-head">
        <button className="back" onClick={onBack}><Icon name="chevLeft" size={20} /></button>
        <span className="title">Innlegg</span>
      </div>
      <div className="fd-scroll">
        <FeedPostCard post={p} onStore={onStore} onComments={() => {}} onVisit={() => {}} onLike={() => {}} />
        <div style={{ padding: "4px 16px", fontSize: 13, fontWeight: 800, color: "var(--fd-muted)" }}>Kommentarer</div>
        {FEED_COMMENTS.map((c, i) => (
          <div className="fd-comment" key={i}>
            <div className="av">{c.who[0].toUpperCase()}</div>
            <div>
              <div className="body"><b>{c.who}</b> {c.t}</div>
              <div className="meta"><span>{c.time}</span>{c.likes > 0 && <span>{c.likes} likerklikk</span>}<span>Svar</span></div>
            </div>
          </div>
        ))}
        <div style={{ height: 16 }}></div>
      </div>
      <div className="fd-cinput">
        <div className="box">Legg til en kommentar…</div>
        <button className="send"><Icon name="send" size={18} /></button>
      </div>
    </div>
  );
}

/* ---- Feed shell (Home + Explore tabs) ---- */
function ConsumerFeed({ onClose, onVisitStore, onStories, comingSoon }) {
  const [tab, setTab] = React.useState("home");      // home | explore
  const [cat, setCat] = React.useState("all");        // category filter
  const [src, setSrc] = React.useState("store");      // store | aerend (feed section)
  const [sub, setSub] = React.useState(null);         // {type:'profile'|'detail', data}
  const [posts, setPosts] = React.useState(FEED_POSTS);
  const stories = Object.values(FEED_STORES).filter((s) => s.story);
  const toggleLike = (id) => setPosts((ps) => ps.map((p) => p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p));

  if (sub?.type === "profile") return <FeedStoreProfile store={sub.data} onBack={() => setSub(null)} onVisit={onVisitStore} onStory={onStories} />;
  if (sub?.type === "detail") return <FeedPostDetail post={sub.data} onBack={() => setSub(null)} onStore={() => setSub({ type: "profile", data: sub.data.store })} />;

  return (
    <div className="fd">
      <div className="fd-head">
        <button className="back" onClick={onClose}><Icon name="chevLeft" size={20} /></button>
        <img className="mono" src="../../assets/aerend-mark-coral.svg" alt="" />
        <span className="title">Ærend Feed</span>
        <span className="ico" onClick={comingSoon}><Icon name="heart" size={20} /></span>
        <span className="ico" onClick={comingSoon} style={{ marginLeft: 10 }}><Icon name="send" size={18} /></span>
      </div>

      {tab === "home" ? (
        <div className="fd-scroll">
          <div className="fd-stories">
            <div className="fd-story" onClick={comingSoon}>
              <div className="ring own"><div className="av"><Icon name="user" size={22} /></div><span className="add"><Icon name="plus" size={13} strokeWidth={2.6} /></span></div>
              <span className="lbl">Din historie</span>
            </div>
            {stories.map((s) => (
              <div className="fd-story" key={s.id} onClick={() => onStories(s)}>
                <div className="ring"><div className="av" style={{ background: s.grad }}></div></div>
                <span className="lbl">{s.name}</span>
              </div>
            ))}
          </div>
          <div className={"fd-sections" + (src === "aerend" ? " ae" : "")}>
            <span className="fd-seg-pill"></span>
            <button className={"fd-seg" + (src === "store" ? " on" : "")} onClick={() => setSrc("store")}>
              <Icon name="store" size={15} />Publisert av butikker
            </button>
            <button className={"fd-seg" + (src === "aerend" ? " on" : "")} onClick={() => setSrc("aerend")}>
              <img src="../../assets/aerend-mark-coral.svg" alt="" />Publisert av Ærend
            </button>
          </div>
          <div className="fd-cats">
            {AE_BROWSE_CATS.map((c) => (
              <button key={c.id} className={"fd-cat" + (cat === c.id ? " on" : "")} onClick={() => setCat(c.id)}>
                <Icon name={c.icon} size={14} />{c.label}
              </button>
            ))}
          </div>
          {(() => {
            const bySrc = posts.filter((p) => p.source === src);
            const shown = cat === "all" ? bySrc : bySrc.filter((p) => p.cat === cat);
            return shown.length ? shown.map((p) => (
            <FeedPostCard key={p.id} post={p}
              onStore={() => setSub({ type: "profile", data: p.store })}
              onComments={() => setSub({ type: "detail", data: p })}
              onVisit={onVisitStore}
              onLike={() => toggleLike(p.id)} />
            )) : (
              <div className="fd-empty">
                <div className="glyph"><Icon name="layers" size={56} /></div>
                <h3>{cat === "all" ? (src === "aerend" ? "Ingen Ærend-innlegg ennå" : "Feeden er tom") : "Ingen innlegg i " + cat}</h3>
                <p>{cat === "all" ? (src === "aerend" ? "Ærend-teamet legger ut tilbud på vegne av butikkene her." : "Følg butikkene dine for å se innleggene deres her.") : "Prøv en annen kategori eller se alle."}</p>
                {cat !== "all" && <button className="btn" onClick={() => setCat("all")}>Vis alle</button>}
              </div>
            );
          })()}
          <div style={{ height: 24 }}></div>
        </div>
      ) : (
        <div className="fd-scroll">
          <div className="fd-search-bar"><Icon name="search" size={16} />Søk butikker</div>
          <div style={{ padding: "4px 16px 8px", fontSize: 12.5, color: "var(--fd-muted)" }}>Søk etter en restaurant for å se innleggene deres</div>
          {Object.values(FEED_STORES).map((s) => (
            <div className="fd-result" key={s.id} onClick={() => setSub({ type: "profile", data: s })}>
              <div className="av" style={{ background: s.grad }}></div>
              <div><div className="nm">{s.name}</div><div className="sub">{s.bio}</div></div>
            </div>
          ))}
          <div style={{ height: 24 }}></div>
        </div>
      )}

      <div className="fd-nav">
        <div className={"item" + (tab === "home" ? " on" : "")} onClick={() => setTab("home")}><Icon name="home" size={30} fill={tab === "home"} /></div>
        <div className={"item" + (tab === "explore" ? " on" : "")} onClick={() => setTab("explore")}><Icon name="search" size={30} /></div>
      </div>
    </div>
  );
}
window.ConsumerFeed = ConsumerFeed;
