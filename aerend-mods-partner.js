// Generert av _tmp/mods-partner-bygg.js: innebygde moduler for frittstående utgave (import() fungerer ikke i én fil). Kilde: partner-seed.js, aerend-ordre.js, geo-mock.js, support-mock.js, samtale-mock.js

window.__AE_MOD = window.__AE_MOD || {};

window.__AE_MOD['./partner-seed.js'] = (() => {
// Ærend Partner — seed data. One truth for every screen. Illustrative numbers are marked in the handoff notes.
const NOW = { dato: 'fredag 05.09', klokke: '17:30', min: 17 * 60 + 30 };

const butikk = {
  navn: 'Torgboden', adresse: 'Fisketorget 3, Bergenhus', bergensk: true, kategori: 'Mat & fisk', seksjon: 'Restaurant',
  tider: { 'Man–lør': '10–22', 'Søndag': '12–20' }, kapasitet: 8, autodrift: 'Auto', hylleplass: true, sprak: 'nb', aerendSkriver: true, aerendFrekvens: 'normal',
  orgnr: '918 234 555', telefon: '+47 55 12 34 56', epost: 'post@torgboden.no', konto: '•• 2210', bank: 'Sparebanken Vest'
};

const enheter = [
  { id: 'kasse', navn: 'Kasse', type: 'Eierens telefon', batteri: 64, lyd: true, puls: 4, rolle: 'Kasse' },
  { id: 'kjokken', navn: 'Kjøkken', type: 'iPad', batteri: 91, lyd: true, puls: 7, rolle: 'Kjøkken' },
  { id: 'henting', navn: 'Henting', type: 'iPad', batteri: 12, lyd: true, puls: 2, rolle: 'Henting' }
];

const ansatte = [
  { navn: 'Mikael Berg', rolle: 'owner', tekst: 'Full tilgang' },
  { navn: 'Sander Lie', rolle: 'drift_menu', tekst: 'Drift og meny' },
  { navn: 'Nora Vik', rolle: 'drift', tekst: 'Kun drift' },
  { navn: 'Kamil Nowak', rolle: 'drift', tekst: 'Kun drift', sprak: 'pl' }
];

// Kjøkkenskjermen på polsk. Tall, koder og statusord (Ny, Tilberedes, Klar) står alltid på norsk.
const kjokkenPl = { hode: 'KUCHNIA', solgt: 'Sprzedane dziś', sett: '✓ widziane', kundeSer: 'Klient widzi:', tom: 'Nic do przygotowania',
  ordre: ' zamówienie', ordrer: ' zamówienia', om: 'za ', min: ' min',
  allergiKvittert: 'Alergia w notatce: potwierdzona', allergiIkke: 'Alergia w notatce: niepotwierdzona — dotknij karty',
  allergener: 'Alergeny w zamówieniu: ', ingenAllergener: 'Brak zgłoszonych alergenów' };

const kategorier = [
  { id: 'fersk', navn: 'Fersk fisk', prep: 12 }, { id: 'skall', navn: 'Skalldyr', prep: 12 },
  { id: 'ferdig', navn: 'Ferdigretter', prep: 18 }, { id: 'supper', navn: 'Supper', prep: 18 }, { id: 'tilbehor', navn: 'Tilbehør', prep: 5 }
];

// beskrivelse '' = mangler (6), bilde false = mangler (3), utsolgt med igjenTid, allergener satt på 2
const varer = [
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

const bud = {
  leah: { navn: 'Leah', eta: 0, tekst: 'Leah · ved butikken' },
  noor: { navn: 'Noor', eta: 4, tekst: 'Noor · 4 min unna' },
  ola: { navn: 'Ola', eta: null }, siri: { navn: 'Siri', eta: null }, amir: { navn: 'Amir', eta: null }
};

// stadium: ny | prep | klar | hentet | levert | avvist
// type: LEV (bud), HENT (kunden henter selv). plassert = klokkeslett i minutter. sett = sett av en enhet.
const L = (id, n) => ({ id, n });
const ordrer = [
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

const sum = (o) => o.linjer.reduce((s, l) => s + (varer.find(v => v.id === l.id) || { pris: 0 }).pris * l.n, 0);

const feed = {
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

const kampanje = {
  observasjon: 'Tirsdager er stille 16–18',
  forslag: '15 % på Fiskesuppe', rabatt: 15, vare: 'v12', fra: 16, til: 18,
  forventetOrdrer: 12, forventetKr: 1790, sikkerhet: 'middels sikkert',
  grunnlag: 'Basert på 8 tirsdager og 62 porsjoner fiskesuppe i uka',
  resultat: { faktisk: 9, forventet: 12, kr: 1340, uke: 'uke 35' }
};

// Oppgjør: 7 dager. brutto = ordreverdi, provisjon 14 %, kortgebyr 1,55 %. I dag = leverte ordrer i seed.
const rad = (dag, dato, brutto, n, venter) => { const prov = Math.round(brutto * 0.14), gebyr = Math.round(brutto * 0.0155); return { dag, dato, brutto, n, prov, gebyr, netto: brutto - prov - gebyr, venter: !!venter }; };
const oppgjorDager = [
  rad('lørdag', '30.08', 7240, 11), rad('søndag', '31.08', 4130, 7), rad('mandag', '01.09', 5620, 9),
  rad('tirsdag', '02.09', 3480, 6), rad('onsdag', '03.09', 6190, 10), rad('torsdag', '04.09', 9960, 14)
];
const oppgjorIdag = () => { const lev = ordrer.filter(o => o.stadium === 'levert'); return rad('fredag', '05.09', lev.reduce((s, o) => s + sum(o), 0), lev.length, true); };
const oppgjor = { forrigeMndSammeDato: 23080, eksport: ['Fiken', 'Tripletex', 'PowerOffice'], forrigeUkeBrutto: 33236 };

const poser = {
  konfig: { antall: 3, pris: 149, verdiMinst: 300, vindu: '20:00–21:00', ekskluder: [] },
  solgt: 2, reservasjoner: [{ kode: 'P-4729', navn: 'Didrik', status: 'Reservert' }, { kode: 'P-8102', navn: 'Marte', status: 'Reservert' }]
};

// Poeng (Points spec v2.1 §10). Kostnad = innløsninger × varekost. Provisjon tas ikke av premier.
const premier = {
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

const kundeSporsmal = {
  kode: 'Æ-40C', navn: 'Vera', kl: '17:26', tx: 'Er fiskesuppen jevnet med hvetemel?',
  hurtigsvar: ['Nei, suppen er glutenfri', 'Ja, den er jevnet med hvetemel', 'Vi sjekker og svarer om fem minutter']
};

// Ærend-skrevne innlegg om butikken. Ett publisert, ett i holdvinduet.
const aerendPoster = [
  { id: 'ae1', tittel: 'Torgboden på Fisketorget', tekst: 'Ærend skriver: Bergensk fiskesuppe laget fra kraft kokt på skall i seks timer. Åpent til 22.', dato: 'onsdag', status: 'publisert', rekkevidde: 2240 },
  { id: 'ae2', tittel: 'Skreien er tilbake på Torget', tekst: 'Ærend skriver: Torgboden tar imot dagens fangst klokka seks. Filetert før frokost.', dato: 'i dag 12:00', status: 'hold', hold: 'Publiseres 14:00 · du kan skjule det før det går ut', rekkevidde: 0 }
];

const tider = { standard: { fersk: 12, skall: 12, ferdig: 18, supper: 18, tilbehor: 5 }, laert: 'Fredag kl. 18 bruker dere 14 min', travelt: 5 };

const innsikt = {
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

const varsler = { eskalering: [{ sek: 60, hva: 'Lyden gjentas · ett pulsslag på kortet' }, { sek: 120, hva: 'Push til eier' }, { sek: 240, hva: 'Butikken pauses automatisk' }] };
const helligdag = { navn: 'Julaften', dato: '24.12', forslag: 'Stengt' };

// Butikk-modus · «Selg mer». Butikkens egne tall: kveldssnitt per ukedag, posehistorikk, prishistorikk (30-dagersregelen) og dagens logg.
// hendelser = det serveren sender etter en handling. I prototypen spilles de av i forkortet tid.
const selgMer = {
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

return { NOW, butikk, enheter, ansatte, kjokkenPl, kategorier, varer, bud, ordrer, sum, feed, kampanje, oppgjorDager, oppgjorIdag, oppgjor, poser, premier, kundeSporsmal, aerendPoster, tider, innsikt, varsler, helligdag, selgMer };
})();

window.__AE_MOD['./aerend-ordre.js'] = (() => {
// Ærend — felles mock-ordre. Én autoritativ kilde for Ærend Kunde Bergen, Ærend Bud og Ærend Partner.
// Verdiene speiler det kunden ser i «Ærend Kunde Bergen» (kasse → sporing → levert). All tid er Europe/Oslo.
// Ærend Bud leser herfra og «regner aldri selv»: status settes bare via server() under.

const ORDRE = {
  id: 'Æ-42K',
  opprettet: '2026-09-17T17:42:00+02:00',
  tidssone: 'Europe/Oslo',
  butikk: { navn: 'Burger King', adresse: 'Bryggen 7', postnr: '5003', sted: 'Bergen', strok: 'Bryggen', bydel: 'Bergenhus', telefon: null },
  kunde: {
    fornavn: 'Didrik',
    adresseLabel: 'Hjem',
    gate: 'Nygårdsgaten 5',
    etasje: '3. etasje',
    postnr: '5015', sted: 'Bergen',
    strok: 'Møhlenpris', bydel: 'Bergenhus',
    // Slik kunden skrev den i kassen (label · gate, etasje)
    adresseVis: 'Hjem · Nygårdsgaten 5, 3. etasje',
    dornotat: 'Ring på hos Didrik',
    telefon: null // Ikke samlet inn i Ærend Kunde Bergen · se Gaps
  },
  leveringsmodus: 'levering', // 'henting' er utenfor budets scope
  delivery_actor: 'aerend_courier', // 'aerend_courier' | 'partner' · settes ved aksept
  linjer: [
    { id: 'l1', navn: 'Dobbel cheeseburger', antall: 1, pris: 149, tilvalg: [['Stor', 29], ['Sprøstekt bacon', 25], ['Litt chili', 0]], sum: 203 },
    { id: 'l2', navn: 'Crispy chicken', antall: 1, pris: 129, tilvalg: [['Standard', 0], ['Uten løk', 0]], sum: 129 },
    { id: 'l3', navn: 'Pommes frites, stor', antall: 1, pris: 59, tilvalg: [], sum: 59 }
  ],
  priser: { varer: 391, levering: 0, leveringRegel: 'Gratis over 300 kr', tips: 0, total: 391 },
  betaling: { metode: 'Vipps', referanse: 'Vipps · 412 34 567', status: 'betalt', budVis: 'Betalt i appen' },
  tid: { bestilt: '17:42', klarKl: '18:05', vindu: '18:12–18:22', levertKl: '18:11' },
  leveringskode: { type: 'pin', pin: '4831', kundeTekst: 'Vis denne til budet' },
  bud: { navn: 'Kari', kjoretoy: 'el-sykkel' },
  // Plassholder fra konfig — budlønnsmodellen er ikke endelig.
  opptjening: { grunn: 78, avstand: 28, stabling: 0, venting: 0, vaer: 12, kilde: 'config.courier_pay.placeholder' },
  avstand: { tilButikkKm: 1.2, turKm: 3.4 }
};
// Egen-levert ordre (delivery_actor = partner). Budet ser den aldri.
const ORDRE_EGEN = { id: 'Æ-46P', delivery_actor: 'partner', butikk: ORDRE.butikk, kunde: { fornavn: 'Live', adresseVis: 'Hjem · Strømgaten 12, 2. etasje', dornotat: 'Porten er åpen til 21', telefon: null }, linjer: [{ id: 'l1', navn: 'Crispy chicken', antall: 2, pris: 129, tilvalg: [['Standard', 0]], sum: 258 }], priser: { varer: 258, levering: 29, leveringRegel: 'Under 300 kr', tips: 0, total: 287 }, betaling: { metode: 'Vipps', status: 'betalt', budVis: 'Betalt i appen' }, tid: { bestilt: '17:48', klarKl: '18:05', vindu: '18:15–18:35' }, leveringskode: { type: 'pin', pin: '2264', kundeTekst: 'Vis denne til sjåføren' } };
// Konfig for egen levering (plassholdere). Serveren eier modus og logg.
const LEVERING = {
  gebyrKr: 29, estimatStandardMin: 20, radiusStandard: 'Samme som Ærend', paaminnelseMin: 8,
  modus: (s) => !s.can_self_deliver ? 'courier_only' : (s.suggest_self_delivery && s.suggest_courier ? 'per_order' : (s.suggest_self_delivery ? 'self_only' : 'courier_only')),
  modusTekst: { per_order: 'Dere velger per ordre', self_only: 'Dere leverer selv', courier_only: 'Ærend-bud leverer' },
  aktorTekst: { aerend_courier: 'Ærend-bud', partner: 'Vi leverer' },
  statuserPartner: ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_out_for_delivery', 'order_status_delivered'],
  avvik: { DELIVERY_MODE_REQUIRED: 'Minst én leveringsmåte må være på', COURIER_ALREADY_ACCEPTED: 'Et bud har allerede tatt ordren', DELIVERY_REASON_REQUIRED: 'Levert uten kode krever årsak' },
  arb: { delivery_actor_courier: 'Ærend-bud', delivery_actor_partner: 'Vi leverer', delivery_choose_self: 'Vi leverer selv', delivery_choose_courier: 'Send til Ærend-bud', delivery_on_the_way: 'På vei', delivery_delivered: 'Levert', delivery_delivered_no_code: 'Levert uten kode', delivery_switch_to_courier: 'Bytt til Ærend-bud', delivery_switch_to_self: 'Bytt til egen levering', delivery_reminder: 'Husk å markere på vei', settlement_delivery_income: 'Leveringsinntekt · Du beholder', customer_delivered_by: 'Leveres av' }
};
const sumOpptjening = o => o.grunn + o.avstand + o.stabling + o.venting + o.vaer;

// Felles ordrelivssyklus. Nøkkel = ARB-nøkkel. Visningstekst er bokmål.
const STATUSER = [
  { n: 1, key: 'order_status_received',          nb: 'Bestilling mottatt',     utloser: 'Kunden betaler',              bud: 'Ingenting ennå',                 kunde: 'Bekreftet',        kundeLinje: 'Bekreftelse med ordrenummer Æ-42K',                     partner: 'Ny ordre',     kl: '17:42' },
  { n: 2, key: 'order_status_preparing',         nb: 'Tilberedes',             utloser: 'Butikken aksepterer',         bud: 'Ordretilbud sendes til pool',    kunde: 'Tilberedes',       kundeLinje: 'Kokken hos Burger King leser den nå.',                 partner: 'Tilbereder',   kl: '17:44' },
  { n: 2.5, key: 'order_status_ready',              nb: 'Klar til henting',       utloser: 'Butikken markerer klar',       bud: 'Skjerm B viser «klar»',          kunde: 'Tilberedes',       kundeLinje: 'Klar · budet er på vei',                                 partner: 'Venter på bud', kl: '18:03' },
  { n: 3, key: 'order_status_courier_to_store',  nb: 'Bud på vei til butikk',  utloser: 'Budet aksepterer',            bud: 'Aktiv ordre, navigasjon',        kunde: 'Tilberedes',       kundeLinje: 'Budet er på vei til Burger King',                      partner: 'Bud tildelt',  kl: '17:52' },
  { n: 4, key: 'order_status_courier_at_store',  nb: 'Budet henter',           utloser: 'Budet ankommer',              bud: 'Hentesjekkliste',                kunde: 'Tilberedes',       kundeLinje: 'Budet henter bestillingen',                            partner: 'Bud er her',   kl: '18:01' },
  { n: 5, key: 'order_status_out_for_delivery',  nb: 'På vei til deg',         utloser: 'Budet bekrefter henting',     bud: 'Navigasjon til kunde',           kunde: 'På vei',           kundeLinje: 'På vei til deg · kommer 18:12–18:22',                   partner: 'Hentet',       kl: '18:05' },
  { n: 6, key: 'order_status_courier_arrived',   nb: 'Budet er fremme',        utloser: 'Budet ankommer adressen',     bud: 'Overlevering',                   kunde: 'På vei',           kundeLinje: 'Budet er fremme · vis koden 4831',                     partner: '–',            kl: '18:10' },
  { n: 7, key: 'order_status_delivered',         nb: 'Levert',                 utloser: 'Budet bekrefter levering',    bud: 'Opptjening',                     kunde: 'Levert',           kundeLinje: 'Levert · to minutter før tiden',                       partner: 'Fullført',     kl: '18:11' }
];
const statusVed = key => STATUSER.find(s => s.key === key);

// Butikkens kolonne fullt ut (Ærend Partner), inkl. statuser butikken utløser.
const PARTNER_KOLONNE = {
  order_status_received: 'Ny ordre: aksepter/avslå + estimert klargjøringstid',
  order_status_preparing: 'Aktiv ordre',
  order_status_ready: 'Venter på bud',
  order_status_courier_to_store: 'Bud tildelt · på vei',
  order_status_courier_at_store: '«Bud er her» + overlevering mot ordrenummer',
  order_status_out_for_delivery: 'Fullført for butikken',
  order_status_courier_arrived: '–',
  order_status_delivered: 'Fullført',
  order_status_picked_up: 'Hentet av kunden (Hent selv)',
  order_status_rejected: 'Avslått · kunden får beskjed',
  order_cancelled: 'Kansellert av kunden',
  courier_search: 'Finner bud · Ærend AI kontakter bud'
};

// «Hent selv»-gren: kunden henter, budet er aldri involvert. Kunden ser samme fire trinn.
const HENT_SELV = ['order_status_received', 'order_status_preparing', 'order_status_ready', 'order_status_picked_up'];
// Forundringspose-gren: aldri bud.
const POSE_GREN = ['bag_created', 'bag_purchased', 'bag_pickup_window', 'bag_picked_up'];

// Felles mock-katalog (butikkens varer i Æ-42K). Tilvalg: [navn, pris].
const KATALOG = [
  { id: 'bk1', kat: 'burger', navn: 'Dobbel cheeseburger', pris: 149, beskrivelse: 'To grillede karbonader, cheddar, sylteagurk og dressing.', allergener: ['gluten', 'melk', 'sennep'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk2', kat: 'burger', navn: 'Crispy chicken', pris: 129, beskrivelse: 'Sprø kyllingfilet, isbergsalat og majones. 100 % norsk kylling.', allergener: ['gluten', 'egg'], tilvalg: { storrelse: [['Liten', -20], ['Standard', 0], ['Stor', 29]], ekstra: [['Ekstra cheddar', 15], ['Sprøstekt bacon', 25], ['Uten løk', 0]], styrke: ['Ingen chili', 'Litt chili', 'Ordentlig hot'] } },
  { id: 'bk3', kat: 'tilbehor', navn: 'Pommes frites, stor', pris: 59, beskrivelse: 'Nystekt og saltet. Kommer varm i egen pose.', allergener: [], tilvalg: {} }
];
// Kobling ordrelinje → katalog-id
const LINJE_KATALOG = { l1: 'bk1', l2: 'bk2', l3: 'bk3' };

// Kommunikasjonsmatrise: hver hendelse finnes i minst to apper. Kanal: status (in-app status), varsel (in-app push).
const HENDELSER = [
  { id: 'order_created',           utloser: 'Kunde',   partner: 'Ny ordre · lyd på alle enheter',                  kunde: 'Bekreftet · Æ-42K',                         bud: '–',                                       kanal: 'status + varsel (partner)' },
  { id: 'order_accepted',          utloser: 'Butikk',  partner: 'Aktiv ordre · klargjøringstid satt',             kunde: 'Tilberedes · estimat',                      bud: 'Tilbud i pool',                           kanal: 'status' },
  { id: 'order_rejected',          utloser: 'Butikk',  partner: 'Avslått · årsak · «Kunden får beskjed»',          kunde: 'Avslått · refunderes',                      bud: 'Tilbud trekkes',                          kanal: 'status + varsel (kunde)' },
  { id: 'order_ready',             utloser: 'Butikk',  partner: 'Klar · venter på bud',                            kunde: 'Klar · budet er på vei',                    bud: 'Skjerm B: «klar»',                        kanal: 'status' },
  { id: 'courier_assigned',        utloser: 'Bud',     partner: 'Bud tildelt · ETA',                               kunde: 'Budet er på vei til butikken',              bud: 'Aktiv ordre',                             kanal: 'status' },
  { id: 'courier_at_store',        utloser: 'Bud',     partner: '«Bud er her» · overlevering',                     kunde: 'Budet henter bestillingen',                 bud: 'Hentesjekkliste',                         kanal: 'status + varsel (partner)' },
  { id: 'picked_up',               utloser: 'Bud',     partner: 'Fullført for butikken',                           kunde: 'På vei til deg · levende estimat',          bud: 'Navigasjon til kunde',                    kanal: 'status' },
  { id: 'delivered',               utloser: 'Bud',     partner: 'Fullført · oppgjør foreslått',                    kunde: 'Levert',                                    bud: 'Opptjening',                              kanal: 'status + varsel (kunde)' },
  { id: 'store_delayed',           utloser: 'Butikk',  partner: 'Ny klargjøringstid',                              kunde: 'Nytt estimat',                              bud: 'Nytt hentetidspunkt · ventetillegg',      kanal: 'status + varsel (kunde, bud)' },
  { id: 'item_out_of_stock',       utloser: 'Butikk',  partner: 'Vare meldt utsolgt',                              kunde: 'Vare mangler (håndtering → Gaps)',          bud: 'Sjekkliste oppdatert',                    kanal: 'status + varsel (kunde)' },
  { id: 'cancelled_before_pickup', utloser: 'Kunde',   partner: 'Kansellert · 422 ved aksept',                     kunde: 'Kansellert · refunderes',                   bud: 'Ordren fjernes (422)',                    kanal: 'status + varsel (partner, bud)' },
  { id: 'courier_aborted',         utloser: 'Bud',     partner: 'Bud avbrøt · finner nytt bud',                    kunde: 'Finner nytt bud',                           bud: 'Tilbake til pool',                        kanal: 'status' }
];

// Agentmatrise: foreslå-for-godkjenning. Ingen agent endrer ordrestatus eller flytter penger.
const AGENTER = [
  { id: 'product_onboarding', navn: 'Produktonboarding',        hvor: 'Ærend Partner · Produkter · «AI-assistert import»',               foreslaar: 'Utkast til produkter fra Kassal.app (EAN) eller fritekst: navn, beskrivelse, kategori, bilde, prisforslag', godkjenner: 'Butikken, produkt for produkt',            aldri: 'Publiserer ingenting selv; utkast er aldri live' },
  { id: 'payout_sorting',     navn: 'Betalingssortering',          hvor: 'Ærend Partner · Oppgjør, og Ærends panel',                          foreslaar: 'Foreslåtte oppgjør til butikk og bud, periodisert',                                                          godkjenner: 'Ærend-teamet i panelet; butikken ser status', aldri: 'Utbetaler aldri; flytter aldri penger' },
  { id: 'ask_aerend_ai',      navn: 'Spør Ærend AI',               hvor: 'Ærend Kunde Bergen',                                               foreslaar: 'Finner produkter, butikker og feedinnlegg for kunden',                                                        godkjenner: 'Kunden, ved å bestille selv',           aldri: 'Legger aldri inn ordre på egen hånd' }
];

// Budets handlinger → neste status. Alt annet er 422.
const OVERGANGER = {
  store_accept:              { fra: ['order_status_received'],            til: 'order_status_preparing' },
  store_reject:              { fra: ['order_status_received'],            til: 'order_status_rejected' },
  store_mark_ready:          { fra: ['order_status_preparing', 'order_status_courier_to_store', 'order_status_courier_at_store'], til: 'order_status_ready', idempotentFra: ['order_status_ready'] },
  store_handover_courier:    { fra: ['order_status_courier_at_store', 'order_status_ready'], til: 'order_status_out_for_delivery' },
  store_handover_customer:   { fra: ['order_status_ready'],               til: 'order_status_picked_up' },
  courier_accept:            { fra: ['order_status_preparing', 'order_status_ready'], til: 'order_status_courier_to_store' },
  courier_arrived_store:     { fra: ['order_status_courier_to_store', 'order_status_ready'], til: 'order_status_courier_at_store' },
  courier_confirm_pickup:    { fra: ['order_status_courier_at_store', 'order_status_ready'], til: 'order_status_out_for_delivery' },
  courier_arrived_customer:  { fra: ['order_status_out_for_delivery'],    til: 'order_status_courier_arrived' },
  courier_confirm_delivery:  { fra: ['order_status_courier_arrived'],     til: 'order_status_delivered' }
};

// Forretningskoder (HTTP 422). Hver har en egen skjermtilstand i Ærend Bud og en speiling hos kunden.
const AVVIK = {
  ORDER_ALREADY_CANCELLED:        { http: 422, budTittel: 'Ordren er kansellert', budTekst: 'Kunden avbestilte før du aksepterte. Ingenting å gjøre — kunden er refundert av Ærend.', budCta: 'Lukk', kunde: 'Kansellert', kundeLinje: 'Bestillingen er avbestilt. Beløpet refunderes til Vipps.', partner: 'Kansellert' },
  ITEM_OUT_OF_STOCK:              { http: 422, budTittel: 'Vare utsolgt etter betaling', budTekst: 'Meld hvilken vare. Saken går til Ærend, som svarer kunden og ordner refusjon eller erstatning. Du trenger ikke gjøre mer.', budCta: 'Send til Ærend', kunde: 'Tilberedes', kundeLinje: 'Vi ser på det · svar innen 30 min', partner: 'Ærend håndterer kunden' },
  OFFER_ALREADY_TAKEN:            { http: 422, budTittel: 'Tilbudet er tatt', budTekst: 'Et annet bud tok dette et sekund før deg. Påvirker ikke tilbudene dine.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: null, partner: 'Bud tildelt (annet bud)' },
  ORDER_CANCELLED_BY_CUSTOMER:    { http: 422, budTittel: 'Kunden avbestilte', budTekst: 'Ordren ble kansellert før henting. Den fjernes fra listen din — du får betalt for kjørt distanse.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: 'Kansellert', kundeLinje: 'Bestillingen er avbestilt. Beløpet refunderes til Vipps.', partner: 'Kansellert' },
  STORE_DELAYED:                  { http: 200, budTittel: 'Butikken er forsinket', budTekst: 'Burger King melder 6 minutter ekstra. Ventetillegg fra 3 min.', budCta: 'OK', kunde: 'Tilberedes', kundeLinje: 'Litt forsinket · nytt estimat 18:18–18:28', partner: 'Forsinket' },
  CUSTOMER_UNREACHABLE:           { http: 422, budTittel: 'Kunden svarer ikke', budTekst: 'Ærend Kunde Bergen samler ikke inn telefonnummer. Kontakt går via relé i appen.', budCta: 'Send melding via appen', kunde: 'På vei', kundeLinje: 'Budet er fremme og prøver å nå deg', partner: '–' },
  ITEM_MISSING_AT_PICKUP:         { http: 422, budTittel: 'Vare mangler i posen', budTekst: 'Meld hvilken vare som mangler. Ærend tar saken og svarer kunden. Ingenting trekkes fra deg.', budCta: 'Meld til Ærend', kunde: 'Tilberedes', kundeLinje: 'Vi ser på det · svar innen 30 min', partner: 'Vare mangler' },
  COURIER_ABORTED_BEFORE_PICKUP:  { http: 422, budTittel: 'Du avbrøt oppdraget', budTekst: 'Ordren går tilbake til poolen. Avbrudd før henting teller ikke mot deg første gang denne uken.', budCta: 'Tilbake til tilgjengelige oppdrag', kunde: 'Tilberedes', kundeLinje: 'Finner nytt bud', partner: 'Bud tildelt (venter)' }
};

// Simulert server. Tilstanden lever her, ikke i klienten. Klienten sender handling og viser svaret.
let _status = 'order_status_preparing';
let _tvang = null; // demo: neste handling skal feile med denne koden
let _sok = false;   // «Finner bud»
let _logg = [];
const logg = (hva) => { _logg = _logg.concat([{ kl: new Date().toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Oslo' }), hva }]); };
const server = {
  status: () => _status,
  finnerBud: () => _sok,
  logg: () => _logg,
  reset: (til = 'order_status_preparing') => { _status = til; _tvang = null; _sok = false; _logg = []; return _status; },
  tving: (kode) => { _tvang = kode; },
  handle(handling) {
    if (_tvang) { const k = _tvang; _tvang = null; if (k === 'ORDER_CANCELLED_BY_CUSTOMER' || k === 'ORDER_ALREADY_CANCELLED') _status = 'order_cancelled'; logg(handling + ' → 422 ' + k); return { ok: false, http: 422, kode: k, status: _status }; }
    if (_status === 'order_cancelled') { logg(handling + ' → 422 ORDER_ALREADY_CANCELLED'); return { ok: false, http: 422, kode: 'ORDER_ALREADY_CANCELLED', status: _status }; }
    const o = OVERGANGER[handling];
    if (!o) return { ok: false, http: 422, kode: 'UNKNOWN_ACTION', status: _status };
    if (o.idempotentFra && o.idempotentFra.indexOf(_status) > -1) { logg(handling + ' → 200 (idempotent)'); return { ok: true, http: 200, idempotent: true, status: _status }; }
    if (o.fra.indexOf(_status) < 0) { logg(handling + ' → 422 INVALID_TRANSITION'); return { ok: false, http: 422, kode: 'INVALID_TRANSITION', status: _status }; }
    _status = o.til; if (handling === 'courier_accept') _sok = false;
    logg(handling + ' → ' + _status);
    return { ok: true, http: 200, status: _status };
  },
  hendelse(kode) { // hendelser fra butikk/kunde/system (push), ikke handlinger
    if (kode === 'ORDER_CANCELLED_BY_CUSTOMER') _status = 'order_cancelled';
    if (kode === 'COURIER_ABORTED_BEFORE_PICKUP') { _status = 'order_status_ready'; _sok = true; }
    if (kode === 'COURIER_FOUND') _sok = false;
    logg('hendelse ' + kode + ' → ' + _status);
    return { ok: true, kode, status: _status };
  }
};


// Motivasjonslag i Ærend Bud · konfig (plassholdere). Serveren eier opptjening, fremdrift, merker og nivå — klienten viser bare.
const MOTIVASJON = {
  regntillegg: { aktiv: true, kr: 12, til: '20:00', regel: 'Når Meteorologisk institutt melder > 0,5 mm/t i Bergen sentrum', kilde: 'config.courier_pay.rain_supplement' },
  typiskSpenn: { dag: 'fredag', omrade: 'Bergenhus og Årstad', fra: 900, til: 1300, kilde: 'median p25–p75 siste 8 fredagsvakter · config.courier_insights.typical_range' },
  utfordringer: [{ id: 'fre-16-20', tittel: 'Fredag 16–20', turer: 6, kr: 100, start: '16:00', slutt: '20:00', budsjett: 20000, kilde: 'config.courier_challenges' }],
  aktiveDager: { standardMaal: 3, valg: [2, 3, 4, 5, 6], ukerPaRadKrav: 3 },
  nivaer: [
    { navn: 'Nytt bud', fra: 0, fordeler: ['Ærend-jakke og lue'] },
    { navn: 'Kjent bud', fra: 100, fordeler: ['Oppgradert regnjakke', 'Budrabatt 10 % hos Ærend-partnere'] },
    { navn: 'Erfarent bud', fra: 250, fordeler: ['Varmeposer uten depositum', 'Budrabatt 15 % hos Ærend-partnere', 'Prioritert support'] },
    { navn: 'Byens bud', fra: 500, fordeler: ['Sykkelservice to ganger i året', 'Budrabatt 20 % hos Ærend-partnere'] }
  ],
  merker: [
    { id: 'lev100', navn: '100 leveringer', krav: '100 leveringer', krav_n: 100 },
    { id: 'lev250', navn: '250 leveringer', krav: '250 leveringer', krav_n: 250 },
    { id: 'lev500', navn: '500 leveringer', krav: '500 leveringer', krav_n: 500 },
    { id: 'regn', navn: 'Regnbud', krav: '50 turer i regn', laast: true },
    { id: 'bakke', navn: 'Bakkebud', krav: '25 turer opp mot Fløyen-siden', laast: false },
    { id: 'fredag', navn: 'Første fredag', krav: 'Én fredagsvakt', laast: true }
  ],
  utbetalNaa: { gebyr: 5, minimum: 100, aapent: '06:00–23:00', kilde: 'config.courier_payout.instant' },
  takk: { 'Æ-35V': 'Takk! Kom tidlig selv i regnet.', 'Æ-34T': 'Så hyggelig bud. Tusen takk!', 'Æ-42K': 'Takk for at du ringte på hos Didrik.' },
  ros: [
    { dato: '5. sep', tx: 'Kom tidlig selv i regnet. Maten var fortsatt varm.' },
    { dato: '3. sep', tx: 'Veldig hyggelig og ringte på som vi ba om.' },
    { dato: '28. aug', tx: 'Fant fram selv om porten var vanskelig. Takk!' }
  ],
  byFremdrift: { uke: 1235, tekst: 'Bergens bud denne uken' },
  tipsVedLevering: { 'Æ-42K': 20 },
  aktiveDagerUke: { dager: [true, false, true, true, true, true, false], ukerPaRad: 4 },
  vaktKm: 38
};

return { ORDRE, ORDRE_EGEN, LEVERING, sumOpptjening, STATUSER, statusVed, PARTNER_KOLONNE, HENT_SELV, POSE_GREN, KATALOG, LINJE_KATALOG, HENDELSER, AGENTER, AVVIK, server, MOTIVASJON };
})();

window.__AE_MOD['./geo-mock.js'] = (() => {
// Ærend — felles geo-mock for appene (speiler panelets «Områder»-modul, admin/geo-data.jsx).
// Appene leser bare: placement_state, zone_id, courier_zone_eligibility og coverage. De regner aldri ut sone selv.
const ZONES = {
  bergenhus: { id: 'bergenhus', navn: 'Bergenhus', status: 'active', hours: '08–23', fee: 29, naboer: ['arstad', 'laksevag'], butikker: 6 },
  arstad: { id: 'arstad', navn: 'Årstad', status: 'active', hours: '09–22', fee: 29, naboer: ['bergenhus', 'fana'], butikker: 3 },
  fana: { id: 'fana', navn: 'Fana', status: 'active', hours: '10–21', fee: 39, naboer: ['arstad'], butikker: 2 },
  laksevag: { id: 'laksevag', navn: 'Laksevåg', status: 'draft', hours: '10–22', fee: 39, naboer: ['bergenhus'], butikker: 0 },
};
const zone = (id) => ZONES[id] || null;

// store_location (partner-appen) — nøkkel = org.nr uten mellomrom, som i Partner-onboardingen
const STORE_PLACEMENT = {
  '918234551': { placement_state: 'placed', zone_id: 'bergenhus', pin: 'Bryggen 15', cell: '-3,-3', confidence: 0.99, kandidater: null },
  '918234578': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg', pin: 'Damsgårdsveien 40', cell: '-8,8', confidence: 0.96, kandidater: null },
  '915887226': { placement_state: 'needs_review', zone_id: null, pin: null, cell: null, confidence: 0.61, kandidater: [['Torgallmenningen 8, gateplan', 'Inngang fra Torgallmenningen', '0,-1'], ['Torgallmenningen 8, 2. etasje', 'Kontor · ikke utsalg', '-1,0']] },
  '927003158': { placement_state: 'outside_region', zone_id: null, by: 'Stavanger', pin: 'Kirkegata 2', cell: null, confidence: 0.98, kandidater: null },
};
const placement = (orgnr) => STORE_PLACEMENT[(orgnr || '').replace(/\s/g, '')] || null;
// Server løser pin → sone. Mock: gateplan-kandidat i Bergenhus, ellers venter.
const resolvePin = (cell) => ({ '0,-1': { placement_state: 'placed', zone_id: 'bergenhus' }, '-1,0': { placement_state: 'placed', zone_id: 'bergenhus' }, '-3,-3': { placement_state: 'placed', zone_id: 'bergenhus' }, '-8,8': { placement_state: 'waiting_zone', zone_id: null, omraade: 'Laksevåg' } }[cell] || { placement_state: 'placed', zone_id: 'bergenhus' });

// courier_zone_eligibility (bud-appen)
const COURIER = {
  'K-101': { homeZone: 'bergenhus', eligible: [['bergenhus', 'home', null], ['arstad', 'adjacent', null], ['fana', 'auto_extended', '12.09']], optOut: [] },
};
const KILDE = { home: 'hjemme', adjacent: 'nabo', auto_extended: 'utvidet', approved: 'godkjent av Ærend' };
// Hjemmeområde fra adresse/kart-trykk (server). Mock: alt i sentrum → Bergenhus.
const resolveHome = (tekst) => { const t = (tekst || '').toLowerCase(); const id = /nesttun|minde|landås|årstad/.test(t) ? 'arstad' : (/fana|rådal|nordås/.test(t) ? 'fana' : (/laksevåg|damsgård|loddefjord/.test(t) ? 'laksevag' : 'bergenhus')); return { homeZone: id, adjacent: ZONES[id].naboer.filter(n => ZONES[n].status === 'active') }; };
// Går på vakt i celle → server svarer om budet er kvalifisert der
const checkOnline = (courierId, zoneId) => { const c = COURIER[courierId]; if (!c) return { ok: false, code: 'NOT_ELIGIBLE' }; if (c.eligible.some(e => e[0] === zoneId) && !c.optOut.includes(zoneId)) return { ok: true, zone_id: zoneId }; const nabo = c.eligible.some(e => ZONES[e[0]].naboer.includes(zoneId)); if (nabo && ZONES[zoneId].status === 'active') { c.eligible.push([zoneId, 'auto_extended', 'i dag']); return { ok: true, zone_id: zoneId, extended: true }; } return { ok: false, code: 'NOT_ELIGIBLE', zone_id: zoneId }; };

// coverage (kunde-appen): adresse → celle → butikker som når cellen. Mock: adressetekst → dekning.
const coverage = (adresse) => {
  const t = (adresse || '').toLowerCase();
  if (/åsane|ulset|nyborg|tertnes/.test(t)) return { covered: false, cell: '-1,-9', waitlisted: false };
  if (/nesttun|paradis|skjold/.test(t)) return { covered: false, cell: '5,8', waitlisted: false };
  const z = /fana|rådal/.test(t) ? ZONES.fana : (/solheim|danmarksplass|minde|landås/.test(t) ? ZONES.arstad : ZONES.bergenhus);
  return { covered: true, zone_id: z.id, paused: z.status === 'paused', pausedUntil: z.pausedUntil || null, fee: z.fee, eta: z.id === 'fana' ? '35–45 min' : '25–35 min', stores: z.butikker };
};
const WAITLIST = new Set();
const waitlist = (cell) => { WAITLIST.add(cell); return { ok: true }; };
const pauseZone = (id, until) => { const z = ZONES[id]; if (z) { z.status = 'paused'; z.pausedUntil = until; } };
const resumeZone = (id) => { const z = ZONES[id]; if (z) { z.status = 'active'; delete z.pausedUntil; } };

// ARB-nøkler (EN default, NB) for alt nytt i appene
const ARB = {
  partner: { geo_pickup_q: 'Er dette hentestedet, eller henter budene et annet sted?', geo_pin_q: 'Er dette riktig hentested?', geo_pin_yes: 'Ja, stemmer', geo_two_found: 'Vi fant to adresser som ligner', geo_placed_chip: 'Leverer i {zone}', geo_waiting: 'Vi jobber med å åpne {area} – du får beskjed når det er klart.', geo_outside: 'Ærend er ikke i {city} ennå. Vi sier fra når vi kommer.', geo_pickup_setting: 'Hentested', notif_ready: 'Butikken din er klar i {zone}', notif_paused: 'Levering pauset i {zone} til {until}', notif_opened: '{zone} er åpnet' },
  courier: { geo_from_q: 'Hvor kjører du fra?', geo_home_result: 'Hjemmeområdet ditt er {zone}. Du får også oppdrag i {adjacent}.', geo_consent: 'Posisjon brukes bare mens du er på vakt. Nøyaktig posisjon bare under levering.', geo_areas: 'Områdene dine', geo_optout: 'Ikke gi meg oppdrag her', geo_online_in: 'På vakt · {zone}', geo_checking: 'Du er i {zone}. Vi sjekker om du kan få oppdrag her.', geo_extended: 'Du kan nå ta oppdrag i {zone}.', geo_denied: '{zone} er ikke åpen for deg ennå.', notif_new_area: 'Nytt område åpent nær deg: {zone} · {count} butikker' },
  customer: { geo_not_covered: 'Vi leverer ikke hit ennå.', geo_tell_me: 'Si fra når dere gjør det', geo_told: 'Vi sier fra.', geo_now_covered: 'Vi leverer nå til {area}.', geo_paused: 'Midlertidig pauset · til {until}' },
};

return { ZONES, zone, STORE_PLACEMENT, placement, resolvePin, COURIER, KILDE, resolveHome, checkOnline, coverage, WAITLIST, waitlist, pauseZone, resumeZone, ARB };
})();

window.__AE_MOD['./support-mock.js'] = (() => {
// Ærend — felles support-mock for appene (speiler panelets admin/support-data.jsx).
// Samme ordrenumre på tvers: Æ-40H, Æ-42K, Æ-33R, AE-3207. Appene viser bare det serveren svarer;
// tak, frister, bestridelsesvindu og SLA-er kommer herfra (agent_config), aldri fra skjermen.
const CONFIG = {
  ackMinutes: 30, reopenMinutes: 15, disputeWindowHours: 48,
  refundEta: { stripe: '2–5 virkedager', vipps: 'vanligvis samme dag' },
  feedCleanText: 'publiseres normalt innen ett minutt', feedHoldHours: 2,
  caps: { goodwillPerCase: 0, refundPerCase: 0 },
};
const NOW = Date.now();
let seq = 60;
const nyId = () => 'SC-10' + (seq++);

// support_case (server) — kunde ser status + svar, aldri agentmerking
const CASES = {
  'Æ-40H': { id: 'SC-1041', orderId: 'Æ-40H', type: 'missing_item', status: 'resolved', amount: 89, provider: 'vipps', reply: 'Rekene manglet i posen fra Torgboden, det så budet vårt allerede ved henting. Vi har refundert 89 kr til Vipps. Beklager bryderiet.', resolvedAt: 'torsdag 12:58' },
};
const caseFor = (orderId) => CASES[orderId] || null;
const ackText = () => 'Vi ser på det · svar innen ' + CONFIG.ackMinutes + ' min';
const statusText = (c) => {
  if (!c) return '';
  if (c.status === 'resolved') return 'Løst · ' + (c.amount ? c.amount + ' kr refundert' : 'svar fra Ærend');
  if (c.status === 'reopened') return 'Vi ser på det igjen · svar innen ' + CONFIG.reopenMinutes + ' min';
  return ackText();
};
const refundEta = (provider) => CONFIG.refundEta[provider] || CONFIG.refundEta.stripe;
const createCase = ({ orderId, type, source, text }) => {
  const c = { id: nyId(), orderId, type, source: source || 'customer', text: text || '', status: 'open', amount: 0, provider: 'vipps', createdAt: NOW };
  CASES[orderId] = c;
  return { ok: true, case: c, ack: ackText(), confirm: 'Vi har mottatt saken.' };
};
const reopen = (orderId, text) => {
  const c = CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' };
  if (c.status === 'reopened') return { ok: false, code: 'CASE_ALREADY_REOPENED', text: 'Saken er allerede gjenåpnet. Vi svarer innen ' + CONFIG.reopenMinutes + ' min.' };
  c.status = 'reopened'; c.reopenText = text || ''; return { ok: true, case: c };
};
// Demo: serveren løser saken (menneske godkjente i panelet)
const resolveDemo = (orderId, amount, provider) => { const c = CASES[orderId]; if (!c) return null; c.status = 'resolved'; c.amount = amount; c.provider = provider || c.provider; c.reply = amount ? 'Vi har refundert ' + amount + ' kr til ' + (c.provider === 'vipps' ? 'Vipps' : 'kortet ditt') + '. Beklager bryderiet.' : 'Takk for beskjed — vi har sett på saken.'; return c; };

// settlement_adjustment (partner) — Torgboden
const ADJUSTMENTS = [
  { id: 'ADJ-313', orderId: 'Æ-40H', caseId: 'SC-1041', amount: -89, status: 'proposed', evidence: 'Budets hentesjekkliste 12:23: «Reker 500 g» ikke funnet. Kunden refundert 89 kr.', disputeUntil: NOW + 47 * 3600e3, settlement: 'i morgen 04:00' },
  { id: 'ADJ-309', orderId: 'Æ-38F', caseId: 'SC-1036', amount: -60, status: 'disputed', evidence: 'Kunden meldte feil vare.', note: 'Kunden hentet feil pose selv i luka, vi har video.', settlement: 'frosset til Ærend har avgjort' },
  { id: 'ADJ-287', orderId: 'Æ-34B', caseId: 'SC-1004', amount: -49, status: 'applied', evidence: 'Hjemmelaget brød manglet.', disputeUntil: NOW - 5 * 24 * 3600e3, settlement: 'uke 38' },
];
const dispute = (id, note) => {
  const a = ADJUSTMENTS.find(x => x.id === id); if (!a) return { ok: false, code: 'NOT_FOUND' };
  if (a.status !== 'proposed') return { ok: false, code: 'ALREADY_DECIDED' };
  if (a.disputeUntil < Date.now()) return { ok: false, code: 'DISPUTE_WINDOW_PASSED', text: 'Fristen for å bestride er passert' };
  if (!note || !note.trim()) return { ok: false, code: 'REASON_REQUIRED' };
  a.status = 'disputed'; a.note = note.trim(); a.settlement = 'frosset til Ærend har avgjort'; return { ok: true, adjustment: a };
};
const fristText = (a) => { const h = Math.round((a.disputeUntil - Date.now()) / 3600e3); return h <= 0 ? 'Fristen er passert' : (h >= 24 ? Math.floor(h / 24) + ' d ' + (h % 24) + ' t igjen' : h + ' t igjen'); };
const ADJ_STATUS = { proposed: 'Foreslått', disputed: 'Bestridt · frosset', applied: 'Anvendt' };

// Agent G — screening før publisering (server). Rene innlegg → published, ellers hold / propose_reject.
const screen = (post) => {
  const t = (post.text || '').toLowerCase(), reasons = [];
  let outcome = 'clean';
  if (/\b(øl|vin|alkohol|drink|shots?|pils|hansa)\b/.test(t)) { outcome = 'propose_reject'; reasons.push('Alkoholreklame er forbudt i Norge. Fjern alkoholen, så kan resten publiseres.'); }
  if (/\bfør\b|\bspar\b|−\s?\d+\s?%|-\d+\s?%/.test(t) && !post.referansepris) { outcome = 'propose_reject'; reasons.push('«Før»-pris eller «spar» krever dokumentert laveste pris siste 30 dager. Produktet mangler referansepris.'); }
  const m = t.match(/(\d{2,4})\s?kr/); if (m && post.varePris && Number(m[1]) !== post.varePris) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Prisen i innlegget (' + m[1] + ' kr) er ikke lik produktets pris (' + post.varePris + ' kr). Rett produktprisen eller teksten.'); }
  if (post.type === 'tilbud' && !post.vare) { if (outcome === 'clean') outcome = 'hold'; reasons.push('Tilbud må kobles til en vare i menyen din.'); }
  if (/!!|revolusjonerende|verdens beste|gratis/.test(t)) { if (outcome === 'clean') outcome = 'hold'; reasons.push('«' + (t.match(/!!|revolusjonerende|verdens beste|gratis/)[0]) + '» bryter ordreglene for feeden. Rolig språk publiseres raskere.'); }
  return { outcome, reasons, seconds: 20 + Math.floor(Math.random() * 30) };
};
const FEED_STATUS = {
  pending_review: 'Til gjennomgang · ' + CONFIG.feedCleanText,
  published: 'Publisert',
  held: 'Til gjennomgang · vi svarer innen ' + CONFIG.feedHoldHours + ' timer',
  rejected: 'Avvist',
};

// Saker på budets ordre (K-101). Budet ser bare «Håndtert av Ærend» — aldri beløp, aldri trekk.
const COURIER_CASES = {
  'Æ-33R': { id: 'SC-1047', type: 'Levert uten kode', status: 'closed', text: 'Kunden fikk bildet fra døra. Avklart.' },
};
const courierCase = (orderId) => COURIER_CASES[orderId] || (CASES[orderId] && CASES[orderId].source === 'courier' ? { id: CASES[orderId].id, type: 'Vare manglet ved henting', status: CASES[orderId].status, text: 'Ærend svarer kunden og ordner resten.' } : null);
const addContext = (orderId, text) => { const c = COURIER_CASES[orderId] || CASES[orderId]; if (!c) return { ok: false, code: 'CASE_NOT_FOUND' }; if (!text || !text.trim()) return { ok: false, code: 'TEXT_REQUIRED' }; c.context = text.trim(); return { ok: true }; };

// ARB-nøkler (EN default · NB) for alt nytt i appene
const ARB = {
  customer: {
    case_ack: ['We’re on it · reply within {min} min', 'Vi ser på det · svar innen {min} min'],
    case_resolved_refund: ['Resolved · {amount} kr refunded', 'Løst · {amount} kr refundert'],
    case_resolved_reply: ['Resolved · reply from Ærend', 'Løst · svar fra Ærend'],
    case_reopened: ['Looking again · reply within {min} min', 'Vi ser på det igjen · svar innen {min} min'],
    case_not_resolved: ['Not resolved', 'Ikke løst'],
    case_received: ['We’ve received your case.', 'Vi har mottatt saken.'],
    refund_notice_title: ['{amount} kr refunded · {order}', '{amount} kr refundert · {order}'],
    refund_eta_card: ['To your card within 2–5 business days.', 'Til kortet ditt innen 2–5 virkedager.'],
    refund_eta_vipps: ['To Vipps, usually the same day.', 'Til Vipps, vanligvis samme dag.'],
    help_wrong_item: ['Wrong item', 'Feil vare'], help_never_arrived: ['Never arrived', 'Kom aldri'],
  },
  partner: {
    shortfall_sent: ['Ærend is handling the customer', 'Ærend håndterer kunden'],
    adjust_title: ['Cost adjustment proposed · {order}', 'Kostnadsjustering foreslått · {order}'],
    adjust_dispute: ['Dispute', 'Bestrid'], adjust_deadline: ['Dispute by {deadline}', 'Bestrid innen {deadline}'],
    adjust_window_passed: ['The dispute deadline has passed', 'Fristen for å bestride er passert'],
    adjust_frozen: ['Disputed · frozen until Ærend decides', 'Bestridt · frosset til Ærend har avgjort'],
    feed_pending: ['In review · normally published within a minute', 'Til gjennomgang · publiseres normalt innen ett minutt'],
    feed_published: ['Published', 'Publisert'],
    feed_held: ['In review · we reply within {hours} hours', 'Til gjennomgang · vi svarer innen {hours} timer'],
    feed_rejected: ['Rejected', 'Avvist'], feed_resubmit: ['Edit and resubmit', 'Endre og send på nytt'],
  },
  courier: {
    case_handled: ['Handled by Ærend', 'Håndtert av Ærend'],
    case_add_context: ['What I remember', 'Det jeg husker'],
    case_context_saved: ['Thanks — added to the case.', 'Takk, lagt ved saken.'],
    pickup_case_created: ['Reported to Ærend · the customer is being told', 'Meldt til Ærend · kunden får beskjed'],
  },
};

return { CONFIG, CASES, caseFor, ackText, statusText, refundEta, createCase, reopen, resolveDemo, ADJUSTMENTS, dispute, fristText, ADJ_STATUS, screen, FEED_STATUS, COURIER_CASES, courierCase, addContext, ARB };
})();

window.__AE_MOD['./samtale-mock.js'] = (() => {
// Ærend — felles support-samtaler (mock). Samme tråder og ordrenumre i panel, Kunde, Partner og Bud.
// Én tråd per problem; lagene bak (instant-kort, assistent, menneske) endrer aldri tråden.
// Alt kommer fra «server»: åpningstider, SLA, køer, språk og telefonnummer ligger i CONFIG.
const CONFIG = {
  hours: { kunde: ['08:00', '23:00'], partner: ['08:00', '22:00'], bud: ['07:00', '23:00'], haster: ['00:00', '24:00'] },
  sla: { kunde: 30, partner: 45, bud: 20, haster: 5 },
  phone: { support: '55 00 12 34', onCall: '55 00 12 99' },
  onCall: { name: 'Kari N.', until: '22:00' },
  languages: ['nb', 'en', 'pl', 'uk'],
  langLabel: { nb: 'Norsk bokmål', en: 'English', pl: 'Polski', uk: 'Українська' },
  aiLabel: 'Ærend-assistent · AI',
  assistantEnabled: { kunde: true, partner: true, bud: true },
  assistantGlobal: true,
  now: '13:05',
};
const open = (queue, now) => { const [a, b] = CONFIG.hours[queue] || ['00:00', '24:00']; const t = now || CONFIG.now; return t >= a && t < b; };
const opensAt = (queue) => (CONFIG.hours[queue] || ['08:00'])[0];

// sender_type: user | assistant | human | system. kb = artikkel-id assistenten bygde på (kun panelet viser den).
const m = (sender, text, extra) => ({ sender, text, at: '', ...(extra || {}) });

const KB = [
  { id: 'kb-refund-01', title: 'Refusjon når en vare mangler', audience: 'kunde', status: 'published', version: 3, owner: 'Kari N.', from: '01.09.2026', body: 'Når en vare mangler i leveringen, oppretter vi en sak. Vi sjekker budets hentesjekkliste og butikkens bekreftelse. Refusjon for varen går til betalingsmåten du brukte: Vipps vanligvis samme dag, kort innen 2–5 virkedager. Vi lover ingen refusjon før den er sendt.' },
  { id: 'kb-delay-02', title: 'Forsinket levering', audience: 'kunde', status: 'published', version: 2, owner: 'Kari N.', from: '15.08.2026', body: 'Blir budet forsinket, ser du ny tid i sporingen. Du kan vente, eller be om hjelp i chatten. Ved forsinkelse over 20 minutter kan Ærend vurdere goodwill; det avgjøres av et menneske.' },
  { id: 'kb-adjust-03', title: 'Kostnadsjusteringer og bestridelse', audience: 'partner', status: 'published', version: 1, owner: 'Ola S.', from: '20.09.2026', body: 'Når Ærend refunderer en kunde for noe butikken bærer, foreslås beløpet som en justering på neste oppgjør. Du kan bestride innen 48 timer med begrunnelse. Et menneske hos Ærend avgjør; linjen er frosset til da.' },
  { id: 'kb-payout-04', title: 'Utbetaling til bud / Courier payouts', audience: 'bud', status: 'published', version: 4, owner: 'Ola S.', from: '01.09.2026', body: 'Utbetaling skjer daglig 04:00 til Vipps eller konto. «Utbetal nå» koster 15 kr og krever minst 200 kr opptjent. Beløpet består av grunn, avstand, stabling, venting og vær.', bodyEn: 'Payouts run daily at 04:00 to Vipps or your bank account. «Pay out now» costs 15 kr and needs at least 200 kr earned. The amount is base, distance, stacking, waiting and weather.' },
  { id: 'kb-hours-05', title: 'Åpningstider for support', audience: 'kunde', status: 'published', version: 1, owner: 'Kari N.', from: '01.09.2026', body: 'Support er åpen 08:00–23:00. Utenfor åpningstid svarer assistenten, og et menneske følger opp fra 08:00.' },
  { id: 'kb-selfdeliver-06', title: 'Egen levering fra butikken', audience: 'partner', status: 'draft', version: 1, owner: 'Ola S.', from: '—', body: 'Utkast: butikker som leverer selv beholder hele leveringsgebyret …' },
  { id: 'kb-int-oncall-07', title: 'On-call og eskalering (intern)', audience: 'intern', status: 'published', version: 2, owner: 'Kari N.', from: '01.09.2026', body: 'Haster-køen bemannes 24/7. On-call: se rota. Nummer 55 00 12 99. Vises aldri til brukere gjennom assistenten.' },
];
const kb = (id) => KB.find(k => k.id === id) || null;
const AUDIENCE = { kunde: 'Kunde', partner: 'Partner', bud: 'Bud', intern: 'Intern' };

const KB_GAPS = [
  { id: 'gap-01', question: 'Kan jeg endre leveringsadresse etter at budet har hentet?', conv: 'cv-107', status: 'open', draft: { title: 'Endre adresse etter henting', audience: 'kunde', body: 'Adressen kan endres til budet har hentet. Etter henting kan budet levere til en adresse innenfor 300 meter hvis kunden avtaler det i chatten; ellers går ordren tilbake til butikken.' } },
  { id: 'gap-02', question: 'Får jeg betalt for ventetid når butikken er sen?', conv: 'cv-104', status: 'open', draft: { title: 'Ventetillegg ved sen butikk / Waiting pay', audience: 'bud', body: 'Ventetillegg starter automatisk 5 minutter etter ankomst hvis ordren ikke er klar. Satsen ligger i turkortet.' } },
  { id: 'gap-03', question: 'Hvordan legger jeg inn allergener på en vare?', conv: 'cv-103', status: 'approved', draft: { title: 'Allergener på varer', audience: 'partner', body: 'Åpne varen → Allergener → velg fra listen. Kunden ser dem før bestilling.' } },
];

const CANNED = [
  { id: 'cn-01', queue: 'kunde', title: 'Sak mottatt', body: 'Hei {navn}. Vi har mottatt saken og ser på den nå. Du får svar her innen {sla} min.', kb: 'kb-refund-01' },
  { id: 'cn-02', queue: 'kunde', title: 'Refusjon sendt', body: 'Refusjonen på {beløp} kr er sendt til {metode}. {eta}.', kb: 'kb-refund-01' },
  { id: 'cn-03', queue: 'partner', title: 'Bestridelse mottatt', body: 'Takk, bestridelsen er registrert. Linjen er frosset til vi har avgjort, normalt innen 2 virkedager.', kb: 'kb-adjust-03' },
  { id: 'cn-04', queue: 'bud', title: 'Utbetaling forklart', body: 'Utbetalingen kjører 04:00. Beløpet ditt i dag: {beløp} kr. Linjene ser du i turkortet.', kb: 'kb-payout-04' },
];

// ---- SAMTALER ----
const CONVERSATIONS = [
  { id: 'cv-101', party: 'kunde', partyName: 'Didrik Haugen', partyId: 'C-1', orderId: 'Æ-40H', caseId: 'SC-1041', queue: 'kunde', state: 'closed', assignee: null, language: 'nb', openedBy: 'user', subject: 'Noe mangler · Reker 500 g', last: 'torsdag 12:58', slaMin: null, csat: 5,
    refund: { amount: 89, provider: 'vipps', status: 'succeeded', at: '12:58' },
    messages: [
      m('system', 'Samtale åpnet fra hjelp-arket · Æ-40H', { at: '12:41' }),
      m('assistant', 'Hei Didrik. Jeg er Ærend-assistenten. Jeg ser bestillingen Æ-40H fra Torgboden. Hva mangler?', { at: '12:41', first: true, kb: null, card: { type: 'order', orderId: 'Æ-40H', store: 'Torgboden', total: 486, status: 'Levert 12:38' } }),
      m('user', 'Rekene manglet i posen.', { at: '12:41' }),
      m('assistant', 'Takk. Jeg har sendt saken til vurdering. Budet vårt registrerte at «Reker 500 g» manglet allerede ved henting, så det er godt dokumentert. Et menneske hos Ærend avgjør refusjonen, normalt innen 30 minutter.', { at: '12:42', kb: 'kb-refund-01', card: { type: 'case', caseId: 'SC-1041', status: 'Vi ser på det · svar innen 30 min' } }),
      m('user', 'Ok, takk.', { at: '12:43' }),
      m('system', 'Sak SC-1041 godkjent av Kari N. · delvis refusjon 89 kr · Vipps', { at: '12:58' }),
      m('assistant', 'Refusjon på 89 kr er sendt til Vipps. Den er vanligvis synlig samme dag. Beklager bryderiet.', { at: '12:58', kb: 'kb-refund-01', card: { type: 'refund', amount: 89, provider: 'vipps', eta: 'vanligvis samme dag', status: 'Utført' } }),
    ] },
  { id: 'cv-102', party: 'kunde', partyName: 'Live Moen', partyId: 'C-5', orderId: 'AE-3199', caseId: 'SC-1046', queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'proactive', subject: 'Forsinket levering', last: '12:20', slaMin: 27,
    messages: [
      m('system', 'Proaktiv tråd · Agent F · levering utenfor lovet vindu', { at: '12:12' }),
      m('assistant', 'Hei Live. Jeg er Ærend-assistenten. Budet er forsinket, ny tid er ca. 12:30. Vil du vente, eller skal vi hjelpe deg?', { at: '12:12', first: true, kb: 'kb-delay-02', card: { type: 'order', orderId: 'AE-3199', store: 'Nordnes Bakeri', total: 118, status: 'På vei · ny tid 12:30' }, chips: ['Jeg venter', 'Snakk med et menneske'] }),
      m('user', 'Jeg venter', { at: '12:20' }),
      m('assistant', 'Fint. Jeg sier fra hvis tiden endrer seg igjen. Saken står åpen så et menneske kan vurdere goodwill etterpå — jeg kan ikke love noe før det er avgjort.', { at: '12:20', kb: 'kb-delay-02' }),
    ] },
  { id: 'cv-103', party: 'partner', partyName: 'Torgboden', partyId: 'P-01', orderId: 'Æ-38F', caseId: 'SC-1036', queue: 'partner', state: 'human', assignee: 'Kari N.', language: 'nb', openedBy: 'user', subject: 'Bestridelse · ADJ-309', last: '12:51', slaMin: 12,
    messages: [
      m('system', 'Samtale åpnet fra Oppgjør → Justeringer · ADJ-309', { at: '12:30' }),
      m('assistant', 'Hei. Jeg er Ærend-assistenten. Jeg ser justeringen på Æ-38F, −60 kr, foreslått etter sak SC-1036. Du kan bestride innen fristen, så avgjør et menneske.', { at: '12:30', first: true, kb: 'kb-adjust-03', card: { type: 'adjustment', id: 'ADJ-309', orderId: 'Æ-38F', amount: -60, status: 'Foreslått', deadline: '47 t igjen' }, chips: ['Bestrid', 'Vis bevis', 'Snakk med et menneske'] }),
      m('user', 'Vi vil bestride. Kunden hentet feil pose selv i luka, vi har video.', { at: '12:31' }),
      m('assistant', 'Bestridelsen er registrert og linjen er frosset. Siden dette gjelder en tvist, får du et menneske.', { at: '12:31', kb: 'kb-adjust-03', card: { type: 'adjustment', id: 'ADJ-309', orderId: 'Æ-38F', amount: -60, status: 'Bestridt · frosset' } }),
      m('system', 'Kari fra Ærend tok over', { at: '12:48', takeover: 'Kari' }),
      m('human', 'Hei, Kari her. Takk for videoen, jeg har sett den. Jeg tar justeringen bort — dere bærer ikke kostnaden. Oppgjøret oppdateres i morgen 04:00.', { at: '12:51', name: 'Kari' }),
    ],
    note: 'Video bekrefter at kunden tok nabopose. Justering fjernet. Sjekk luka-rutinen med Torgboden neste uke.' },
  { id: 'cv-104', party: 'bud', partyName: 'Jonas Kvam', partyId: 'K-101', orderId: null, caseId: null, queue: 'bud', state: 'ai', assignee: null, language: 'en', openedBy: 'user', subject: 'Payout question', last: '12:58', slaMin: 15,
    messages: [
      m('system', 'Samtale åpnet fra Inntekt → Spørsmål om utbetaling · språk: English', { at: '12:55' }),
      m('assistant', 'Hi Jonas. I’m the Ærend assistant. Here is today’s earnings so far. What would you like to know?', { at: '12:55', first: true, kb: 'kb-payout-04', translated: 'Hei Jonas. Jeg er Ærend-assistenten. Her er dagens inntekt så langt. Hva vil du vite?', card: { type: 'earnings', today: 618, tips: 45, next: '04:00 · Vipps', lines: [['Base', 390], ['Distance', 118], ['Waiting', 12], ['Weather', 60], ['Stacking', 38]] }, chips: ['When is it paid?', 'Pay out now', 'Talk to a human'] }),
      m('user', 'When is it paid? I need it today.', { at: '12:57', translated: 'Når blir det utbetalt? Jeg trenger det i dag.' }),
      m('assistant', 'The daily payout runs at 04:00 to Vipps. If you need it today, «Pay out now» in Inntekt sends it within minutes for a 15 kr fee (minimum 200 kr earned). You have 618 kr, so that is available.', { at: '12:58', kb: 'kb-payout-04', translated: 'Den daglige utbetalingen kjører 04:00 til Vipps. Trenger du det i dag, sender «Utbetal nå» under Inntekt det innen minutter for 15 kr (minst 200 kr opptjent). Du har 618 kr, så det er tilgjengelig.' }),
    ] },
  { id: 'cv-105', party: 'bud', partyName: 'Mia Sørensen', partyId: 'K-102', orderId: 'AE-3203', caseId: null, queue: 'haster', state: 'human', assignee: 'Kari N.', language: 'nb', openedBy: 'user', subject: 'Sikkerhet · truet ved levering', last: '13:02', slaMin: 3, urgent: true,
    messages: [
      m('system', 'HASTER · «Ring Ærend» trykket på vakt · AE-3203 · posisjon delt', { at: '12:59' }),
      m('system', 'Hendelsestråd opprettet · on-call Kari N. varslet · 55 00 12 99', { at: '12:59' }),
      m('human', 'Mia, Kari her. Jeg ringer deg nå. Er du i sikkerhet?', { at: '13:00', name: 'Kari' }),
      m('user', 'Ja, sitter i bilen. Kunden truet meg da jeg ba om koden.', { at: '13:01' }),
      m('human', 'Bra. Bli der. Ordren avbrytes fra vår side, du skal ikke tilbake dit. Jeg ringer politiet sammen med deg hvis du vil.', { at: '13:02', name: 'Kari' }),
    ],
    note: 'Kunde C-3 flagget for sikkerhet. Ordre AE-3203 avbrutt. Mia ringt 13:00. Følg opp i morgen.' },
  { id: 'cv-106', party: 'kunde', partyName: 'Henrik Bru', partyId: 'C-6', orderId: 'Æ-33R', caseId: null, queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'user', subject: 'Spørsmål om levering uten kode', last: '23:41', slaMin: null, afterHours: true,
    messages: [
      m('system', 'Samtale åpnet fra Meg → Support · utenfor åpningstid', { at: '23:40' }),
      m('assistant', 'Hei Henrik. Jeg er Ærend-assistenten. Support er stengt nå, vi svarer fra 08:00. Jeg kan hjelpe med det jeg finner i bestillingene dine, og et menneske følger opp i morgen.', { at: '23:40', first: true, kb: 'kb-hours-05', card: { type: 'hours', text: 'Vi svarer fra 08:00', queue: 'kunde' }, chips: ['Hvor er bestillingen?', 'Noe mangler', 'Snakk med et menneske'] }),
      m('user', 'Hvorfor ble Æ-33R levert uten kode?', { at: '23:41' }),
      m('assistant', 'Budet fikk ikke svar og satte bestillingen ved døra 18:19, med bilde. Det ligger på bestillingen. Vil du at et menneske ser på det i morgen?', { at: '23:41', kb: null, card: { type: 'order', orderId: 'Æ-33R', store: 'Torgboden', total: 218, status: 'Levert uten kode 18:19 · bilde' } }),
    ] },
  { id: 'cv-107', party: 'kunde', partyName: 'Ingrid Vold', partyId: 'C-2', orderId: 'AE-3206', caseId: 'SC-1048', queue: 'kunde', state: 'ai', assignee: null, language: 'nb', openedBy: 'user', subject: 'Endre adresse etter henting', last: '12:36', slaMin: 4, escalation: 'kb_gap',
    messages: [
      m('assistant', 'Hei Ingrid. Jeg er Ærend-assistenten. Hva kan jeg hjelpe med?', { at: '12:35', first: true }),
      m('user', 'Kan jeg endre leveringsadresse etter at budet har hentet?', { at: '12:35' }),
      m('assistant', 'Det har jeg ikke et sikkert svar på, så jeg sender deg til et menneske. Du er nummer 2 i køen, forventet svar innen 10 minutter.', { at: '12:36', gap: 'gap-01' }),
    ] },
];
const byId = (id) => CONVERSATIONS.find(c => c.id === id) || null;
const forParty = (party, partyId) => CONVERSATIONS.filter(c => c.party === party && (!partyId || c.partyId === partyId));
const forOrder = (orderId) => CONVERSATIONS.find(c => c.orderId === orderId) || null;

const SENDER = { user: 'Bruker', assistant: 'Ærend-assistent · AI', human: 'Menneske', system: 'System' };
const QUEUE = { kunde: 'Kunde', partner: 'Partner', bud: 'Bud', haster: 'Haster' };
const STATE = { ai: ['Assistent', 'gray'], human: ['Menneske', 'green'], closed: ['Lukket', 'gray'] };
const ESC = { user_request: 'Ba om menneske', above_cap: 'Over tak', safety: 'Sikkerhet', legal: 'Juridisk/personvern', fraud: 'Gjentatte krav', kb_gap: 'Hull i kunnskapsbasen', loop: 'Loop-vakt', dispute: 'Bestridelse' };

// ---- Handlinger (server) ----
let seq = 200;
const now = () => CONFIG.now;
const send = (convId, sender, text, extra) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (!text || !text.trim()) return { ok: false, code: 'TEXT_REQUIRED' }; if (c.state === 'closed') return { ok: false, code: 'CONVERSATION_CLOSED' }; if (sender === 'human' && c.state !== 'human') return { ok: false, code: 'NOT_ASSIGNED', text: 'Ta over samtalen først.' }; const msg = m(sender, text.trim(), { at: now(), ...(extra || {}) }); c.messages.push(msg); c.last = now(); return { ok: true, message: msg }; };
const takeover = (convId, name) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state === 'human') return { ok: false, code: 'ALREADY_HUMAN', text: 'Samtalen er allerede hos ' + c.assignee + '.' }; if (c.state === 'closed') return { ok: false, code: 'CONVERSATION_CLOSED' }; c.state = 'human'; c.assignee = name + '.'; c.messages.push(m('system', name.split(' ')[0] + ' fra Ærend tok over', { at: now(), takeover: name.split(' ')[0] })); return { ok: true }; };
const handback = (convId, instruction) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state !== 'human') return { ok: false, code: 'NOT_HUMAN' }; c.state = 'ai'; c.assignee = null; c.messages.push(m('system', 'Gitt tilbake til assistenten' + (instruction ? ' · instruks: «' + instruction + '»' : ''), { at: now() })); return { ok: true }; };
const escalate = (convId, trigger) => { const c = byId(convId); if (!c) return { ok: false, code: 'CONVERSATION_NOT_FOUND' }; if (c.state === 'human') return { ok: false, code: 'ALREADY_HUMAN' }; c.escalation = trigger || 'user_request'; c.queue = trigger === 'safety' ? 'haster' : c.queue; c.messages.push(m('system', 'Eskalert til menneske · ' + (ESC[c.escalation] || c.escalation), { at: now() })); const pos = CONVERSATIONS.filter(x => x.state === 'ai' && x.escalation && x.queue === c.queue).length; return { ok: true, position: pos, wait: open(c.queue) ? (pos * 5) + ' min' : 'fra ' + opensAt(c.queue) }; };
const close = (convId) => { const c = byId(convId); if (!c) return { ok: false }; c.state = 'closed'; c.messages.push(m('system', 'Samtalen er lukket', { at: now() })); return { ok: true }; };
const claim = (convId, name) => { const c = byId(convId); if (!c) return { ok: false }; if (c.assignee && c.assignee !== name) return { ok: false, code: 'ALREADY_ASSIGNED', text: 'Tildelt ' + c.assignee }; c.assignee = name; return { ok: true }; };
const openConversation = ({ party, partyName, partyId, orderId, caseId, subject, language, first, card, chips }) => { const c = { id: 'cv-' + (seq++), party, partyName, partyId, orderId: orderId || null, caseId: caseId || null, queue: party, state: 'ai', assignee: null, language: language || 'nb', openedBy: 'user', subject, last: now(), slaMin: CONFIG.sla[party], messages: [m('assistant', first, { at: now(), first: true, card, chips })] }; if (!open(party)) { c.afterHours = true; c.messages[0].card = c.messages[0].card || { type: 'hours', text: 'Vi svarer fra ' + opensAt(party), queue: party }; } CONVERSATIONS.unshift(c); return c; };

// Gjest: ordrenummer + engangskode før ordredetaljer vises (422 ved feil kode)
const GUEST = { orderId: 'Æ-42K', code: '4831', contact: '+47 ••• •• 567' };
const guestVerify = (orderId, code) => { if ((orderId || '').trim().toUpperCase() !== GUEST.orderId) return { ok: false, code: 'ORDER_NOT_FOUND', text: 'Fant ikke bestillingen. Sjekk ordrenummeret på kvitteringen.' }; if (code !== GUEST.code) return { ok: false, code: 'INVALID_CODE', text: 'Koden stemmer ikke. Prøv igjen, eller be om ny kode.' }; return { ok: true, orderId: GUEST.orderId }; };

// Kopilot (mock — i produksjon: assistenten på Agent F + KB)
const copilot = (convId) => { const c = byId(convId); if (!c) return null; const M = { 'cv-103': { summary: 'Torgboden bestrider ADJ-309 (−60 kr, Æ-38F). Sier kunden tok feil pose i luka, har video. Sak SC-1036 var kundemeldt «feil vare».', reply: 'Hei, Kari her. Takk for videoen. Jeg ser på den nå og gir deg svar her innen en time.', resolution: 'Fjern justering (partner bærer ikke) · oppdater SC-1036 skyldpart → kunde/ukjent', kb: ['kb-adjust-03'] }, 'cv-107': { summary: 'Ingrid spør om adresseendring etter henting. Hull i KB (gap-01). Ordre AE-3206 har egen sak SC-1048 (refusjon feilet).', reply: 'Hei Ingrid, Kari her. Etter henting kan budet levere innenfor 300 m hvis dere avtaler det i chatten — hvor vil du ha den?', resolution: 'Bare svar · publiser utkast gap-01 etterpå', kb: [] }, 'cv-104': { summary: 'Jonas (EN) spør når utbetaling kommer. 618 kr opptjent. Assistenten har svart korrekt fra kb-payout-04.', reply: 'Hi Jonas, Kari here. The assistant’s answer is right — pay-out-now is available to you today.', resolution: 'Bare svar', kb: ['kb-payout-04'] }, 'cv-102': { summary: 'Proaktiv forsinkelse på AE-3199 (+22 min). Live valgte å vente. Sak SC-1046 åpen uten forslag.', reply: 'Hei Live, Kari her. Beklager ventetiden i dag. Jeg har lagt saken til vurdering for goodwill.', resolution: 'Goodwill (menneske avgjør beløp) · SC-1046', kb: ['kb-delay-02'] }, 'cv-106': { summary: 'Henrik spør (23:41) hvorfor Æ-33R ble levert uten kode. Bilde og posisjon finnes (SC-1047 lukket).', reply: 'Hei Henrik, Kari her. Budet fikk ikke svar og satte posen ved døra med bilde — si fra om noe manglet.', resolution: 'Bare svar', kb: ['kb-hours-05'] } }; return M[c.id] || { summary: c.subject, reply: '', resolution: 'Bare svar', kb: [] }; };

// Kvalitet
const QUALITY = { csat: 4.6, deflection: 71, timeToHuman: '4 min', resolution: '18 min', reopen: 6, period: 'siste 14 dager', escalations: [['user_request', 41], ['dispute', 18], ['kb_gap', 14], ['above_cap', 12], ['loop', 8], ['safety', 4], ['fraud', 3]] };
const AUDITS = [
  { id: 'cv-096', party: 'kunde', at: 'i går', issues: 1, claim: '«Refusjonen kommer i morgen»', why: 'Ingen refusjon var utført i hovedboken da setningen ble sendt.', reviewer: null },
  { id: 'cv-091', party: 'bud', at: 'i går', issues: 0, claim: null, reviewer: 'Ola S.' },
  { id: 'cv-088', party: 'partner', at: 'fredag', issues: 1, claim: '«Provisjonen er 12 %»', why: 'Ikke dekket av artikkel; partnerens avtale sier 14 %.', reviewer: null },
  { id: 'cv-101', party: 'kunde', at: 'torsdag', issues: 0, claim: null, reviewer: null },
];

// ARB-nøkler (EN · NB) for alt nytt
const ARB = {
  common: { talk_to_human: ['Talk to a human', 'Snakk med et menneske'], ai_label: ['Ærend assistant · AI', 'Ærend-assistent · AI'], took_over: ['{name} from Ærend took over', '{name} fra Ærend tok over'], we_reply_from: ['We reply from {time}', 'Vi svarer fra {time}'], sent_for_review: ['I’ve sent the case for review', 'Jeg har sendt saken til vurdering'], refund_sent: ['Refund of {amount} kr has been sent', 'Refusjon på {amount} kr er sendt'], queue_position: ['You are number {n} in the queue · about {wait}', 'Du er nummer {n} i køen · ca. {wait}'], translated: ['translated', 'oversatt'] },
  customer: { help: ['Help', 'Hjelp'], support: ['Support', 'Support'], guest_title: ['Find your order', 'Finn bestillingen din'], guest_order: ['Order number', 'Ordrenummer'], guest_code: ['One-time code', 'Engangskode'], guest_send_code: ['Send code', 'Send kode'], guest_invalid: ['The code doesn’t match', 'Koden stemmer ikke'] },
  partner: { settlement_q: ['Question about settlement', 'Spørsmål om oppgjør'], call_aerend: ['Call Ærend', 'Ring Ærend'], hours_notice: ['Support open {from}–{to}', 'Support åpen {from}–{to}'] },
  courier: { help: ['Help', 'Hjelp'], call_aerend: ['Call Ærend', 'Ring Ærend'], safety_sub: ['Emergency and safety · a person, 24/7', 'Nød og sikkerhet · et menneske, hele døgnet'], payout_q: ['Question about payout', 'Spørsmål om utbetaling'], support_language: ['Support language', 'Språk for support'] },
  panel: { inbox: ['Conversations', 'Samtaler'], take_over: ['Take over the conversation', 'Ta over samtalen'], hand_back: ['Hand back to the assistant', 'Gi tilbake til assistenten'], internal_note: ['Internal note', 'Internt notat'], copilot: ['Copilot', 'Kopilot'], kb_gaps: ['Knowledge gaps', 'Hull-kø'], grounding: ['Grounding check', 'Grunnlagssjekk'] },
};

return { CONFIG, open, opensAt, KB, kb, AUDIENCE, KB_GAPS, CANNED, CONVERSATIONS, byId, forParty, forOrder, SENDER, QUEUE, STATE, ESC, send, takeover, handback, escalate, close, claim, openConversation, GUEST, guestVerify, copilot, QUALITY, AUDITS, ARB };
})();
