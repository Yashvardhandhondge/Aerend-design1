# Ærend — prosjektkontekst

Språk: norsk bokmål i all brukervendt tekst. Brukeren vil ha korte, direkte svar.

## Hovedprototype: `Ærend Kunde Bergen.dc.html`
Kommersiell kunde-app for levering i Bergen (ikke Reen Dugnad). Én stor Design Component: ~10 500 linjer, ~1,85 MB. Malen er linje 1–7560, logikklassen fra ca. linje 7562 (≈3000 linjer JS).
- **Filnavnet har «Æ»**, som run_script-stier ikke tåler. Les filen med read_file og offset/limit, eller kopier den til `_tmp/kb.txt` for skripting. Rediger med dc_html_str_replace / dc_js_str_replace, aldri ved å skrive hele filen på nytt.
- **Frittstående utgaver:** `Ærend Kunde Bergen (frittstående).html` og `(standalone).html`. Disse må genereres på nytt etter endringer.
- **Filer den bruker:** `support.js`, `image-slot.js`, `kunde-seed.js` (lastes med dynamisk import i `lastSeed()`: nivå, varsler, brett osv.), `assets/aegil/`, `assets/aegil-s/` (bike.png, van.png) og `assets/butikk/` (bilder og mp4 for Burger King).

### Designspråk
- **Farger og stil:** «2026-minimalist glass». Mørk blågrønn `#1E4F5C` som grunnfarge, frostet glass, mint `#5CE0B8` til haker og aktiv tilstand, oransje CTA-er (#E95C2C/#F26D3D) med 3D-dybde. Lys bakgrunn er `#E2DFD8`.
- **Skrift:** Plus Jakarta Sans (200–800) og Inter.
- **Maskoten Ægil** guider gjennom hele appen i snakkebobler. Tekstiler og motiver er fra Bergen: Bryggen, Fløyen, Vågen, regn, båt og sjø.
- **Animasjoner:** alle `@keyframes` ligger i `<helmet><style>` (flere hundre, navngitt på norsk). Bruk `transform3d`/translate3d for GPU. **Ikke bruk `filter: drop-shadow`** på animerte lag, det ga hakking. Vannteksturen bakes til PNG én gang i `sjoBake()`.
- **Stilregel:** inline-stiler overalt, som DC-regelen krever.

### Skjermer (`state.skjerm`)
`hjem, utforsk, kategori, butikk, kurv, sporing, levert, meg, opprykk, velger, fiske, agent`. Navigasjonen går via `gaa(s)`, og bunnmenyen via `fane()` (hjem / utforsk / bestillinger / kurv / meg).

Flyten er slik:
1. **Laster → splash:** et 3D-klistremerke med Æ-merket (sticker-slap med peeling, ca. 2,65 s), eller alternativt en «Bergen-scene».
2. **Onboarding:** stegene `landing, verv, org, vilkaar, konto, reg, logg, telefon, kode, ferdig` styres med `onbSteg/onbGaa/onbFullfor`. Den er gamifisert med en stegviser (oransje aktiv node, mint haker), og Ægil snakker i bobler. Inputfelt er hvite kort med floating label og fargeskygge ved validering.
3. **Hjem:** en sjø-hero med modus dag/kveld/regn og vær, fjordfiske-knapp, napp-kort, kategorivindu (`kategoriStil`: Rom/Karm/Speiling/Skiltbrett/Bølgen), forundringspose, utforsk-kort og Ægil-relevanskort.
4. **Butikk – Burger King:** narrativet er at Ægil ror trebåt fra kaien til kjøkkenet på Bryggen. Siden har en dreieskive og rails, kjøkkenluka og søk. Kurven har en frakt-bøye: over 300 kr lyser «Gratis frakt» grønt.
5. **Kasse og sporing:** en sammenhengende filmsekvens der Ægil ror inn, går i land, går inn og ut av restauranten og leverer. Stadiene 0–3 går automatisk hvert 9. sekund (`startSporing/settStadie`), med stadieskifte-animasjon. Kjøretøyet er sykkel eller bil. Status-pillen er en mørk glassstripe nederst i vannkortet.
6. **Levert → «Meg»:** poeng (standard 1240) og nivå (`nivStatus`, med metall), premiehylla (`krevPremie`), «Ægil velger», Fløyen-ligaen, oppdrag og nivåopprykk.
7. **Fjordfiske / premiefangst:** du kaster, får napp og drar inn. Premiene følger regler, ikke tilfeldighet (`fiskePremieVelg`: hver N-te kast, maks antall, tidligst fra kast X).
8. **Ærend AI («agent»):** chat med Ægil. Scenarioene ligger i `SCEN`, fri tekst tolkes i `agentSend()`, og stegene går via `agentGaa()`. Byggesteinene T01–T34 og agentfunksjonene C1–C4 er hver sin tweak.
9. **Ark/sheets:** `kArk` og `sheet` dekker adresse, dør, info, levering, betaling og hjelp (ring bud, melding til bud, finner ikke døra, noe mangler, kundeservice). I tillegg finnes budchat, leveringskode, QR, kart og liga.
10. **Demo-panel:** `kDemo`.

### Tweaks (data-props, gruppert etter seksjon)
- **Scenario:** `splashStil`, `vaer`, `visSplash`, `videoBannere`
- **Onboarding:** `visOnboarding`
- **Hjem:** `sjoModus`, `kategoriStil`
- **Sporing:** `spStadieskifte`, `kjoretoy`, `sporingAuto`
- **Laster:** `visLaster`, `lasterTone`, `lasterTekst`
- **Fjordfiske:** `fiskePremieHverN`, `fiskePremieMaks`, `fiskePremieFraKast`, `fiskePremieAv`
- **Utforsk-feed:** `feedVideoUrl`, `feedAutoplay`
- **Ærend AI:** `agentScenario`, `agentNivaa`, `agentStemme`, `T01`–`T34`, `C1`–`C4`

### Gjort og åpent
- **Gjort:** alle Casa Maria-referanser i butikk og sporing er byttet til Burger King. Unntak: `favs` i state har fortsatt «Casa Maria», og feeden har `p.lCasa`.
- **Åpent:** admin-panel for premiefangst. Ægil-animasjoner på andre butikker, hvis brukeren ønsker det.

## Andre flater i prosjektet
- **Reen Dugnad** (`Custom Dugnad.html` + `dugnad/*.jsx|css`): eget designsystem. Nunito med vekt 500, squircle-ikoner, klubbfarger via `--club-accent` og `--ae-purple-*` (styrt av `club-theme.js`). Det er Babel-sider, ikke DC. Ikke bland med Kunde Bergen-stilen.
  - **Delelenker:** `lib/share-links.js` (felles lager i localStorage), `dugnad/share-links.jsx`/`.css` og T16-pop-upen i `dugnad/celebrate-pops.jsx`.
- **Admin Panel** (`Admin Panel.html` + `admin/*.jsx`, `adm-*`-klasser): dugnadsmodus. Menypunktet «Delelenker» ligger i `admin/screens-sharelinks.jsx`.
- **Dugnad-sidene** (Customer/Driver/Partner-Dugnad, med og uten `-Prototype`), `ui_kits/*`, `website/*` og Reen-sidene: kopiert fra den gamle mappen `aerend2`.
  - **Gammel feil:** flere av sidene manglet `dugnad/i18n.jsx` og `auth.jsx`. Det er rettet.
  - **Åpent spørsmål:** ordrebekreftelsen har fortsatt et gammelt delingsark som sier «Du tjente 20 poeng». Det strider mot den nye regelen om at man får poeng for kjøp, ikke for deling. Brukeren har ikke svart på om det skal endres.
