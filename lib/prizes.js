/* Ærend — delt premie-datakilde.
   ÉN sannhet for premier som settes i admin-panelet (Premier-seksjonen) og
   vises i Custom Dugnad-appen (topplistene). Nøkles på organisasjons-id
   ("fana", "saedalen", "fyll" …) — samme id som klubbene i appen.

   Form:
     { league: [ {place, title, desc, value, show} x3 ],
       awards: { scorer|assist|mvp: {title, desc, value, show} } }

   Eksponert som window.AerendPrizes. Plain JS (lastes i begge prototyper). */
(function () {
  function defaults() {
    return {
      league: [
        { place: 1, title: "Gavekort 5 000 kr", desc: "Til lagkassen + gullmedaljer til spillerne", value: 5000, show: true, img: "linear-gradient(135deg,#f4d06a,#d8a93a)" },
        { place: 2, title: "Gavekort 2 500 kr", desc: "Til lagkassen + sølvmedaljer", value: 2500, show: true, img: "linear-gradient(135deg,#dce0e8,#aeb6c6)" },
        { place: 3, title: "Gavekort 1 000 kr", desc: "Til lagkassen + bronsemedaljer", value: 1000, show: true, img: "linear-gradient(135deg,#e0a87a,#b97842)" },
      ],
      awards: {
        scorer: { title: "Signert matchball + diplom", desc: "Til spilleren med flest kampanjekjøp", value: 0, show: true, img: "linear-gradient(135deg,#b69ee8,#7f5fc4)" },
        assist: { title: "Treningsdrakt fra klubben", desc: "Til spilleren med flest vervinger", value: 0, show: true, img: "linear-gradient(135deg,#7fd0c4,#2f9c8a)" },
        mvp: { title: "Pokal + gavekort 1 000 kr", desc: "Til sesongens mest verdifulle spiller", value: 1000, show: true, img: "linear-gradient(135deg,#e89bb8,#b8557e)" },
      },
    };
  }
  var DATA = {
    fana: {
      league: [
        { place: 1, title: "Treningsleir til Spania", desc: "Helgetur for vinnerlaget + gullmedaljer", value: 25000, show: true, img: "linear-gradient(135deg,#f4d06a,#d8a93a)" },
        { place: 2, title: "Gavekort 5 000 kr", desc: "Til lagkassen + sølvmedaljer", value: 5000, show: true, img: "linear-gradient(135deg,#dce0e8,#aeb6c6)" },
        { place: 3, title: "Gavekort 2 000 kr", desc: "Til lagkassen + bronsemedaljer", value: 2000, show: true, img: "linear-gradient(135deg,#e0a87a,#b97842)" },
      ],
      awards: {
        scorer: { title: "Signert Brann-drakt", desc: "Til spilleren med flest kampanjekjøp", value: 1500, show: true, img: "linear-gradient(135deg,#b69ee8,#7f5fc4)" },
        assist: { title: "Adidas fotballsko", desc: "Til spilleren med flest vervinger", value: 1200, show: true, img: "linear-gradient(135deg,#7fd0c4,#2f9c8a)" },
        mvp: { title: "Pokal + gavekort 2 000 kr", desc: "Til sesongens mest verdifulle spiller", value: 2000, show: true, img: "linear-gradient(135deg,#e89bb8,#b8557e)" },
      },
    },
    saedalen: defaults(),
    fyll: defaults(),
  };
  window.AerendPrizes = {
    DATA: DATA,
    defaults: defaults,
    of: function (orgId) { return JSON.parse(JSON.stringify(DATA[orgId] || defaults())); },
  };
})();
