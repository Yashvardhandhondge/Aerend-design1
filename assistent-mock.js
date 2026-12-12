/* Ærend og assistentene — all demodata. Bytt priser, butikker og adresser her før et møte.
   Telefonen i demoen er den ekte «Ærend Kunde Bergen»-prototypen. Varenavn, priser, frakt (39 kr, gratis over 300)
   og adresse er hentet fra den, slik at chatten og appen viser det samme. Lastes som vanlig script (ikke modul). */
window.__AE_ASSIST_MOCK = (function () {
  const bruker = { navn: 'Didrik', adresse: 'Nygårdsgaten 5', bydel: 'Bergenhus', betaling: 'Vipps' };
  const dekning = ['Bergenhus', 'Årstad', 'Fana'];
  const kontakt = { linje: 'hei@aerend.no · Ai Logistics AS, Bergen' };
  const frakt = 39, gratisOver = 300;

  // Restauranter og eksempelpriser slik de ligger i Kunde Bergen-prototypen
  const butikker = {
    bk:   { navn: 'Burger King', sted: 'Bryggen', vindu: '18:12–18:22', vare: 'Dobbel cheeseburger', pris: 149, levering: frakt },
    casa: { navn: 'Casa Maria', sted: 'Bryggen', vindu: '18:15–18:25', vare: 'Margherita', pris: 129, levering: frakt },
    wok:  { navn: 'Fyllingsdalen Wok', sted: 'Fyllingsdalen', vindu: '18:20–18:35', vare: 'Pad thai med kylling', pris: 189, levering: frakt }
  };

  // Linjene legges rett inn i appens kurv (navn, pris, antall)
  const kurver = {
    middag: { butikk: 'bk', adresse: bruker.adresse, vindu: '18:12–18:22', gyldigTil: '17:42', ordre: 'Æ-42K',
      linjer: [{ navn: 'Dobbel cheeseburger', antall: 2, pris: 149 }, { navn: 'Pommes frites, stor', antall: 1, pris: 59 }] },
    vanlige: { butikk: 'bk', adresse: bruker.adresse, vindu: '18:12–18:22', gyldigTil: '17:42', ordre: 'Æ-42K',
      linjer: [{ navn: 'Whopper-meny', antall: 1, pris: 149 }, { navn: 'Løkringer', antall: 1, pris: 39 }] },
    utlop: { butikk: 'bk', adresse: bruker.adresse, vindu: '18:12–18:22', gyldigTil: '17:42', ordre: 'Æ-42K',
      linjer: [{ navn: 'Crispy chicken', antall: 1, pris: 129 }] },
    utlopNy: { butikk: 'bk', adresse: bruker.adresse, vindu: '18:25–18:35', gyldigTil: '17:56', ordre: 'Æ-42K',
      linjer: [{ navn: 'Crispy chicken', antall: 1, pris: 139 }],
      oppdatert: { tid: '17:44', forrigeTid: '17:30', forrigeVindu: '18:12–18:22', forrigePris: 129, forrigeTotal: 168, grunn: 'Kampanjeprisen gjaldt til 17:40.' } }
  };

  // fra = bruker | assistent | aktivitet | tid. tlf styrer den ekte appen. verktoy = kall i utkastet til Ærend Commerce API.
  const scenarier = [
    { id: 'middag', navn: 'Middag til 19', steg: [
      { fra: 'bruker', tekst: 'Middag levert til Nygårdsgaten 5 innen 19' },
      { fra: 'aktivitet', tekst: 'Sjekker dekning for Nygårdsgaten 5', resultat: 'Dekket · Bergenhus', verktoy: 'coverage.check(address)' },
      { fra: 'aktivitet', tekst: 'Søker restauranter som leverer før 19:00', resultat: '3 treff', verktoy: 'merchants.search(query, address, deliver_by)' },
      { fra: 'assistent', tekst: 'Nygårdsgaten 5 er dekket. Tre restauranter kan levere før 19. Tidene er leveringsvinduer, ikke løfter om et minutt:', kort: 'butikker', butikker: ['bk', 'casa', 'wok'] },
      { fra: 'bruker', tekst: 'Burger King. To doble cheeseburgere og en stor pommes' },
      { fra: 'aktivitet', tekst: 'Bygger kurv hos Burger King', resultat: 'Tilbud gyldig til 17:42', verktoy: 'quote.create(merchant_id, lines, address) → quote_id, expires_at' },
      { fra: 'assistent', tekst: 'Kurven er klar. Over 300 kr er levering gratis, så den koster ingenting her.', kort: 'kurv', kurv: 'middag', knapp: 'Fortsett i Ærend' },
      { fra: 'assistent', tekst: 'Jeg kan ikke bestille for deg. Du bekrefter og betaler i Ærend-appen, der du ser det samme tilbudet.', tlf: { skjerm: 'bekreft', kurv: 'middag' }, verktoy: 'checkout.handoff(quote_id) → aerend://checkout/{quote_id}' },
      { fra: 'aktivitet', tekst: 'Ærend-appen: du dro for å betale med Vipps', resultat: 'Ordre Æ-42K · kilde: assistent', verktoy: 'webhook order.created {source: "assistant"}', tlf: { skjerm: 'ordre', kurv: 'middag' } },
      { fra: 'assistent', tekst: 'Bestillingen er bekreftet: Burger King, 357 kr, levering 18:12–18:22. Sporingen ligger i appen.', tlf: { skjerm: 'sporing', kurv: 'middag' }, verktoy: 'orders.get(order_id)' }
    ] },
    { id: 'vanlige', navn: 'Det vanlige', steg: [
      { fra: 'bruker', tekst: 'Det vanlige' },
      { fra: 'aktivitet', tekst: 'Henter koblet Ærend-konto', resultat: 'Didrik · Nygårdsgaten 5', verktoy: 'account.get() (OAuth, koblet konto)' },
      { fra: 'aktivitet', tekst: 'Ser på tidligere bestillinger', resultat: 'Oftest: Burger King, Whopper-meny', verktoy: 'orders.list(limit)' },
      { fra: 'assistent', tekst: 'Hei Didrik. Det vanlige er en Whopper-meny og løkringer fra Burger King, til Nygårdsgaten 5. De kan levere 18:12–18:22.', kort: 'kurv', kurv: 'vanlige', knapp: 'Fortsett i Ærend', verktoy: 'quote.create(merchant_id, lines, address)' },
      { fra: 'bruker', tekst: 'Ja, kjør' },
      { fra: 'assistent', tekst: 'Kurven ligger klar i Ærend med adressen og betalingen din. Du bekrefter der, som alltid.', tlf: { skjerm: 'bekreft', kurv: 'vanlige' }, verktoy: 'checkout.handoff(quote_id)' },
      { fra: 'aktivitet', tekst: 'Ærend-appen: du dro for å betale med Vipps', resultat: 'Ordre Æ-42K · kilde: assistent', verktoy: 'webhook order.created {source: "assistant"}', tlf: { skjerm: 'ordre', kurv: 'vanlige' } },
      { fra: 'assistent', tekst: 'Bekreftet. Burger King lager maten nå, levering 18:12–18:22.', tlf: { skjerm: 'sporing', kurv: 'vanlige' }, verktoy: 'orders.get(order_id)' }
    ] },
    { id: 'utlop', navn: 'Tilbudet utløp', steg: [
      { fra: 'bruker', tekst: 'En Crispy chicken til Nygårdsgaten 5' },
      { fra: 'aktivitet', tekst: 'Sjekker dekning for Nygårdsgaten 5', resultat: 'Dekket · Bergenhus', verktoy: 'coverage.check(address)' },
      { fra: 'aktivitet', tekst: 'Bygger kurv hos Burger King', resultat: 'Tilbud gyldig til 17:42', verktoy: 'quote.create(merchant_id, lines, address) → expires_at 17:42' },
      { fra: 'assistent', tekst: 'Crispy chicken til kampanjepris 129 kr, pluss 39 kr levering. Levering 18:12–18:22. Tilbudet gjelder til 17:42.', kort: 'kurv', kurv: 'utlop', knapp: 'Fortsett i Ærend' },
      { fra: 'tid', tekst: '14 minutter senere', klokke: '17:44' },
      { fra: 'bruker', tekst: 'Ok, bestill' },
      { fra: 'aktivitet', tekst: 'Sjekker tilbudet fra 17:30', resultat: 'Utløpt 17:42', verktoy: 'quote.verify(quote_id) → expired' },
      { fra: 'aktivitet', tekst: 'Henter nytt tilbud fra Burger King', resultat: 'Ny pris og nytt vindu', verktoy: 'quote.refresh(quote_id) → new quote_id' },
      { fra: 'assistent', tekst: 'Tilbudet utløp 17:42, så jeg hentet et nytt. Kampanjeprisen gjaldt til 17:40, så Crispy chicken koster nå 139 kr. Ny total er 178 kr, ikke 168, og levering er 18:25–18:35.', kort: 'oppdatert', kurv: 'utlopNy' },
      { fra: 'assistent', tekst: 'Vil du ha det nye tilbudet? Du bekrefter det i appen.', tlf: { skjerm: 'bekreft', kurv: 'utlopNy' }, knapp: 'Fortsett i Ærend', verktoy: 'checkout.handoff(new quote_id)' }
    ] },
    { id: 'dekning', navn: 'Ikke dekket ennå', steg: [
      { fra: 'bruker', tekst: 'Pizza levert til Ulsetskogen 12 i Åsane' },
      { fra: 'aktivitet', tekst: 'Sjekker dekning for Ulsetskogen 12', resultat: 'Ikke dekket ennå', verktoy: 'coverage.check(address) → covered: false, waitlist_area: "Åsane"' },
      { fra: 'assistent', tekst: 'Ulsetskogen 12 er utenfor Ærends dekning ennå. I dag leverer vi i Bergenhus, Årstad og Fana. Vil du stå på ventelisten for Åsane? Da sier vi fra når vi åpner der.', knapp: 'Sett meg på ventelisten', tlf: { skjerm: 'venteliste', adresse: 'Ulsetskogen 12, Åsane', paaListe: false } },
      { fra: 'bruker', tekst: 'Ja takk' },
      { fra: 'aktivitet', tekst: 'Legger deg på ventelisten for Åsane', resultat: 'Lagt til', verktoy: 'waitlist.join(area, contact)', tlf: { skjerm: 'venteliste', adresse: 'Ulsetskogen 12, Åsane', paaListe: true } },
      { fra: 'assistent', tekst: 'Du står på listen. Ingen bestilling er lagt inn, og ingenting er trukket.' }
    ] }
  ];

  return { bruker, dekning, kontakt, butikker, frakt, gratisOver, kurver, scenarier };
})();
