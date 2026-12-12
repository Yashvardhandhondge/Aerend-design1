// Ærend Partner — seed data. One truth for every screen. Illustrative numbers are marked in the handoff notes.
export const NOW = { dato: 'fredag 05.09', klokke: '17:30', min: 17 * 60 + 30 };

export const butikk = {
  navn: 'Torgboden', adresse: 'Fisketorget 3, Bergenhus', bergensk: true, kategori: 'Mat & fisk', seksjon: 'Restaurant',
  tider: { 'Man–lør': '10–22', 'Søndag': '12–20' }, kapasitet: 8, autodrift: 'Auto', hylleplass: true, sprak: 'nb', aerendSkriver: true, aerendFrekvens: 'normal',
  orgnr: '918 234 555', telefon: '+47 55 12 34 56', epost: 'post@torgboden.no', konto: '•• 2210', bank: 'Sparebanken Vest'
};

export const enheter = [
  { id: 'kasse', navn: 'Kasse', type: 'Eierens telefon', batteri: 64, lyd: true, puls: 4, rolle: 'Kasse' },
  { id: 'kjokken', navn: 'Kjøkken', type: 'iPad', batteri: 91, lyd: true, puls: 7, rolle: 'Kjøkken' },
  { id: 'henting', navn: 'Henting', type: 'iPad', batteri: 12, lyd: true, puls: 2, rolle: 'Henting' }
];

export const ansatte = [
  { navn: 'Mikael Berg', rolle: 'owner', tekst: 'Full tilgang' },
  { navn: 'Sander Lie', rolle: 'drift_menu', tekst: 'Drift og meny' },
  { navn: 'Nora Vik', rolle: 'drift', tekst: 'Kun drift' },
  { navn: 'Kamil Nowak', rolle: 'drift', tekst: 'Kun drift', sprak: 'pl' }
];

// Kjøkkenskjermen på polsk. Tall, koder og statusord (Ny, Tilberedes, Klar) står alltid på norsk.
export const kjokkenPl = { hode: 'KUCHNIA', solgt: 'Sprzedane dziś', sett: '✓ widziane', kundeSer: 'Klient widzi:', tom: 'Nic do przygotowania',
  ordre: ' zamówienie', ordrer: ' zamówienia', om: 'za ', min: ' min',
  allergiKvittert: 'Alergia w notatce: potwierdzona', allergiIkke: 'Alergia w notatce: niepotwierdzona — dotknij karty',
  allergener: 'Alergeny w zamówieniu: ', ingenAllergener: 'Brak zgłoszonych alergenów' };

export const kategorier = [
  { id: 'fersk', navn: 'Fersk fisk', prep: 12 }, { id: 'skall', navn: 'Skalldyr', prep: 12 },
  { id: 'ferdig', navn: 'Ferdigretter', prep: 18 }, { id: 'supper', navn: 'Supper', prep: 18 }, { id: 'tilbehor', navn: 'Tilbehør', prep: 5 }
];

// beskrivelse '' = mangler (6), bilde false = mangler (3), utsolgt med igjenTid, allergener satt på 2
export const varer = [
  { id: 'v1', kat: 'fersk', navn: 'Skrei-filet 400 g', pris: 189, beskrivelse: 'Skinn- og benfri filet fra dagens fangst. Nok til to.', bilde: true, allergener: [], paa: true },
  { id: 'v2', kat: 'fersk', navn: 'Laksefilet 300 g', pris: 149, beskrivelse: 'Fet, fast filet fra Hardanger. Skinnet på for steking.', bilde: true, allergener: [], paa: true },
  { id: 'v3', kat: 'fersk', navn: 'Røkelaks 200 g', pris: 129, beskrivelse: 'Kaldrøkt på bøk i eget røykeri. Skåret tynt.', bilde: true, allergener: [], paa: false, igjenTid: 'i morgen 10:00' },
  { id: 'v4', kat: 'fersk', navn: 'Kveite 300 g', pris: 249, beskrivelse: 'Hvit, fast og mild. Kuttet i porsjonsstykker.', bilde: true, allergener: [], paa: true },
  { id: 'v5', kat: 'fersk', navn: 'Torsketunger 250 g', pris: 119, beskrivelse: '', bilde: true, allergener: [], paa: true },
  { id: 'v6', kat: 'fersk', navn: 'Breiflabb 300 g', pris: 219, beskrivelse: '', bilde: false, allergener: [], paa: true },
  { id: 'v7', kat: 'skall', navn: 'Reker 500 g', pris: 179, beskrivelse: 'Kokt om bord i natt. Pilles ved bordet.', bilde: true, allergener: [], paa: true, utsolgtForslag: true, solgtTime: 11 },
  { id: 'v8', kat: 'skall', navn: 'Krabbeklør 400 g', pris: 199, beskrivelse: 'Knekt og klar. Serveres kald med aioli.', bilde: true, allergener: [], paa: true },
  { id: 'v9', kat: 'skall', navn: 'Blåskjell 1 kg', pris: 89, beskrivelse: 'Fra Sotra. Renset og skrubbet.', bilde: true, allergener: ['skalldyr'], paa: true },
  { id: 'v10', kat: 'skall', navn: 'Sjøkreps 4 stk', pris: 259, beskrivelse: '', bilde: true, allergener: [], paa: true },
  { id: 'v11', kat: 'skall', navn: 'Kamskjell 6 stk', pris: 229, beskrivelse: 'Håndplukket i Trøndelag. Med rogn.', bilde: false, allergener: [], paa: true },
  { id: 'v12', kat: 'ferdig', navn: 'Fiskesuppe', pris: 149, beskrivelse: 'Bergensk fiskesuppe med torsk, laks og reker. Fløtebasert.', bilde: true, allergener: ['fisk', 'melk', 'skalldyr'], paa: true, bestselger: true },
  { id: 'v13', kat: 'ferdig', navn: 'Fiskekaker 4 stk', pris: 99, beskrivelse: 'Håndformet av hyse og sei. Stekt i smør.', bilde: true, allergener: [], paa: true },
  { id: 'v14', kat: 'ferdig', navn: 'Plukkfisk', pris: 139, beskrivelse: '', bilde: true, allergener: [], paa: true },
  { id: 'v15', kat: 'ferdig', navn: 'Bacalao', pris: 159, beskrivelse: 'Klippfisk, tomat, potet og olje. Som på Nordnes.', bilde: true, allergener: [], paa: true },
  { id: 'v16', kat: 'ferdig', navn: 'Rekesmørbrød', pris: 119, beskrivelse: '', bilde: true, allergener: [], paa: true },
  { id: 'v17', kat: 'supper', navn: 'Dagens suppe', pris: 129, beskrivelse: 'Endrer seg med fangsten. I dag: kveite og purre.', bilde: true, allergener: [], paa: true },
  { id: 'v18', kat: 'supper', navn: 'Skalldyrsuppe', pris: 169, beskrivelse: 'Kraft kokt på skall i seks timer. Med krabbe og reker.', bilde: false, allergener: [], paa: true },
  { id: 'v19', kat: 'supper', navn: 'Klippfisksuppe', pris: 139, beskrivelse: '', bilde: true, allergener: [], paa: true },
  { id: 'v20', kat: 'tilbehor', navn: 'Hjemmelaget brød', pris: 49, beskrivelse: 'Surdeig bakt om morgenen.', bilde: true, allergener: [], paa: true },
  { id: 'v21', kat: 'tilbehor', navn: 'Aioli', pris: 29, beskrivelse: 'Hvitløk, sitron og rapsolje.', bilde: true, allergener: [], paa: true },
  { id: 'v22', kat: 'tilbehor', navn: 'Sitron', pris: 10, beskrivelse: 'Én hel.', bilde: true, allergener: [], paa: true },
  { id: 'v23', kat: 'tilbehor', navn: 'Remulade', pris: 29, beskrivelse: 'Sylteagurk, kapers og dill.', bilde: true, allergener: [], paa: true },
  { id: 'v24', kat: 'tilbehor', navn: 'Nypoteter 500 g', pris: 39, beskrivelse: 'Fra Voss. Kokes i 15 minutter.', bilde: true, allergener: [], paa: true }
];

export const bud = {
  leah: { navn: 'Leah', eta: 0, tekst: 'Leah · ved butikken' },
  noor: { navn: 'Noor', eta: 4, tekst: 'Noor · 4 min unna' },
  ola: { navn: 'Ola', eta: null }, siri: { navn: 'Siri', eta: null }, amir: { navn: 'Amir', eta: null }
};

// stadium: ny | prep | klar | hentet | levert | avvist
// type: LEV (bud), HENT (kunden henter selv). plassert = klokkeslett i minutter. sett = sett av en enhet.
const L = (id, n) => ({ id, n });
export const ordrer = [
  { kode: 'Æ-31K', kunde: 'Anna', type: 'LEV', stadium: 'levert', linjer: [L('v12', 2), L('v20', 1)], plassert: 15 * 60 + 12, lovet: '15:40–15:50', sett: true, bud: 'ola', levertKl: '15:52' },
  { kode: 'Æ-32P', kunde: 'Jonas', type: 'LEV', stadium: 'levert', linjer: [L('v1', 1), L('v24', 1), L('v23', 1)], plassert: 15 * 60 + 41, lovet: '16:10–16:20', sett: true, bud: 'siri', levertKl: '16:20' },
  { kode: 'Æ-33R', kunde: 'Marte', type: 'LEV', stadium: 'hentet', linjer: [L('v13', 2), L('v21', 1)], plassert: 16 * 60 + 38, lovet: '17:15–17:25', sett: true, bud: 'ola' },
  { kode: 'Æ-34T', kunde: 'Henrik', type: 'LEV', stadium: 'hentet', linjer: [L('v15', 1), L('v20', 1)], plassert: 16 * 60 + 44, lovet: '17:20–17:30', sett: true, bud: 'siri' },
  { kode: 'Æ-35V', kunde: 'Kari', type: 'LEV', stadium: 'hentet', linjer: [L('v7', 1), L('v22', 1)], plassert: 16 * 60 + 51, lovet: '17:25–17:35', sett: true, bud: 'amir' },
  { kode: 'Æ-36X', kunde: 'Didrik', type: 'LEV', stadium: 'klar', linjer: [L('v2', 1), L('v24', 1), L('v23', 1)], plassert: 16 * 60 + 58, lovet: '17:35–17:45', sett: true, bud: 'leah', hylle: 'A', samle: 'Æ-37Y' },
  { kode: 'Æ-37Y', kunde: 'Sofie', type: 'LEV', stadium: 'klar', linjer: [L('v12', 1), L('v20', 1)], plassert: 17 * 60 + 1, lovet: '17:35–17:45', sett: true, bud: 'leah', hylle: 'B', samle: 'Æ-36X', budVenterMin: 3 },
  { kode: 'Æ-38Z', kunde: 'Emil', type: 'LEV', stadium: 'prep', linjer: [L('v4', 1), L('v21', 1)], plassert: 17 * 60 + 6, lovet: '17:40–17:50', sett: true, bud: 'noor', notat: 'Skalldyrallergi — ikke reker eller krabbe i nærheten av maten, takk.', allergenNotat: true, allergenKvittert: false },
  { kode: 'Æ-39B', kunde: 'Ingrid', type: 'LEV', stadium: 'prep', linjer: [L('v8', 1), L('v20', 1)], plassert: 17 * 60 + 9, lovet: '17:45–17:55', sett: true, kode_levering: true },
  { kode: 'Æ-40C', kunde: 'Lars', type: 'HENT', stadium: 'prep', linjer: [L('v16', 2)], plassert: 17 * 60 + 12, lovet: '17:45–17:55', sett: true },
  { kode: 'Æ-41D', kunde: 'Nora', type: 'LEV', stadium: 'prep', linjer: [L('v14', 1), L('v13', 1)], plassert: 17 * 60 + 14, lovet: '17:50–18:00', sett: true, ekstra: 5 },
  { kode: 'Æ-45N', kunde: 'Sander', type: 'LEV', stadium: 'ny', linjer: [L('v12', 2), L('v18', 1)], plassert: 17 * 60 + 28, lovet: '18:00–18:10', sett: false, usettSek: 95 },
  { kode: 'Æ-43L', kunde: 'Mia', type: 'LEV', stadium: 'ny', linjer: [L('v17', 1), L('v20', 1)], plassert: 17 * 60 + 25, lovet: '18:00–18:10', sett: false, usettSek: 250 },
  { kode: 'Æ-44M', kunde: 'Thomas', type: 'LEV', stadium: 'avvist', linjer: [L('v3', 1), L('v22', 1)], plassert: 16 * 60 + 5, lovet: '—', sett: true, avvistGrunn: 'Utsolgt', avvistKl: '16:07' }
];

export const sum = (o) => o.linjer.reduce((s, l) => s + (varer.find(v => v.id === l.id) || { pris: 0 }).pris * l.n, 0);

export const feed = {
  innlegg: [
    { id: 'f1', type: 'bilde', tittel: 'Skreien kom i dag', tekst: 'Rett fra Torget klokka seks. Filetert og klar til 12.', rekkevidde: 1840, ordrer: 14, vare: 'v1', dato: 'i dag 09:10' },
    { id: 'f2', type: 'video', tittel: 'Fiskesuppe-kveld', tekst: 'Fløte, safran og fersk torsk. Sander lager 40 porsjoner.', rekkevidde: 960, ordrer: 8, vare: 'v12', dato: 'torsdag 15:30' },
    { id: 'f3', type: 'tilbud', tittel: '−15 % på reker til 18', tekst: 'Kokt om bord i natt. Gjelder til klokka 18.', rekkevidde: 1210, ordrer: 5, vare: 'v7', dato: 'i dag 14:00', utloper: '18:00' }
  ],
  utkast: [
    { id: 'u1', kilde: 'auto', tittel: 'Kveite er tilbake', tekst: 'Fast, hvit og mild — kuttet i porsjonsstykker i dag.', vare: 'v4', linje: 'Forrige innlegg om denne retten ga 9 bestillinger' },
    { id: 'u2', kilde: 'auto', tittel: 'Bak disken', tekst: 'Sander fileterer dagens skrei. Vi legger ut litt hver uke.', vare: null, linje: 'Innlegg fra kjøkkenet gir flest bestillinger hos dere' },
    { id: 'u3', kilde: 'kampanje', tittel: 'Tirsdag 16–18: 15 % på fiskesuppe', tekst: 'Stille time, varm suppe. Gjelder tirsdag 16–18.', vare: 'v12', linje: 'Fra kampanjeforslaget' }
  ],
  aerendInnlegg: { tittel: 'Torgboden på Fisketorget', tekst: 'Ærend skriver: Bergensk fiskesuppe laget fra kraft kokt på skall i seks timer. Åpent til 22.', dato: 'onsdag' }
};

export const kampanje = {
  observasjon: 'Tirsdager er stille 16–18',
  forslag: '15 % på Fiskesuppe', rabatt: 15, vare: 'v12', fra: 16, til: 18,
  forventetOrdrer: 12, forventetKr: 1790, sikkerhet: 'middels sikkert',
  grunnlag: 'Basert på 8 tirsdager og 62 porsjoner fiskesuppe i uka',
  resultat: { faktisk: 9, forventet: 12, kr: 1340, uke: 'uke 35' }
};

// Oppgjør: 7 dager. brutto = ordreverdi, provisjon 14 %, kortgebyr 1,55 %. I dag = leverte ordrer i seed.
const rad = (dag, dato, brutto, n, venter) => { const prov = Math.round(brutto * 0.14), gebyr = Math.round(brutto * 0.0155); return { dag, dato, brutto, n, prov, gebyr, netto: brutto - prov - gebyr, venter: !!venter }; };
export const oppgjorDager = [
  rad('lørdag', '30.08', 7240, 11), rad('søndag', '31.08', 4130, 7), rad('mandag', '01.09', 5620, 9),
  rad('tirsdag', '02.09', 3480, 6), rad('onsdag', '03.09', 6190, 10), rad('torsdag', '04.09', 9960, 14)
];
export const oppgjorIdag = () => { const lev = ordrer.filter(o => o.stadium === 'levert'); return rad('fredag', '05.09', lev.reduce((s, o) => s + sum(o), 0), lev.length, true); };
export const oppgjor = { forrigeMndSammeDato: 23080, eksport: ['Fiken', 'Tripletex', 'PowerOffice'], forrigeUkeBrutto: 33236 };

export const poser = {
  konfig: { antall: 3, pris: 149, verdiMinst: 300, vindu: '20:00–21:00', ekskluder: [] },
  solgt: 2, reservasjoner: [{ kode: 'P-4729', navn: 'Didrik', status: 'Reservert' }, { kode: 'P-8102', navn: 'Marte', status: 'Reservert' }]
};

// Poeng (Points spec v2.1 §10). Kostnad = innløsninger × varekost. Provisjon tas ikke av premier.
export const premier = {
  tilbud: [
    { id: 'pr1', navn: 'Seks kanelboller', type: 'vare', poeng: 250, band: 'Sølv', antall: 58, innlost: 18, vindu: 'ut september', status: 'live', kost: 89 },
    { id: 'pr2', navn: 'Bak fiskesuppe med Sander', type: 'opplevelse', poeng: 1200, band: 'Gull', antall: 4, innlost: 0, vindu: 'oktober', status: 'godkjenning', kost: 0 }
  ],
  nyeKunder: 7,
  innlosninger: [
    { id: 'in1', kode: 'Æ-38V', navn: 'Vera', premie: 'Seks kanelboller', poeng: 250, kl: 'i dag 16:12', ny: true, hvordan: 'Lagt i bestillingen · plukket av Sander' },
    { id: 'in2', kode: 'Æ-34T', navn: 'Kristin', premie: 'Seks kanelboller', poeng: 250, kl: 'i går 18:40', ny: false, hvordan: 'Hentet på hylle B' },
    { id: 'in3', kode: 'Æ-27H', navn: 'Andreas', premie: 'Seks kanelboller', poeng: 250, kl: 'onsdag 12:05', ny: true, hvordan: 'Utlevert i butikk · kunden viste QR i appen' }
  ],
  forslag: { poeng: 250, band: 'Sølv', grunnlag: 'Varer til 80–100 kr ligger på 250 poeng i Sølv-båndet' },
  band: ['Bronse', 'Sølv', 'Gull', 'Platina'],
  vinduer: ['ut september', 'oktober', 'ut året']
};

export const kundeSporsmal = {
  kode: 'Æ-40C', navn: 'Vera', kl: '17:26', tx: 'Er fiskesuppen jevnet med hvetemel?',
  hurtigsvar: ['Nei, suppen er glutenfri', 'Ja, den er jevnet med hvetemel', 'Vi sjekker og svarer om fem minutter']
};

// Ærend-skrevne innlegg om butikken. Ett publisert, ett i holdvinduet.
export const aerendPoster = [
  { id: 'ae1', tittel: 'Torgboden på Fisketorget', tekst: 'Ærend skriver: Bergensk fiskesuppe laget fra kraft kokt på skall i seks timer. Åpent til 22.', dato: 'onsdag', status: 'publisert', rekkevidde: 2240 },
  { id: 'ae2', tittel: 'Skreien er tilbake på Torget', tekst: 'Ærend skriver: Torgboden tar imot dagens fangst klokka seks. Filetert før frokost.', dato: 'i dag 12:00', status: 'hold', hold: 'Publiseres 14:00 · du kan skjule det før det går ut', rekkevidde: 0 }
];

export const tider = { standard: { fersk: 12, skall: 12, ferdig: 18, supper: 18, tilbehor: 5 }, laert: 'Fredag kl. 18 bruker dere 14 min', travelt: 5 };

export const innsikt = {
  levertSomLovet: 94, nyeKunder: 23, nyeKunderTilbake: 9, egenKanal: { ordrer: 7, kr: 2380, prov: 6 },
  besteTime: { dag: 'torsdag', time: '17–18', kr: 2410, forrige: 'onsdag 17–18' },
  solgteUt: [{ vare: 'Fiskesuppe', kl: '18:40', dager: 3, av: 5 }, { vare: 'Reker 500 g', kl: '17:10', dager: 2, av: 5 }, { vare: 'Røkelaks 200 g', kl: '16:00', dager: 1, av: 5 }],
  bestselger: { vare: 'Fiskesuppe', porsjoner: 62 },
  ukensMelding: {
    god: 'Fiskesuppen selger ut før 19 på torsdager. Flere porsjoner?',
    flat: 'Uken lå på nivå med forrige. Torsdag 17–18 er fortsatt den beste timen.'
  },
  // 8 uker per rad (illustrative)
  serier: {
    'Solgt denne uken': [26100, 27800, 25900, 29400, 31200, 30100, 33236, 37224],
    'Beste dag': [7100, 7900, 6800, 8200, 9100, 8600, 9200, 9960],
    'Beste time': [1800, 1900, 1750, 2100, 2300, 2200, 2250, 2410],
    'Bestselger': [48, 51, 47, 55, 58, 57, 60, 62],
    'Solgte ut': [1, 2, 1, 2, 3, 2, 2, 3],
    'Innleggene dine ga': [12, 15, 14, 19, 22, 21, 24, 27],
    'Nye kunder': [14, 16, 15, 18, 21, 19, 22, 23],
    'Levert som lovet': [90, 91, 92, 91, 93, 93, 94, 94],
    'Svinn til salg': [149, 298, 149, 298, 447, 298, 298, 298],
    'Premier innløst': [4, 6, 5, 8, 11, 13, 15, 18],
    'Din egen kanal': [1200, 1400, 1300, 1700, 1900, 2000, 2100, 2380]
  }
};

export const varsler = { eskalering: [{ sek: 60, hva: 'Lyden gjentas · ett pulsslag på kortet' }, { sek: 120, hva: 'Push til eier' }, { sek: 240, hva: 'Butikken pauses automatisk' }] };
export const helligdag = { navn: 'Julaften', dato: '24.12', forslag: 'Stengt' };

// Butikk-modus · «Selg mer». Butikkens egne tall: kveldssnitt per ukedag, posehistorikk, prishistorikk (30-dagersregelen) og dagens logg.
// hendelser = det serveren sender etter en handling. I prototypen spilles de av i forkortet tid.
export const selgMer = {
  idag: '2026-09-05', standardFra: '2026-05-01',
  snitt: { dag: 'fredag', uker: 8, kurve: [['16:00', 0], ['17:00', 640], ['17:30', 1180], ['18:00', 1720], ['18:30', 2310], ['19:00', 2890], ['20:00', 3740], ['21:00', 4310], ['22:00', 4620]] },
  apentTil: '22',
  poser: {
    fristKl: '19:00',
    historikk: [
      { dato: 'fre 29.08', antall: 3, pris: 149, vindu: '20:00–21:00', utlagt: '17:35', utsolgt: '18:15' },
      { dato: 'fre 22.08', antall: 3, pris: 149, vindu: '20:00–21:00', utlagt: '17:40', utsolgt: '18:32' },
      { dato: 'fre 15.08', antall: 3, pris: 139, vindu: '20:00–21:00', utlagt: '17:28', utsolgt: '18:51' }
    ],
    vinduer: ['19:00–20:00', '20:00–21:00', '21:00–22:00'],
    kunder: [{ kode: 'P-4729', navn: 'Didrik' }, { kode: 'P-8102', navn: 'Marte' }, { kode: 'P-5521', navn: 'Sofie' }, { kode: 'P-6630', navn: 'Henrik' }, { kode: 'P-7015', navn: 'Ida' }, { kode: 'P-7340', navn: 'Jonas' }]
  },
  toppVarer: [{ id: 'bk3', solgt: 58 }, { id: 'bk1', solgt: 41 }, { id: 'bk2', solgt: 33 }],
  innlegg: {
    forrige: { tittel: 'Dobbel cheese til lunsj', kl: '14:05', ordrer: 3, kr: 597 },
    tekst: {
      bk1: ['Dobbel cheese til kvelds', 'To grillede karbonader, cheddar og sylteagurk. Klar på 12 minutter fra Bryggen.'],
      bk2: ['Crispy chicken til kvelds', 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling, stekt når du bestiller.'],
      bk3: ['Nystekte pommes frites', 'Stor porsjon, saltet og varm i egen pose. Passer til alt på menyen.']
    },
    bilder: ['assets/butikk/bk-whopper.png', 'assets/butikk/bk-banner.png'],
    bildeFor: { bk1: 0, bk2: 1, bk3: 1 },
    utkast: { id: 'u0', kilde: 'auto', tittel: 'Crispy chicken til kvelds', tekst: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling, stekt når du bestiller.', vare: 'bk2', linje: 'Forrige innlegg om Crispy chicken ga 9 bestillinger' },
    utkastBevis: ['«Crispy chicken på fredag», fre 29.08: 9 bestillinger, 2 140 kr', 'Teksten er skrevet fra menyteksten din. Bildet er fra menyen.']
  },
  tilbud: {
    forrige: { vare: 'bk2', rabatt: 20, periode: 'tir 02.09 16–18', solgt: 6, timer: 2 },
    rabatter: [10, 20, 30],
    perioder: [{ id: 'kveld20', navn: 'I kveld til 20:00', til: '20:00', naa: true }, { id: 'kveld22', navn: 'I kveld til 22:00', til: '22:00', naa: true }, { id: 'tir', navn: 'Tirsdag 16–18', til: '18:00', start: 'tirsdag 16:00', naa: false }],
    stille: { navn: 'Tirsdag 16–18', snitt: 410, sammenlign: 1260, sammenlignTx: 'onsdag–fredag', uker: 8, vare: 'bk2', rabatt: 20, periode: 'tir',
      bevis: ['Tirsdag 16–18, snitt av 8 uker: 410 kr', 'Onsdag–fredag 16–18, snitt av 8 uker: 1 260 kr', 'Forrige tilbud, tir 02.09 16–18: 6 solgt'] }
  },
  prisHistorikk: { bk1: [{ fra: '2026-08-18', pris: 149 }, { fra: '2026-06-01', pris: 139 }], bk2: [{ fra: '2026-05-01', pris: 129 }], bk3: [{ fra: '2026-05-01', pris: 59 }] },
  utbetaling: { dato: 'lørdag 06.09', gjelder: 'i dag' },
  // Min Ærend: butikkens profil slik kundene ser den. Publiserte og arkiverte innlegg, med tall fra serveren.
  profil: {
    bio: 'Flammegrillet på Bryggen. Klar på 12 minutter.',
    aerendPoster: [
      { id: 'ae3', tittel: 'Kveldens raskeste burger nær Bryggen', tekst: 'Ærend skriver: Dobbel cheeseburger er klar på 12 minutter i kveld.', dato: 'i dag 16:00', status: 'publisert', rekkevidde: 610 },
      { id: 'ae1', tittel: 'Burger King på Bryggen', tekst: 'Ærend skriver: Flammegrillede burgere rett ved Bryggen. Klar på 12 minutter, åpent til 22.', dato: 'onsdag', status: 'publisert', rekkevidde: 2240 },
      { id: 'ae4', tittel: 'Nytt på menyen: Crispy chicken', tekst: 'Ærend skriver: Sprø kyllingfilet med isbergsalat og majones. 100 % norsk kylling.', dato: 'man 01.09', status: 'publisert', rekkevidde: 1380 },
      { id: 'ae2', tittel: 'Crispy chicken er nytt på Bryggen', tekst: 'Ærend skriver: Sprø kyllingfilet med isbergsalat og majones. 100 % norsk kylling, stekt når du bestiller.', dato: 'i dag 12:00', status: 'hold', hold: 'Publiseres 14:00 · du kan skjule det før det går ut', rekkevidde: 0 }
    ],
    innlegg: [
      { id: 'p1', type: 'bilde', vare: 'bk1', tittel: 'Dobbel cheese til lunsj', tekst: 'To grillede karbonader, cheddar og sylteagurk. Klar på 12 minutter fra Bryggen.', dato: 'i dag 14:05', rekkevidde: 640, ordrer: 3, kr: 597, gj: { status: 'published', reasons: [] } },
      { id: 'p2', type: 'bilde', vare: 'bk2', tittel: 'Crispy chicken på fredag', tekst: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling.', dato: 'fre 29.08', rekkevidde: 1420, ordrer: 9, kr: 2140, gj: { status: 'published', reasons: [] } },
      { id: 'p3', type: 'tilbud', vare: 'bk2', tittel: '20 % på Crispy chicken 16–18', tekst: 'Stille tirsdag, sprø kylling. Gjelder 16–18.', dato: 'tir 02.09', rekkevidde: 980, ordrer: 6, kr: 619, gj: { status: 'published', reasons: [] } },
      { id: 'p4', type: 'bilde', vare: 'bk3', tittel: 'Pommes som de skal være', tekst: 'Nystekte, saltet og varme i egen pose.', dato: 'ons 27.08', rekkevidde: 870, ordrer: 5, kr: 295, gj: { status: 'published', reasons: [] } },
      { id: 'p5', type: 'video', vare: 'bk1', tittel: 'Fra grillen på Bryggen', tekst: 'Slik flammegriller vi karbonadene. Tolv sekunder fra kjøkkenet.', dato: 'lør 23.08', rekkevidde: 2210, ordrer: 12, kr: 1788, gj: { status: 'published', reasons: [] } },
      { id: 'p6', type: 'bilde', vare: 'bk2', tittel: 'Ny kyllingburger', tekst: 'Crispy chicken er på menyen. Prøv den til lunsj.', dato: 'tor 21.08', rekkevidde: 1100, ordrer: 7, kr: 903, gj: { status: 'published', reasons: [] } },
      { id: 'a1', type: 'tilbud', vare: 'bk1', tittel: 'Sommerkveld: 20 % på dobbel cheese', tekst: 'Hele juli, hver kveld etter 19.', dato: 'juli', arkivert: true, arkivertDato: '31.07', rekkevidde: 3120, ordrer: 21, kr: 2504, gj: { status: 'published', reasons: [] } },
      { id: 'a2', type: 'bilde', vare: 'bk3', tittel: 'Pommes til kampen', tekst: 'Stor porsjon, klar til avspark.', dato: 'juni', arkivert: true, arkivertDato: '15.07', rekkevidde: 1890, ordrer: 11, kr: 649, gj: { status: 'published', reasons: [] } },
      { id: 'a3', type: 'bilde', vare: 'bk1', tittel: 'Åpningsuke på Bryggen', tekst: 'Vi har åpnet på Bryggen 7. Velkommen innom, eller bestill hjem.', dato: 'mai', arkivert: true, arkivertDato: '01.06', rekkevidde: 4410, ordrer: 34, kr: 5066, gj: { status: 'published', reasons: [] } }
    ],
    utkast: [
      { id: 'u5', kilde: 'auto', tittel: 'Pommes til alt', tekst: 'Nystekte, saltet og varme i egen pose. Passer til alt på menyen.', vare: 'bk3', linje: 'Pommes er det som selges mest denne uken' }
    ]
  },
  iDag: [
    { kl: '14:05', tx: 'Du publiserte «Dobbel cheese til lunsj»', type: 'handling' },
    { kl: '15:20', tx: '«Dobbel cheese til lunsj» ga 3 bestillinger · 597 kr', type: 'resultat' }
  ],
  hendelser: {
    pose: { forsteMs: 7000, mellomMs: 7500, minutter: [11, 24, 46, 58, 71, 85] },
    innlegg: [{ ms: 4500, min: 1, status: 'publisert' }, { ms: 12000, min: 14, ordrer: 2, kr: 412 }, { ms: 21000, min: 31, ordrer: 4, kr: 1180 }],
    tilbud: [{ ms: 8000, min: 9, solgt: 2 }, { ms: 16000, min: 21, solgt: 4 }, { ms: 25000, min: 38, solgt: 6 }]
  }
};
