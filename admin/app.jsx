/* Ærend Dugnad Admin — app shell: midnight sidebar, topbar, breadcrumb-driven
   org-first drill-down routing. */

/* ---- Global: Alle kampanjer (oversikt på tvers) ---- */
function AllCampaigns({ nav, toast }) {
  const [status, setStatus] = React.useState("all");
  const [orgF, setOrgF] = React.useState("all");
  const rows = window.ADM.CAMPAIGNS.filter((c) => (status === "all" || c.status === status) && (orgF === "all" || c.org === orgF));
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Alle kampanjer" }]} />
      <PageHead icon="flag" title="Alle kampanjer" sub="Global oversikt over kampanjer på tvers av alle organisasjoner og lag."
        actions={<button className="adm-btn adm-btn--primary" onClick={() => nav.openNewCampaign(orgF === "all" ? null : orgF, null)}><Icon name="plus" size={16} />Ny kampanje</button>} />
      <div className="adm-tablewrap">
        <div className="adm-tabletop">
          <select className="adm-select" style={{ width: 170 }} value={orgF} onChange={(e) => setOrgF(e.target.value)}>
            <option value="all">Alle organisasjoner</option>
            {window.ADM.ORGS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <div className="adm-seg">
            {[["all", "Alle"], ["active", "Aktiv"], ["draft", "Utkast"], ["ended", "Avsluttet"], ["fulfilled", "Levert"]].map(([k, l]) => (
              <button key={k} className={status === k ? "on" : ""} onClick={() => setStatus(k)}>{l}</button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--ae-gray-500)", fontWeight: 600 }}>{rows.length} kampanjer</span>
        </div>
        <table className="adm-table">
          <thead><tr><th>Kampanje</th><th>Organisasjon</th><th>Lag</th><th>Status</th><th className="num">Ordrer</th><th className="num">Brutto</th><th></th></tr></thead>
          <tbody>
            {rows.map((c) => {
              const org = window.ADM.orgById(c.org);
              return (
                <tr key={c.id} className="is-click" onClick={() => nav.openCampaign(c.id)}>
                  <td><div className="t-strong">{c.name}</div><div className="t-sub t-mono">ærend.no/{c.slug}</div></td>
                  <td><div className="adm-cellflex"><Crest org={org} size={26} radius="30%" /><span style={{ fontSize: 13 }}>{org.name}</span></div></td>
                  <td className="adm-muted" style={{ fontSize: 13 }}>{(window.ADM.teamOf(c.org, c.team) || {}).name || "Hele klubben"}</td>
                  <td><Badge status={c.status} /></td>
                  <td className="num t-num">{c.orders}</td>
                  <td className="num t-money">{window.ADM.kr(c.gross)}</td>
                  <td><Icon name="chevRight" size={16} className="chev" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---- Global: Innstillinger ---- */
function GlobalSettings({ nav, toast }) {
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Innstillinger" }]} />
      <PageHead icon="settings" title="Innstillinger" sub="Plattform-innstillinger for super-admin. Gebyr og fordeling redigeres under Økonomi & utbetalinger." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Standardverdier</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Standard distribusjonssted"><input className="adm-input" defaultValue="Bergen, Norge" /></Field>
            <Field label="Sesong-default" hint="Premiesone topp N når en sesong ikke setter egen verdi."><input className="adm-input" defaultValue="3" /></Field>
          </div>
        </div>
        <div className="adm-card adm-card--pad">
          <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Snarveier</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button className="adm-btn adm-btn--ghost" style={{ justifyContent: "flex-start" }} onClick={() => nav.go("g-finance")}><Icon name="settings" size={16} />Gebyr & fordeling</button>
            <button className="adm-btn adm-btn--ghost" style={{ justifyContent: "flex-start" }} onClick={() => nav.go("g-finance")}><Icon name="wallet" size={16} />Utbetalingskø</button>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <button className="adm-btn adm-btn--primary" onClick={() => toast("Innstillinger lagret")}><Icon name="check" size={16} />Lagre</button>
      </div>
    </div>
  );
}

/* ---- Min konto ---- */
function MyAccount({ nav, toast }) {
  const [f, setF] = React.useState({ name: "Super Admin", email: "super.admin@aerend.no", phone: "+47 900 12 345", title: "Plattformansvarlig" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [twofa, setTwofa] = React.useState(true);
  const [notifEmail, setNotifEmail] = React.useState(true);
  const [notifPay, setNotifPay] = React.useState(true);
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Min konto" }]} />
      <PageHead icon="user" title="Min konto" sub="Din profil, innlogging og varslingsvalg som super-admin." />
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Profil</h3>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <span className="adm-head-ic" style={{ width: 56, height: 56, borderRadius: 17, background: "var(--ae-shiny-purple)", color: "#fff" }}><Icon name="user" size={24} /></span>
              <div>
                <div className="t-strong" style={{ fontSize: 16 }}>{f.name}</div>
                <div className="t-sub">{f.title} · Ærend Dugnad</div>
              </div>
              <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginLeft: "auto" }} onClick={() => toast("Velg profilbilde")}><Icon name="camera" size={15} />Bytt bilde</button>
            </div>
            <div className="adm-form-grid">
              <Field label="Navn"><input className="adm-input" value={f.name} onChange={set("name")} /></Field>
              <Field label="Stilling"><input className="adm-input" value={f.title} onChange={set("title")} /></Field>
              <Field label="E-post"><input className="adm-input" type="email" value={f.email} onChange={set("email")} /></Field>
              <Field label="Telefon"><input className="adm-input" value={f.phone} onChange={set("phone")} /></Field>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
              <button className="adm-btn adm-btn--primary" onClick={() => toast("Profil lagret")}><Icon name="check" size={16} />Lagre profil</button>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 16 }}>Innlogging & sikkerhet</h3>
            <div className="adm-form-grid">
              <Field label="Nåværende passord"><input className="adm-input" type="password" placeholder="••••••••" /></Field>
              <Field label="Nytt passord" hint="Minst 12 tegn."><input className="adm-input" type="password" placeholder="••••••••" /></Field>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", margin: "14px 0 18px" }}>
              <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Passord oppdatert")}><Icon name="check" size={15} />Oppdater passord</button>
            </div>
            <div className="adm-divider-h" style={{ margin: "0 0 16px" }}></div>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <Toggle on={twofa} onClick={() => { setTwofa(!twofa); toast(twofa ? "To-faktor av" : "To-faktor på"); }} />
              <div><div className="adm-label">To-faktor-autentisering</div><div className="t-sub">Engangskode via autentiseringsapp ved innlogging.</div></div>
            </label>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Rolle & tilgang</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 13.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="adm-muted">Rolle</span><span className="adm-badge adm-badge--purple" style={{ padding: "3px 10px" }}>Super-admin</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Tilgang</span><span style={{ fontWeight: 700 }}>Alle organisasjoner</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="adm-muted">Medlem siden</span><span style={{ fontWeight: 700 }}>jan 2025</span></div>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 14 }}>Varsler</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                <Toggle on={notifEmail} onClick={() => setNotifEmail(!notifEmail)} />
                <div><div className="adm-label">E-postvarsler</div><div className="t-sub">Sammendrag og viktige hendelser.</div></div>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                <Toggle on={notifPay} onClick={() => setNotifPay(!notifPay)} />
                <div><div className="adm-label">Utbetalinger</div><div className="t-sub">Varsel når en utbetaling er klar.</div></div>
              </label>
            </div>
          </div>

          <div className="adm-card adm-card--pad">
            <h3 className="adm-section-title" style={{ marginBottom: 12 }}>Økt</h3>
            <button className="adm-btn adm-btn--ghost danger" style={{ width: "100%", justifyContent: "flex-start" }} onClick={() => toast("Logget ut")}><Icon name="logout" size={16} />Logg ut</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const NAV = [
  { id: "orgs", label: "Organisasjoner", icon: "flag" },
  { id: "g-campaigns", label: "Alle kampanjer", icon: "list" },
  { id: "g-invoices", label: "Fakturaer", icon: "receipt" },
  { id: "g-suppliers", label: "Leverandører", icon: "box" },
  { id: "g-finance", label: "Økonomi & utbetalinger", icon: "wallet" },
  { id: "g-donations", label: "Donasjoner", icon: "heart" },
  { id: "g-points", label: "Poeng", icon: "trophy" },
  { id: "g-gamification", label: "Gamification", icon: "gamepad" },
  { id: "g-sharelinks", label: "Delelenker", icon: "share" },
  { id: "g-clubshop", label: "Klubbshop", icon: "jacket" },
  { id: "g-camplog", label: "Kampanjelogistikk", icon: "truck" },
  { id: "g-notifs", label: "Varsler", icon: "bell" },
  { id: "g-push", label: "Push-varsler", icon: "send" },
  { id: "g-settings", label: "Innstillinger", icon: "settings" },
];

const NAV_COMMERCIAL = [
  { id: "c-dashboard", label: "Oversikt", icon: "grid" },
  { id: "c-couriers", label: "Kurérer", icon: "truck" },
  { id: "c-partners", label: "Partnere", icon: "store" },
  { id: "c-geo", label: "Områder", icon: "pin" },
  { id: "c-support", label: "Support", icon: "shield" },
  { id: "c-moderation", label: "Moderering", icon: "layers" },
  { id: "c-import", label: "Import & review", icon: "link" },
  { id: "c-swipe", label: "Tilbud og fremheving", icon: "tag" },
  { id: "c-feed", label: "Ærend Feed", icon: "layers" },
  { id: "c-categories", label: "Kategorier", icon: "grid" },
  { id: "c-ai", label: "Ærend AI", icon: "sparkle" },
  { id: "c-customers", label: "Kunder", icon: "user" },
  { id: "c-orders", label: "Ordrer", icon: "receipt" },
  { id: "c-surprise", label: "Forundringsposer", icon: "gift" },
  { id: "c-finance", label: "Provisjon & oppgjør", icon: "wallet" },
  { id: "c-delivery", label: "Leveringspriser", icon: "truck" },
  { id: "c-push", label: "Push-varsler", icon: "bell" },
  { id: "c-access", label: "Team & tilgang", icon: "shield" },
  { id: "c-settings", label: "Innstillinger", icon: "settings" },
];

const START_ROUTE = { kind: "orgs", orgTab: "overview", teamTab: "overview" };
const START_ROUTE_COM = { kind: "c-dashboard" };

function AdminApp() {
  const [mode, setMode] = React.useState(() => localStorage.getItem("adm-mode") || "dugnad");
  const [route, setRoute] = React.useState(() => {
    try { const s = JSON.parse(localStorage.getItem("adm-route")); if (s && s.kind) return s; } catch (e) {}
    return (localStorage.getItem("adm-mode") || "dugnad") === "kommersiell" ? START_ROUTE_COM : START_ROUTE;
  });
  const [toast, setToast] = React.useState(null);
  const [lang, setLang] = React.useState(() => localStorage.getItem("adm-lang") || "no");
  const [epoch, setEpoch] = React.useState(0);
  const [menuOpen, setMenuOpen] = React.useState(false);
  React.useEffect(() => { try { localStorage.setItem("adm-route", JSON.stringify(route)); } catch (e) {} }, [route]);
  // Re-apply translation after each remount (toggle bumps epoch -> fresh NO DOM -> translate to EN if needed).
  React.useEffect(() => {
    if (window.ADM_I18N) window.ADM_I18N.applyLang(lang);
  }, [lang, epoch]);
  const switchLang = (l) => { if (l === lang) return; setLang(l); try { localStorage.setItem("adm-lang", l); } catch (e) {} setEpoch((e2) => e2 + 1); };
  const switchMode = (m) => { if (m === mode) return; setMode(m); try { localStorage.setItem("adm-mode", m); } catch (e) {} setMenuOpen(false); setRoute(m === "kommersiell" ? START_ROUTE_COM : START_ROUTE); setEpoch((e2) => e2 + 1); };
  const showToast = (m) => { setToast(m); clearTimeout(window.__at); window.__at = setTimeout(() => setToast(null), 2200); };

  const nav = {
    go: (kind, extra) => setRoute({ ...START_ROUTE, kind, ...(extra || {}) }),
    openOrgs: () => setRoute({ kind: "orgs", orgTab: "overview", teamTab: "overview" }),
    openOrg: (orgId) => setRoute({ kind: "org", orgId, orgTab: "overview", teamTab: "overview" }),
    openTeam: (orgId, teamId) => setRoute((r) => ({ kind: "team", orgId, teamId, orgTab: r.orgTab || "teams", teamTab: "overview" })),
    openTeamTab: (orgId, teamId, tab) => setRoute((r) => ({ kind: "team", orgId, teamId, orgTab: r.orgTab || "teams", teamTab: tab })),
    openCampaign: (campId, view) => setRoute((r) => ({ ...r, kind: "campaign", campId, campView: view || "dashboard" })),
    openCampaignEdit: (campId) => setRoute((r) => ({ ...r, kind: "campaign-edit", campId })),
    openNewCampaign: (orgId, teamId) => setRoute((r) => ({ ...r, kind: "campaign-edit", campId: null, orgId: orgId || r.orgId, teamId: teamId || null })),
    openProductEdit: (campId, productId) => setRoute((r) => ({ ...r, kind: "product-edit", campId, productId: productId || null })),
    openLedger: (orgId, teamId, userName) => setRoute((r) => ({ kind: "ledger", orgId, teamId, ledgerUser: userName, orgTab: r.orgTab || "teams", teamTab: "points" })),
    openCatalog: () => setRoute({ kind: "catalog" }),
    openCatalogProduct: (productId) => setRoute({ kind: "catalog-product-edit", productId: productId || null }),
    openNewOrg: () => setRoute({ kind: "org-create" }),
    openCatalogLink: (productId) => setRoute({ kind: "catalog-link", productId }),
    openPartner: (partnerId, ptab) => setRoute({ kind: "c-partner", partnerId, ptab: ptab || "sortiment" }),
    openCourier: (courierId) => setRoute({ kind: "c-courier", courierId }),
    openCustomer: (customerId) => setRoute({ kind: "c-customer", customerId }),
    openOffers: (otab) => setRoute({ kind: "c-swipe", otab: otab || "featured" }),
    openOfferEdit: (offerId) => setRoute({ kind: "c-offer-edit", offerId: offerId || null }),
    openSwipeAdd: () => setRoute({ kind: "c-swipe-add" }),
    openFeedPost: (postId) => setRoute({ kind: "c-feed-post", postId: postId || null }),
    openFeed: () => setRoute({ kind: "c-feed" }),
    openCategory: (categoryId) => setRoute({ kind: "c-category", categoryId }),
    openCProduct: (partnerId, productId) => setRoute({ kind: "c-product", partnerId, productId: productId || null }),
  };
  const setOrgTab = (t) => setRoute((r) => ({ ...r, orgTab: t }));
  const setTeamTab = (t) => setRoute((r) => ({ ...r, teamTab: t }));

  const org = route.orgId ? window.ADM.orgById(route.orgId) : null;
  const team = route.orgId && route.teamId ? window.ADM.teamOf(route.orgId, route.teamId) : null;

  const isCom = mode === "kommersiell";
  React.useEffect(() => { document.body.classList.toggle("adm-body--com", isCom); document.title = isCom ? "Ærend · Kommersiell admin" : "Ærend · Dugnad-admin"; }, [isCom]);
  const SIDE_NAV = isCom ? NAV_COMMERCIAL : NAV;
  // active sidebar item
  let activeNav = route.kind === "c-zones" ? "c-geo" : route.kind;
  if (["org", "team", "campaign", "campaign-edit", "product-edit", "ledger", "catalog", "catalog-product-edit", "org-create", "catalog-link"].includes(route.kind)) activeNav = "orgs";
  if (["c-partner", "c-product"].includes(route.kind)) activeNav = "c-partners";
  if (route.kind === "c-courier") activeNav = "c-couriers";
  if (route.kind === "c-customer") activeNav = "c-customers";
  if (["c-offer-edit", "c-swipe-add"].includes(route.kind)) activeNav = "c-swipe";
  if (route.kind === "c-feed-post") activeNav = "c-feed";
  if (route.kind === "c-category") activeNav = "c-categories";

  let body;
  if (route.kind === "g-account") body = <MyAccount nav={nav} toast={showToast} />;
  else if (isCom) {
    const k = (route.kind && route.kind.slice(0, 2) === "c-") ? route.kind : "c-dashboard";
    if (k === "c-couriers") body = <CourierMgmt nav={nav} toast={showToast} />;
    else if (k === "c-partners") body = <PartnerMgmt nav={nav} toast={showToast} />;
    else if (k === "c-partner") body = <PartnerWorkspace route={route} nav={nav} toast={showToast} />;
    else if (k === "c-courier") body = <CourierDetail route={route} nav={nav} toast={showToast} />;
    else if (k === "c-product") body = <CProductEdit route={route} nav={nav} toast={showToast} />;
    else if (k === "c-import") body = <ImportReview nav={nav} toast={showToast} />;
    else if (k === "c-swipe") body = <OffersMgmt route={route} nav={nav} toast={showToast} />;
    else if (k === "c-feed") body = <FeedMgmt nav={nav} toast={showToast} />;
    else if (k === "c-categories") body = <CategoryMgmt nav={nav} toast={showToast} />;
    else if (k === "c-category") body = <CategoryDetail route={route} nav={nav} toast={showToast} />;
    else if (k === "c-ai") body = <AIControl nav={nav} toast={showToast} />;
    else if (k === "c-offer-edit") body = <CFeaturedEdit route={route} nav={nav} toast={showToast} />;
    else if (k === "c-swipe-add") body = <CSwipeAdd route={route} nav={nav} toast={showToast} />;
    else if (k === "c-feed-post") body = <CFeedEdit route={route} nav={nav} toast={showToast} />;
    else if (k === "c-customers") body = <CustomerMgmt nav={nav} toast={showToast} />;
    else if (k === "c-customer") body = <CustomerDetail route={route} nav={nav} toast={showToast} />;
    else if (k === "c-orders") body = <CommercialOrders nav={nav} toast={showToast} />;
    else if (k === "c-surprise") body = <SurpriseAdmin nav={nav} toast={showToast} />;
    else if (k === "c-finance") body = <CommercialFinance nav={nav} toast={showToast} />;
    else if (k === "c-delivery") body = <DeliveryPricing nav={nav} toast={showToast} />;
    else if (k === "c-push") body = <CommercialPush nav={nav} toast={showToast} />;
    else if (k === "c-zones") body = <GeoFencing nav={nav} toast={showToast} />;
    else if (k === "c-geo") body = <GeoModule route={route} nav={nav} toast={showToast} />;
    else if (k === "c-support") body = <SupportModule route={route} nav={nav} toast={showToast} />;
    else if (k === "c-moderation") body = <ModerationModule route={route} nav={nav} toast={showToast} />;
    else if (k === "c-access") body = <AccessControl nav={nav} toast={showToast} />;
    else if (k === "c-settings") body = <GlobalSettings nav={nav} toast={showToast} />;
    else body = <CommercialDashboard nav={nav} toast={showToast} />;
  }
  else if (route.kind === "orgs") body = <OrgsHome nav={nav} toast={showToast} />;
  else if (route.kind === "org" && org) body = <OrgWorkspace org={org} tab={route.orgTab} setTab={setOrgTab} nav={nav} toast={showToast} />;
  else if (route.kind === "team" && org && team) body = <TeamWorkspace org={org} team={team} tab={route.teamTab} setTab={setTeamTab} nav={nav} toast={showToast} />;
  else if (route.kind === "campaign") body = <CampaignDashboard campId={route.campId} initialView={route.campView} nav={nav} toast={showToast} />;
  else if (route.kind === "campaign-edit") body = <CampaignEdit route={route} nav={nav} toast={showToast} />;
  else if (route.kind === "product-edit") body = <ProductEdit route={route} nav={nav} toast={showToast} />;
  else if (route.kind === "ledger") body = <Ledger route={route} nav={nav} toast={showToast} />;
  else if (route.kind === "catalog") body = <Catalog nav={nav} toast={showToast} />;
  else if (route.kind === "catalog-product-edit") body = <CatalogProductEdit route={route} nav={nav} toast={showToast} />;
  else if (route.kind === "org-create") body = <OrgCreate nav={nav} toast={showToast} />;
  else if (route.kind === "catalog-link") body = <CatalogLink route={route} nav={nav} toast={showToast} />;
  else if (route.kind === "g-campaigns") body = <AllCampaigns nav={nav} toast={showToast} />;
  else if (route.kind === "g-invoices") body = <Invoices nav={nav} toast={showToast} />;
  else if (route.kind === "g-suppliers") body = <Suppliers nav={nav} toast={showToast} />;
  else if (route.kind === "g-finance") body = <GlobalFinance nav={nav} toast={showToast} />;
  else if (route.kind === "g-donations") body = <GlobalDonations toast={showToast} />;
  else if (route.kind === "g-points") body = <GlobalPoints toast={showToast} />;
  else if (route.kind === "g-gamification") body = <GlobalGamification toast={showToast} />;
  else if (route.kind === "g-sharelinks") body = <ShareLinksAdmin toast={showToast} />;
  else if (route.kind === "g-clubshop") body = <ClubShopAdmin nav={nav} toast={showToast} />;
  else if (route.kind === "g-camplog") body = <CampaignLogistics nav={nav} toast={showToast} />;
  else if (route.kind === "g-notifs") body = <InAppNotifications nav={nav} toast={showToast} />;
  else if (route.kind === "g-push") body = <PushNotifications nav={nav} toast={showToast} />;
  else if (route.kind === "g-settings") body = <GlobalSettings nav={nav} toast={showToast} />;
  else if (route.kind === "g-account") body = <MyAccount nav={nav} toast={showToast} />;
  else body = <OrgsHome nav={nav} toast={showToast} />;

  return (
    <div className={"adm-app" + (isCom ? " adm--com" : "")} key={epoch}>
      <aside className="adm-side">
        <div className="adm-brand">
          <span className="mk" style={{ backgroundImage: isCom ? "url(assets/aerend-mark-fart.svg)" : "url(assets/aerend-mark.svg)" }}></span>
          <span className="wm">ærend</span>
        </div>
        <div className="adm-modeswitch" role="group" aria-label="Modus">
          <button className={!isCom ? "on" : ""} onClick={() => switchMode("dugnad")}><Icon name="heart" size={14} />Dugnad</button>
          <button className={isCom ? "on" : ""} onClick={() => switchMode("kommersiell")}><Icon name="store" size={14} />Kommersiell</button>
        </div>
        <div className="adm-side-tag"><span className={"pill" + (isCom ? " pill--com" : "")}>{isCom ? "Kommersiell" : "Dugnad"}</span><span>Admin-panel</span></div>
        <nav className="adm-nav">
          <div className="adm-navsection">{isCom ? "Kommersiell" : "Super-admin"}</div>
          {SIDE_NAV.map((n) => (
            <button key={n.id} className={"adm-navitem" + (activeNav === n.id ? " is-active" : "")} onClick={() => nav.go(n.id)}>
              <Icon name={n.icon} size={19} />{n.label}
            </button>
          ))}
        </nav>
        <div className="adm-side-spacer"></div>
        <button className="adm-side-foot" onClick={() => nav.go("g-account")} style={{ cursor: "pointer", textAlign: "left", width: "100%", border: "none", background: "none", font: "inherit", color: "inherit" }}>
          <span className="av"><Icon name="user" size={17} /></span>
          <div><div className="nm">Super Admin</div><div className="ro">{isCom ? "Ærend Kommersiell" : "Ærend Dugnad"}</div></div>
        </button>
      </aside>

      <div className="adm-main">
        <header className="adm-top">
          <div className="adm-search">
            <Icon name="search" size={17} />
            <input placeholder="Hurtigsøk: organisasjon, lag, kampanje, bruker…" onKeyDown={(e) => e.key === "Enter" && showToast("Søker etter «" + e.target.value + "»")} />
            <kbd>⌘K</kbd>
          </div>
          <div className="adm-top-spacer"></div>
          <div className={"adm-modemark " + (isCom ? "com" : "dug")}><span className="dot"></span>{isCom ? "Kommersiell modus" : "Dugnad-modus"}</div>
          <div className="adm-lang" role="group" aria-label="Language">
            <button className={lang === "no" ? "on" : ""} onClick={() => switchLang("no")}>NO</button>
            <button className={lang === "en" ? "on" : ""} onClick={() => switchLang("en")}>EN</button>
          </div>
          <button className="adm-top-btn" onClick={() => showToast("Ingen nye varsler")}><Icon name="bell" size={18} /><span className="dot"></span></button>
          <div className="adm-usermenu">
            <div className="adm-top-user" onClick={() => setMenuOpen((o) => !o)}>
              <span className="av"><Icon name="user" size={16} /></span>
              <span className="nm">Super Admin</span>
              <Icon name="chevDown" size={15} />
            </div>
            {menuOpen && <>
              <div className="adm-menu-backdrop" onClick={() => setMenuOpen(false)}></div>
              <div className="adm-menu">
                <div className="adm-menu-head"><span className="av"><Icon name="user" size={17} /></span><div><div className="nm">Super Admin</div><div className="ro">super.admin@aerend.no</div></div></div>
                <button className="adm-menu-item" onClick={() => { setMenuOpen(false); nav.go("g-account"); }}><Icon name="user" size={16} />Min konto</button>
                <button className="adm-menu-item" onClick={() => { setMenuOpen(false); nav.go("g-settings"); }}><Icon name="settings" size={16} />Innstillinger</button>
                <button className="adm-menu-item" onClick={() => { setMenuOpen(false); switchLang(lang === "no" ? "en" : "no"); }}><Icon name="globe" size={16} />{lang === "no" ? "Switch to English" : "Bytt til norsk"}</button>
                <div className="adm-menu-sep"></div>
                <button className="adm-menu-item danger" onClick={() => { setMenuOpen(false); showToast("Logget ut"); }}><Icon name="logout" size={16} />Logg ut</button>
              </div>
            </>}
          </div>
        </header>

        <div className={"adm-work" + (route.kind === "g-finance" || route.kind === "campaign" || ["c-dashboard", "c-couriers", "c-courier", "c-partners", "c-customers", "c-customer", "c-swipe", "c-offer-edit", "c-swipe-add", "c-feed", "c-ai", "c-categories", "c-orders", "c-finance", "c-delivery", "c-push", "c-zones", "c-geo", "c-partner", "c-import"].includes(route.kind) ? " adm-work--wide" : "")} key={route.kind + (route.orgId || "") + (route.teamId || "") + (route.campId || "")}>
          {body}
        </div>
      </div>

      {toast && <div className="adm-toast"><Icon name="checkCircle" size={17} />{toast}</div>}
    </div>
  );
}

Object.assign(window, { AllCampaigns, GlobalSettings, MyAccount, AdminApp });
