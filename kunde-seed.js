// Ærend Kunde — seed. One truth. Torsdag 17:30, regn.
export const NOW = { dag: 'torsdag', klokke: '17:30', vaer: 'regn' };
export const bruker = { navn: 'Didrik', adresse: 'Nygårdsgaten 5', strok: 'Nygård', bydel: 'Bergenhus', gjest: { navn: '', adresse: 'Bergen sentrum' } };
export const minne = { liker: ['Fisk', 'Thai', 'Pizza'], butikker: ['Torgboden', 'Nordnes Fisk', 'Fyllingsdalen Wok'], husstand: 2, ekskluder: ['Skalldyr'], middag: ['tirsdag', 'torsdag'], middagKl: '17', varsler: 'Når det er noe bra', stille: '21–08',
  laert: [{ t: 'Pad thai de fleste tirsdager', ok: true }, { t: 'Melk, brød og egg hver uke', ok: true }, { t: 'Handler oftest 16–18', ok: false }], aldri: ['Sushi-boks 12 stk'] };
export const nivaa = { valgt: 2, navn: ['Av', 'Bare svar', 'Varsle og foreslå', 'Handle i kurven', 'Fast bestilling'], fast: { dag: 'mandag', bygg: '10:00', frist: '18:00', tak: 900, vipps: true } };
export const saldo = { kr: 145, utloper: { kr: 45, dato: '3. desember' }, sparte: 214, sats: 0.07,
  ledger: [['Æ-41J · Fyllingsdalen Wok', 'tirsdag', 26], ['Æ-40H · Torgboden', 'forrige torsdag', 34], ['Verving · Kari kom til kai', 'forrige uke', 100], ['Brukt · Æ-39G', 'forrige uke', -15]],
  tillit: { mot: 12, vent: 3, billigere: 4, linjer: ['Anbefalte å vente på reker · sparte 30 kr', 'Fant fiskesuppe billigere hos Nordnes · 24 kr', 'Sa fra at du alt hadde melk · 22 kr', 'Advarte om leveringsterskel · 39 kr'] } };
export const sti = { varder: 1, neste: 'Gratis levering · 3 bestillinger igjen', fjell: ['Ulriken', 'Fløyen'], fjellAlle: ['Ulriken', 'Fløyen', 'Løvstakken', 'Damsgårdsfjellet', 'Lyderhorn', 'Sandviksfjellet', 'Rundemanen'] };
export const aktivOrdre = { kode: 'Æ-42K', butikk: 'Torgboden', linjer: [['2×', 'Fiskesuppe', 298], ['1×', 'Hjemmelaget brød', 49]], sum: 347, levering: 39, kodeLevering: true, pin: '4831', bud: { navn: 'Kari', bankid: true, kjoretoy: 'el-sykkel' }, stadier: ['Bekreftet', 'Tilberedes', 'På vei', 'Ved døren', 'Levert'], vindu: '18:12–18:22' };
export const ordrer = [
  { kode: 'Æ-41J', butikk: 'Fyllingsdalen Wok', dato: 'tirsdag', sum: 189, linjer: [['1×', 'Pad thai med kylling', 189]], kroner: 13, status: 'Levert' },
  { kode: 'Æ-40H', butikk: 'Torgboden', dato: 'forrige torsdag', sum: 486, linjer: [['2×', 'Fiskesuppe', 298], ['1×', 'Reker 500 g', 179], ['1×', 'Sitron', 9]], kroner: 34, status: 'Levert', sak: { mangler: 'Sitron', kreditt: 89, utfall: 'løst' } },
  { kode: 'Æ-39G', butikk: 'Casa Maria', dato: 'forrige fredag', sum: 312, linjer: [['2×', 'Margherita', 258], ['1×', 'Brus', 54]], kroner: 22, status: 'Levert' },
  { kode: 'Æ-38F', butikk: 'Nordnes Fisk', dato: '28. august', sum: 249, linjer: [['1×', 'Kveite 300 g', 249]], kroner: 17, status: 'Levert' },
  { kode: 'Æ-37E', butikk: 'Møhlenpris Pizza', dato: '24. august', sum: 278, linjer: [['1×', 'Diavola', 199], ['1×', 'Tiramisu', 79]], kroner: 19, status: 'Levert' },
  { kode: 'Æ-36D', butikk: 'Skuteviken Kaffe', dato: '21. august', sum: 118, linjer: [['2×', 'Flat white', 88], ['1×', 'Kanelbolle', 30]], kroner: 8, status: 'Levert' },
  { kode: 'Æ-35C', butikk: 'Fyllingsdalen Wok', dato: '19. august', sum: 189, linjer: [['1×', 'Pad thai med kylling', 189]], kroner: 13, status: 'Levert' },
  { kode: 'Æ-34B', butikk: 'Torgboden', dato: '14. august', sum: 347, linjer: [['2×', 'Fiskesuppe', 298], ['1×', 'Hjemmelaget brød', 49]], kroner: 24, status: 'Levert' }
];
export const butikker = [
  { navn: 'Torgboden', kat: 'Mat & fisk', bergensk: true, tid: '20–30 min', min: 150, gratisOver: 300, aapen: true, tider: '10–22' },
  { navn: 'Nordnes Fisk', kat: 'Mat & fisk', bergensk: true, tid: '25–35 min', min: 150, aapen: true, tider: '10–20' },
  { navn: 'Fyllingsdalen Wok', kat: 'Restaurant', tid: '30–40 min', min: 120, aapen: true, tider: '15–22' },
  { navn: 'Sandviken Bakeri', kat: 'Mat & fisk', bergensk: true, ny: true, tid: '20–30 min', min: 100, aapen: true, tider: '07–19' },
  { navn: 'Casa Maria', kat: 'Restaurant', tid: '25–40 min', min: 150, aapen: true, tider: '16–23' },
  { navn: 'Møhlenpris Pizza', kat: 'Restaurant', tid: '25–35 min', min: 150, aapen: false, aapner: '10:00', tider: '10–22' },
  { navn: 'Skuteviken Kaffe', kat: 'Restaurant', tid: '15–25 min', min: 80, aapen: true, tider: '08–18' }
];
export const brett = [
  { id: 'b1', tittel: 'Reker på tilbud hos Torgboden', linje: '30 kr under vanlig · du tok det sist torsdag', kr: 149, derfor: 'Torsdag er middagsdag for deg' },
  { id: 'b2', tittel: 'Sei er ny hos Nordnes Fisk', linje: 'Passer med fisk-preferansen · 129 kr', kr: 129, derfor: 'Du liker fisk' },
  { id: 'b3', tittel: 'Torsdag-rytmen', linje: 'Pad thai eller fiskesuppe, som sist?', kr: 0, derfor: 'Middag torsdag rundt 17' }
];
export const ukeshandel = {
  liste: ['Melk', 'Brød', 'Egg', 'Kaffe', 'Smør', 'Ost', 'Epler', 'Havregryn', 'Yoghurt'],
  middag: [['tirsdag', 'Pad thai · Fyllingsdalen Wok', 189], ['torsdag', 'Fiskesuppe · Torgboden', 149]],
  kurv: { linjer: [['Melk 1 l', 24, 24], ['Brød', 39, 39], ['Egg 12', 49, 49], ['Kaffe 500 g', 89, 129], ['Smør', 42, 42], ['Ost', 79, 99], ['Epler 1 kg', 34, 34], ['Havregryn', 29, 53], ['Yoghurt 4-pk', 36, 36]], bytte: ['Kaffe 500 g', 'Friele i stedet for Evergood · 40 kr mindre'], sparing: 84 }
};
export const belonning = { kode: 'DIDRIK-BGO', gi: 100, faa: 100, brygge: [['Kari', 'første bestilling levert'], ['Ola', 'lastet ned'], ['Marte', 'sendt']],
  floyen: { paa: true, plass: 8, av: 10, linje: '2 venner fra 6. plass', premie: 'Måneden: 500 kr til topp 3 · lykt på Fløyen', klatrere: ['Sander', 'Nora', 'Ingrid', 'Jonas', 'Marte', 'Emil', 'Anna', 'Didrik', 'Lars', 'Mia'] },
  bydel: { leder: 'Bergenhus', tabell: [['Bergenhus', 41], ['Årstad', 37], ['Laksevåg', 29], ['Fana', 24], ['Åsane', 22], ['Fyllingsdalen', 19], ['Arna', 12]], premie: 'Gratis levering for hele bydelen én uke' } };
export const varsler = [
  { id: 'v1', type: 'ordre', tid: '17:28', tittel: 'Æ-42K er bekreftet hos Torgboden', grunn: 'Klar 18:12–18:22 · kode ved levering', ulest: true, festet: true },
  { id: 'v2', type: 'tilbud', tid: '17:20', tittel: 'Torgboden: reker på tilbud, 30 kr under vanlig', grunn: 'Du tok det sist torsdag.', ulest: true },
  { id: 'v3', type: 'nybyen', tid: '16:05', tittel: 'Ny på Ærend: Sandviken Bakeri', grunn: 'Bergensk · Sandviken · 1,4 km · åpnet i dag', ulest: true, rik: true },
  { id: 'v4', type: 'agil', tid: '15:10', tittel: 'La 4 ting i kurven (312 kr)', grunn: 'Ukeshandelen din: melk, brød, egg og kaffe.', handling: 'Angre' },
  { id: 'v5', type: 'belonning', tid: 'i går 21:04', tittel: '+34 kr etter kveldens bestilling', grunn: 'Ærend-kronene ligger i saldoen din.' },
  { id: 'v6', type: 'verving', tid: 'i går 19:30', tittel: 'Kari kom til kai · 100 kr til deg', grunn: 'Hun brukte Ærend-billetten din.' },
  { id: 'v7', type: 'aerend', tid: 'i går 18:00', tittel: 'Mye regn i kveld, budene bruker litt lenger tid', grunn: 'Vinduene kan bli 5–10 minutter videre enn vanlig.' },
  { id: 'v8', type: 'liga', tid: 'mandag', tittel: 'Du er nummer 8 i Fløyen-ligaen', grunn: '2 venner fra 6. plass.' },
  { id: 'v9', type: 'butikk', tid: 'mandag', tittel: 'Nordnes Fisk: sei er tilbake', grunn: 'Du følger butikken.' }
];
export const gave = { brief: 'gave til mamma, bursdag, under 600 kr, til lørdag, liker hage', chips: ['Mamma', 'Bursdag', 'Under 600 kr', 'Til lørdag', 'Hage'], kandidater: [['Hagesaks og hansker', 'Nordvest interiør', 549, 'Hage · rekker fram lørdag · under 600'], ['Krukke i keramikk', 'Nordvest interiør', 349, 'Hage · håndlaget i Bergen'], ['Blomsterløk-sett', 'Grønt & Godt', 199, 'Plantes i høst · rekker fram lørdag']], kort: 'Gratulerer med dagen, mamma. Til hagen din — og til alle timene du finner ro der.' };
export const bilde = { treff: ['Fiskesuppe · Torgboden', 149], kandidater: [['Fiskesuppe · Torgboden', 149], ['Skalldyrsuppe · Torgboden', 169], ['Fiskesuppe · Nordnes Fisk', 159]] };
export const dor = { tekst: 'tredje etasje, ring på Hansen, bakgården, kode 1234', chips: ['3. etasje', 'Ring på Hansen', 'Inngang bakgården', 'Portkode 1234'] };
export const kaien = [['Tilbud', 'Torgboden: reker 30 kr under', 'butikk'], ['Forundringspose', 'Sandviken Bakeri · verdi minst 250 kr', 'pose'], ['Gratis levering', 'Torgboden over 300 kr · du mangler 53 kr', 'kurv']];
export const utfall = { sak: ['Løst · 89 kr er lagt i saldoen din', 'Vi ser på det · svar innen 24 timer', 'Ikke levert · budets bilde vises under'] };

// Butikkprofiler i Ærend Feed (kundesiden av «Min Ærend» i Ærend Partner). Arkiverte innlegg og innlegg i holdvindu vises aldri for kunder.
export const butikkProfiler = {
  'Burger King': { logo: 'bk', slug: 'burger-king-bryggen', kategori: 'Restaurant', bydel: 'Bryggen 7', avstand: '650 m', tid: '25–35 min', apen: 'Åpen · stenger 22', bio: 'Flammegrillet på Bryggen. Klar på 12 minutter.', folgere: 1284, folgesAv: ['Marte', 'Jonas'], folgesAndre: 44, tint: 'linear-gradient(165deg,#F6E7C8,#D9A254)', meny: 'butikk',
    innlegg: [
      { id: 'p1', type: 'bilde', bilde: 0, tittel: 'Dobbel cheese til lunsj', tekst: 'To grillede karbonader, cheddar og sylteagurk. Klar på 12 minutter fra Bryggen.', dato: 'i dag 14:05', likes: 88, vare: ['Dobbel cheeseburger', 149] },
      { id: 'p2', type: 'bilde', bilde: 1, tittel: 'Crispy chicken på fredag', tekst: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling.', dato: 'fre 29.08', likes: 142, vare: ['Crispy chicken', 129] },
      { id: 'p3', type: 'tilbud', bilde: 1, tittel: '20 % på Crispy chicken 16–18', tekst: 'Stille tirsdag, sprø kylling. Gjelder 16–18.', dato: 'tir 02.09', likes: 64, vare: ['Crispy chicken', 103] },
      { id: 'p4', type: 'bilde', bilde: 1, tittel: 'Pommes som de skal være', tekst: 'Nystekte, saltet og varme i egen pose.', dato: 'ons 27.08', likes: 71, vare: ['Pommes frites, stor', 59] },
      { id: 'p5', type: 'video', bilde: 0, tittel: 'Fra grillen på Bryggen', tekst: 'Slik flammegriller vi karbonadene. Tolv sekunder fra kjøkkenet.', dato: 'lør 23.08', likes: 233, vare: ['Dobbel cheeseburger', 149] },
      { id: 'p6', type: 'bilde', bilde: 1, tittel: 'Ny kyllingburger', tekst: 'Crispy chicken er på menyen. Prøv den til lunsj.', dato: 'tor 21.08', likes: 97, vare: ['Crispy chicken', 129] }
    ],
    aerend: [
      { id: 'ae3', bilde: 1, tittel: 'Kveldens raskeste burger nær Bryggen', tekst: 'Dobbel cheeseburger er klar på 12 minutter i kveld. Bestill nå, så står den klar når du kommer.', dato: 'i dag 16:00', likes: 41, vare: ['Dobbel cheeseburger', 149] },
      { id: 'ae1', bilde: 0, tittel: 'Burger King på Bryggen', tekst: 'Flammegrillede burgere rett ved Bryggen. Klar på 12 minutter, åpent til 22.', dato: 'onsdag', likes: 126, vare: null },
      { id: 'ae4', bilde: 1, tittel: 'Nytt på menyen: Crispy chicken', tekst: 'Sprø kyllingfilet med isbergsalat og majones. 100 % norsk kylling, stekt når du bestiller.', dato: 'man 01.09', likes: 73, vare: ['Crispy chicken', 129] }
    ] },
  'Torgboden': { logo: 'torgboden', slug: 'torgboden', kategori: 'Mat & fisk', bydel: 'Fisketorget', avstand: '400 m', tid: '25–35 min', apen: 'Åpen · stenger 22', bio: 'Fersk fisk og skalldyr fra Fisketorget. Kokt om bord, solgt samme dag.', folgere: 2318, folgesAv: ['Sofie', 'Henrik'], folgesAndre: 61, tint: 'linear-gradient(165deg,#EAF3F5,#C9DFE5)',
    innlegg: [
      { id: 'reker', type: 'bilde', tittel: 'Reker, 500 g', tekst: 'Nyplukket i dag tidlig, kokt om bord.', dato: 'i dag 09:10', likes: 214, vare: ['Reker, 500 g', 149] },
      { id: 'tb2', type: 'tilbud', tint: 'linear-gradient(165deg,#F6E7C8,#D9A254)', tittel: '−15 % på reker til 18', tekst: 'Kokt om bord i natt. Gjelder til klokka 18.', dato: 'i går 14:00', likes: 120, vare: ['Reker, 500 g', 127] },
      { id: 'tb3', type: 'video', tint: 'linear-gradient(165deg,#F1DDD2,#D2854A)', tittel: 'Fiskesuppe-kveld', tekst: 'Fløte, safran og fersk torsk. 40 porsjoner i kveld.', dato: 'torsdag', likes: 188, vare: ['Fiskesuppe', 149] },
      { id: 'tb4', type: 'bilde', tint: 'linear-gradient(165deg,#DCE9EC,#9FB6C2)', tittel: 'Skreien kom i dag', tekst: 'Rett fra Torget klokka seks. Filetert og klar til 12.', dato: 'mandag', likes: 156, vare: ['Skrei-filet 400 g', 189] }
    ],
    aerend: [{ id: 'tae1', tittel: 'Torgboden på Fisketorget', tekst: 'Bergensk fiskesuppe laget på kraft kokt av skall i seks timer. Åpent til 22.', dato: 'onsdag' }] },
  'Nordnes Fisk': { logo: 'nordnes', slug: 'nordnes-fisk', kategori: 'Mat & fisk', bydel: 'Nordnes', avstand: '900 m', tid: '30–40 min', apen: 'Åpen · stenger 20', bio: 'Fisk fra båtene på Nordnes. Vi renser den mens du venter.', folgere: 964, folgesAv: ['Ida'], folgesAndre: 18, tint: 'linear-gradient(165deg,#22414C,#1B333C)',
    innlegg: [
      { id: 'skrei', type: 'video', tittel: 'Skreien kom i morges', tekst: 'Rett fra båten på Nordnes. Vi renser den mens du venter.', dato: 'for 1 t', likes: 132, vare: ['Fiskesuppe, 2 porsjoner', 179] },
      { id: 'nf2', type: 'bilde', tint: 'linear-gradient(165deg,#DCE9EC,#9FB6C2)', tittel: 'Torsketunger i dag', tekst: 'Skåret for hånd i morges. Stek dem i smør.', dato: 'i går', likes: 77, vare: ['Torsketunger 250 g', 119] }
    ], aerend: [] },
  'Sandviken Bakeri': { logo: 'bakeri', slug: 'sandviken-bakeri', kategori: 'Bakeri', bydel: 'Sandviken', avstand: '1,4 km', tid: '20–30 min', apen: 'Åpen · stenger 18', bio: 'Surdeig og skillingsboller fra Sandviken. Bakt hver morgen klokka fem.', folgere: 1702, folgesAv: ['Marte'], folgesAndre: 39, tint: 'linear-gradient(165deg,#FBEFDA,#EBD3A6)',
    innlegg: [
      { id: 'boller', type: 'bilde', tittel: 'Kanelboller, 6 stk', tekst: 'Bakt klokka 14. De pleier å gå fort.', dato: 'for 3 t', likes: 301, vare: ['Kanelboller, 6 stk', 89] },
      { id: 'sb2', type: 'bilde', tint: 'linear-gradient(165deg,#EFE7D8,#C9B48E)', tittel: 'Surdeigsbrød i dag', tekst: 'Langtidshevet i 36 timer.', dato: 'i går', likes: 140, vare: ['Surdeigsbrød', 69] }
    ], aerend: [] },
  'Grønt & Godt': { logo: 'gront', slug: 'gront-og-godt', kategori: 'Grønt', bydel: 'Møhlenpris', avstand: '300 m', tid: '20–30 min', apen: 'Åpner 10:00', bio: 'Frukt og grønt fra Vestlandet, rett fra gården.', folgere: 588, folgesAv: [], folgesAndre: 0, tint: 'linear-gradient(165deg,#EAF3E6,#CFE3D0)',
    innlegg: [], aerend: [{ id: 'gae1', tittel: 'Eplene er inne, plukket i går', tekst: 'Aroma og Gravenstein fra Ulvik. Grønt & Godt selger dem så lenge de varer.', dato: 'i går' }] },
  'Casa Maria': { logo: 'casa', slug: 'casa-maria', kategori: 'Restaurant', bydel: 'Bryggen', avstand: '600 m', tid: '25–35 min', apen: 'Åpen · stenger 23', bio: 'Steinovn og pasta fra bunnen. Bord ved Bryggen.', folgere: 1105, folgesAv: ['Jonas'], folgesAndre: 22, tint: 'linear-gradient(165deg,#F6D9B4,#D2854A)',
    innlegg: [], aerend: [{ id: 'cae1', tittel: 'Focaccia rett fra steinovnen', tekst: 'Havsalt og rosmarin, bakt hele uka. Kom innom, eller få den levert.', dato: 'i dag 15:40' }] }
};
