/* Ærend — shared courier ↔ admin support chat store.
   Same-origin localStorage means the admin panel and the driver app read/write
   the SAME thread per courier, so a message sent in one shows up in the other
   (live via the storage event when both are open, and persisted otherwise).
   Exposed as window.AeChat. */
(function () {
  const PREFIX = "ae_courier_chat_";
  const key = (id) => PREFIX + id;

  // Seed threads (used until the first real message is persisted).
  const SEED = {
    "K-101": [
      { from: "admin", text: "Hei Jonas 👋 Dette er Ærend-support. Si fra om du trenger noe under kjøringen!", ts: Date.now() - 3600e3 },
      { from: "courier", text: "Hei! Alt går fint i dag 🙌", ts: Date.now() - 3500e3 },
      { from: "admin", text: "Supert. Bare rop om det dukker opp noe.", ts: Date.now() - 3400e3 },
    ],
    "K-102": [
      { from: "admin", text: "Hei Sara 👋 Dette er Ærend-support. Ta kontakt om du lurer på noe.", ts: Date.now() - 7200e3 },
    ],
    "K-103": [
      { from: "admin", text: "Hei Ahmed 👋 Dette er Ærend-support.", ts: Date.now() - 7200e3 },
    ],
  };

  function getThread(id) {
    try {
      const raw = localStorage.getItem(key(id));
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return (SEED[id] || []).slice();
  }

  function save(id, msgs) {
    try { localStorage.setItem(key(id), JSON.stringify(msgs)); } catch (e) { /* ignore */ }
    // Same-document listeners (storage event does NOT fire in the writer doc).
    try { window.dispatchEvent(new CustomEvent("ae-chat-" + id)); } catch (e) { /* ignore */ }
  }

  function send(id, from, text) {
    const next = getThread(id).concat([{ from: from, text: text, ts: Date.now() }]);
    save(id, next);
    return next;
  }

  function subscribe(id, cb) {
    const onCustom = () => cb(getThread(id));
    const onStorage = (e) => { if (e.key === key(id)) cb(getThread(id)); };
    window.addEventListener("ae-chat-" + id, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("ae-chat-" + id, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }

  window.AeChat = { getThread: getThread, send: send, subscribe: subscribe, seed: SEED };
})();
