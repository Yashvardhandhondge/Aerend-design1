/* Ærend — shared store prep-time channel.
   When a partner (store) accepts an order with a prep time different from the
   normal default, it broadcasts here. The driver and customer apps read the
   same channel (same-origin localStorage) so the updated preparation time is
   reflected live in both. Exposed as window.AePrep. */
(function () {
  const KEY = "ae_prep_updates";     // { [orderId]: { min, normal, at, store } }
  const LATEST = "ae_prep_latest";   // { orderId, min, normal, at, store }
  const DEFAULT_PREP = 15;           // "normal" tilberedningstid

  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function set(orderId, min, store) {
    const all = load(KEY) || {};
    const rec = { orderId: orderId, min: min, normal: DEFAULT_PREP, changed: min !== DEFAULT_PREP, at: Date.now(), store: store || "" };
    all[orderId] = rec;
    save(KEY, all);
    save(LATEST, rec);
    try { window.dispatchEvent(new CustomEvent("ae-prep")); } catch (e) {}
    return rec;
  }
  function get(orderId) { const all = load(KEY) || {}; return all[orderId] || null; }
  function latest() { return load(LATEST); }

  function subscribe(cb) {
    const onCustom = () => cb(latest());
    const onStorage = (e) => { if (e.key === KEY || e.key === LATEST) cb(latest()); };
    window.addEventListener("ae-prep", onCustom);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener("ae-prep", onCustom); window.removeEventListener("storage", onStorage); };
  }

  window.AePrep = { set: set, get: get, latest: latest, subscribe: subscribe, DEFAULT_PREP: DEFAULT_PREP };
})();
