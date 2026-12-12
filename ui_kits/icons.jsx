/* Ærend shared icon set — Lucide-style line icons (2px, rounded).
   Usage: <Icon name="search" size={20} className="..." /> with currentColor.
   Exposed on window so every kit script can use it. */
(function () {
  const P = {
    home: <><path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 22V12h6v10"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    cart: <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></>,
    bag: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></>,
    heart: <path d="M21 8.7c0-2-1.6-3.7-3.6-3.7-1.4 0-2.7.8-3.4 2-.7-1.2-2-2-3.4-2C8.6 5 7 6.7 7 8.7 7 13 14 17 14 17s7-4 7-8.3Z"/>,
    pin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    download: <><path d="M12 3v12"/><polyline points="7 11 12 16 17 11"/><path d="M4 20h16"/></>,
    zap: <polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2"/>,
    scooter: <><circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.5 18h7"/><path d="M18 15.4V9h-3"/><path d="M3 7h3l2.2 8"/><path d="M15 9l-2 6"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    minus: <line x1="5" y1="12" x2="19" y2="12"/>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    copy: <><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></>,
    store: <><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M9 20v-6h6v6"/></>,
    chevLeft: <polyline points="15 6 9 12 15 18"/>,
    chevRight: <polyline points="9 6 15 12 9 18"/>,
    chevDown: <polyline points="6 9 12 15 18 9"/>,
    dots: <><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></>,
    dotsV: <><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></>,
    star: <polygon points="12 2 15 9 22 9.3 16.5 14 18 21 12 17 6 21 7.5 14 2 9.3 9 9"/>,
    sparkle: <path d="M12 2 14 9 21 12 14 15 12 22 10 15 3 12 10 9z"/>,
    truck: <><path d="M2.5 6.5h10.5v10H2.5z"/><path d="M13 10.5h4l3.5 3.5v2.5H13z"/><circle cx="6.75" cy="18" r="1.75"/><circle cx="16.75" cy="18" r="1.75"/></>,
    bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></>,
    share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.5" y1="13.5" x2="15.5" y2="17.5"/><line x1="15.5" y1="6.5" x2="8.5" y2="10.5"/></>,
    check: <polyline points="4 13 9 18 20 6"/>,
    checkCircle: <><path d="M21 11.5a8.4 8.4 0 1 1-5-7.7"/><polyline points="8 12 11 15 21 5"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></>,
    arrowLeft: <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
    menu: <><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z"/>,
    message: <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5Z"/>,
    wallet: <><path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v10a2 2 0 0 0 2 2h15V7Z"/><circle cx="16" cy="13" r="1.4" fill="currentColor" stroke="none"/></>,
    camera: <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/></>,
    filter: <><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    list: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></>,
    navigation: <polygon points="3 11 22 2 13 21 11 13 3 11"/>,
    power: <><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/><line x1="12" y1="2" x2="12" y2="12"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 6.8 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.2 6.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></>,
    receipt: <><path d="M5 3v18l2.5-1.5L10 21l2-1.5L14 21l2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/></>,
    refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><polyline points="21 3 21 8 16 8"/></>,
    logout: <><path d="M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    shirt: <><path d="M4 5 9 3a3 3 0 0 0 6 0l5 2-2 5-2-1v9H6v-9l-2 1z"/></>,
    fork: <><path d="M6 3v6a3 3 0 0 0 6 0V3"/><line x1="9" y1="9" x2="9" y2="21"/><path d="M17 3c-1.5 0-3 1.5-3 5s1.5 4 3 4v9"/></>,
    fish: <><path d="M6.5 12c2-4 6.5-6 11-6 0 3-1 5-1 6s1 3 1 6c-4.5 0-9-2-11-6z"/><path d="M6.5 12 3 9v6z"/><circle cx="14" cy="10" r="0.6" fill="currentColor"/></>,
    flag: <><path d="M4 21V4h13l-2 4 2 4H4"/></>,
    flame: <><path d="M12 2c1 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 2 2 2 3 1-1-2-2-4-0-6z"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/></>,
    basketball: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.5 5.5c4 3 4 10 0 13M18.5 5.5c-4 3-4 10 0 13"/></>,
    gamepad: <><rect x="2" y="7" width="20" height="11" rx="4"/><line x1="7" y1="11" x2="7" y2="14"/><line x1="5.5" y1="12.5" x2="8.5" y2="12.5"/><circle cx="16" cy="11.5" r="0.8" fill="currentColor"/><circle cx="18.5" cy="14" r="0.8" fill="currentColor"/></>,
    boot: <><path d="M7 3h3v9c0 1 .5 2 2 3l4 2c1 .5 2 1.5 2 3H4a1 1 0 0 1-1-1v-2c0-1 .5-1.5 1-2 1.5-1 2-2 2-4z"/></>,
    shield: <><path d="M12 2 4 5v6c0 5 3.5 8 8 11 4.5-3 8-6 8-11V5z"/></>,
    jacket: <><path d="M8.6 3.2 5.1 4.7a1 1 0 0 0-.55 1.2l1.15 3.5a1 1 0 0 0 1.3.62l.9-.34V20a1 1 0 0 0 1 1h6.2a1 1 0 0 0 1-1V9.68l.9.34a1 1 0 0 0 1.3-.62l1.15-3.5a1 1 0 0 0-.55-1.2L15.4 3.2"/><path d="M8.6 3.2c0 1.85 1.52 3.1 3.4 3.1s3.4-1.25 3.4-3.1"/></>,
    key: <><circle cx="8" cy="15" r="4"/><path d="m10.85 12.15 7.4-7.4"/><path d="m18 5 1.5 1.5"/><path d="m15.5 7.5 2 2"/></>,
    box: <><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></>,
    tag: <><path d="M20.6 13.4 12 22l-9-9V3h10z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/></>,
    pause: <><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></>,
    info: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/></>,
    coins: <><circle cx="8" cy="8" r="5"/><path d="M18.1 6.3a5 5 0 0 1 0 9.4"/><path d="M16 19.5a5 5 0 0 1-8 0"/></>,
    arrowUpRight: <><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></>,
    send: <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></>,
    video: <><path d="m23 7-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/></>,
    paperclip: <path d="M21.4 11.05 12.25 20.2a5 5 0 0 1-7.07-7.07l9.19-9.19a3 3 0 0 1 4.24 4.24l-9.2 9.19a1 1 0 0 1-1.41-1.41l8.49-8.49"/>,
    music: <><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/><path d="M9 9l12-2"/></>,
    layers: <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
    grid3: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    cash: <><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v6M18 9v6"/></>,
    trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22"/><path d="M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
    gift: <><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8S10.8 3.5 8 4.2C5.8 4.7 6.4 8 9.5 8z"/><path d="M12 8s1.2-4.5 4-3.8c2.2.5 1.6 3.8-1.5 3.8z"/></>,
    gauge: <><path d="M4 19a9 9 0 1 1 16 0"/><path d="M12 14a2 2 0 0 0 1.4-3.4L16 8"/></>,
    alertTriangle: <><path d="M12 3 2 20h20L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17.3" r="0.7" fill="currentColor" stroke="none"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    code: <><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></>,
    calendar: <><rect x="3" y="5" width="18" height="17" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/></>,
    repeat: <><polyline points="17 2 21 6 17 10"/><path d="M3 12V10a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 12v2a4 4 0 0 1-4 4H3"/></>,
  };

  function Icon({ name, size = 22, fill = false, className, style, strokeWidth = 2 }) {
    const d = P[name] || P.info;
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 24 24"
        fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"}
        strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        style={{ display: "block", flexShrink: 0, ...style }}>
        {d}
      </svg>
    );
  }

  function StatusBar({ light = false, time = "9:41" }) {
    const c = light ? "#fff" : "var(--ae-ink)";
    return (
      <div className={"ae-statusbar" + (light ? " ae-statusbar--light" : "")}>
        <span style={{ letterSpacing: "-0.01em" }}>{time}</span>
        <span className="right" style={{ color: c }}>
          <svg width="18" height="12" viewBox="0 0 18 12" fill={c}><rect x="0" y="7" width="3" height="4" rx="0.5"/><rect x="5" y="5" width="3" height="6" rx="0.5"/><rect x="10" y="2.5" width="3" height="8.5" rx="0.5"/><rect x="15" y="0" width="3" height="11" rx="0.5"/></svg>
          <svg width="17" height="12" viewBox="0 0 17 12" fill={c}><path d="M8.5 11.5 6 9c1.4-1 2.2-1.5 2.5-1.5.3 0 1.1.5 2.5 1.5l-2.5 2.5Z"/><path d="M3.5 6.5C5 5 6.6 4 8.5 4s3.5 1 5 2.5l-1.5 1.5C10.7 7 9.7 6.4 8.5 6.4S6.3 7 5 8L3.5 6.5Z"/><path d="M.5 3.5C2.7 1.5 5.4.5 8.5.5s5.8 1 8 3L15 5C13.1 3.5 10.9 2.5 8.5 2.5S3.9 3.5 2 5L.5 3.5Z"/></svg>
          <svg width="26" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.5" y="0.5" width="22" height="12" rx="3" stroke={c} strokeOpacity="0.4"/><rect x="2" y="2" width="19" height="9" rx="1.5" fill={c}/><rect x="23.5" y="4" width="1.5" height="5" rx="0.5" fill={c} fillOpacity="0.5"/></svg>
        </span>
      </div>
    );
  }

  window.Icon = Icon;
  window.StatusBar = StatusBar;
})();
