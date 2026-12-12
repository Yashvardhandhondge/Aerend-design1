/* Ærend Kommersiell — «Områder» (Geo & Coverage, spec v1.0). Map-first module.
   Reads window.GEO + window.COM. Never window.ADM. Panel shows state and sends actions;
   zone/coverage is never computed here (mock engine lives in geo-data.jsx). */

const GX = () => window.GEO;
const useGeoTick = () => { const [, set] = React.useState(0); return () => set((n) => n + 1); };
const gname = (pid) => { const p = window.COM.partnerById ? window.COM.partnerById(pid) : window.COM.PARTNERS.find((x) => x.id === pid); return p ? p.name : pid; };
const cname = (cid) => { const k = window.COM.COURIERS.find((x) => x.id === cid); return k ? k.name : cid; };
const ZSTAT = { active: ["Aktiv", "green"], draft: ["Utkast", "gray"], paused: ["Pauset", "amber"] };

/* ---------- HEX MAP (SVG fallback: stylisert Bergen + H3-celler) ---------- */
const HEX_S = 13, HEX_OX = 440, HEX_OY = 270;
const hexXY = (k) => { const [q, r] = k.split(",").map(Number); return [HEX_OX + HEX_S * Math.sqrt(3) * (q + r / 2), HEX_OY + HEX_S * 1.5 * r]; };
const hexPts = (x, y, s) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i + 30); return (x + s * Math.cos(a)).toFixed(1) + "," + (y + s * Math.sin(a)).toFixed(1); }).join(" ");
function HexMap({ height = 560, overlays = {}, selectedZone, onCell, paint, diff, shadow, highlightCells, hoverCell, setHoverCell }) {
  const g = GX();
  const all = React.useMemo(() => { const set = new Set(); for (let q = -15; q <= 11; q++) for (let r = -13; r <= 18; r++) set.add(q + "," + r); return Array.from(set); }, []);
  const zoneOf = (k) => g.cellZone(k);
  const inPaint = paint ? new Set(paint.cells) : null;
  const addSet = diff ? new Set(diff.add) : null, remSet = diff ? new Set(diff.remove) : null;
  const hi = highlightCells ? new Set(highlightCells) : null;
  const stores = g.STORE_LOCATIONS.filter((s) => window.COM.PARTNERS.some((p) => p.id === s.storeId));
  const maxD = Math.max(1, ...g.DEMAND.map((d) => d.count));
  return (
    <div className="adm-geo-map" style={{ height }}>
      <svg viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
        <rect width="900" height="640" fill="#E6E2D9" />
        {all.map((k) => {
          const [x, y] = hexXY(k); if (x < -20 || x > 920 || y < -20 || y > 660) return null;
          const water = g.WATER.has(k);
          const z = water ? null : zoneOf(k);
          let fill = water ? "#C9D9DD" : "#EFECE5", stroke = water ? "#BFD0D5" : "#DDD8CE", op = 1, dash = null;
          if (z) { fill = z.color; op = z.status === "active" ? .82 : (z.status === "paused" ? .45 : .35); stroke = "rgba(255,255,255,.55)"; if (z.status === "draft") dash = "3 3"; }
          if (selectedZone && z && z.id === selectedZone) { op = Math.min(1, op + .15); stroke = "#FFFFFF"; }
          if (selectedZone && z && z.id !== selectedZone) op *= .45;
          if (inPaint) { if (inPaint.has(k)) { fill = "#5CE0B8"; op = .9; stroke = "#1B6B53"; } else if (z && z.id === paint.zoneId) { fill = "#B9441A"; op = .35; } }
          if (addSet && addSet.has(k)) { fill = "#5CE0B8"; op = .95; stroke = "#1B6B53"; }
          if (remSet && remSet.has(k)) { fill = "#E95C2C"; op = .85; stroke = "#B9441A"; }
          if (hi && !hi.has(k) && !z) op *= .6;
          const d = overlays.demand && g.demandAt(k);
          return (
            <g key={k} onClick={onCell ? () => onCell(k) : undefined} onMouseEnter={setHoverCell && !water ? () => setHoverCell(k) : undefined} style={{ cursor: onCell && !water ? "pointer" : "default" }}>
              <polygon points={hexPts(x, y, HEX_S - .8)} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={.8} strokeDasharray={dash || undefined} />
              {d && <polygon points={hexPts(x, y, HEX_S - 3)} fill="#E95C2C" fillOpacity={.2 + .6 * (d.count / maxD)} stroke="none" pointerEvents="none" />}
            </g>
          );
        })}
        {shadow && <polygon points={shadow.oldPolygon.map(([q, r]) => hexXY(q + "," + r).join(",")).join(" ")} fill="none" stroke="#B9441A" strokeWidth="2.5" strokeDasharray="8 5" pointerEvents="none" />}
        {overlays.selfdelivery && stores.filter((s) => s.selfDelivery).map((s) => { const [x, y] = hexXY(s.cell); return <circle key={"sd" + s.storeId} cx={x} cy={y} r={s.selfRadiusKm * 26} fill="rgba(46,126,79,.10)" stroke="#2E7E4F" strokeWidth="1.5" strokeDasharray="5 4" pointerEvents="none" />; })}
        {overlays.couriers && Object.entries(g.PRESENCE).map(([k, n]) => { const [x, y] = hexXY(k); return <g key={"c" + k} pointerEvents="none"><circle cx={x} cy={y} r="9" fill="#173E48" /><text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#7FF0CB" fontFamily="inherit">{n}</text></g>; })}
        {overlays.stores && stores.map((s) => { const [x, y] = hexXY(s.cell); const P = g.PLACEMENT[s.placement]; const col = { green: "#2E7E4F", amber: "#E0A93A", gray: "#8B857B", red: "#B9441A" }[P[1]]; return (
          <g key={"s" + s.storeId} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); onCell && onCell(s.cell, s.storeId); }}>
            <path d={"M" + x + " " + (y - 20) + " c-7 0 -11 5 -11 11 0 8 11 17 11 17 s11 -9 11 -17 c0 -6 -4 -11 -11 -11z"} fill={col} stroke="#FFFFFF" strokeWidth="1.5" />
            {s.placement === "needs_review" ? <text x={x} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFF" fontFamily="inherit">?</text> : s.placement === "waiting_zone" ? <circle cx={x} cy={y - 9} r="3" fill="#FFF" /> : <path d={"M" + (x - 4) + " " + (y - 9) + " l3 3 5 -6"} stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>); })}
        {(overlays.eta || overlays.orders) && g.ZONES.map((z) => { if (!z.cells.length) return null; const pts = z.cells.map(hexXY); const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; const tx = [overlays.eta && z.etaP50 ? "p50 " + z.etaP50 + " · p90 " + z.etaP90 : null, overlays.orders ? z.ordersPerHour + " ordre/t" : null].filter(Boolean).join("  ·  "); if (!tx) return null; return <g key={"l" + z.id} pointerEvents="none"><rect x={cx - tx.length * 3.2 - 6} y={cy - 9} width={tx.length * 6.4 + 12} height="18" rx="9" fill="rgba(23,62,72,.92)" /><text x={cx} y={cy + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFF" fontFamily="inherit">{tx}</text></g>; })}
        <g pointerEvents="none" fontFamily="inherit" fontSize="11" fontWeight="800" fill="#45423C" stroke="#E6E2D9" strokeWidth="3" paintOrder="stroke" strokeLinejoin="round">
          <text x="180" y="240">Byfjorden</text><text x={hexXY("1,4")[0] - 60} y={hexXY("1,4")[1] + 4} fontSize="10">Store Lungegårdsvann</text><text x="410" y="60">Åsane</text><text x={hexXY("9,8")[0] - 10} y={hexXY("9,8")[1] + 4}>Nesttun</text><text x="140" y="440">Laksevåg</text>
        </g>
      </svg>
    </div>
  );
}
function MapLegend({ paint, diff }) {
  const items = [["#1E4F5C", "Aktiv sone"], ["#8B857B", "Utkast"], ["#E0A93A", "Pauset"], ["#C9D9DD", "Vann"]];
  if (diff) items.push(["#5CE0B8", "Legges til"], ["#E95C2C", "Fjernes"]);
  if (paint) items.push(["#5CE0B8", "Malt inn"], ["#B9441A", "Malt ut"]);
  return <div className="adm-geo-legend">{items.map(([c, t]) => <span key={t}><i style={{ background: c }}></i>{t}</span>)}</div>;
}
function OverlayChips({ overlays, setOverlays }) {
  const OPTS = [["stores", "Butikker"], ["couriers", "Bud på vakt"], ["demand", "Udekket etterspørsel"], ["eta", "Leveringstid p50/p90"], ["orders", "Ordre per time"], ["selfdelivery", "Egen levering"]];
  return <div className="adm-geo-chips">{OPTS.map(([k, t]) => <button key={k} className={"adm-geo-chip" + (overlays[k] ? " on" : "")} onClick={() => setOverlays((o) => ({ ...o, [k]: !o[k] }))}>{t}</button>)}</div>;
}
function Health({ label, value, sub, tone }) {
  return <div className="adm-geo-health"><div className="l">{label}</div><div className={"v" + (tone ? " " + tone : "")}>{value}</div>{sub && <div className="s">{sub}</div>}</div>;
}

/* ---------- OVERSIKT (regioner) ---------- */
function GeoOverview({ go, toast }) {
  const g = GX();
  const [creating, setCreating] = React.useState(false);
  const [pack, setPack] = React.useState("NO");
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}><button className="adm-btn adm-btn--primary" onClick={() => setCreating(true)}><Icon name="plus" size={16} />Opprett region</button></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
        {g.REGIONS.map((r) => { const h = g.regionHealth(r.id); const active = r.status === "active"; return (
          <div key={r.id} className="adm-card adm-card--pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><span className="adm-head-ic" style={{ width: 44, height: 44 }}><Icon name="pin" size={20} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 17 }}>{r.name}</div><div className="t-sub">{r.country} · {r.centre} · H3 res {r.res}</div></div><Badge color={active ? "green" : r.status === "planned" ? "amber" : "gray"} label={active ? "Aktiv" : r.status === "planned" ? "Planlagt" : "Brief"} /></div>
            {active ? (
              <div className="adm-geo-hgrid">
                <Health label="Aktive soner" value={h.zonesActive} sub={h.zonesDraft + " utkast · " + h.zonesPaused + " pauset"} />
                <Health label="Butikker" value={h.placed} sub={h.waiting + " venter · " + h.outside + " utenfor · " + h.review + " avklaring"} tone={h.review ? "warn" : ""} />
                <Health label="Bud på vakt nå" value={h.online} />
                <Health label="Udekket 7 d" value={h.demand7d} sub="søk + venteliste" tone="warn" />
                <Health label="Ventende forslag" value={h.pending} tone={h.pending ? "accent" : ""} />
              </div>
            ) : <div className="adm-modenote"><Icon name="sparkle" size={16} /><div>{r.status === "planned" ? "Agent E har en ekspansjonsbrief klar. Se «Etterspørsel»." : "Ingen data ennå. Country pack " + r.country + " er delvis."}</div></div>}
            <div style={{ display: "flex", gap: 8 }}>{active ? <button className="adm-btn adm-btn--dark" onClick={() => go("kart")}><Icon name="pin" size={14} />Åpne kart</button> : <button className="adm-btn adm-btn--soft" onClick={() => go("demand")}>Se brief</button>}</div>
          </div>); })}
      </div>
      {creating && <Modal title="Opprett region" icon="pin" onClose={() => setCreating(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setCreating(false)}>Avbryt</button><button className="adm-btn adm-btn--primary" disabled={g.PACKS.find((p) => p.id === pack).status !== "ready"} onClick={() => { setCreating(false); toast("Region opprettet · første soneforslag kommer fra Agent E"); }}>Opprett</button></React.Fragment>}>
        <div className="t-sub" style={{ marginBottom: 12 }}>Start med å velge country pack. Alt nedstrøms — geokoder, register, betaling, tidssone — følger pakken.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{g.PACKS.map((p) => <label key={p.id} className="adm-liste-row" style={{ cursor: "pointer", opacity: p.status === "ready" ? 1 : .6 }}><input type="radio" checked={pack === p.id} onChange={() => setPack(p.id)} /><span style={{ fontWeight: 700, flex: 1 }}>{p.name}</span><Badge color={p.status === "ready" ? "green" : p.status === "partial" ? "amber" : "red"} label={p.status === "ready" ? "Ferdig" : p.status === "partial" ? "Delvis" : p.missing[0]} /></label>)}</div>
        <Field label="Navn på region"><input className="adm-input" placeholder="f.eks. Stavanger" /></Field>
      </Modal>}
    </div>
  );
}

/* ---------- REGIONKART ---------- */
function GeoRegionMap({ nav, toast, initialZone }) {
  const g = GX(), tick = useGeoTick();
  const [overlays, setOverlays] = React.useState({ stores: true, couriers: true, demand: true, eta: false, orders: false, selfdelivery: false });
  const [sel, setSel] = React.useState(initialZone ? { zone: initialZone } : null); // {zone} | {cell, storeId}
  const [paint, setPaint] = React.useState(null); // { zoneId, cells:[] }
  const [dragging, setDragging] = React.useState(false);
  const [why, setWhy] = React.useState("");
  const [pause, setPause] = React.useState(null);
  const onCell = (k, storeId) => {
    if (paint) { setPaint((p) => ({ ...p, cells: p.cells.includes(k) ? p.cells.filter((x) => x !== k) : p.cells.concat(k) })); return; }
    if (storeId) { nav.openPartner(storeId, "geo"); return; }
    const z = g.cellZone(k);
    if (z && !(sel && sel.cell)) setSel({ zone: z.id, cell: k }); else setSel({ cell: k, zone: z ? z.id : null });
  };
  const startPaint = (zid) => { setPaint({ zoneId: zid, cells: g.zoneById(zid).cells.slice() }); setWhy(""); };
  const savePaint = () => { const r = g.paintZone(paint.zoneId, paint.cells, "Super Admin", why.trim()); if (!r.ok) { toast("422 · " + r.code + " — årsak er obligatorisk"); return; } toast("Celler lagret som overstyring · logget"); setPaint(null); tick(); };
  const zone = sel && sel.zone ? g.zoneById(sel.zone) : null;
  return (
    <div className="adm-geo-layout">
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
          <OverlayChips overlays={overlays} setOverlays={setOverlays} />
          <span style={{ flex: 1 }}></span>
          {!paint && zone && <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => startPaint(zone.id)}><Icon name="edit" size={14} />Rediger celler</button>}
        </div>
        <div onMouseDown={() => paint && setDragging(true)} onMouseUp={() => setDragging(false)} onMouseLeave={() => setDragging(false)}>
          <HexMap overlays={overlays} selectedZone={sel && sel.zone} onCell={onCell} paint={paint} setHoverCell={paint ? (k) => { if (dragging && !g.WATER.has(k) && !paint.cells.includes(k)) setPaint((p) => ({ ...p, cells: p.cells.concat(k) })); } : undefined} />
        </div>
        <MapLegend paint={paint} />
        {paint && (
          <div className="adm-card adm-card--pad" style={{ marginTop: 12, borderLeft: "4px solid #B9441A" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon name="edit" size={16} /><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Tegnemodus · {g.zoneById(paint.zoneId).name} · {paint.cells.length} celler</div><div className="t-sub">Klikk eller dra for å male celler inn og ut. Lagring merkes som overstyring og logges.</div></div></div>
            <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "flex-end" }}>
              <Field label="Årsak (obligatorisk)" full><input className="adm-input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="f.eks. Lansering · bro stengt · agentforslag mangler" /></Field>
              <button className="adm-btn adm-btn--ghost" onClick={() => setPaint(null)}>Avbryt</button>
              <button className="adm-btn adm-btn--primary" onClick={savePaint}>Lagre som overstyring</button>
            </div>
          </div>
        )}
      </div>
      <div className="adm-geo-side">
        {zone && !(sel.cell && !g.zoneById(sel.zone).cells.includes(sel.cell)) ? <ZonePanel zone={zone} nav={nav} toast={toast} onPause={() => setPause({ until: "18:00", reason: "Kraftig regn og vind" })} onResume={() => { g.resumeZone(zone.id, "Super Admin"); toast(zone.name + " er åpnet igjen"); tick(); }} cell={sel.cell} />
          : sel && sel.cell ? <CellPanel cell={sel.cell} nav={nav} onZone={(zid) => setSel({ zone: zid })} /> : <div className="adm-card adm-card--pad"><div style={{ fontWeight: 800, fontSize: 15 }}>Bergen</div><div className="t-sub" style={{ marginTop: 4 }}>Klikk en sone for helse og regler, eller en celle for butikker, bud og etterspørsel der.</div><div className="adm-geo-hgrid" style={{ marginTop: 14 }}>{g.ZONES.map((z) => <button key={z.id} className="adm-geo-health" style={{ cursor: "pointer", textAlign: "left", border: 0 }} onClick={() => setSel({ zone: z.id })}><div className="l" style={{ display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 9, height: 9, borderRadius: 99, background: z.color, display: "inline-block" }}></i>{z.name}</div><div className="v">{z.onlineNow}<span className="t-sub" style={{ fontSize: 12, fontWeight: 600 }}> / {z.courierTarget} bud</span></div><div className="s">{ZSTAT[z.status][0]} · {z.cells.length} celler</div></button>)}</div></div>}
      </div>
      {pause && zone && <Modal title={"Paus " + zone.name} icon="bell" onClose={() => setPause(null)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setPause(null)}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => { const r = g.pauseZone(zone.id, pause.until, pause.reason.trim(), "Super Admin"); if (!r.ok) { toast("422 · " + r.code); return; } setPause(null); toast(zone.name + " pauset til " + pause.until + " · partnere, bud og kunder varslet"); tick(); }}>Paus og varsle</button></React.Fragment>}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}><Field label="Til klokken"><input className="adm-input" value={pause.until} onChange={(e) => setPause({ ...pause, until: e.target.value })} /></Field><Field label="Årsak (obligatorisk)"><input className="adm-input" value={pause.reason} onChange={(e) => setPause({ ...pause, reason: e.target.value })} /></Field></div>
        <div className="adm-label" style={{ marginTop: 14 }}>Meldinger som sendes</div>
        {["partner", "courier", "customer"].map((r) => { const t = g.TEMPLATES.find((x) => x.id === "geo.zone_paused"); const tx = t[r].replace("{zone}", zone.name).replace("{until}", pause.until).replace("{reason}", pause.reason || "…"); return <div key={r} className="adm-geo-msg"><span className="who">{{ partner: "Partner", courier: "Bud", customer: "Kunde" }[r]}</span><span>{tx}</span></div>; })}
      </Modal>}
    </div>
  );
}
function ZonePanel({ zone, nav, toast, onPause, onResume, cell }) {
  const g = GX(); const h = g.zoneHealth(zone.id); const S = ZSTAT[zone.status];
  const stores = g.STORE_LOCATIONS.filter((s) => s.zoneId === zone.id || (s.placement === "waiting_zone" && zone.cells.includes(s.cell)));
  const el = g.zoneCouriers(zone.id);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><i style={{ width: 14, height: 14, borderRadius: 4, background: zone.color }}></i><div style={{ flex: 1, fontWeight: 800, fontSize: 18 }}>{zone.name}</div><Badge color={S[1]} label={S[0] + (zone.pausedUntil ? " til " + zone.pausedUntil : "")} /></div>
        <div className="adm-geo-kv"><span>Åpningstider</span><b>{zone.hours}</b><span>Gebyr / min. ordre</span><b>{zone.fee} kr · {zone.minOrder} kr</b><span>Maks reisetid</span><b>{zone.maxTravelMin} min</b><span>Budmål</span><b>{zone.courierTarget} på vakt</b><span>Celler</span><b>{zone.cells.length} · H3 res 9</b></div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>{zone.status === "paused" ? <button className="adm-btn adm-btn--dark adm-btn--sm" onClick={onResume}>Åpne igjen</button> : <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={onPause}><Icon name="bell" size={14} />Paus sone</button>}<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => toast("Regler redigeres som config-diff · forslag sendes Agent E for konsekvens")}>Endre regler</button></div>
      </div>
      <div className="adm-card adm-card--pad">
        <div className="adm-label" style={{ marginBottom: 10 }}>Helse</div>
        <div className="adm-geo-hgrid two">
          <Health label="Bud på vakt / behov" value={h.online + " / " + h.target} tone={h.online < h.target * .6 ? "warn" : "ok"} />
          <Health label="Dekningshull" value={h.gapCells + " celler"} tone={h.gapCells ? "warn" : "ok"} />
          <Health label="Estimat p50 / p90" value={h.etaP50 ? h.etaP50 + " / " + h.etaP90 : "—"} sub="min" />
          <Health label="Overstyringer" value={h.overrides} tone={h.overrides ? "warn" : ""} />
          <Health label="Butikker" value={h.stores} sub={h.waiting + " venter på område"} tone={h.waiting ? "warn" : ""} />
          <Health label="Kvalifiserte bud" value={h.eligible} />
        </div>
      </div>
      <div className="adm-card adm-card--pad">
        <div className="adm-label" style={{ marginBottom: 8 }}>Butikker i sonen</div>
        {stores.length === 0 && <div className="t-sub">Ingen butikker ennå.</div>}
        {stores.map((s) => { const P = g.PLACEMENT[s.placement]; return <button key={s.storeId} className="adm-liste-row" style={{ width: "100%", cursor: "pointer", border: 0, background: "none", textAlign: "left" }} onClick={() => nav.openPartner(s.storeId, "geo")}><span style={{ fontWeight: 700, flex: 1 }}>{gname(s.storeId)}</span><Badge color={P[1]} label={P[0]} /><Icon name="chevRight" size={14} /></button>; })}
        <div className="adm-label" style={{ margin: "14px 0 8px" }}>Kvalifiserte bud · {el.length}</div>
        <div className="t-sub" style={{ marginBottom: 8 }}>{el.filter((c) => c.eligible.find((e) => e[0] === zone.id)[1] === "home").length} hjemmesone · {el.filter((c) => c.eligible.find((e) => e[0] === zone.id)[1] === "adjacent").length} nabo · {el.filter((c) => ["auto_extended", "approved"].includes(c.eligible.find((e) => e[0] === zone.id)[1])).length} utvidet</div>
        <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-couriers")}>Åpne budregisteret <Icon name="chevRight" size={13} /></button>
      </div>
    </div>
  );
}
function CellPanel({ cell, nav, onZone }) {
  const g = GX(); const z = g.cellZone(cell); const d = g.demandAt(cell); const n = g.PRESENCE[cell] || 0;
  const stores = g.STORE_LOCATIONS.filter((s) => s.cell === cell);
  return (
    <div className="adm-card adm-card--pad">
      <div className="adm-label">Celle</div><div style={{ fontFamily: "var(--ae-font-mono)", fontWeight: 700, fontSize: 15 }}>h3:{cell.replace(",", ":")} · res 9</div>
      <div className="adm-geo-kv" style={{ marginTop: 10 }}><span>Sone</span><b>{z ? <button className="adm-btn adm-btn--ghost adm-btn--sm" style={{ padding: "2px 8px" }} onClick={() => onZone(z.id)}>{z.name}</button> : g.WATER.has(cell) ? "Vann" : "Utenfor aktiv sone"}</b><span>Bud på vakt nå</span><b>{n}</b><span>Udekket 7 d</span><b>{d ? d.count + " søk · " + d.waitlist + " på venteliste" : "0"}</b><span>Sist sett</span><b>{d ? d.lastSeen : "—"}</b></div>
      <div className="adm-label" style={{ margin: "14px 0 6px" }}>Butikker i cellen</div>
      {stores.length === 0 ? <div className="t-sub">Ingen</div> : stores.map((s) => <button key={s.storeId} className="adm-liste-row" style={{ width: "100%", cursor: "pointer", border: 0, background: "none", textAlign: "left" }} onClick={() => nav.openPartner(s.storeId, "geo")}><span style={{ fontWeight: 700, flex: 1 }}>{gname(s.storeId)}</span><Badge color={g.PLACEMENT[s.placement][1]} label={g.PLACEMENT[s.placement][0]} /></button>)}
    </div>
  );
}

/* ---------- FORSLAGSKØ (Agent E) — brukes også som «Geo»-fane i Ærend AI ---------- */
function GeoProposalList({ nav, toast, compact, onOpen }) {
  const g = GX(), tick = useGeoTick();
  const [open, setOpen] = React.useState(null);
  const [filter, setFilter] = React.useState("pending");
  const list = g.PROPOSALS.filter((p) => filter === "all" || (filter === "pending" ? p.status === "pending" : p.status !== "pending"));
  if (open) return <GeoProposalDetail id={open} nav={nav} toast={toast} onBack={() => { setOpen(null); tick(); }} />;
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{[["pending", "Venter"], ["done", "Avgjort / utløpt"], ["all", "Alle"]].map(([k, t]) => <button key={k} className={"adm-geo-chip" + (filter === k ? " on" : "")} onClick={() => setFilter(k)}>{t}</button>)}</div>
      <div style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "repeat(auto-fill, minmax(360px, 1fr))", gap: 12 }}>
        {list.map((p) => { const exp = p.status === "expired"; return (
          <button key={p.id} className="adm-card adm-geo-prop" style={{ opacity: exp ? .55 : 1 }} onClick={() => (onOpen ? onOpen(p.id) : setOpen(p.id))}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="adm-badge adm-badge--gray">{g.TYPE_LABEL[p.brief ? "brief" : p.type]}</span><span className="t-mono t-sub">{p.id}</span><span style={{ flex: 1 }}></span><Badge color={p.status === "pending" ? "amber" : p.status === "approved" ? "green" : p.status === "rejected" ? "red" : "gray"} label={p.status === "pending" ? "Venter" : p.status === "approved" ? "Godkjent" : p.status === "rejected" ? "Avvist" : "Utløpt"} /></div>
            <div style={{ fontWeight: 800, fontSize: 15.5, marginTop: 8 }}>{p.title}</div>
            <div className="t-sub" style={{ marginTop: 4, lineHeight: 1.45 }}>{p.rationale}</div>
            <div style={{ display: "flex", gap: 14, marginTop: 10, fontSize: 12.5, fontWeight: 700, color: "var(--ae-gray-600)" }}>{p.add.length ? <span>+{p.add.length} celler</span> : null}{p.remove.length ? <span>−{p.remove.length} celler</span> : null}<span>{p.evidence.demand} udekket</span><span>{p.evidence.couriersEligible} bud</span><span style={{ marginLeft: "auto" }}>{exp ? "Utløp " + p.expires : "Utløper " + p.expires}</span></div>
          </button>); })}
        {list.length === 0 && <Empty icon="sparkle" title="Ingen forslag her" />}
      </div>
    </div>
  );
}
function GeoProposalDetail({ id, nav, toast, onBack }) {
  const g = GX(), tick = useGeoTick(); const p = g.proposalById(id);
  const [edit, setEdit] = React.useState(null); // { add:[], remove:[] }
  const [confirm, setConfirm] = React.useState(false);
  const [rejecting, setRejecting] = React.useState(false); const [why, setWhy] = React.useState("");
  const exp = p.status === "expired", pending = p.status === "pending";
  const e = p.evidence;
  const diff = edit || { add: p.add, remove: p.remove };
  const paintCell = (k) => { if (!edit || g.WATER.has(k)) return; setEdit((d) => { const inZone = p.zoneId && g.zoneById(p.zoneId).cells.includes(k); if (inZone) return { ...d, remove: d.remove.includes(k) ? d.remove.filter((x) => x !== k) : d.remove.concat(k) }; return { ...d, add: d.add.includes(k) ? d.add.filter((x) => x !== k) : d.add.concat(k) }; }); };
  const doApprove = () => { const r = g.approve(p.id, "Super Admin"); setConfirm(false); if (!r.ok) { toast("422 · " + r.code + (r.code === "PROPOSAL_EXPIRED" ? " — Forslaget er utløpt" : "")); tick(); return; } toast("Godkjent · " + p.consequences.storesLive + " butikker går live · " + p.consequences.couriersNotified + " bud varslet"); onBack(); };
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onBack}><Icon name="chevLeft" size={14} />Forslagskø</button><span className="adm-badge adm-badge--gray">{g.TYPE_LABEL[p.brief ? "brief" : p.type]}</span><span className="t-mono t-sub">{p.id}</span><span style={{ flex: 1 }}></span>{exp && <span className="adm-badge adm-badge--red">422 · Forslaget er utløpt {p.expires}</span>}</div>
      <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-0.01em" }}>{p.title}</div>
      <div className="t-sub" style={{ marginTop: 4, marginBottom: 14, maxWidth: 760, lineHeight: 1.5 }}>{p.rationale}</div>
      <div className="adm-geo-layout">
        <div>
          <HexMap height={500} overlays={{ stores: true, demand: true, couriers: p.type === "gap" }} selectedZone={p.zoneId} diff={diff} onCell={edit ? paintCell : undefined} />
          <MapLegend diff />
          {edit && <div className="adm-card adm-card--pad" style={{ marginTop: 12, borderLeft: "4px solid #1E4F5C", display: "flex", alignItems: "center", gap: 12 }}><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Endrer forslaget · +{edit.add.length} / −{edit.remove.length}</div><div className="t-sub">Klikk celler for å legge til eller fjerne. Endringen lagres på forslaget og merkes «endret av Ærend».</div></div><button className="adm-btn adm-btn--ghost" onClick={() => setEdit(null)}>Avbryt</button><button className="adm-btn adm-btn--dark" onClick={() => { g.editProposal(p.id, edit.add, edit.remove); setEdit(null); toast("Forslaget er endret"); tick(); }}>Lagre endring</button></div>}
        </div>
        <div className="adm-geo-side" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 10 }}>Bevis · {e.tool}</div>
            <div className="adm-geo-hgrid two">
              <Health label="Udekket etterspørsel" value={e.demand} sub={e.waitlist + " på venteliste"} tone="warn" />
              <Health label="Butikker som venter" value={e.storesWaiting} sub={e.storesNear.map(gname).join(", ") || "—"} />
              <Health label="Budtilgang" value={e.couriersEligible} sub={e.couriersOnlineAvg + " på vakt i snitt"} />
              <Health label="Estimert leveringstid" value={e.etaP50 ? e.etaP50 + " / " + e.etaP90 : "—"} sub="p50 / p90 min" />
            </div>
            {p.config && <div className="adm-geo-kv" style={{ marginTop: 10 }}><span>Åpningstider</span><b>{p.config.hours[0]} → {p.config.hours[1]}</b></div>}
            {p.couriers && <div style={{ marginTop: 10 }}><div className="adm-label">Bud som utvides</div>{p.couriers.map((c) => <div key={c} className="adm-liste-row"><Avatar name={cname(c)} size={26} /><span style={{ fontWeight: 700, flex: 1 }}>{cname(c)}</span><button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.openCourier(c)}>Åpne</button></div>)}</div>}
          </div>
          {p.brief && p.brief.candidateZones && <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Ekspansjonsbrief</div><div className="adm-geo-kv"><span>Kandidatsoner</span><b>{p.brief.candidateZones.join(" · ")}</b><span>Første butikker</span><b>{p.brief.firstStores.map(gname).join(", ")}</b><span>Budbehov</span><b>{p.brief.courierNeed}</b><span>Country pack</span><b>{p.brief.pack}</b></div></div>}
          <div className="adm-card adm-card--pad">
            <div className="adm-label" style={{ marginBottom: 8 }}>Konsekvens ved godkjenning</div>
            <div className="t-sub" style={{ lineHeight: 1.6 }}>{p.consequences.storesLive} butikker går live · {p.consequences.couriersNotified} bud varsles · {p.consequences.waitlistNotified} kunder på venteliste får beskjed{p.consequences.customersCovered ? " · " + p.consequences.customersCovered + " celle-søk dekkes" : ""}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <button className="adm-btn adm-btn--primary" disabled={!pending} onClick={() => setConfirm(true)}><Icon name="check" size={15} />Godkjenn</button>
              <button className="adm-btn adm-btn--soft" disabled={!pending || !!edit} onClick={() => setEdit({ add: p.add.slice(), remove: p.remove.slice() })}><Icon name="edit" size={15} />Endre</button>
              <button className="adm-btn adm-btn--ghost" disabled={!pending} onClick={() => setRejecting(true)}><Icon name="x" size={15} />Avvis</button>
            </div>
            {!pending && <div className="t-sub" style={{ marginTop: 10 }}>{exp ? "Utløpte forslag kan ikke godkjennes. Agent E lager et nytt hvis bevisene fortsatt holder." : (p.status === "approved" ? "Godkjent " : "Avvist ") + p.decided + " av " + p.decidedBy + (p.why ? " · " + p.why : "")}</div>}
          </div>
        </div>
      </div>
      {confirm && <Modal title="Godkjenn forslaget?" icon="check" onClose={() => setConfirm(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setConfirm(false)}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={doApprove}>Bekreft og anvend</button></React.Fragment>}>
        <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{p.title}</div>
        <div className="adm-geo-conseq"><b>{p.consequences.storesLive}</b> butikker går live<b>{p.consequences.couriersNotified}</b> bud varsles<b>{p.consequences.waitlistNotified}</b> kunder på venteliste får beskjed</div>
        <div className="t-sub" style={{ marginTop: 10 }}>Motoren anvender celle-diffen. Meldinger går fra malene under «Områder». Endringen kan reverseres fra loggen.</div>
      </Modal>}
      {rejecting && <Modal title="Avvis forslaget" icon="x" onClose={() => setRejecting(false)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setRejecting(false)}>Avbryt</button><button className="adm-btn adm-btn--dark" disabled={!why.trim()} onClick={() => { g.reject(p.id, "Super Admin", why.trim()); setRejecting(false); toast("Forslaget er avvist · Agent E lærer av årsaken"); onBack(); }}>Avvis</button></React.Fragment>}>
        <Field label="Årsak"><input className="adm-input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="f.eks. For få bud på kveld · vent til rekruttering" /></Field>
      </Modal>}
    </div>
  );
}

/* ---------- BUTIKKPLASSERING ---------- */
function GeoPlacement({ nav, toast }) {
  const g = GX(), tick = useGeoTick();
  const [f, setF] = React.useState("all");
  const [manual, setManual] = React.useState(null);
  const rows = g.STORE_LOCATIONS.filter((s) => window.COM.PARTNERS.some((p) => p.id === s.storeId)).filter((s) => f === "all" || s.placement === f);
  const cnt = (k) => g.STORE_LOCATIONS.filter((s) => s.placement === k).length;
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>{[["all", "Alle"], ["placed", "Plassert"], ["waiting_zone", "Venter på område"], ["outside_region", "Utenfor region"], ["needs_review", "Trenger avklaring"]].map(([k, t]) => <button key={k} className={"adm-geo-chip" + (f === k ? " on" : "")} onClick={() => setF(k)}>{t}{k !== "all" ? " · " + cnt(k) : ""}</button>)}</div>
      <ModeNote>Butikker plasseres automatisk fra org.nr og en bekreftet pin. Manuell plassering finnes, men logges som overstyring og teller mot automatikkens kvalitet.</ModeNote>
      <div className="adm-tablewrap" style={{ marginTop: 14 }}>
        <table className="adm-table">
          <thead><tr><th>Butikk</th><th>Status</th><th>Sone</th><th>Celle</th><th className="num">Geokode</th><th>Kilde</th><th>Pin</th><th></th></tr></thead>
          <tbody>{rows.map((s) => { const P = g.PLACEMENT[s.placement]; return (
            <tr key={s.storeId} className="is-click" onClick={() => nav.openPartner(s.storeId, "geo")}>
              <td className="t-strong">{gname(s.storeId)}</td><td><Badge color={P[1]} label={P[0]} /></td><td>{s.zoneId ? g.zoneById(s.zoneId).name : <span className="t-sub">—</span>}</td><td className="t-mono" style={{ fontSize: 12 }}>h3:{s.cell.replace(",", ":")}</td><td className="num t-num" style={{ color: s.confidence < .8 ? "#B9441A" : "inherit" }}>{Math.round(s.confidence * 100)} %</td><td className="t-sub">{s.source}</td><td>{s.override ? <span className="adm-badge adm-badge--amber">Overstyrt</span> : s.pinConfirmed ? <span className="adm-badge adm-badge--green">Bekreftet</span> : <span className="adm-badge adm-badge--gray">Venter</span>}</td>
              <td onClick={(e) => e.stopPropagation()}><div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>{s.placement === "needs_review" && <button className="adm-btn adm-btn--dark adm-btn--sm" onClick={() => { g.acceptAgentPin(s.storeId); toast("Agentens pin bekreftet · butikken er plassert"); tick(); }}>Bruk agentens pin</button>}<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setManual({ storeId: s.storeId, cell: s.cell, why: "" })}>Plasser manuelt</button></div></td>
            </tr>); })}</tbody>
        </table>
      </div>
      {rows.filter((s) => s.placement === "needs_review").map((s) => (
        <div key={s.storeId} className="adm-card adm-card--pad" style={{ marginTop: 14, borderLeft: "4px solid #B9441A" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}><span className="adm-head-ic" style={{ width: 40, height: 40 }}><Icon name="sparkle" size={18} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Agent E · foreslått pin for {gname(s.storeId)}</div><div className="t-sub" style={{ marginTop: 4, lineHeight: 1.5 }}>{s.agentPin.why}</div><div className="adm-geo-kv" style={{ marginTop: 8 }}><span>Foreslått celle</span><b className="t-mono">h3:{s.agentPin.cell.replace(",", ":")}</b><span>Partneren er bedt om</span><b>«{s.agentPin.ask}»</b><span>Status</span><b>Venter på partnerens bekreftelse i Partner-appen</b></div></div></div>
        </div>))}
      {manual && <Modal title={"Plasser " + gname(manual.storeId) + " manuelt"} icon="pin" onClose={() => setManual(null)} foot={<React.Fragment><button className="adm-btn adm-btn--ghost" onClick={() => setManual(null)}>Avbryt</button><button className="adm-btn adm-btn--primary" onClick={() => { const r = g.placeManually(manual.storeId, manual.cell, "Super Admin", manual.why.trim()); if (!r.ok) { toast("422 · " + r.code); return; } setManual(null); toast("Plassert manuelt · logget som overstyring"); tick(); }}>Lagre som overstyring</button></React.Fragment>}>
        <div className="adm-modenote" style={{ marginBottom: 12 }}><Icon name="shield" size={16} /><div>Dette er en overstyring. Den logges med navn og årsak og vises i helsevisningen.</div></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12 }}><Field label="Celle (q,r)"><input className="adm-input" value={manual.cell} onChange={(e) => setManual({ ...manual, cell: e.target.value })} /></Field><Field label="Årsak (obligatorisk)"><input className="adm-input" value={manual.why} onChange={(e) => setManual({ ...manual, why: e.target.value })} placeholder="f.eks. Geokoder peker på lager, hentested er i Strandgaten" /></Field></div>
      </Modal>}
    </div>
  );
}

/* ---------- BUD & KVALIFISERING ---------- */
function GeoCouriers({ nav }) {
  const g = GX();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, alignItems: "start" }}>
      <div className="adm-tablewrap"><table className="adm-table"><thead><tr><th>Sone</th><th className="num">Kvalifiserte</th><th className="num">Hjemmesone</th><th className="num">Nabo</th><th className="num">Auto-utvidet</th><th className="num">Godkjent</th><th className="num">Opt-out</th><th className="num">På vakt / mål</th></tr></thead>
        <tbody>{g.ZONES.map((z) => { const el = g.zoneCouriers(z.id); const by = (src) => el.filter((c) => c.eligible.find((e) => e[0] === z.id)[1] === src).length; const oo = g.COURIER_ZONES.filter((c) => c.optOut.includes(z.id)).length; return <tr key={z.id}><td><span className="adm-cellflex"><i style={{ width: 10, height: 10, borderRadius: 3, background: z.color, display: "inline-block" }}></i><span className="t-strong">{z.name}</span></span></td><td className="num t-num">{el.length}</td><td className="num t-num">{by("home")}</td><td className="num t-num">{by("adjacent")}</td><td className="num t-num">{by("auto_extended")}</td><td className="num t-num">{by("approved")}</td><td className="num t-num">{oo}</td><td className="num t-num" style={{ color: z.onlineNow < z.courierTarget * .6 ? "#B9441A" : "inherit" }}>{z.onlineNow} / {z.courierTarget}</td></tr>; })}</tbody></table></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <ModeNote>Bud er kvalifisert for <b>soner</b>, aldri koblet til butikker. Dispatch matcher hver ordre live mot bud som er pålogget nær butikken.</ModeNote>
        <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Automatiske utvidelser</div>{g.LOG.filter((l) => l.kind === "auto").map((l, i) => <div key={i} className="adm-liste-row"><span className="t-mono t-sub" style={{ fontSize: 11.5 }}>{l.at}</span><span style={{ fontSize: 13.5, fontWeight: 600 }}>{l.what}</span></div>)}<div className="t-sub" style={{ marginTop: 8 }}>Guardrails: nabo-sone, god stand, kun ved dekningshull. Alt annet blir forslag fra Agent E.</div></div>
        <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Per bud</div>{g.COURIER_ZONES.map((c) => <button key={c.courierId} className="adm-liste-row" style={{ width: "100%", cursor: "pointer", border: 0, background: "none", textAlign: "left" }} onClick={() => nav.openCourier(c.courierId)}><Avatar name={cname(c.courierId)} size={26} /><span style={{ fontWeight: 700, flex: 1 }}>{cname(c.courierId)}</span><span className="t-sub">{c.eligible.map((e) => g.zoneById(e[0]).name).join(" · ")}</span></button>)}</div>
      </div>
    </div>
  );
}
/* Lesefelt «Områder» for budregisteret (kurérdetalj) */
function CourierAreas({ courierId }) {
  const g = GX(); const c = g.courierZones(courierId);
  if (!c) return <div className="t-sub">Ingen hjemmesone registrert ennå.</div>;
  return (
    <div>
      <div className="adm-geo-kv"><span>Hjemmesone</span><b>{g.zoneById(c.homeZone).name} · h3:{c.homeCell.replace(",", ":")}</b><span>Stand</span><b>{c.standing === "good" ? "God" : "Under verifisering"}</b></div>
      <div className="adm-label" style={{ margin: "12px 0 6px" }}>Kvalifiserte soner</div>
      {c.eligible.map((e) => <div key={e[0]} className="adm-liste-row"><i style={{ width: 10, height: 10, borderRadius: 3, background: g.zoneById(e[0]).color }}></i><span style={{ fontWeight: 700, flex: 1 }}>{g.zoneById(e[0]).name}</span><span className="adm-badge adm-badge--gray">{g.SOURCE[e[1]]}</span>{c.optOut.includes(e[0]) && <span className="adm-badge adm-badge--amber">Opt-out</span>}</div>)}
      <div className="t-sub" style={{ marginTop: 10 }}>Vedlikeholdes automatisk av motoren. Budet kan selv velge bort soner i appen. Ingen kobling til butikker.</div>
    </div>
  );
}
/* Plasseringsfelt for partnerkortet («Klar for kunder»-porten) */
function PartnerPlacement({ partnerId, nav }) {
  const g = GX(); const s = g.storeLoc(partnerId); if (!s) return <div className="t-sub">Ikke plassert ennå — venter på org.nr-steget i onboarding.</div>;
  const P = g.PLACEMENT[s.placement];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}><Badge color={P[1]} label={P[0]} />{s.override && <span className="adm-badge adm-badge--amber">Overstyrt av {s.overrideBy}</span>}</div>
      <div className="adm-geo-kv"><span>Sone</span><b>{s.zoneId ? g.zoneById(s.zoneId).name : (s.placement === "waiting_zone" ? "Venter · «Vi jobber med å åpne området»" : "—")}</b><span>Celle</span><b className="t-mono">h3:{s.cell.replace(",", ":")}</b><span>Geokode</span><b>{Math.round(s.confidence * 100)} % · {s.source}</b><span>Pin</span><b>{s.pinConfirmed ? "Bekreftet av partner" : "Venter på partner"}</b><span>Levering</span><b>{s.selfDelivery ? "Egen levering · radius " + s.selfRadiusKm + " km" : "Ærend-bud · fotavtrykk fra sonens maks reisetid"}</b></div>
      {s.overrideWhy && <div className="t-sub" style={{ marginTop: 8 }}>Årsak: «{s.overrideWhy}»</div>}
      <button className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginTop: 12 }} onClick={() => nav.go("c-geo")}><Icon name="pin" size={14} />Vis på kartet</button>
    </div>
  );
}

/* ---------- ETTERSPØRSEL & EKSPANSJON ---------- */
function GeoDemand({ nav, toast, openProposal }) {
  const g = GX();
  const top = g.DEMAND.slice().sort((a, b) => b.count - a.count).slice(0, 10);
  const brief = g.PROPOSALS.find((p) => p.brief && p.status === "pending");
  return (
    <div className="adm-geo-layout">
      <div><HexMap height={480} overlays={{ demand: true, stores: true }} highlightCells={g.DEMAND.map((d) => d.cell)} /><MapLegend /></div>
      <div className="adm-geo-side" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Celler med mest udekket etterspørsel</div>{top.map((d) => <div key={d.cell} className="adm-liste-row"><span className="t-mono" style={{ fontSize: 11.5, minWidth: 64 }}>h3:{d.cell.replace(",", ":")}</span><span style={{ fontWeight: 700, flex: 1 }}>{d.area}</span><span className="t-sub">{d.count} søk · {d.waitlist} venteliste · {d.lastSeen}</span></div>)}<div className="t-sub" style={{ marginTop: 8 }}>Logget på celle, aldri som adresse. Kilde: udekkede søk og «si fra»-venteliste i kundeappen.</div></div>
        <div className="adm-card adm-card--pad" style={{ borderLeft: "4px solid #1E4F5C" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}><span className="adm-head-ic" style={{ width: 40, height: 40 }}><Icon name="sparkle" size={18} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>Ekspansjonsbrief · Stavanger</div><div className="t-sub">Region ikke aktiv · Agent E</div></div><Badge color="amber" label="Utkast" /></div>
          <div className="adm-geo-kv" style={{ marginTop: 10 }}><span>Kandidatsoner</span><b>Stavanger sentrum (22 celler) · Hillevåg (11) · Madla (9, fase 2)</b><span>Første butikker</span><b>4 på venteliste · 2 med org.nr bekreftet</b><span>Budbehov</span><b>8 på kveld · 0 rekruttert</b><span>Venteliste</span><b>312 kunder · 96 celler</b><span>Country pack</span><b>Norge · ferdig</b></div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}><button className="adm-btn adm-btn--dark adm-btn--sm" onClick={() => toast("Regionen opprettes med pack NO · første soneforslag genereres")}>Opprett region fra brief</button>{brief && <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => openProposal(brief.id)}>Se Åsane-brief</button>}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- COUNTRY PACKS ---------- */
function GeoPacks({ toast }) {
  const g = GX(); const [open, setOpen] = React.useState("NO");
  const p = g.PACKS.find((x) => x.id === open);
  const F = [["geocoder", "Geokoder"], ["register", "Foretaksregister"], ["identity", "Identitetsleverandør"], ["payment", "Betaling"], ["tz", "Tidssone"], ["currency", "Valuta"], ["vat", "MVA"], ["locale", "Språk (ARB)"]];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 16, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{g.PACKS.map((x) => <button key={x.id} className={"adm-card adm-geo-prop" + (open === x.id ? " on" : "")} onClick={() => setOpen(x.id)}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontWeight: 800, fontSize: 15, flex: 1 }}>{x.name} <span className="t-mono t-sub">{x.id}</span></span><Badge color={x.status === "ready" ? "green" : x.status === "partial" ? "amber" : x.status === "blocked" ? "red" : "gray"} label={x.status === "ready" ? "Ferdig" : x.status === "partial" ? "Delvis" : x.status === "blocked" ? "Blokkert" : "Tom"} /></div><div className="t-sub" style={{ marginTop: 4 }}>{x.regions} regioner{x.missing ? " · " + x.missing[0] : ""}</div></button>)}</div>
      <div className="adm-card adm-card--pad">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}><div style={{ fontWeight: 800, fontSize: 18, flex: 1 }}>Country pack · {p.name}</div><button className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => toast("Pack lagret · gjelder nye regioner")}>Lagre</button></div>
        {p.missing && <div className="adm-modenote" style={{ marginBottom: 14, background: "rgba(233,92,44,.1)", color: "#B9441A" }}><Icon name="shield" size={16} /><div>{p.missing.join(" · ")}</div></div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{F.map(([k, t]) => <Field key={k} label={t}>{k === "payment" && !p.payment ? <select className="adm-select" defaultValue=""><option value="" disabled>Swish eller kun kort må velges</option><option>Swish + kort</option><option>Kun kort</option></select> : <input className="adm-input" defaultValue={p[k] || ""} />}</Field>)}</div>
      </div>
    </div>
  );
}

/* ---------- KONTROLL & LOGG (Agent E + skyggemodus) ---------- */
function GeoControl({ toast }) {
  const g = GX(), tick = useGeoTick(); const A = g.AGENT_E;
  const [view, setView] = React.useState("log");
  const Tog = ({ k, label, sub }) => <label className="adm-liste-row" style={{ cursor: "pointer" }}><div style={{ flex: 1 }}><div className="adm-label">{label}</div><div className="t-sub">{sub}</div></div><input type="checkbox" checked={!!A[k]} onChange={(e) => { g.setAgent({ [k]: e.target.checked }); tick(); toast(label + (e.target.checked ? " på" : " av")); }} /></label>;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="adm-card adm-card--pad">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="adm-head-ic" style={{ width: 44, height: 44 }}><Icon name="sparkle" size={20} /></span><div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 16 }}>Agent E · Geo & ekspansjon</div><div className="t-sub">agent_geo · samme kontroller som A, B og C</div></div><Badge color={A.enabled ? "green" : "gray"} label={A.enabled ? "På" : "Av"} /></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
            <Tog k="enabled" label="Agent E aktiv" sub="Kill switch. Av = ingen nye forslag, eksisterende står." />
            <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">Forslags-TTL</div><div className="t-sub">Forslag utløper etter</div></div><select className="adm-select" style={{ width: 110 }} value={A.ttlDays} onChange={(e) => { g.setAgent({ ttlDays: Number(e.target.value) }); tick(); }}>{[3, 5, 7, 14].map((n) => <option key={n} value={n}>{n} dager</option>)}</select></div>
            <div className="adm-liste-row"><div style={{ flex: 1 }}><div className="adm-label">Modus</div><div className="t-sub">Hva agenten får gjøre selv</div></div><select className="adm-select" style={{ width: 210 }} value={A.mode} onChange={(e) => { g.setAgent({ mode: e.target.value }); tick(); }}><option value="propose">Bare foreslå</option><option value="templates">Kan bruke maler automatisk</option></select></div>
            <div className="adm-label" style={{ marginTop: 8 }}>Regler for automatisk budutvidelse</div>
            <Tog k="autoExtendAdjacentOnly" label="Kun nabo-soner" sub="Ikke-nabo blir forslag" />
            <Tog k="autoExtendGoodStanding" label="Kun bud i god stand" sub="Ingen aktive avvik siste 30 dager" />
            <Tog k="autoExtendDuringGapOnly" label="Kun ved dekningshull" sub="Aldri i soner som alt har nok bud" />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 6 }}>{[["log", "Tidslinje"], ["shadow", "Skyggemodus"]].map(([k, t]) => <button key={k} className={"adm-geo-chip" + (view === k ? " on" : "")} onClick={() => setView(k)}>{t}</button>)}</div>
        {view === "log" ? <div className="adm-card adm-card--pad"><div className="adm-label" style={{ marginBottom: 8 }}>Overstyringer og agentaktivitet</div>{g.LOG.map((l, i) => <div key={i} className="adm-liste-row" style={{ alignItems: "flex-start" }}><span className="t-mono t-sub" style={{ fontSize: 11.5, minWidth: 118 }}>{l.at}</span><span className={"adm-badge adm-badge--" + ({ override: "amber", agent: "gray", auto: "green", decision: "green", system: "gray" }[l.kind])} style={{ minWidth: 92, justifyContent: "center" }}>{{ override: "Overstyring", agent: "Agent E", auto: "Auto", decision: "Avgjørelse", system: "System" }[l.kind]}</span><span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{l.what}<span className="t-sub"> · {l.who}</span></span></div>)}</div>
          : <div><div className="adm-card adm-card--pad" style={{ marginBottom: 12 }}><div style={{ fontWeight: 800 }}>Skyggemodus · Bergenhus</div><div className="t-sub" style={{ marginTop: 4, lineHeight: 1.5 }}>Gammelt polygon (rust, stiplet) mot nye celler. Avvik: <b>{g.SHADOW.mismatch.onlyOld} celler</b> bare i polygonet · <b>{g.SHADOW.mismatch.onlyNew} celler</b> bare i cellesettet. Ny motor svarer på dekning ved siden av den gamle til flagget vippes.</div></div><HexMap height={440} overlays={{ stores: true }} selectedZone="bergenhus" shadow={g.SHADOW} /><MapLegend /></div>}
      </div>
    </div>
  );
}

/* ---------- KOMMUNIKASJONSMALER (gruppe «Områder») ---------- */
function GeoTemplates({ toast }) {
  const g = GX(), tick = useGeoTick(); const [sel, setSel] = React.useState(g.TEMPLATES[2].id);
  const t = g.TEMPLATES.find((x) => x.id === sel);
  const R = [["partner", "Partner"], ["courier", "Bud"], ["customer", "Kunde"]];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{g.TEMPLATES.map((x) => <button key={x.id} className={"adm-card adm-geo-prop" + (sel === x.id ? " on" : "")} onClick={() => setSel(x.id)}><div style={{ fontWeight: 800 }}>{x.event}</div><div className="t-mono t-sub" style={{ fontSize: 11.5, marginTop: 2 }}>{x.id}</div><div className="t-sub" style={{ marginTop: 4 }}>{R.filter(([k]) => x[k]).map(([, l]) => l).join(" · ") || "—"} · panel: {x.panel}</div></button>)}</div>
      <div className="adm-card adm-card--pad">
        <div style={{ fontWeight: 800, fontSize: 18 }}>{t.event}</div><div className="t-sub" style={{ marginBottom: 14 }}>ARB-nøkkel <span className="t-mono">{t.id}</span> · bokmål · plassholdere i {"{…}"} fylles av Agent E. Agenten skriver aldri fri tekst til brukere.</div>
        {R.map(([k, l]) => <div key={k} style={{ marginBottom: 14 }}><div className="adm-label" style={{ marginBottom: 6 }}>{l}</div>{t[k] === null ? <div className="t-sub">Ingen melding til {l.toLowerCase()} for denne hendelsen.</div> : <React.Fragment><textarea className="adm-input" rows={2} value={t[k]} onChange={(e) => { g.saveTemplate(t.id, k, e.target.value); tick(); }} style={{ width: "100%", resize: "vertical" }} /><div className="adm-geo-msg" style={{ marginTop: 6 }}><span className="who">Forhåndsvisning</span><span>{g.fill(t[k])}</span></div></React.Fragment>}</div>)}
        <div style={{ display: "flex", gap: 8 }}><button className="adm-btn adm-btn--primary adm-btn--sm" onClick={() => toast("Mal lagret · gjelder neste utsending")}>Lagre</button><span className="t-sub" style={{ alignSelf: "center" }}>Mock-verdier: {Object.entries(g.MOCK_SLOTS).map(([k, v]) => k + "=" + v).join(" · ")}</span></div>
      </div>
    </div>
  );
}

/* ---------- DEVELOPER APPENDIX (EN) ---------- */
function GeoAppendix() {
  const Row = ({ a, b }) => <div className="adm-geo-devrow"><span>{a}</span><span>{b}</span></div>;
  const H = ({ t }) => <div style={{ fontWeight: 800, fontSize: 14, margin: "16px 0 6px" }}>{t}</div>;
  return (
    <div className="adm-card adm-card--pad" style={{ maxWidth: 980 }}>
      <div style={{ fontWeight: 800, fontSize: 18 }}>Developer appendix · «Områder» (Geo & Coverage v1.0)</div>
      <div className="t-sub">Screen → spec section → data model. Panel never computes geometry; every action is a request to the geo-engine.</div>
      <H t="Screens ↔ spec ↔ data" />
      <Row a="Oversikt (regions)" b="§2.1, §7 health · region, zone, store_location, courier_presence (agg), unmet_demand, agent_proposal" />
      <Row a="Regionkart + overlays" b="§7 map-first · zone_cell (H3 res 9), store_location.placement_state, courier_presence aggregated per cell, unmet_demand, zone eta/orders stats, store self-delivery radius (partner spec)" />
      <Row a="Sonepanel · Paus" b="§7 health per zone, §8 «Zone paused» event · zone.status/service_hours/fee_rules/max_travel_min/courier_target" />
      <Row a="Forslagskø / Ærend AI → Geo" b="§6.1 Agent E · agent_proposal + geo payload (cell diff | config diff | evidence refs). Same component in both places." />
      <Row a="Butikkplassering" b="§3 · store_location (h3, zone_id derived, placement_state, geocode_confidence, override), geo_override_log" />
      <Row a="Bud og kvalifisering · Courier «Områder»" b="§5, §2.2 · courier_home, courier_zone_eligibility (source, opted_out), auto-extension guardrails" />
      <Row a="Etterspørsel og ekspansjon" b="§4, §6.1 expansion readiness · unmet_demand (h3, count, last_seen), launch brief" />
      <Row a="Country packs" b="§9 · country_pack (geocoder, register, identity, payment, tz, currency, vat, locale)" />
      <Row a="Kontroll og logg · Skyggemodus" b="§6 kill switches, §10 guardrails, §12 shadow mode · geo_override_log + agent activity in one timeline" />
      <Row a="Maler" b="§8 event matrix · ARB keys geo.* (EN default, NB), slots filled by Agent E" />
      <H t="Interactions that call the backend (all server-authoritative; 422 codes)" />
      <Row a="POST /geo/proposals/:id/approve" b="Applies cell/config diff, notifies affected parties. 422 PROPOSAL_EXPIRED (expired items are dimmed, button disabled), PROPOSAL_ALREADY_DECIDED" />
      <Row a="POST /geo/proposals/:id/reject {reason}" b="422 PROPOSAL_ALREADY_DECIDED, REASON_REQUIRED" />
      <Row a="PATCH /geo/proposals/:id {add[],remove[]}" b="«Endre» — cell diff edited by team; flagged edited_by_team. 422 PROPOSAL_EXPIRED" />
      <Row a="PUT /geo/zones/:id/cells {cells[],reason}" b="Manual cell painting = override. 422 OVERRIDE_REASON_REQUIRED, CELL_IS_WATER, CELL_IN_OTHER_ZONE" />
      <Row a="POST /geo/zones/:id/pause {until,reason}" b="Sends geo.zone_paused to partner/courier/customer. 422 PAUSE_REASON_REQUIRED" />
      <Row a="PUT /geo/stores/:id/location {h3,reason}" b="Manual placement = override, logged and counted in health. 422 OVERRIDE_REASON_REQUIRED, CELL_OUTSIDE_REGION" />
      <Row a="POST /geo/stores/:id/accept-agent-pin" b="Partner confirms Agent E pin (normally from Partner app). 422 PIN_ALREADY_CONFIRMED" />
      <Row a="PATCH /agents/geo {enabled,ttl_days,mode,guardrails}" b="Same Agent API as A/B/C" />
      <Row a="PUT /notifications/templates/geo.*" b="Templates are ARB entries; slots validated against event schema" />
      <H t="Store-to-courier links removed (commercial mode)" />
      <Row a="Kurér → rediger" b="Zone toggle chips removed. Eligibility is derived (home + adjacent + auto/approved) and shown read-only under «Områder»." />
      <Row a="Kurér → detalj → fane «Soner»" b="Replaced by read-only «Områder» (CourierAreas). «Endre soner» button removed." />
      <Row a="Partner → rediger" b="Zone toggle chips removed. Placement is automatic (org.nr → geocode → pin) and shown under «Plassering»." />
      <Row a="Partner → detalj" b="New field «Plassering» feeding the ready_for_customers gate." />
      <Row a="Soner & geo-fence (legacy)" b="Kept read-only under «Gammelt oppsett»; polygons imported as cell sets and compared in shadow mode." />
      <H t="Not covered by the spec — assumptions made here" />
      <Row a="Map rendering" b="No map library available offline → stylised static Bergen background with SVG hex overlay (axial q,r stands in for H3 ids). Production: MapLibre + OSM tiles + h3-js." />
      <Row a="Consequence numbers" b="«3 butikker går live · 12 bud varsles · 41 kunder …» are engine outputs in prod; mocked per proposal here." />
      <Row a="Gap-cell metric" b="Zone health «dekningshull» = zone cells with no online courier within 2 rings. Spec defines gaps by supply vs demand; exact threshold open (Q4)." />
      <Row a="Self-delivery radius overlay" b="Drawn as a circle around the store cell; engine computes footprint as cells within radius (partner spec)." />
      <Row a="Pause preview" b="Uses the geo.zone_paused templates with the entered until/reason; spec lists the event but not the panel preview." />
      <Row a="Regions Stavanger / København" b="Illustrative brief data; spec only names Stavanger and Oslo as examples." />
    </div>
  );
}

/* ---------- MODUL-SKALL ---------- */
function GeoModule({ nav, toast, route }) {
  const [tab, setTab] = React.useState((route && route.gtab) || "kart");
  const [openProp, setOpenProp] = React.useState((route && route.proposalId) || null);
  const tabs = [{ id: "oversikt", label: "Oversikt", icon: "grid" }, { id: "kart", label: "Regionkart", icon: "pin" }, { id: "forslag", label: "Forslagskø", icon: "sparkle", count: GX().PROPOSALS.filter((p) => p.status === "pending").length }, { id: "butikker", label: "Butikkplassering", icon: "store" }, { id: "bud", label: "Bud og kvalifisering", icon: "truck" }, { id: "demand", label: "Etterspørsel", icon: "zap" }, { id: "packs", label: "Country packs", icon: "layers" }, { id: "kontroll", label: "Kontroll og logg", icon: "shield" }, { id: "maler", label: "Maler", icon: "bell" }, { id: "dev", label: "Developer appendix", icon: "settings" }];
  return (
    <div className="adm-screen">
      <Crumbs items={[{ label: "Områder" }]} />
      <PageHead icon="pin" title="Områder" sub="Soner som H3-celler, butikker plassert automatisk, bud kvalifisert for soner, og Agent E som foreslår hvor Ærend skal vokse."
        actions={<button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => nav.go("c-zones")}><Icon name="list" size={14} />Gammelt oppsett (skrivebeskyttet)</button>} />
      <Tabs active={tab} onChange={(t) => { setTab(t); setOpenProp(null); }} tabs={tabs} />
      {tab === "oversikt" && <GeoOverview go={setTab} toast={toast} />}
      {tab === "kart" && <GeoRegionMap nav={nav} toast={toast} />}
      {tab === "forslag" && (openProp ? <GeoProposalDetail id={openProp} nav={nav} toast={toast} onBack={() => setOpenProp(null)} /> : <GeoProposalList nav={nav} toast={toast} onOpen={setOpenProp} />)}
      {tab === "butikker" && <GeoPlacement nav={nav} toast={toast} />}
      {tab === "bud" && <GeoCouriers nav={nav} />}
      {tab === "demand" && <GeoDemand nav={nav} toast={toast} openProposal={(id) => { setTab("forslag"); setOpenProp(id); }} />}
      {tab === "packs" && <GeoPacks toast={toast} />}
      {tab === "kontroll" && <GeoControl toast={toast} />}
      {tab === "maler" && <GeoTemplates toast={toast} />}
      {tab === "dev" && <GeoAppendix />}
    </div>
  );
}

Object.assign(window, { GeoModule, GeoProposalList, GeoProposalDetail, CourierAreas, PartnerPlacement, HexMap });
