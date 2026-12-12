/* Ærend Dugnad — smooth EXIT for slide-up sheets & celebration overlays.
   Sheets slide up on open (CSS), but React unmounts them instantly on close,
   so there is no exit animation. This global capture-phase interceptor plays a
   slide-down (bottom sheets) / slide-down-fade (celebration) BEFORE letting the
   real close handler run: it swallows the first close click, adds the closing
   class, then re-dispatches the same click once the animation has played so
   React actually unmounts. No per-component changes needed. */
(function () {
  if (window.__dgSheetExit) return;
  window.__dgSheetExit = true;
  var DUR = 300; // keep in sync with the CSS exit-animation duration

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  document.addEventListener("click", function (e) {
    if (reduced()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var overlay = t.closest(".dg-msheet-overlay, .cel-overlay");
    if (!overlay) return;
    if (overlay.getAttribute("data-closing")) return; // re-dispatched click → let it through

    // Is this click a dismiss action?
    var isCel = overlay.classList.contains("cel-overlay");
    var isClose = false;
    if (isCel) {
      if (t.closest(".cel-close")) isClose = true;
      else {
        var celBtn = t.closest(".cel-actions .ae-btn");
        // the "Del resultatet" button opens a nested sheet — it does NOT close the overlay
        if (celBtn && !celBtn.classList.contains("dg-sharebtn")) isClose = true;
      }
    } else {
      if (t === overlay) isClose = true;            // tap on the dim backdrop
      else if (t.closest(".x")) isClose = true;      // explicit ✕ close button
      else if (t.closest(".adr-card .pick")) isClose = true; // selecting a saved address closes the sheet
    }
    if (!isClose) return;

    // Swallow this click, animate out, then replay it so the real handler runs.
    e.preventDefault();
    e.stopPropagation();
    overlay.setAttribute("data-closing", "1");
    overlay.classList.add("dg-sheet-closing");
    setTimeout(function () {
      t.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    }, DUR);
  }, true);
})();
