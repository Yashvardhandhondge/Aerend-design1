/* Reusable swipe-to-confirm slider — shared by the driver "accept order"
   flow and the customer "swipe to pay" checkout. Drag the knob to the end
   to trigger onComplete. Variants: "green" (accept) | "purple" (pay). */
function SwipeButton({ onComplete, label = "Sveip for å bekrefte", amount, doneLabel = "Bekreftet", variant = "green" }) {
  const KNOB = 48, PAD = 5;
  const trackRef = React.useRef(null);
  const startRef = React.useRef(0);
  const [x, setX] = React.useState(0);
  const xRef = React.useRef(0);
  const firedRef = React.useRef(false);
  const [maxX, setMaxX] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const measure = () => { if (trackRef.current) setMaxX(Math.max(0, trackRef.current.clientWidth - KNOB - PAD * 2)); };
  React.useEffect(() => { measure(); window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, []);

  const setPos = (v) => { xRef.current = v; setX(v); };
  const finish = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    setDone(true); setPos(maxX);
    setTimeout(() => onComplete && onComplete(), 380);
  };
  const onDown = (e) => {
    if (done) return;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    startRef.current = cx - x;
    setDragging(true);
  };
  React.useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      if (e.cancelable && e.touches) e.preventDefault();
      setPos(Math.max(0, Math.min(maxX, cx - startRef.current)));
    };
    const up = () => { setDragging(false); if (xRef.current >= maxX * 0.85) finish(); else setPos(0); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
    };
  }, [dragging, maxX]);

  const pct = maxX ? x / maxX : 0;
  const idle = !dragging && !done && x === 0;
  return (
    <div ref={trackRef} className={"dg-swipe dg-swipe--" + variant + (dragging ? " dragging" : "") + (done ? " done" : "") + (idle ? " idle" : "")}>
      <div className="dg-swipe-trail" style={{ width: x + KNOB + PAD * 2 }}></div>
      <div className="dg-swipe-label" style={{ opacity: done ? 0 : Math.max(0, 1 - pct * 1.5) }}>
        <span className="dg-swipe-chevs"><i></i><i></i><i></i></span>{label}{amount ? <span className="dg-swipe-amt">· {amount}</span> : null}
      </div>
      <div className="dg-swipe-done" style={{ opacity: done ? 1 : 0 }}><Icon name="check" size={18} strokeWidth={3} />{doneLabel}</div>
      <div className="dg-swipe-knob" style={{ transform: `translateX(${x}px)` }} onMouseDown={onDown} onTouchStart={onDown}>
        <Icon name={done ? "check" : "chevRight"} size={22} strokeWidth={2.6} />
      </div>
    </div>
  );
}
window.SwipeButton = SwipeButton;
