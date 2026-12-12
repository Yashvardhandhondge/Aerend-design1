/* Reen Dugnad — delelenker i appen: merke på kampanjekort, del-knapp med
   alltid synlig poenglinje, delingsark med personlig lenke, «Delinger» i
   profilen og varslene. Data og tekster fra window.DG_SHARE (lib/share-links.js)
   — ingen satser eller tekster hardkodet her. Farger via --ae-purple-* /
   --club-accent, som club-theme.js overstyrer per klubb. */

function useDgShare() {
  const [, force] = React.useReducer((x) => x + 1, 0);
  React.useEffect(() => { window.addEventListener("dg:share", force); return () => window.removeEventListener("dg:share", force); }, []);
  return window.DG_SHARE;
}
const dgShareOn = () => !!(window.DG_SHARE && window.DG_SHARE.cfg().enabled);
const dgShareRel = (ts) => {
  const d = Math.floor((Date.now() - ts) / 864e5);
  return d <= 0 ? "I dag" : d === 1 ? "I går" : d + " dager siden";
};

/* Merket på kampanjekortet — muligheten skal synes allerede i oversikten. */
function DgShareBadge({ compact, inline }) {
  const S = useDgShare();
  if (!dgShareOn()) return null;
  return <span className={"dgsh-badge" + (compact ? " dgsh-badge--sm" : "") + (inline ? " dgsh-badge--inline" : "")}><Icon name="share" size={11} strokeWidth={2.6} />{S.t("badge")}</span>;
}

/* Del-knappen på detaljsiden. Poenglinja står ALLTID under knappen, ikke bare i arket. */
function DgShareCampaignBtn({ campaign, onOpen, style }) {
  const S = useDgShare();
  if (!dgShareOn()) return null;
  return (
    <div className="dgsh-cta" style={style}>
      <button className="ae-btn ae-btn--secondary dg-sharebtn dg-sharebtn--row" onClick={onOpen}>
        <span className="lead"><Icon name="share" size={18} /></span>
        <span className="lbl">Del kampanjen</span>
        <span className="dg-share-reward">+{S.points()} per kjøp</span>
      </button>
      <div className="dgsh-hint"><Icon name="star" size={12} fill />{S.t("hint")}</div>
    </div>
  );
}

/* Delingsark: personlig lenke + ferdig norsk tekst. Ingen poeng for selve
   delingen — bekreftelsen sier hva som faktisk gir poeng. */
function DgCampaignShareSheet({ open, campaign: c, onClose, toast }) {
  const S = useDgShare();
  const [done, setDone] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => { if (open) { setDone(false); setCopied(false); } }, [open]);
  if (!open || !c || !S) return null;
  const link = S.linkFor(c);
  const text = S.shareText(c);
  const copy = () => {
    try { navigator.clipboard && navigator.clipboard.writeText("https://" + link.url); } catch (e) {}
    setCopied(true); if (typeof dgHaptic === "function") dgHaptic("tap");
    setTimeout(() => setCopied(false), 1600);
  };
  const targets = [
    { id: "vipps", nm: "Vipps", img: "dugnad/assets/vipps-mark.png" },
    { id: "msg", nm: "Meldinger", ic: "message" },
    { id: "copy", nm: "Kopier", ic: "copy" },
    { id: "more", nm: "Mer", ic: "share" },
  ];
  const pick = (t) => {
    if (typeof dgHaptic === "function") dgHaptic("win");
    if (t.id === "copy") { try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (e) {} }
    if (t.id === "more" && navigator.share) navigator.share({ text: text }).catch(() => {});
    S.recordShare(c);
    setDone(true);
    setTimeout(onClose, 2100);
  };
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet dg-sharesheet dgsh-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="dg-msheet-grab"></div>
        {done ? (
          <div className="dg-share-done">
            <div className="burst"><Icon name="check" size={34} strokeWidth={2.6} /></div>
            <h2>Lenken er delt</h2>
            <p>{S.t("hint")}</p>
          </div>
        ) : (
          <React.Fragment>
            <div className="dg-share-head">
              <h2>Del kampanjen</h2>
              <p>{c.title} · {c.club} {c.team}</p>
            </div>
            <div className="dg-share-reward-banner">
              <span className="ic"><Icon name="star" size={16} fill /></span>
              <div className="tx"><div className="t">+{S.points()} poeng per kjøp</div><div className="s">{S.t("hint")}</div></div>
            </div>
            <div className="dgsh-link">
              <span className="ic"><Icon name="link" size={16} /></span>
              <span className="url">{link.url}</span>
              <button className={copied ? "on" : ""} onClick={copy}>{copied ? <React.Fragment><Icon name="check" size={13} strokeWidth={3} />Kopiert</React.Fragment> : "Kopier"}</button>
            </div>
            <div className="dgsh-preview"><span className="lbl">Ferdig tekst</span>{text}</div>
            <div className="dg-share-targets">
              {targets.map((t) => (
                <button key={t.id} onClick={() => pick(t)}>
                  <span className="ic">{t.img ? <img src={t.img} alt="" /> : <Icon name={t.ic} size={22} />}</span>
                  <span className="nm">{t.nm}</span>
                </button>
              ))}
            </div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

function DgShareRow({ r, onOpen }) {
  const c = r.camp;
  return (
    <button className="dgsh-row" onClick={() => onOpen && onOpen(r)}>
      <span className="thumb"><image-slot id={"mkslot-" + r.campId + "-hero"} shape="rounded" radius="12" placeholder=""></image-slot></span>
      <span className="tx">
        <span className="t">{c.title}</span>
        <span className="s">{c.team} · delt {r.shares} {r.shares === 1 ? "gang" : "ganger"}</span>
      </span>
      <span className="num">
        <b>+{r.points}</b>
        <i>{r.purchases} {r.purchases === 1 ? "kjøp" : "kjøp"}</i>
      </span>
    </button>
  );
}

/* Profil — «Delinger». Holdt atskilt fra «Verv venner»: verving = ny bruker,
   deling = kjøp via lenke. */
function DgSharesSection({ onOpen, onCampaign }) {
  const S = useDgShare();
  if (!dgShareOn()) return null;
  const m = S.myShares();
  return (
    <div>
      <div className="dg-label">Delinger</div>
      <div className="dgsh-sum">
        <button className="top" onClick={onOpen}>
          <span className="ic"><Icon name="share" size={20} /></span>
          <span className="tot"><b>{m.totalPoints}</b><i>poeng fra delinger</i></span>
          <span className="chip">{m.totalPurchases} kjøp via lenkene dine</span>
          <Icon name="chevRight" size={18} className="go" />
        </button>
        <div className="exp">{S.t("sharesExplain")}</div>
        {m.rows.length === 0
          ? <div className="empty">Del en kampanje for å komme i gang.</div>
          : m.rows.slice(0, 3).map((r) => <DgShareRow key={r.campId} r={r} onOpen={() => onCampaign && onCampaign(r)} />)}
        {m.rows.length > 3 && <button className="all" onClick={onOpen}>Se alle {m.rows.length} delinger<Icon name="chevRight" size={14} strokeWidth={2.5} /></button>}
      </div>
    </div>
  );
}

function DgSharesScreen({ onBack, onCampaign, onShare, nav }) {
  const S = useDgShare();
  const m = S.myShares();
  const live = (r) => (window.MK_CAMPAIGNS || []).find((c) => c.id === r.campId);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Delinger</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "4px 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dgsh-hero">
          <span className="lbl">Totalt fra delinger</span>
          <span className="big">{m.totalPoints}<i>poeng</i></span>
          <span className="sub">{m.totalPurchases} kjøp via lenkene dine · {m.rows.length} kampanjer delt</span>
        </div>
        <div className="dgsh-hint dgsh-hint--card"><Icon name="info" size={14} />{S.t("sharesExplain")}</div>
        <div>
          <div className="dg-label">Kampanjer du har delt</div>
          <div className="dgsh-sum dgsh-sum--list">
            {m.rows.map((r) => (
              <div className="dgsh-rowwrap" key={r.campId}>
                <DgShareRow r={r} onOpen={() => { const c = live(r); if (c && onCampaign) onCampaign(c); }} />
                {live(r) && onShare && <button className="dgsh-again" onClick={() => onShare(live(r))}><Icon name="share" size={13} />Del igjen</button>}
              </div>
            ))}
          </div>
        </div>
        <div className="dgsh-note"><Icon name="lock" size={13} />Du ser bare antall kjøp og poeng — aldri hvem som kjøpte.</div>
      </div>
      {nav ? <DGNav active="profil" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* Varsler — utvider eksisterende feed. Seeds bygges fra malene og live data. */
function dgShareNotifs() {
  const S = window.DG_SHARE;
  if (!S || !S.cfg().enabled) return [];
  const m = S.myShares();
  const out = [];
  const last = m.rows.find((r) => r.purchases > 0);
  if (last) out.push({ id: "sh-buy-seed", cat: "sosial", ic: "share", t: S.t("notifBuyTitle"), s: S.t("notifBuyBody", { kampanje: last.camp.title, kilde: S.cfg().domain }), when: "1 t siden", day: "I dag", unread: true, go: "delinger" });
  const camp = (window.MK_CAMPAIGNS || []).find((c) => c.id === "fana-g1213");
  if (camp) out.push({ id: "sh-camp-seed", cat: "kampanje", ic: "box", t: S.t("notifCampTitle"), s: S.t("notifCampBody", { lag: camp.team, kampanje: camp.title }), when: "i dag 08:30", day: "I dag", unread: true, go: "campaign", campId: camp.id });
  return out;
}

/* Server-bekreftet kjøp via lenken (demo-utløser). Feedback = T1 count-up +
   Sosialt-varsel. Ingen egen pop-up. */
window.dgSharePurchase = function (campId, source) {
  const S = window.DG_SHARE; if (!S) return null;
  const a = S.recordPurchase(campId, { source: source || "web" });
  if (a.status !== "tildelt") return a;
  const c = S.campMeta(campId);
  if (!(window.DG_ANIM && window.DG_ANIM.points === false)) window.dispatchEvent(new CustomEvent("dg:pointsgain", { detail: { points: a.points } }));
  window.dispatchEvent(new CustomEvent("dg:notif", { detail: {
    id: "sh-" + a.id, cat: "sosial", ic: "share", t: S.t("notifBuyTitle", { poeng: a.points }),
    s: S.t("notifBuyBody", { kampanje: c.title, kilde: a.source === "web" ? S.cfg().domain : "appen" }),
    when: "nå", day: "I dag", unread: true, go: "delinger" } }));
  return a;
};

Object.assign(window, { useDgShare, DgShareBadge, DgShareCampaignBtn, DgCampaignShareSheet, DgSharesSection, DgSharesScreen, dgShareNotifs });
