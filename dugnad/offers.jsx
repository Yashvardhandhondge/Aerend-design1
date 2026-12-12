/* Ærend Dugnad — bottom-nav screens for dugnad mode:
     · TilbudScreen  — offers from the club's sponsor stores
     · CartScreen    — review the store cart → checkout
     · ProfileScreen — user, club, membership, account
   All reuse the existing .dg-* / .co-* / token system. CLUB_SPONSORS, Crest,
   Icon, StatusBar and DGNav come from the other dugnad scripts (loaded first). */

/* Offers tied to the sponsor stores. store = a CLUB_SPONSORS entry so taps
   route through the same onStore handler (store / sportstore / toast). */
const OFFERS = [
  { store: CLUB_SPONSORS[0], tag: "2 for 1", ic: "flame", accent: "red",    hot: true, urgency: "Kun i dag", title: "Big Mac 2 for 1",                sub: "Hver tirsdag i mai" },
  { store: CLUB_SPONSORS[0], tag: "−25 %",  ic: "tag",   accent: "purple",                            title: "Stormeny til 99 kr",             sub: "Man–fre kl. 11–15" },
  { store: CLUB_SPONSORS[1], tag: "−20 %",  ic: "boot",  accent: "purple",  urgency: "Sesongstart",   title: "20 % på alle fotballsko",        sub: "Nike, adidas & Puma" },
  { store: CLUB_SPONSORS[1], tag: "Medlem", ic: "key",   accent: "amber",   member: true,             title: "Ekstra 15 % for klubbmedlemmer", sub: "Vis medlemsnummeret i kassen" },
  { store: CLUB_SPONSORS[2], tag: "Gratis", ic: "fish",  accent: "green",                             title: "Gratis edamame over 300 kr",     sub: "Sushi · levering & avhenting" },
  { store: CLUB_SPONSORS[3], tag: "Familie",ic: "heart", accent: "amber",   urgency: "Søndager",      title: "Barn spiser gratis",             sub: "Maks 2 barn per voksen" },
];

/* Inline "unlock member offers" field — shown at the top of Tilbud when the
   user has not yet added a membership number. Submits the number directly. */
function MemberUnlock({ club, onSet }) {
  const [v, setV] = React.useState("");
  const submit = () => { const t = v.trim(); if (t) onSet(t); };
  return (
    <div className="dg-unlock">
      <div className="dg-unlock-head">
        <span className="ic"><Icon name="key" size={18} /></span>
        <div className="tx">
          <div className="t">Lås opp medlemstilbud</div>
          <div className="s">Legg inn medlemsnummeret ditt hos {club.name} for å aktivere medlemsrabattene.</div>
        </div>
      </div>
      <div className="dg-unlock-row">
        <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Medlemsnummer" aria-label="Medlemsnummer" />
        <button onClick={submit} disabled={!v.trim()}>Lås opp</button>
      </div>
    </div>
  );
}

/* ============ TILBUD — sponsor offers ============ */
function TilbudScreen({ club, memberNo, onStore, onEditMember, onSetMember, nav }) {
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        <h1 style={{ flex: 1, paddingLeft: 4 }}>Tilbud</h1>
        <Crest team={club} size={34} />
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 12 }}>
        {!memberNo && <MemberUnlock club={club} onSet={onSetMember} />}
        <div className="dg-ctx-pill" style={{ alignSelf: "flex-start" }}><Icon name="heart" size={12} fill />Tilbud hos {club.name} sine sponsorer</div>
        {OFFERS.map((o, i) => {
          const locked = o.member && !memberNo;
          const active = o.member && memberNo;
          return (
            <button key={i} className={"dg-offer accent-" + o.accent + (locked ? " locked" : "") + (o.hot ? " hot" : "")} style={{ animationDelay: (i * 70) + "ms" }} onClick={() => locked ? onEditMember() : onStore(o.store)}>
              <span className="dg-offer-logo">
                <span className={"logo" + (o.store.logo ? " img" : "") + (o.store.dark ? " dark" : "")}>
                  {o.store.logo ? <img src={o.store.logo} alt={o.store.nm} /> : <Icon name={o.store.ic || "store"} size={22} />}
                </span>
              </span>
              <div className="bd">
                <div className="tags">
                  <span className="disc"><Icon name={o.ic} size={12} fill={o.ic === "heart" || o.ic === "flame"} />{o.tag}</span>
                  {o.urgency && <span className="urg"><span className="dot"></span>{o.urgency}</span>}
                  {o.member && <span className={"memtag" + (active ? " on" : "")}>{active ? "Aktiv for deg" : "Kun medlem"}</span>}
                </div>
                <div className="nm">{o.title}</div>
                <div className="store">{o.store.nm}</div>
                <div className="sub">{o.sub}</div>
                <div className="foot">
                  <span className="share"><Icon name="heart" size={10} fill />Andel til klubben</span>
                  {locked
                    ? <span className="go lock"><Icon name="key" size={12} />Lås opp</span>
                    : <span className="go">Se i butikk<Icon name="chevRight" size={14} /></span>}
                </div>
              </div>
              <span className="dg-offer-shine"></span>
            </button>
          );
        })}
      </div>
      <DGNav active="tilbud" {...nav} />
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ HANDLEKURV — store cart ============ */
function CartScreen({ foodCart, setFoodQty, team, onCheckout, onTilbud, onPromo, onTips, nav }) {
  const count = foodCart.reduce((s, i) => s + i.qty, 0);
  const subtotal = foodCart.reduce((s, i) => s + i.price * i.qty, 0);
  const club = Math.round(subtotal * 0.08);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        <h1 style={{ flex: 1, paddingLeft: 4 }}>Handlekurv</h1>
      </div>
      {count === 0 ? (
        <div className="ae-body" style={{ padding: "0 24px 120px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", flex: 1 }}>
          <div className="dg-cart-empty">
            <span className="ic"><Icon name="cart" size={30} /></span>
            <div className="t">Handlekurven er tom</div>
            <div className="s">Kjøp en matkasse fra et lag og støtt klubben direkte.</div>
            <button className="ae-btn ae-btn--primary" onClick={onTilbud} style={{ marginTop: 20, whiteSpace: "nowrap" }}><Icon name="box" size={18} />Se matkasser</button>
          </div>
        </div>
      ) : (
        <div className="ae-body" style={{ padding: "0 18px 130px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="dg-donate">
            <Crest team={team} size={42} fontSize={18} />
            <div className="body">
              <div className="t">Av denne bestillingen går <b>{club} kr</b> til {team.name}</div>
              <div className="s">Andelen trekkes fra butikkens margin — du betaler ikke mer</div>
            </div>
          </div>
          <div className="co-card">
            <div className="co-label">Dine varer</div>
            {foodCart.map((i) => (
              <div className="co-item" key={i.nm}>
                <div className={"ph " + (i.ph || "img-pizza")}></div>
                <div>
                  <div className="nm">{i.nm}</div>
                  <div className="dg-foodstep sm">
                    <button onClick={() => setFoodQty(i.nm, i.qty - 1)} aria-label="Færre"><Icon name="minus" size={14} /></button>
                    <span>{i.qty}</span>
                    <button onClick={() => setFoodQty(i.nm, i.qty + 1)} aria-label="Flere"><Icon name="plus" size={14} /></button>
                  </div>
                </div>
                <div className="pr" style={{ whiteSpace: "nowrap" }}>{i.price * i.qty} NOK</div>
              </div>
            ))}
          </div>
          <div className="oh-acts" style={{ padding: 0, marginTop: 0 }}>
            <button className="review" onClick={onPromo}><Icon name="tag" size={13} />Rabattkode</button>
            <button className="review" onClick={onTips}><Icon name="heart" size={13} fill />Tips til budet</button>
          </div>
          <button className="ae-btn ae-btn--primary" onClick={onCheckout} style={{ justifyContent: "space-between", marginTop: 2 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9, whiteSpace: "nowrap" }}><Icon name="bag" size={19} />Til kassen · {count} {count === 1 ? "vare" : "varer"}</span>
            <span style={{ background: "rgba(255,255,255,0.22)", borderRadius: 999, padding: "2px 12px", fontSize: 14, whiteSpace: "nowrap" }}>{subtotal} kr</span>
          </button>
        </div>
      )}
      <DGNav active="cart" {...nav} />
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ PROFIL ============ */
/* notifCount kommer fra verten når den eier lesetilstanden. Uten propen faller
   den tilbake til seedens antall, som er det de andre prototypene viser. */
function ProfileScreen({ onPurchases, noClub, noAccount, onCreateAccount, notifCount, club, memberNo, name, email, onEditMember, onSwitch, onLeaderboard, onDonate, onYourPoints, onRefer, onPickTeam, onEditProfile, onMatkasse, onRecap, onPlayerCard, onOrders, onAddress, onVisibility, onTransfer, onCareer, onTeamClubSwitch, onNotifs, onNotifSettings, onAppearance, onLanguage, onCity, onHelp, onWallet, onCards, onRefCode, onCredit, onEmergency, onTour, onShares, onOpenCampaign, subs, myTeamName, myTeamRank, points = 320, onLogout, toast, nav }) {
  useLang();
  const nUlest = notifCount == null ? (window.DG_NOTIFS || []).filter((n) => n.unread).length : notifCount;
  const row = (ic, t, s) => (
    <button className="row" onClick={() => toast && toast(t + " — kommer snart")}>
      <span className="ic"><Icon name={ic} size={18} /></span>
      <div className="tx"><div className="t">{t}</div>{s && <div className="s">{s}</div>}</div>
      <Icon name="chevRight" size={18} className="go" />
    </button>
  );
  /* Subscriptions: up to 3. Team-subs get the rich overview; a club-sub is shown as a row. */
  const subList = subs || [];
  const profBadges = dgBadges({ hasSub: subList.length > 0 });
  const profEarned = profBadges.filter((b) => b.earned).length;
  const teamSubs = subList.filter((s) => s.kind === "team");
  const clubSub = subList.find((s) => s.kind === "org");
  /* club er alltid satt (fallback til Reen for tema og nivånavn), så «har klubb»
     kan ikke utledes fra den. noClub kommer fra verten og er det som avgjør. */
  const hasClub = !noClub;
  /* Samme port som hjemskjermen: mangler klubb ELLER konto. */
  const gate = (tail) => (typeof dgGate === "function" ? dgGate({ noClub: noClub, noAccount: noAccount, onSwitch: onSwitch, onCreateAccount: onCreateAccount }, tail) : { locked: false });
  const clubShort = (club && club.short) || ORG.short;
  /* Personal points + level (always shown). */
  const lvls = (typeof LB_LEVELS !== "undefined" && LB_LEVELS) || [{ id: "supporter", min: 0, metal: "bronse" }];
  const lvl = lvls.reduce((a, l) => points >= l.min ? l : a, lvls[0]);
  const lvlNm = (typeof levelLabel !== "undefined") ? levelLabel(club, lvl.id) : ((club && club.short) || "Fana") + "-" + lvl.id;
  const METAL_TONE = { bronse: "bronze", solv: "silver", gull: "gold", platina: "platina" };
  const metalTone = METAL_TONE[lvl.metal] || "silver";
  const METAL_NAME = { bronse: "Bronse", solv: "Sølv", gull: "Gull", platina: "Platina" };
  const metalName = METAL_NAME[lvl.metal] || "Sølv";
  // STØ-rating for profil-header — samme kilde/metall→rating som STØ-kortet.
  const RATING_BY_TONE = { bronze: 74, silver: 84, gold: 93, platina: 99 };
  const stoRating = RATING_BY_TONE[metalTone] || 84;
  const STO_CHIP = { silver: { bg: "#eef1f5", tx: "#3f4a57" }, gold: { bg: "#fbf1d8", tx: "#7a5a12" }, bronze: { bg: "#f4e6d6", tx: "#7a4a1f" }, platina: { bg: "#eef2fb", tx: "#38426b" } };
  const stoChip = STO_CHIP[metalTone] || STO_CHIP.silver;
  const roleWord = lvl.id ? lvl.id.charAt(0).toUpperCase() + lvl.id.slice(1) : "Helt";
  const teamCrest = club && (club.logo || club.crest || club.init) ? club : { init: "Æ", crest: "var(--ae-purple-600)" };
  /* brukerens plassering i laget (etter poeng blant lagkameratene) */
  const meS = (typeof LB_SCORERS !== "undefined" && LB_SCORERS) ? LB_SCORERS.find((x) => x.me) : null;
  let teamRank = null, teamTotal = null;
  if (meS && myTeamName) {
    const mates = LB_SCORERS.filter((x) => x.teamId === meS.teamId).sort((a, b) => b.pts - a.pts);
    teamRank = mates.findIndex((x) => x.me) + 1;
    teamTotal = mates.length;
  }
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 8 }}>
        <h1 style={{ flex: 1, paddingLeft: 4 }}>{aeT("nav.profile")}</h1>
        {onNotifs && hasClub && !noAccount && (
          <button className="dg-prof-bell" onClick={onNotifs} aria-label={aeT("nav.notifications")}>
            <Icon name="bell" size={19} />
            <span className={"dot" + (nUlest > 0 ? " on" : "")}></span>
          </button>
        )}
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 18 }}>
        {noAccount ? (
          <button className="dg-prof-head guest" onClick={onCreateAccount}>
            <span className="av"><Icon name="user" size={28} /></span>
            <div className="tx">
              <div className="nm">Ikke innlogget<span className="chip">Gjest</span></div>
              <div className="em">Opprett konto for å lagre profil, poeng og bestillinger</div>
            </div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>
        ) : (
          <div className="dg-prof-head">
            <span className="av"><Icon name="user" size={30} /></span>
            <div className="tx"><div className="nm">{name || "Didrik Eide"}</div><div className="em">{email || "didrik@gmail.com"}</div></div>
            <button className="dg-prof-edit" onClick={() => onEditProfile ? onEditProfile() : (toast && toast("Rediger profil — kommer snart"))} aria-label="Rediger navn og e-post"><Icon name="edit" size={17} /></button>
          </div>
        )}

        {/* Raden bærer det neste steget, og teksten peker på samme sted som
            handlingen: klubb og lag er to ulike valg i appen. */}
        {!hasClub ? (
          <button className="dg-prof-tour" onClick={onSwitch}>
            <span className="ic"><Icon name="heart" size={20} fill /></span>
            <span className="tx"><span className="t">Velg klubben din</span><span className="s">Da går en andel av hver bestilling til klubbkassa</span></span>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        ) : noAccount ? (
          <button className="dg-prof-tour" onClick={onCreateAccount}>
            <span className="ic"><Icon name="user" size={20} /></span>
            <span className="tx"><span className="t">Opprett konto</span><span className="s">Da lagres poengene dine og du kan handle i appen</span></span>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        ) : !myTeamName && onPickTeam ? (
          <button className="dg-prof-tour" onClick={onPickTeam}>
            <span className="ic"><Icon name="shield" size={20} /></span>
            <span className="tx"><span className="t">Velg lag til din profil</span><span className="s">Da samler poengene dine seg hos laget ditt</span></span>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        ) : onTour && (
          <button className="dg-prof-tour" onClick={onTour}>
            <span className="ic"><Icon name="sparkle" size={20} fill /></span>
            <span className="tx"><span className="t">{aeT("tour.row")}</span><span className="s">{aeT("tour.rowSub")}</span></span>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        )}
        <div>
          <div className="dg-label">Dine poeng</div>
          {gate("samle poeng").locked
            ? <DgLocked {...gate("samle poeng")}>
                <DGPointsCard points={points} club={club} myTeam={null} onLeaderboard={onLeaderboard} onConnect={null} onPlayerCard={onPlayerCard || onYourPoints} />
              </DgLocked>
            : <DGPointsCard points={points} club={club} myTeam={(meS && myTeamName) ? meS.teamId : null} onLeaderboard={onLeaderboard} onConnect={onPickTeam || onLeaderboard} onPlayerCard={onPlayerCard || onYourPoints} />}
        </div>

        {/* Kampanjekjøp rett under poengene: en aktiv nedtelling er det mest
            tidsnære på skjermen, og poengene i kortet kommer nettopp fra disse
            kjøpene. Krever konto — kjøpene tilhører en bruker. */}
        {onPurchases && !noAccount && (
          <button className="dg-prof-tour dg-prof-purch" onClick={onPurchases}>
            <span className="ic"><Icon name="box" size={20} /></span>
            <span className="tx"><span className="t">Kampanjekjøp og oversikt</span><span className="s">Nedtelling, levering og arkiv</span></span>
            <Icon name="chevRight" size={18} className="go" />
          </button>
        )}

        {/* Tjen flere poeng — handlinger flyttet hit, rett under poengene.
            Låst uten klubb: hver handling gir poeng til en klubb. */}
        <DgLocked {...gate("tjene poeng")}>
        <div>
          <div className="dg-label">Tjen flere poeng</div>
          <div className="lb-ways">
            {hasClub && !noAccount && (
              <button className="row strong" onClick={onRefer}>
                <span className="ic"><Icon name="share" size={17} /></span>
                <div className="bd"><div className="t">Verv venner til {clubShort}</div><div className="s">Få flere ildsjeler med i klubben</div></div>
                <span className="pts"><Icon name="star" size={11} fill />+100</span>
              </button>
            )}
            <button className="row" onClick={onMatkasse} style={{ cursor: "pointer" }}>
              <span className="ic"><Icon name="box" size={17} /></span>
              <div className="bd"><div className="t">Kjøp en matkasse</div><div className="s">Lagenes matkasser — støtt et lag direkte</div></div>
              <span className="pts"><Icon name="star" size={11} fill />+50</span>
            </button>
            <button className="row" onClick={onDonate} style={{ cursor: "pointer" }}>
              <span className="ic"><Icon name="heart" size={17} fill /></span>
              <div className="bd"><div className="t">{subList.length ? "Din faste støtte" : "Støtt laget fast"}</div><div className="s">{subList.length ? "Administrer fast støtte" : "Fast månedlig støtte til laget"}</div></div>
              <span className="pts"><Icon name="star" size={11} fill />+20</span>
            </button>
          </div>
        </div>

        </DgLocked>

        {onShares && hasClub && !noAccount && typeof DgSharesSection !== "undefined" && <DgSharesSection onOpen={onShares} onCampaign={(r) => { const c = (window.MK_CAMPAIGNS || []).find((x) => x.id === r.campId); if (c && onOpenCampaign) onOpenCampaign(c); }} />}

        <DgLocked {...gate("låse opp merker")}>
        <div>
          <div className="dg-label">Dine poeng og merker</div>
          <button className="dg-prof-badges" onClick={onYourPoints}>
            <div className="emblems">
              {profBadges.map((b) => <span className="it" key={b.id}><BadgeEmblem icon={b.ic} tone={b.tone} size={42} locked={!b.earned} /></span>)}
            </div>
            <div className="meta"><span><b>{profEarned}</b> av {profBadges.length} merker låst opp</span><span className="go">{aeT("common.seeAll")}<Icon name="chevRight" size={14} strokeWidth={2.5} /></span></div>
          </button>
        </div>
        </DgLocked>

        {hasClub && (
          <div>
            <div className="dg-label">Min klubb</div>
            <button className="dg-prof-club" onClick={onSwitch}>
              <Crest team={club} size={46} />
              <div className="tx"><div className="nm">{club.name}</div><div className="s">{club.area}</div></div>
              <span className="chg">Bytt</span>
            </button>
          </div>
        )}
        {!hasClub && (
          <div>
            <div className="dg-label">Min klubb</div>
            <button className="dg-onb-choose" onClick={onSwitch}>
              <span className="ic"><Icon name="heart" size={19} fill /></span>
              <span className="lbl" style={{ color: "var(--ae-midnight)", fontWeight: 800 }}>Velg din klubb</span>
              <Icon name="chevRight" size={18} />
            </button>
          </div>
        )}

        {onTeamClubSwitch && (
          <button className="dg-transfer-opt teamswitch" onClick={onTeamClubSwitch}>
            <span className="ic"><Icon name="refresh" size={20} /></span>
            <div className="tx"><div className="t">Bytt lag eller klubb</div><div className="s">Bytt når som helst — velg klubb og lag</div></div>
            <span className="go"><Icon name="chevRight" size={18} /></span>
          </button>
        )}

        {teamSubs.length > 0 && (
        <div>
          <div className="dg-label">{"Lag du støtter (" + subList.length + "/3)"}</div>
            <div className="dg-supteam">
              <div className="teamlist">
                {teamSubs.map((s) => {
                  const t = lbTeam(s.team); const paused = s.status === "paused";
                  return (
                    <div className="trow" key={s.id}>
                      <span className="crest"><Icon name="shield" size={17} /></span>
                      <div className="tx">
                        <div className="nm">{t ? t.name : "Lag"}</div>
                        <div className="meta">#{lbRank(s.team)} av {LB_TEAMS.length} · {paused ? "pauset" : subNok(s.amount) + " kr/mnd"}</div>
                      </div>
                      <div className="badges">
                        <TierChip amount={s.amount} small />
                        <span className={"pill " + (paused ? "paused" : "active")}>{paused ? "Pauset" : "Aktiv"}</span>
                      </div>
                    </div>
                  );
                })}
                {clubSub && (
                  <div className="trow" key="club">
                    <span className="crest heart"><Icon name="heart" size={15} fill /></span>
                    <div className="tx">
                      <div className="nm">Hele {clubShort}</div>
                      <div className="meta">Hele klubben · {clubSub.status === "paused" ? "pauset" : subNok(clubSub.amount) + " kr/mnd"}</div>
                    </div>
                    <span className={"pill " + (clubSub.status === "paused" ? "paused" : "active")}>{clubSub.status === "paused" ? "Pauset" : "Aktiv"}</span>
                  </div>
                )}
              </div>
              <div className="ptsbar"><span className="k"><Icon name="star" size={13} fill />Dine poeng</span><span className="v">{points} poeng</span></div>
              <div className="acts">
                <button onClick={onDonate}><Icon name="heart" size={14} fill />Administrer</button>
                <button onClick={onYourPoints}><Icon name="star" size={14} fill />Dine poeng</button>
              </div>
            </div>
        </div>
        )}

        <DgLocked {...gate("delta")}>
        <div>
          <div className="dg-label">Lagkonkurranse</div>
          <div className="dg-prof-list">
            <button className="row" onClick={onLeaderboard}>
              <span className="ic amber"><Icon name="star" size={18} fill /></span>
              <div className="tx">
                <div className="t">{myTeamName ? myTeamName + " · #" + myTeamRank : "Lagkonkurranse"}</div>
                <div className="s">{myTeamName ? "Se standing, poeng og nivå" : "Velg lag og følg konkurransen"}</div>
              </div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onPlayerCard}>
              <span className="ic"><Icon name="shield" size={18} /></span>
              <div className="tx">
                <div className="t">Støttespiller-kort</div>
                <div className="s">Ditt samlekort — delbart</div>
              </div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onRecap}>
              <span className="ic"><Icon name="flag" size={18} /></span>
              <div className="tx">
                <div className="t">Din sesong-recap</div>
                <div className="s">Sesongen din i tall — delbar</div>
              </div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            {onTransfer && (
              <button className="row" onClick={onTransfer}>
                <span className="ic"><Icon name="refresh" size={18} /></span>
                <div className="tx">
                  <div className="t">Overgangsvinduet</div>
                  <div className="s">Rykk opp med laget eller bytt klubb</div>
                </div>
                <Icon name="chevRight" size={18} className="go" />
              </button>
            )}
            {onCareer && (
              <button className="row" onClick={onCareer}>
                <span className="ic"><Icon name="boot" size={18} /></span>
                <div className="tx">
                  <div className="t">Karrieren din</div>
                  <div className="s">Tidslinje over lagtilhørighet</div>
                </div>
                <Icon name="chevRight" size={18} className="go" />
              </button>
            )}
          </div>
        </div>
        </DgLocked>

        <DgLocked {...gate("se konto og betaling")}>
        <div>
          <div className="dg-label">Konto</div>
          <div className="dg-prof-list">
            <button className="row" onClick={onOrders}>
              <span className="ic"><Icon name="receipt" size={18} /></span>
              <div className="tx"><div className="t">Ordrehistorikk</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onAddress}>
              <span className="ic"><Icon name="pin" size={18} /></span>
              <div className="tx"><div className="t">Leveringsadresse</div><div className="s">Vestre Strømkaien 7, 5012 Bergen</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onVisibility}>
              <span className="ic"><Icon name="shield" size={18} /></span>
              <div className="tx"><div className="t">Synlighet</div><div className="s">Visningsnavn og personvern på tabellene</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onWallet}>
              <span className="ic"><Icon name="wallet" size={18} /></span>
              <div className="tx"><div className="t">Lommebok</div><div className="s">821 kr tilgjengelig</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onCredit}>
              <span className="ic"><Icon name="gift" size={18} /></span>
              <div className="tx"><div className="t">Ærend-kreditt</div><div className="s">240 kr · kun ved levering</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onCards}>
              <span className="ic dg-vipps-ic"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></span>
              <div className="tx"><div className="t">Betaling</div><div className="s">Vipps •••• 4421</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          </div>
        </div>
        </DgLocked>

        <div>
          <div className="dg-label">Innstillinger</div>
          <div className="dg-prof-list">
            {hasClub && !noAccount && (
              <button className="row" onClick={onNotifs}>
                <span className="ic"><Icon name="bell" size={18} /></span>
                <div className="tx"><div className="t">Varsler</div><div className="s">{nUlest === 0 ? "Ingen nye" : nUlest === 1 ? "1 ulest" : nUlest + " uleste"}</div></div>
                <Icon name="chevRight" size={18} className="go" />
              </button>
            )}
            {onNotifSettings && (
              <button className="row" onClick={onNotifSettings} style={noAccount ? { display: "none" } : null}>
                <span className="ic"><Icon name="bell" size={18} /></span>
                <div className="tx"><div className="t">Varsler i appen</div><div className="s">Velg hva som havner i varselfeeden</div></div>
                <Icon name="chevRight" size={18} className="go" />
              </button>
            )}
            <button className="row" onClick={onAppearance}>
              <span className="ic"><Icon name="eye" size={18} /></span>
              <div className="tx"><div className="t">{onNotifSettings ? "Utseende" : "Utseende og varsler"}</div><div className="s">{onNotifSettings ? "Tema og visning" : "Tema og varselinnstillinger"}</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onLanguage}>
              <span className="ic"><Icon name="globe" size={18} /></span>
              <div className="tx"><div className="t">{aeT("lang.title")}</div><div className="s">{aeT("lang.currentName")} · NOK</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onCity}>
              <span className="ic"><Icon name="pin" size={18} /></span>
              <div className="tx"><div className="t">Leveringsby</div><div className="s">Bergen, Hordaland</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onEmergency}>
              <span className="ic"><Icon name="phone" size={18} /></span>
              <div className="tx"><div className="t">Nødkontakt</div><div className="s">Hvem vi ringer hvis noe skjer</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
            <button className="row" onClick={onHelp}>
              <span className="ic"><Icon name="info" size={18} /></span>
              <div className="tx"><div className="t">Hjelp og støtte</div><div className="s">Chat, FAQ og kontaktinfo</div></div>
              <Icon name="chevRight" size={18} className="go" />
            </button>
          </div>
        </div>

        {!noAccount && <button className="dg-prof-logout" onClick={onLogout}><span className="ic"><Icon name="logout" size={19} /></span><span className="t">{aeT("profile.logout")}</span><Icon name="chevRight" size={18} className="go" style={{ color: "rgba(220,64,64,0.35)" }} /></button>}
      </div>
      <DGNav active="profile" {...nav} />
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SVEIP — Tinder-style deal discovery (reflects offers) ============ */
/* Concrete products that are on offer right now. Swipe right = add to cart,
   left = skip. `ph` is one of the gradient placeholder classes from app.css. */
const SVEIP_DEALS = [
  { store: CLUB_SPONSORS[0], nm: "Big Mac Meny",            tag: "2 for 1",     accent: "red",    price: 89,   was: 178,  ph: "img-restaur", blurb: "To menyer til prisen av én — kun tirsdager i mai." },
  { store: CLUB_SPONSORS[0], nm: "McNuggets 20-pakning",    tag: "−25 %",       accent: "red",    price: 119,  was: 159,  ph: "img-bowl",    blurb: "Del med laget etter kampen." },
  { store: CLUB_SPONSORS[1], nm: "Nike Phantom fotballsko", tag: "−20 %",       accent: "purple", price: 2639, was: 3299, ph: "img-cake",    blurb: "Sesongstart-pris på toppmodellen." },
  { store: CLUB_SPONSORS[1], nm: "Fana Fotball draktsett",  tag: "Klubbpris",   accent: "purple", price: 449,  was: 599,  ph: "img-restaur", blurb: "Offisielt draktsett — andel til klubben." },
  { store: CLUB_SPONSORS[2], nm: "iSushi 20 biter",         tag: "−15 %",       accent: "green",  price: 229,  was: 269,  ph: "img-udon",    blurb: "Fersk sushi levert hjem." },
  { store: CLUB_SPONSORS[3], nm: "Egon Familiemiddag",      tag: "Barn gratis", accent: "amber",  price: 399,  was: 519,  ph: "img-cafe",    blurb: "Barn spiser gratis på søndager." },
];

function SveipDeals({ deals = SVEIP_DEALS, team, onAdd, onStore, onClose, onCart }) {
  const [idx, setIdx] = React.useState(0);
  const [addedCount, setAddedCount] = React.useState(0);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const posRef = React.useRef({ x: 0, y: 0 });
  const downRef = React.useRef(null);
  const pendingRef = React.useRef(null);
  const flyTimerRef = React.useRef(null);
  const histRef = React.useRef([]);
  const setP = (x, y) => { posRef.current = { x, y }; setPos({ x, y }); };
  const cur = deals[idx];
  const done = idx >= deals.length;

  const onDown = (e) => {
    if (done || pendingRef.current) return;
    const p = e.touches ? e.touches[0] : e;
    downRef.current = { x: p.clientX, y: p.clientY };
    setDragging(true);
  };
  React.useEffect(() => {
    if (!dragging) return;
    const move = (e) => { const p = e.touches ? e.touches[0] : e; if (e.cancelable && e.touches) e.preventDefault(); setP(p.clientX - downRef.current.x, p.clientY - downRef.current.y); };
    const up = () => { setDragging(false); const x = posRef.current.x; if (x > 105) fly("right"); else if (x < -105) fly("left"); else setP(0, 0); };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false }); window.addEventListener("touchend", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); window.removeEventListener("touchmove", move); window.removeEventListener("touchend", up); };
  }, [dragging]);

  const commit = () => {
    if (!pendingRef.current) return;
    const dir = pendingRef.current; pendingRef.current = null;
    clearTimeout(flyTimerRef.current);
    if (dir === "right" && cur) { onAdd && onAdd({ nm: cur.nm, price: cur.price, ph: cur.ph }); setAddedCount((c) => c + 1); }
    histRef.current.push(dir);
    setIdx((i) => i + 1); setP(0, 0);
  };
  const fly = (dir) => { if (pendingRef.current) return; pendingRef.current = dir; setP(dir === "right" ? 820 : -820, posRef.current.y || 0); flyTimerRef.current = setTimeout(commit, 360); };
  const undo = () => { if (idx === 0 || pendingRef.current) return; const last = histRef.current.pop(); if (last === "right") setAddedCount((c) => Math.max(0, c - 1)); setIdx((i) => i - 1); setP(0, 0); };
  const restart = () => { histRef.current = []; setAddedCount(0); setIdx(0); setP(0, 0); };

  const likeOp = Math.max(0, Math.min(1, pos.x / 105));
  const nopeOp = Math.max(0, Math.min(1, -pos.x / 105));

  return (
    <div className="dg-sveip">
      <div style={{ background: "transparent" }}><StatusBar light /></div>
      <div className="dg-sveip-head">
        <button className="x" onClick={onClose} aria-label="Lukk"><Icon name="x" size={20} /></button>
        <div className="t"><div className="ti">Sveip · dagens tilbud</div><div className="su">Hos {team.name} sine sponsorer</div></div>
        <div className="count">{Math.min(idx + 1, deals.length)}/{deals.length}</div>
      </div>

      {done ? (
        <div className="dg-sveip-done">
          <div className="burst"><Icon name="check" size={40} strokeWidth={2.6} /></div>
          <h2>Det var alle!</h2>
          <p>{addedCount > 0 ? `Du la til ${addedCount} tilbud i kurven.` : "Du hoppet over alle denne gangen."}</p>
          {addedCount > 0 && <button className="ae-btn ae-btn--primary" onClick={onCart} style={{ whiteSpace: "nowrap" }}><Icon name="cart" size={18} />Til kurven · {addedCount}</button>}
          <button className="dg-sveip-restart" onClick={restart}><Icon name="refresh" size={16} />Sveip på nytt</button>
        </div>
      ) : (
        <React.Fragment>
          <div className="dg-sveip-stack">
            {[2, 1, 0].map((off) => {
              const d = deals[idx + off];
              if (!d) return null;
              const top = off === 0;
              const style = top
                ? { transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.x * 0.05}deg)`, transition: dragging ? "none" : "transform .34s cubic-bezier(.34,1.4,.5,1)", zIndex: 3 }
                : { transform: `translateY(${off * 14}px) scale(${1 - off * 0.05})`, zIndex: 3 - off, opacity: off === 2 ? 0.65 : 1 };
              return (
                <div key={idx + off} className={"dg-sveip-card accent-" + d.accent} style={style} onMouseDown={top ? onDown : undefined} onTouchStart={top ? onDown : undefined} onTransitionEnd={top ? commit : undefined}>
                  <div className={"media " + d.ph}>
                    <image-slot id={"sveipslot-" + (idx + off)} shape="rect" placeholder="Dra inn produktbilde"></image-slot>
                    <div className="media-grad"></div>
                    <div className="disc">{d.tag}</div>
                    <div className="storechip">
                      <span className={"lg" + (d.store.logo ? " img" : "") + (d.store.dark ? " dark" : "")}>{d.store.logo ? <img src={d.store.logo} alt="" /> : <Icon name={d.store.ic || "store"} size={15} />}</span>
                      {d.store.nm}
                    </div>
                    {top && <div className="stamp like" style={{ opacity: likeOp }}>VIL HA</div>}
                    {top && <div className="stamp nope" style={{ opacity: nopeOp }}>HOPP OVER</div>}
                  </div>
                  <div className="info">
                    <div className="nm">{d.nm}</div>
                    <div className="blurb">{d.blurb}</div>
                    <div className="row">
                      <div className="price"><span className="now">{d.price} kr</span><span className="was">{d.was} kr</span></div>
                      <span className="share"><Icon name="heart" size={11} fill />Andel til klubben</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dg-sveip-acts">
            <button className="act skip" onClick={() => fly("left")} aria-label="Hopp over"><Icon name="x" size={24} strokeWidth={2.6} /></button>
            <button className="act undo" onClick={undo} disabled={idx === 0} aria-label="Angre"><Icon name="refresh" size={19} /></button>
            <button className="act store" onClick={() => onStore(cur.store)} aria-label="Se i butikk"><Icon name="store" size={20} /></button>
            <button className="act like" onClick={() => fly("right")} aria-label="Legg i kurv"><Icon name="cart" size={23} /></button>
          </div>
          <div className="dg-sveip-hint">Dra til høyre for å legge i kurv · venstre for å hoppe over</div>
        </React.Fragment>
      )}
    </div>
  );
}

/* ============ Rediger profil — navn + e-post ============ */
function EditProfileSheet({ open, name, email, onSave, onClose }) {
  const [n, setN] = React.useState(name || "");
  const [e, setE] = React.useState(email || "");
  React.useEffect(() => { if (open) { setN(name || ""); setE(email || ""); } }, [open, name, email]);
  if (!open) return null;
  const valid = n.trim() && /.+@.+\..+/.test(e.trim());
  return (
    <div className="dg-msheet-overlay" onClick={onClose}>
      <div className="dg-msheet" onClick={(ev) => ev.stopPropagation()} style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0) + 22px)" }}>
        <div className="dg-msheet-grab"></div>
        <div className="dg-mem-head">
          <span className="av" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "var(--ae-shiny-purple)" }}><Icon name="user" size={20} /></span>
          <div>
            <h2 style={{ margin: 0 }}>Rediger profil</h2>
            <p>Endre navnet og e-posten din.</p>
          </div>
        </div>
        <div className="ae-field" style={{ marginTop: 4 }}>
          <label className="ae-flabel">Navn</label>
          <input className="ae-input" value={n} onChange={(ev) => setN(ev.target.value)} placeholder="Ditt navn" autoFocus />
        </div>
        <div className="ae-field" style={{ marginTop: 12 }}>
          <label className="ae-flabel">E-post</label>
          <input className="ae-input" type="email" inputMode="email" value={e} onChange={(ev) => setE(ev.target.value)} placeholder="deg@eksempel.no" />
        </div>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 18 }} disabled={!valid} onClick={() => onSave(n.trim(), e.trim())}><Icon name="check" size={17} strokeWidth={2.6} />Lagre endringer</button>
      </div>
    </div>
  );
}

/* ============ ORDREHISTORIKK ============ */
const DG_ORDERS = [
  { id: "AE-2207", date: "14. mai 2026", title: "Premium 17. mai Spekematkasse", who: "Fana Fotball · Gutter 16–17", logo: "dugnad/assets/fana-fotball.png", amount: 649, share: "Støtter Fana Fotball", status: "vei", address: "Vestre Strømkaien 7, 5012 Bergen", delivery: 49, service: 9, tip: 20, items: [{ nm: "Premium 17. mai Spekematkasse", price: 649, qty: 1, ph: "img-restaur" }] },
  { id: "AE-2188", date: "2. mai 2026", title: "Big Mac Meny + McNuggets 9", who: "McDonalds Laguneveien", logo: "dugnad/assets/mcdonalds.png", amount: 178, share: "Støtter Fana Fotball", status: "levert", address: "Vestre Strømkaien 7, 5012 Bergen", delivery: 39, service: 9, tip: 0, items: [{ nm: "Big Mac Meny", price: 119, qty: 1, ph: "img-restaur" }, { nm: "McNuggets 9 stk", price: 59, qty: 1, ph: "img-bowl" }] },
  { id: "AE-2102", date: "20. apr 2026", title: "Nike Phantom GX II Elite", who: "Intersport Lagunen", logo: "dugnad/assets/intersport.png", amount: 3299, share: "Støtter Fana Fotball", status: "levert", address: "Lars Hilles gate 30, 5008 Bergen", delivery: 0, service: 19, tip: 0, items: [{ nm: "Nike Phantom GX II Elite", price: 3299, qty: 1, ph: "img-cake" }] },
  { id: "AE-2071", date: "3. apr 2026", title: "Stor Grillkasse", who: "Fana Fotball · Jenter 16–17", logo: "dugnad/assets/fana-fotball.png", amount: 549, share: "Støtter Fana Fotball", status: "levert", address: "Vestre Strømkaien 7, 5012 Bergen", delivery: 49, service: 9, tip: 30, items: [{ nm: "Stor Grillkasse", price: 549, qty: 1, ph: "img-restaur" }] },
  { id: "AE-1990", date: "18. mar 2026", title: "Familiemiddag", who: "Egon Lagunen", logo: "dugnad/assets/egon.png", amount: 399, share: "Støtter Fana Fotball", status: "levert", address: "Vestre Strømkaien 7, 5012 Bergen", delivery: 39, service: 9, tip: 0, items: [{ nm: "Egon Familiemiddag", price: 399, qty: 1, ph: "img-cafe" }] },
];
function OrderHistoryScreen({ onBack, onOpen, onCancel, onReview, toast, nav }) {
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Ordrehistorikk</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="dg-green-banner">
          <span className="ic"><Icon name="heart" size={19} fill /></span>
          <div>
            <div className="t">Du har kjøpt {DG_ORDERS.length} kampanjer så langt</div>
            <div className="s">hver av dem støtter laget ditt — takk! 💜</div>
          </div>
        </div>
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>Dine bestillinger</div>
        <div className="oh-list">
          {DG_ORDERS.map((o) => (
            <div className="oh-wrap" key={o.id}>
            <button className="oh-order" onClick={() => onOpen ? onOpen(o) : (toast && toast("Ordre #" + o.id))}>
              <span className="lg">{o.logo ? <img src={o.logo} alt="" /> : <Icon name="store" size={20} />}</span>
              <div className="bd">
                <div className="nm">{o.title}</div>
                <div className="who">{o.date} · {o.who}</div>
                <div className="share"><Icon name="heart" size={10} fill />{o.share}</div>
              </div>
              <div className="amt">
                <div className="v">{o.amount} kr</div>
                <div className={"st " + (o.status === "levert" ? "levert" : "vei")}>{o.status === "levert" ? <React.Fragment><Icon name="check" size={11} strokeWidth={3} />Levert</React.Fragment> : <React.Fragment><Icon name="truck" size={11} />På vei</React.Fragment>}</div>
              </div>
            </button>
            <div className="oh-acts">
              {o.status === "vei"
                ? <button className="cancel" onClick={() => onCancel && onCancel(o.id)}><Icon name="x" size={13} strokeWidth={2.6} />Avbryt bestilling</button>
                : <button className="review" onClick={() => onReview && onReview(o.who)}><Icon name="star" size={13} fill />Gi vurdering</button>}
            </div>
            </div>
          ))}
        </div>
        <div className="dg-info" style={{ marginTop: 4 }}>
          <span className="ic"><Icon name="receipt" size={17} /></span>
          <p>Kvitteringer og ordrebekreftelser sendes til e-posten din.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ LEVERINGSADRESSE ============ */
function AddressScreen({ addresses, selected, onSelect, onAdd, onEdit, onDelete, onBack, toast, nav }) {
  const addrs = addresses || [];
  const sel = selected || (addrs[0] && addrs[0].id);
  const TYPE = { hjem: { nm: "Hjem", ic: "home" }, jobb: { nm: "Jobb", ic: "bag" }, annet: { nm: "Annet", ic: "pin" } };
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Leveringsadresse</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>Dine adresser</div>
        {addrs.map((a, i) => {
          const t = TYPE[a.type] || TYPE.annet;
          return (
          <div className="oh-wrap" key={a.id}>
          <button className={"adr-card" + (sel === a.id ? " on" : "")} onClick={() => onSelect && onSelect(a.id)}>
            <span className="ic"><Icon name={t.ic} size={20} /></span>
            <div className="bd">
              <div className="nm">{t.nm}{i === 0 && <span className="def">Standard</span>}</div>
              <div className="s">{a.line}{a.flat ? " · " + a.flat : ""}</div>
              {a.mark && <div className="s" style={{ opacity: .8 }}>{a.mark}</div>}
            </div>
          </button>
          <div className="oh-acts">
            <button className="review" onClick={() => onEdit && onEdit(a)}><Icon name="edit" size={13} />Endre</button>
            {addrs.length > 1 && <button className="cancel" onClick={() => onDelete && onDelete(a.id)}><Icon name="trash" size={13} />Slett</button>}
          </div>
          </div>
          );
        })}
        <button className="dn-addteam" onClick={onAdd}>
          <span className="ic"><Icon name="plus" size={19} /></span>
          <div className="tx"><div className="t">Legg til adresse</div><div className="s">Lever til flere steder</div></div>
          <Icon name="chevRight" size={18} className="go" />
        </button>
        <div className="dg-info" style={{ marginTop: 4 }}>
          <span className="ic"><Icon name="truck" size={17} /></span>
          <p>Standardadressen brukes ved levering. Du kan endre den i kassen.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { OFFERS, TilbudScreen, CartScreen, ProfileScreen, EditProfileSheet, SVEIP_DEALS, SveipDeals, OrderHistoryScreen, AddressScreen });
