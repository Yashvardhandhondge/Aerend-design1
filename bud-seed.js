// Ærend Bud — seed data. One truth for every screen. Time frozen at 18:00, mandag 07.09.
export const NOW = { dag: 'mandag', dato: '07.09', klokke: '18:00', min: 18 * 60, solnedgang: '20:12', vaer: 'regn' };

export const bud = {
  navn: 'Kari', etternavn: 'Nordvik', kjoretoy: 'El-sykkel', verifisert: '3. mars 2026', sprak: 'nb', utbetaling: 'Vipps',
  grenser: { maksKm: 4, minKr: 95, omrader: ['Bergenhus', 'Årstad'], stabling: true, autopilot: false },
  telefon: '•• 47 21', epost: 'kari@…', id: 'B-2841', paaVaktSiden: '16:00'
};

export const vakt = { tjent: 618, turer: 5, tips: 60, maal: 1200, timer: 2.0 };

export const nesteTime = {
  hoy: { omrade: 'Bergenhus', tid: '17–19', tekst: 'Bergenhus 17–19: vanligvis 28 % mer å tjene, turer hvert 6.–8. minutt', tillit: 'høy', grunnlag: 'Basert på 9 mandager' },
  lav: { omrade: 'Årstad', tid: '19–21', tekst: 'Årstad 19–21: kan bli litt bedre enn nå, usikkert', tillit: 'lav', grunnlag: 'Basert på 3 mandager · regn gjør det usikkert' }
};

// Tilbud. betaling: grunn · avstand · stabling · venting · vaer
export const tilbud = {
  enkelt: { id: 'T1', koder: ['Æ-42K'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Nygårdsgaten 5', dropStrok: 'Sentrum', tilHenting: 1.2, tur: 3.4, henting: '18:05', vindu: '18:12–18:22', betaling: { grunn: 78, avstand: 28, stabling: 0, venting: 0, vaer: 12 }, kode: true },
  stablet: { id: 'T2', koder: ['Æ-42K', 'Æ-43L'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Nygårdsgaten 5 og Strømgaten 12', dropStrok: 'Sentrum · 900 m mellom', tilHenting: 1.2, tur: 4.6, henting: '18:05', vindu: '18:12–18:30', betaling: { grunn: 108, avstand: 42, stabling: 24, venting: 0, vaer: 12 }, kode: true },
  autopilot: { id: 'T3', koder: ['Æ-44M'], butikk: 'Torgboden', strok: 'Fisketorget', drop: 'Lars Hilles gate 20', dropStrok: 'Sentrum', tilHenting: 1.2, tur: 2.9, henting: '18:20', vindu: '18:28–18:38', betaling: { grunn: 78, avstand: 22, stabling: 0, venting: 0, vaer: 12 }, kode: false }
};
export const sumBet = b => b.grunn + b.avstand + b.stabling + b.venting + b.vaer;

// Aktiv tur
export const tur = {
  kode: 'Æ-42K', kode2: 'Æ-43L', butikk: 'Torgboden', butikkAdr: 'Fisketorget 3', hylle: 'B', hylle2: 'C',
  kunde: 'Didrik', adresse: 'Nygårdsgaten 5', etasje: '3. etasje', dorlinje: '3. etasje · ring på Hansen · inngang bak',
  inngangsbilde: true, forrigeNotat: 'Porten står åpen til 21. Heisen er treg — ta trappa.', samtykke: true,
  kunde2: 'Ingrid', adresse2: 'Strømgaten 12', dorlinje2: '2. etasje · ingen dørklokke · bank på',
  klarKl: '18:05', ankomstKl: '18:03', ventegrense: 3, ventetillegg: 12, bevis: 'kode', pin: '4729',
  vareLinjer: [['2×', 'Fiskesuppe'], ['1×', 'Skalldyrsuppe']], vareLinjer2: [['1×', 'Dagens suppe'], ['1×', 'Hjemmelaget brød']]
};

// Dagens leverte turer (5). linjer summeres til sum; tips separat.
export const historikk = [
  { kode: 'Æ-31K', butikk: 'Torgboden', strok: 'Nordnes', kl: '16:22', km: 2.1, linjer: { grunn: 78, avstand: 16, stabling: 0, venting: 0, vaer: 12 }, tips: 0, takk: true },
  { kode: 'Æ-33R', butikk: 'Torgboden', strok: 'Møhlenpris', kl: '16:51', km: 3.0, linjer: { grunn: 78, avstand: 26, stabling: 0, venting: 12, vaer: 12 }, tips: 0, takk: false },
  { kode: 'Æ-34T', butikk: 'Søstrene Hagelin', strok: 'Sentrum', kl: '17:14', km: 1.6, linjer: { grunn: 78, avstand: 14, stabling: 0, venting: 0, vaer: 12 }, tips: 30, tipsFra: 'Ola', takk: true },
  { kode: 'Æ-35V + Æ-36X', butikk: 'Torgboden', strok: 'Sentrum · 2 stopp', kl: '17:38', km: 3.8, linjer: { grunn: 108, avstand: 34, stabling: 24, venting: 0, vaer: 12 }, tips: 30, tipsFra: 'Marte', takk: true, stablet: true },
  { kode: 'Æ-38Z', butikk: 'Godt Brød', strok: 'Bergenhus', kl: '17:55', km: 1.2, linjer: { grunn: 78, avstand: 12, stabling: 0, venting: 0, vaer: 12 }, tips: 0, takk: false }
];
export const sumLinjer = l => l.grunn + l.avstand + l.stabling + l.venting + l.vaer;
// 106 + 128 + 104 + 178 + 102 = 618 = vakt.tjent

export const forrigeUke = { problem: { kode: 'Æ-27P', dato: 'onsdag 02.09', type: 'wrong_order', valg: 'take_anyway', kompensasjon: 25, tekst: 'Feil ordre · tok den med · kompensasjon 25 kr' } };
export const igaar = { dag: 'søndag 06.09', tjent: 540, turer: 4, tips: 45, timer: '3,5 t', vaer: 'opphold' };
export const vaktsammendrag = {
  regnfredag: { dag: 'fredag', tjent: 986, turer: 8, tips: 120, takk: 3, timer: '5,0 t', vaer: 'Regn hele kvelden · værtillegg på alle turer', beste: 'Bergenhus 17–19' },
  roligTorsdag: { dag: 'torsdag', tjent: 412, turer: 3, tips: 0, takk: 1, timer: '3,0 t', vaer: 'Opphold', beste: 'Ingen tydelig beste time' }
};

export const inntekt = {
  dag: 618, uke: 3940, maned: 14210, tipsUke: 260, tipsManed: 980,
  ukeDager: [['mandag', 618, 5, true], ['søndag', 540, 4, false], ['lørdag', 1120, 9, false], ['fredag', 986, 8, false], ['torsdag', 412, 3, false], ['onsdag', 264, 2, false]],
  utbetalinger: [
    { tekst: 'Utbetalt 1 240 kr til Vipps', naar: 'i går 04:00', status: 'utbetalt', kr: 1240 },
    { tekst: 'I dag · til Vipps 04:00 i morgen', naar: 'venter', status: 'venter', kr: 618 },
    { tekst: 'Utbetalt 986 kr til Vipps', naar: 'fredag 04:00', status: 'utbetalt', kr: 986 }
  ],
  besteDag: 'lørdag · 1 120 kr · 9 turer', eksport: 'Årsoppgave 2026 · PDF'
};

export const milepaeler = { naadd: { antall: 100, dato: '28. august' }, neste: 500, totalt: 214 };

export const dorprofiler = [
  { adresse: 'Nygårdsgaten 5', samtykke: true, linje: '3. etasje · ring på Hansen · inngang bak', kode: '1978', notat: 'Porten står åpen til 21. Heisen er treg — ta trappa.' },
  { adresse: 'Strømgaten 12', samtykke: false, linje: '2. etasje · ingen dørklokke · bank på', kode: null, notat: 'Eget notat: parkér sykkelen ved sykkelstativet, ikke i porten.' }
];

export const problemer = [
  { id: 'stengt', navn: 'Butikken er stengt', konsekvens: 'Vi ringer butikken og varsler kunden. Du får betalt for turen ut.', bildeHint: 'Ta bilde av inngangen så vi ser at det er mørkt', utfall: 'Butikken svarte ikke · ordren er kansellert · kunden refundert', linje: { navn: 'Tur ut · butikk stengt', kr: 60 } },
  { id: 'feil', navn: 'Feil ordre i posen', konsekvens: 'Butikken får beskjed nå. Du velger om du tar den med eller venter på riktig.', bildeHint: 'Ta bilde av posen og lappen', utfall: null, valg: [['take_anyway', 'Ta den med', 'Kunden får beskjed og velger · du kjører nå'], ['wait_for_correct', 'Vent på riktig', 'Ca. 8 min · ventetillegg fra 3 min']], linje: { navn: 'Kompensasjon · feil ordre', kr: 25 } },
  { id: 'svarer', navn: 'Kunden svarer ikke', konsekvens: 'Vi ringer og sender SMS. Etter 8 minutter kan du sette igjen — kode-ordrer går alltid tilbake til butikken.', bildeHint: null, utfall: 'Ingen svar etter 8 min', linje: { navn: 'Retur til butikk · kode-ordre', kr: 45 } },
  { id: 'adresse', navn: 'Feil adresse', konsekvens: 'Vi bekrefter adressen med kunden via relé. Ruten oppdateres.', bildeHint: null, utfall: 'Kunden bekreftet: Nygårdsgaten 5B · 60 m lenger fram', linje: { navn: 'Omvei · feil adresse', kr: 8 } },
  { id: 'skade', navn: 'Skade på varene', konsekvens: 'Turen lukkes og du beholder betalingen. Kunden får ny levering eller refusjon.', bildeHint: 'Ta bilde av skaden i posen', utfall: 'Turen er lukket · betalingen er beskyttet', linje: { navn: 'Tur · skade meldt', kr: 118 } }
];

export const offline = { ko: [{ hva: 'Skann av Æ-42K', ts: '18:04' }, { hva: 'Dørnotat · Nygårdsgaten 5', ts: '18:19' }] };

// Oversettelser (B1) — kun etiketter og fraser. Tall, koder, adresser, tider og statusord oversettes ikke.
export const T = {
  nb: { tjent: 'Tjent nå', tips: 'tips', paaVakt: 'På vakt', avVakt: 'Av vakt', paaOppdrag: 'På oppdrag', godta: 'Godta', avslaa: 'Avslå', hent: 'Hent', ankommet: 'Ankommet', skann: 'Skann', lever: 'Lever', levert: 'Levert', bevis: 'Bevis', problem: 'Problem', ring: 'Ring', naviger: 'Naviger', butikkenSer: 'Butikken ser', kundenSer: 'Kunden ser', kodeKreves: 'kode kreves', ventetillegg: 'Ventetillegg fra 3 min', hylle: 'Hylle', inntekt: 'Inntekt', forklar: 'Forklar', visOriginal: 'Vis original', notat: 'Kundens notat', dorlinje: 'Dør', grunn: 'Grunnlag', avstand: 'Avstand', stabling: 'Stabling', venting: 'Venting', vaer: 'Værtillegg', dag: 'Dag', uke: 'Uke', maned: 'Måned', mitt: 'Mitt mål', neste: 'Neste gode time' },
  pl: { tjent: 'Zarobione teraz', tips: 'napiwki', paaVakt: 'Na zmianie', avVakt: 'Po zmianie', paaOppdrag: 'W trasie', godta: 'Przyjmij', avslaa: 'Odrzuć', hent: 'Odbiór', ankommet: 'Jestem na miejscu', skann: 'Skanuj', lever: 'Dostawa', levert: 'Dostarczone', bevis: 'Potwierdzenie', problem: 'Problem', ring: 'Zadzwoń', naviger: 'Nawiguj', butikkenSer: 'Sklep widzi', kundenSer: 'Klient widzi', kodeKreves: 'wymagany kod', ventetillegg: 'Dodatek za czekanie od 3 min', hylle: 'Półka', inntekt: 'Zarobki', forklar: 'Wyjaśnij', visOriginal: 'Pokaż oryginał', notat: 'Notatka klienta', dorlinje: 'Drzwi', grunn: 'Podstawa', avstand: 'Dystans', stabling: 'Łączenie', venting: 'Czekanie', vaer: 'Dodatek pogodowy', dag: 'Dzień', uke: 'Tydzień', maned: 'Miesiąc', mitt: 'Mój cel', neste: 'Następna dobra godzina' },
  en: { tjent: 'Earned now', tips: 'tips', paaVakt: 'On shift', avVakt: 'Off shift', paaOppdrag: 'On a run', godta: 'Accept', avslaa: 'Decline', hent: 'Pick up', ankommet: 'Arrived', skann: 'Scan', lever: 'Deliver', levert: 'Delivered', bevis: 'Proof', problem: 'Problem', ring: 'Call', naviger: 'Navigate', butikkenSer: 'Store sees', kundenSer: 'Customer sees', kodeKreves: 'code required', ventetillegg: 'Waiting pay from 3 min', hylle: 'Shelf', inntekt: 'Earnings', forklar: 'Explain', visOriginal: 'Show original', notat: 'Customer note', dorlinje: 'Door', grunn: 'Base', avstand: 'Distance', stabling: 'Stacking', venting: 'Waiting', vaer: 'Weather supplement', dag: 'Day', uke: 'Week', maned: 'Month', mitt: 'My goal', neste: 'Next good hour' }
};
export const notatOversatt = { pl: 'Brama otwarta do 21. Winda jest powolna — idź schodami.', en: 'The gate is open until 21. The lift is slow — take the stairs.' };
