/* Ærend — knappetrykk: setter .ae-pressed ved pointerdown, slik at klem- og
   sprettanimasjonen i kit-shared.css kan spille av.

   Ved pointerdown, ikke pointerup: de fleste knappene i prototypene bytter
   skjerm i det de slippes, så en animasjon som startet da ble aldri sett —
   elementet var borte. Klemmet ligger derfor i animasjonens egne første bilder
   i stedet for i :active.

   Delegert på document, så den fungerer for knapper React rendrer senere. */
(function () {
  var RING_MS = 720;

  /* Alt som leser som en knapp. .cta er teksten «Se kassene» og liknende inne
     i trykkbare kort — den bærer trykket i stedet for hele kortet. */
  var SEL = 'button, [role="button"], .ae-btn, .cta, .sh-entry, .sh-cat, .sh-size, .ch-quick, .dg-chip';

  /* Store flater — produktkort, kampanjekort, ordrerader — skal ikke sprette:
     en gummibevegelse på en halv skjerm leser som at layouten hopper. */
  /* Store flater — produktkort, kampanjekort, ordrerader — skal ikke sprette:
     en gummibevegelse på en halv skjerm leser som at layouten hopper. */
  var SKIP = '.sh-prod, .sh-order, .mk-camp2, .dg-card, .cp-card, .cs-card, .ae-pillnav, .pn-track';

  /* Rene tekstlenker som ser ut som knapper i markup, men ikke i design. En
     kantløs lenke som spretter som gummi leser som en feil. */
  var NO_POP = '.dg-tour-prev, .dg-tourprompt-skip, .auth-email-link';
  var MAX_H = 96;

  function press(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest(SEL);
    if (!b || b.disabled || b.classList.contains("is-disabled")) return;
    if (b.closest(SKIP) === b) return;
    if (b.matches(NO_POP)) return;
    if (b.getBoundingClientRect().height > MAX_H) return;

    b.classList.remove("ae-pressed");
    /* Reflow tvinger animasjonen til å starte på nytt ved raske gjentatte trykk */
    void b.offsetWidth;
    b.classList.add("ae-pressed");
    clearTimeout(b.__ringT);
    b.__ringT = setTimeout(function () { b.classList.remove("ae-pressed"); }, RING_MS);
  }
  document.addEventListener("pointerdown", press, { passive: true });
})();
