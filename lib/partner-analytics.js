/* Ærend — shared partner sales-analytics dataset.
   Single source of truth for the Forstandsby Store analytics shown BOTH in the
   Partner app (Salgsanalyse) and the admin panel (Partner → Analyse), so the two
   stay in sync. Exposed as window.AeAnalytics. */
(function () {
  const DATA = {
    store: "Forstandsby Store",
    week: {
      bars: [["Man", 3200], ["Tir", 4100], ["Ons", 3800], ["Tor", 5200], ["Fre", 6800], ["Lør", 7400], ["Søn", 4600]],
      kpis: [["Omsetning", "35 100 kr", "coins"], ["Ordrer", "214", "receipt"], ["Snittordre", "164 kr", "tag"], ["Vekst", "+12 %", "arrowUpRight"]],
    },
    month: {
      bars: [["U1", 24800], ["U2", 28200], ["U3", 26100], ["U4", 31200]],
      kpis: [["Omsetning", "110 300 kr", "coins"], ["Ordrer", "672", "receipt"], ["Snittordre", "164 kr", "tag"], ["Vekst", "+8 %", "arrowUpRight"]],
    },
    top: [["Laksenigiri-sett", 68, "12 920 kr"], ["Trøffel-smashburger", 54, "8 910 kr"], ["Poke bowl verde", 41, "5 289 kr"], ["Misosuppe", 33, "1 287 kr"]],
    hours: [["11", 0.4], ["12", 0.75], ["13", 0.6], ["16", 0.55], ["17", 0.8], ["18", 1], ["19", 0.9], ["20", 0.5]],
  };
  window.AeAnalytics = DATA;
})();
