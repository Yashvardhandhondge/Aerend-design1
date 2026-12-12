/* Ærend Dugnad — lommebok, betalingskort, språk, verving, utseende, innstillinger,
   inviter venn, utforsk by. Speiler repo: wallet/ + walletTransfer/, manageCard/ +
   addCard/, selectLanguageAndCurrency/, account/referral_code.dart + redeem_code.dart,
   account/appearance.dart + application_setting.dart, inviteFriend/,
   location/explore_city.dart, vipps/vipps_return_screens.dart. */

/* ============ LOMMEBOK ============ */
const DG_TXNS = [
  { id: "t1", dir: "in", t: "Refusjon — avbrutt ordre", s: "AE-2140 · Egon Lagunen", amt: 399, when: "i dag 09:12" },
  { id: "t2", dir: "out", t: "Betalt med Ærend-saldo", s: "AE-2188 · McDonalds", amt: 178, when: "2. mai" },
  { id: "t3", dir: "in", t: "Vervebonus — Jonas ble med", s: "+2 nye ildsjeler", amt: 100, when: "28. apr" },
  { id: "t4", dir: "in", t: "Fylte på saldo", s: "Vipps •••• 4421", amt: 500, when: "20. apr" },
];

function WalletScreen({ onBack, onTopUp, onTransfer, toast, nav }) {
  const balance = 821;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Lommebok</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dgw-card">
          <div className="k">Ærend-saldo</div>
          <div className="v">{balance} <span>kr</span></div>
          <div className="acts">
            <button onClick={onTopUp}><Icon name="plus" size={15} />Fyll på</button>
            <button onClick={onTransfer}><Icon name="send" size={14} />Overfør</button>
          </div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Bevegelser</div>
          <div className="dgw-txns">
            {DG_TXNS.map((t) => (
              <div className="tx" key={t.id}>
                <span className={"ic " + t.dir}><Icon name={t.dir === "in" ? "chevDown" : "arrowUpRight"} size={16} /></span>
                <div className="bd"><div className="t">{t.t}</div><div className="s">{t.s} · {t.when}</div></div>
                <span className={"amt " + t.dir}>{t.dir === "in" ? "+" : "−"}{t.amt} kr</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ OVERFØR SALDO ============ */
function WalletTransferScreen({ onBack, onSend, toast, nav }) {
  const [who, setWho] = React.useState("");
  const [amt, setAmt] = React.useState("");
  const people = [
    { id: "p1", nm: "Jonas Kvam", sub: "+47 412 09 887" },
    { id: "p2", nm: "Ida Sæverud", sub: "ida@gmail.com" },
    { id: "p3", nm: "Mayank Chandratre", sub: "+47 401 22 118" },
  ];
  const hits = people.filter((p) => !who || (p.nm + p.sub).toLowerCase().includes(who.toLowerCase()));
  const [pick, setPick] = React.useState(null);
  const n = parseInt(String(amt).replace(/\D/g, ""), 10) || 0;
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Overfør saldo</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="ae-field"><label className="ae-flabel">Til hvem</label><input className="ae-input" value={who} onChange={(e) => { setWho(e.target.value); setPick(null); }} placeholder="Navn, mobil eller e-post" /></div>
        {!pick && (
          <div className="dgw-people">
            {hits.map((p) => (
              <button className="pr" key={p.id} onClick={() => { setPick(p); setWho(p.nm); }}>
                <span className="av"><Icon name="user" size={17} /></span>
                <div className="tx"><div className="nm">{p.nm}</div><div className="s">{p.sub}</div></div>
                <Icon name="chevRight" size={17} className="go" />
              </button>
            ))}
          </div>
        )}
        {pick && (
          <React.Fragment>
            <div className="dga-cur"><span className="k">Mottaker</span><span className="v">{pick.nm}</span></div>
            <div className="ae-field"><label className="ae-flabel">Beløp</label><input className="ae-input" inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="200" /></div>
            <button className="ae-btn ae-btn--primary" disabled={n < 1 || n > 821} onClick={() => onSend(pick.nm, n)}><Icon name="send" size={16} />Send {n ? n + " kr" : ""}</button>
            <div className="dg-info"><span className="ic"><Icon name="wallet" size={17} /></span><p>Tilgjengelig saldo: <b>821 kr</b></p></div>
          </React.Fragment>
        )}
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ BETALINGSKORT ============ */
function PaymentCardsScreen({ cards, onBack, onAdd, onRemove, onDefault, toast, nav }) {
  const list = cards || [];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Betaling</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="dg-label" style={{ margin: "2px 2px 0" }}>Betalingsmåter</div>
        <button className="dgp-card vipps" onClick={() => onDefault && onDefault("vipps")}>
          <span className="lg dg-vipps-ic"><img src="dugnad/assets/vipps-mark.png" alt="Vipps" /></span>
          <div className="tx"><div className="nm">Vipps<span className="def">Standard</span></div><div className="s">•••• 4421</div></div>
        </button>
        {list.map((c) => (
          <div className="oh-wrap" key={c.id}>
            <button className="dgp-card" onClick={() => onDefault && onDefault(c.id)}>
              <span className="lg">{c.brand === "visa" ? "VISA" : "MC"}</span>
              <div className="tx"><div className="nm">{c.brand === "visa" ? "Visa" : "Mastercard"}</div><div className="s">•••• {c.last4} · {c.exp}</div></div>
            </button>
            <div className="oh-acts"><button className="cancel" onClick={() => onRemove(c.id)}><Icon name="trash" size={13} />Fjern kort</button></div>
          </div>
        ))}
        <button className="dn-addteam" onClick={onAdd}>
          <span className="ic"><Icon name="plus" size={19} /></span>
          <div className="tx"><div className="t">Legg til kort</div><div className="s">Visa eller Mastercard</div></div>
          <Icon name="chevRight" size={18} className="go" />
        </button>
        <div className="dg-info" style={{ marginTop: 4 }}>
          <span className="ic"><Icon name="lock" size={17} /></span>
          <p>Kortdetaljer lagres kryptert hos betalingsleverandøren — aldri hos Ærend.</p>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ LEGG TIL KORT ============ */
function AddCardScreen({ onBack, onSave, toast }) {
  const [f, setF] = React.useState({ num: "", nm: "", exp: "", cvc: "" });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const digits = f.num.replace(/\D/g, "");
  const valid = digits.length >= 15 && f.nm.trim().length > 2 && /^\d{2}\/\d{2}$/.test(f.exp) && f.cvc.length >= 3;
  const brand = digits.startsWith("4") ? "visa" : "mc";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Legg til kort</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dgp-preview">
          <span className="chip"></span>
          <span className="br">{digits ? (brand === "visa" ? "VISA" : "MC") : "•••"}</span>
          <div className="no">{(digits.padEnd(16, "•").match(/.{1,4}/g) || []).slice(0, 4).join(" ")}</div>
          <div className="ft"><span>{f.nm.toUpperCase() || "NAVN PÅ KORTET"}</span><span>{f.exp || "MM/ÅÅ"}</span></div>
        </div>
        <div className="ae-field"><label className="ae-flabel">Kortnummer</label><input className="ae-input" inputMode="numeric" value={f.num} onChange={set("num")} placeholder="4242 4242 4242 4242" /></div>
        <div className="ae-field"><label className="ae-flabel">Navn på kortet</label><input className="ae-input" value={f.nm} onChange={set("nm")} placeholder="Didrik Eide" /></div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="ae-field" style={{ flex: 1 }}><label className="ae-flabel">Utløper</label><input className="ae-input" value={f.exp} onChange={set("exp")} placeholder="09/28" /></div>
          <div className="ae-field" style={{ flex: 1 }}><label className="ae-flabel">CVC</label><input className="ae-input" inputMode="numeric" value={f.cvc} onChange={set("cvc")} placeholder="123" /></div>
        </div>
        <button className="ae-btn ae-btn--primary" disabled={!valid} onClick={() => onSave({ brand, last4: digits.slice(-4), exp: f.exp })}><Icon name="check" size={17} strokeWidth={2.6} />Lagre kort</button>
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ SPRÅK OG VALUTA ============ */
const DG_LANGS = [{ id: "nb", nm: "Norsk bokmål", flag: "🇳🇴" }, { id: "en", nm: "English", flag: "🇬🇧" }];
const DG_CURR = [{ id: "nok", nm: "Norske kroner", sym: "kr" }, { id: "eur", nm: "Euro", sym: "€" }, { id: "usd", nm: "US Dollar", sym: "$" }];

function LanguageScreen({ onBack, onSave, toast, nav }) {
  const { lang: appLang, setLang: setAppLang, t } = useLang();
  const [lang, setLang] = React.useState(appLang === "en" ? "en" : "nb");
  const [curr, setCurr] = React.useState("nok");
  React.useEffect(() => { setLang(appLang === "en" ? "en" : "nb"); }, [appLang]);
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>{t("lang.title")}</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>{t("lang.language")}</div>
          <div className="dgs-list">
            {DG_LANGS.map((l) => (
              <button className={"row" + (lang === l.id ? " on" : "")} key={l.id} onClick={() => setLang(l.id)}>
                <span className="fl">{l.flag}</span><span className="nm">{l.nm}</span>
                {lang === l.id && <span className="ck"><Icon name="check" size={14} strokeWidth={3} /></span>}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>{t("lang.currency")}</div>
          <div className="dgs-list">
            {DG_CURR.map((c) => (
              <button className={"row" + (curr === c.id ? " on" : "")} key={c.id} onClick={() => setCurr(c.id)}>
                <span className="fl sym">{c.sym}</span><span className="nm">{c.nm}</span>
                {curr === c.id && <span className="ck"><Icon name="check" size={14} strokeWidth={3} /></span>}
              </button>
            ))}
          </div>
        </div>
        <button className="ae-btn ae-btn--primary" onClick={() => { setAppLang(lang === "en" ? "en" : "no"); onSave(lang, curr); }}><Icon name="check" size={17} strokeWidth={2.6} />{t("lang.save")}</button>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ UTSEENDE + APP-INNSTILLINGER ============ */
function AppearanceScreen({ onBack, toast, nav }) {
  const [mode, setMode] = React.useState("light");
  const [on, setOn] = React.useState({ orders: true, offers: true, club: true, sound: true, haptics: true });
  const tog = (k) => setOn((p) => ({ ...p, [k]: !p[k] }));
  const rows = [["orders", "Bestillingsoppdateringer", "Status på ordre og levering"], ["offers", "Tilbud og kampanjer", "Nye tilbud fra butikkene du følger"], ["club", "Klubbnyheter", "Milepæler og nyheter fra laget ditt"], ["sound", "Lyd", "Spill lyd ved varsler"], ["haptics", "Vibrasjon", "Haptisk respons ved handlinger"]];
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Utseende og varsler</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Tema</div>
          <div className="dgs-themes">
            {[["light", "Lyst"], ["dark", "Mørkt"], ["auto", "System"]].map(([id, nm]) => (
              <button className={"tm" + (mode === id ? " on" : "")} key={id} onClick={() => { setMode(id); toast && toast({ kind: "info", msg: nm + " tema valgt" }); }}>
                <span className={"pv " + id}></span>
                <span className="lb">{nm}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Varsler</div>
          <div className="dgs-list">
            {rows.map(([k, t, s]) => (
              <div className="row tgl" key={k}>
                <div className="tx"><div className="t">{t}</div><div className="s">{s}</div></div>
                <span className="dr-toggle" data-on={on[k]} onClick={() => tog(k)} style={{ cursor: "pointer", flexShrink: 0 }}></span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ VERVEKODE + INNLØS KODE ============ */
function ReferralCodeScreen({ club, onBack, onShare, toast, nav }) {
  const code = "DIDRIK-FANA";
  const [redeem, setRedeem] = React.useState("");
  const short = (club && club.short) || "Fana";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Vervekode</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="dgr-hero">
          <span className="ic"><Icon name="share" size={22} /></span>
          <div className="t">Verv venner til {short}</div>
          <div className="s">Du får <b>100 poeng</b> per venn som blir med — og klubben får en andel av alt de kjøper.</div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Din kode</div>
          <div className="dgr-code">
            <span className="cd">{code}</span>
            <button onClick={() => toast && toast({ kind: "success", msg: "Koden er kopiert" })}><Icon name="copy" size={15} />Kopier</button>
          </div>
        </div>
        <button className="ae-btn ae-btn--primary" onClick={onShare}><Icon name="share" size={17} />Del vervelenken</button>
        <div>
          <div className="dg-label" style={{ margin: "6px 2px 8px" }}>Har du fått en kode?</div>
          <div className="dgr-redeem">
            <input className="ae-input" value={redeem} onChange={(e) => setRedeem(e.target.value.toUpperCase())} placeholder="SKRIV INN KODE" />
            <button disabled={redeem.trim().length < 4} onClick={() => { toast && toast({ kind: "success", msg: "Koden " + redeem.trim() + " er innløst — 100 poeng!" }); setRedeem(""); }}>Innløs</button>
          </div>
        </div>
        <div>
          <div className="dg-label" style={{ margin: "2px 2px 8px" }}>Dine vervede</div>
          <div className="dgs-list">
            {[["Jonas Kvam", "ble med 28. apr", "+100"], ["Ida Sæverud", "ble med 12. apr", "+100"], ["Mayank C.", "invitert — ikke registrert", "venter"]].map(([nm, s, p]) => (
              <div className="row tgl" key={nm}>
                <div className="tx"><div className="t">{nm}</div><div className="s">{s}</div></div>
                <span className={"pts" + (p === "venter" ? " wait" : "")}>{p === "venter" ? "Venter" : p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ UTFORSK BY ============ */
const DG_CITIES = [
  { id: "bergen", nm: "Bergen", area: "Hordaland", clubs: 34, live: true },
  { id: "oslo", nm: "Oslo", area: "Oslo", clubs: 61, live: true },
  { id: "stavanger", nm: "Stavanger", area: "Rogaland", clubs: 22, live: true },
  { id: "trondheim", nm: "Trondheim", area: "Trøndelag", clubs: 18, live: false },
  { id: "tromso", nm: "Tromsø", area: "Troms", clubs: 9, live: false },
];

function ExploreCityScreen({ onBack, onPick, toast, nav }) {
  const [q, setQ] = React.useState("");
  const hits = DG_CITIES.filter((c) => !q || (c.nm + c.area).toLowerCase().includes(q.toLowerCase()));
  return (
    <React.Fragment>
      <StatusBar />
      <div className="tk-head" style={{ paddingBottom: 6 }}>
        <button className="ae-back" onClick={onBack}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ flex: 1 }}>Velg by</h1>
        <span style={{ width: 38 }}></span>
      </div>
      <div className="ae-body" style={{ padding: "0 18px 120px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="dgm-locwrap">
          <input className="ae-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk etter by …" />
          <button className="gpsic" onClick={() => { setQ("Bergen"); toast && toast({ kind: "success", msg: "Fant deg i Bergen" }); }} aria-label="Bruk min posisjon"><Icon name="navigation" size={16} /></button>
        </div>
        {hits.map((c) => (
          <button className={"dgx-city" + (c.live ? "" : " soon")} key={c.id} onClick={() => c.live ? onPick(c) : (toast && toast({ kind: "info", msg: c.nm + " åpner snart" }))}>
            <span className="ic"><Icon name="pin" size={19} /></span>
            <div className="tx"><div className="nm">{c.nm}</div><div className="s">{c.area} · {c.clubs} klubber</div></div>
            {c.live ? <Icon name="chevRight" size={18} className="go" /> : <span className="soonpill">Snart</span>}
          </button>
        ))}
      </div>
      {nav ? <DGNav active="profile" {...nav} /> : null}
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

/* ============ VIPPS-RETUR (betaling fullført / avbrutt) ============ */
function VippsReturnScreen({ state = "ok", onDone, onRetry }) {
  const ok = state === "ok";
  return (
    <React.Fragment>
      <StatusBar />
      <div className="ae-body" style={{ padding: "0 26px 30px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 14 }}>
        <span className={"dgv-burst " + (ok ? "ok" : "bad")}><Icon name={ok ? "check" : "x"} size={34} strokeWidth={3} /></span>
        <h1 style={{ margin: 0, fontSize: 25, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--ae-midnight)" }}>{ok ? "Betalingen er godkjent" : "Betalingen ble avbrutt"}</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: "var(--ae-gray-500)", maxWidth: 280 }}>
          {ok ? "Vipps bekreftet betalingen. Butikken har fått bestillingen din. 💜" : "Ingen penger er trukket. Du kan prøve igjen, eller velge en annen betalingsmåte."}
        </p>
        <button className="ae-btn ae-btn--primary" style={{ marginTop: 12 }} onClick={ok ? onDone : onRetry}>{ok ? "Følg bestillingen" : "Prøv igjen"}</button>
        {!ok && <button className="dga-cancel" onClick={onDone}>Tilbake til kassen</button>}
      </div>
      <div className="ae-home-indicator"></div>
    </React.Fragment>
  );
}

Object.assign(window, { WalletScreen, WalletTransferScreen, PaymentCardsScreen, AddCardScreen, LanguageScreen, AppearanceScreen, ReferralCodeScreen, ExploreCityScreen, VippsReturnScreen, DG_TXNS, DG_LANGS, DG_CURR, DG_CITIES });
