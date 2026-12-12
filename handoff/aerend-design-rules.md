# Ærend — design rules, elementer og farger
Kilde: «Ærend brand» (låst merke og markedsmateriell) + «Ærend Kunde Bergen» (kundeappen, fasit for bestilling og levering).
Bruk: last opp til Claude som grunnlag for en masterprompt. All brukervendt tekst er på norsk bokmål.

---

## 0. Produkt og omfang
- **Ærend** er den kommersielle leveringstjenesten til Ai Logistics AS i Bergen. Det er *ikke* Reen Dugnad, som er et eget produkt med eget designsystem. Stilene skal aldri blandes.
- Tre apper deler én ordre: **Ærend Kunde Bergen** (kunde, aerend-app), **Ærend Partner** (butikk, Hare-Store) og **Ærend Bud** (bud, Hare-Driver). Backend og admin ligger i Hare-AdminPanel (Laravel 8).
- **Ærend Kunde Bergen er fasit.** De andre appene speiler den, ikke omvendt.
- Tekniske prinsipper:
  - Tilstanden er server-autoritativ.
  - Alle strenger kan mappes til ARB-nøkler (EN er default, NB er andre språk).
  - 422-forretningskoder har egne skjermtilstander.
  - All tid er Europe/Oslo.

## 1. To lag: brand og app
| Lag | Hvor | Skrift | Følelse |
|---|---|---|---|
| **Brand** | Logo, markedsføring, print, OOH, sosiale medier, emballasje, klær | Schibsted Grotesk 800/600 + Inter 500/600 | Flatt, trykkbart, fire farger |
| **App (Kunde Bergen)** | All produkt-UI i appene | Plus Jakarta Sans 500–800 (+ Inter unntaksvis) | «2026-minimalist glass»: frostet glass, dybde, animasjon |

Merket, fargene og stemmen er de samme i begge lag. Bare typografi og dybde skiller seg.

---

## 2. Merket (låst)
- **«Fart»:** en Æ i bre-blå `#3A7D8C` på et hvitt klistremerke, med to fartsstreker i glød `#F26D3D` til venstre.
- **Alltid vinklet −5°**, også som favikon. Det er vinkelen som gjør det til et klistremerke.
- Det finnes tre nivåer:
  - **Full** (glans, skygge, avrevet hjørne): fra 48 px.
  - **Flat** (hvit kant + farge): 24–48 px. Brukes som appikon og favikon 32.
  - **Mono** (én farge, ingen kant): under 24 px og på broderi.
- Ordmerket er **«ærend»** i Schibsted Grotesk 800 med letter-spacing −0.04 em, i fjord `#1E4F5C` (eller ull på fjord). Det finnes tre oppstillinger:
  - **Primær:** merket *er* Æ-en, etterfulgt av «rend». Brukes bare på flater ≥ 120 px brede.
  - **Stablet:** merket over «ærend». Til splash og profilbilder.
  - **Ren tekst:** «ærend» alene. Til e-postsignatur, kvittering og juridisk tekst.
- Merket i appen:
  - Splash er et 3D-klistremerke som «slappes» på med peeling (ca. 2,65 s).
  - Appikonet er fjord-flate med merket.
- **Aldri:**
  - rett vinkel
  - andre farger i merket
  - bre utenfor merket
  - merket uten fartsstreker

## 3. Farger

### 3.1 Brandpalett (fire farger og tekst)
| Navn | Hex | Bruk |
|---|---|---|
| **fjord** | `#1E4F5C` | Grunnfarge: flater, ordmerke, betal-knapper, appens mørke flater |
| **bre** | `#3A7D8C` | **Bare i merket** |
| **glød** | `#F26D3D` | Fart og CTA. Maks **ett** glød-element per flate (fartsstrekene teller når merket er med) |
| **ull** | `#F5F3EF` | Bakgrunn, og tekst på fjord |
| **bark** | `#23201D` | Tekst |

Regelen er: fjord er brandet, glød er appetitten.

### 3.2 Utvidet app-palett (Kunde Bergen)
| Rolle | Hex |
|---|---|
| Fjord dyp / skygge | `#173E48`, `#1B4A57`, `#0F1F2B` (nattblå skygge) |
| Fjord lys (gradient-topp) | `#2A6272` |
| Mint: haker, aktiv tilstand, «live»-prikk | `#5CE0B8` (glød: `box-shadow:0 0 8px #5CE0B8`), lys `#7FF0CB` |
| Oransje CTA-gradient | `#F9A273` → `#F26D3D` 56 % → `#DD5A25`, underkant `#C4491A` |
| Oransje alternativ | `#F58A55`→`#E95C2C` · `#F2884E`→`#E0662C` |
| Rust (feil, advarsel på lys) | `#B9441A` |
| Gull / lys i vinduer / Ægil | `#F2C14E`, `#FFCE7A`, `#FFD98A`, `#D9A254` |
| Grønn (suksess på lys flate) | `#2E7E4F`, `#3F8F5F`, `#2E6B47` |
| Tåke / tekst på fjord | `#DCE9EC`, `#9FB6C2`, `#B9CBD5`, `#9FD3DE` |
| Lys bakgrunn app | `#E2DFD8` (skall) · `#F5F3EF` (ark) · `#FBFAF6` (kort) |
| Grå tekst | `#57534B` (sekundær) · `#6E6862` · `#8C847C` (tertiær) · `#9A9188` |
| Bryggen-gavler | `#7A3A2A`, `#8E3B2E`, `#E1642E`, `#C8443A`, `#E9E2D2`, `#D9A254` |
| Tre / båt | `#3A3128`, `#3E372F`, `#3E3020`, `#4E3E28`, `#2C2114` |

Kontrast: tekst skal ha minst 4,5:1. Hvit eller ull på fjord er ok. Bruk aldri halvgjennomsiktig tekst på oransje.

## 4. Typografi

**Brand:**
- Bruk Schibsted Grotesk 800 til overskrifter, priser og tider. Letter-spacing er −0.035 til −0.04 em.
- Bruk Inter 500/600 til brødtekst.

**App (Kunde Bergen):**
- Bruk Plus Jakarta Sans. Vekt 800 er dominerende (titler, knapper, labels), 700 brukes til sekundærtekst og 600 til brødtekst.
- Størrelser:
  - Brødtekst: 12–13,5 px
  - Labels og metadata: 10–11,5 px
  - Kortitler: 14–18 px
  - Hero-titler: 22–40 px
- Letter-spacing:
  - Titler: −0.01 til −0.03 em
  - Små versal-labels: +0.06–0.08 em (f.eks. «TJENT NÅ», «ÆREND AI FORESLÅR»)
- Bruk tabulære tall på alt som er kroner og klokkeslett.
- Bruk `text-wrap: pretty`.
- **Aldri** kursiv, aldri et farget enkeltord i en overskrift og aldri to utropstegn.

## 5. Stemme og tekst
- Skriv i du-form, med sentence case og korte setninger.
- Hovedslagordet er **«Alt du trenger, ett ærend.»**
- Kampanjelinjer:
  - «Bergens eget ærend.»
  - «Det regner. Vi kommer likevel.»
  - «Kronene blir i byen.»
  - «Innen 18:15. Ikke «snart».»
  - «Prisen du ser er prisen du betaler.»
- Bruk konkrete tider og priser, ikke vage løfter.
- **Aldri:**
  - «Revolusjonerende»
  - «Bestill nå!!»
  - «Vi elsker mat»
  - engelske ord der norske finnes
  - «gratis» uten grunnlag
- Tall og format: «391 kr», «18:12–18:22», «Æ-42K» (ordrenummer), bindestrek «–» i intervaller og « · » som skilletegn i metadata.

## 6. Maskot: Ægil
- Ægil guider gjennom hele kundeappen i **snakkebobler**: onboarding, hjem, søk, sporing, Meg og AI-chat.
- Han ror trebåt fra kaien til kjøkkenet på Bryggen. Sporingen er en sammenhengende filmsekvens: han ror inn, går i land, går inn og ut av butikken og leverer.
- «Spør Ægil» / Ærend AI er kundens assistent. Den foreslår og finner ting, men bestiller aldri selv.
- Ægil er uttrykk for kundeappen. Partner og Bud bruker «Ærend AI» som avsender på agentforslag.

## 7. Bergen-motiver
- Motivene er Bryggen (gavlrekke med gule vinduer), Fløyen, Vågen, regn, trebåt, sjø og fjord.
- Sjø-hero har tre modi: **dag / kveld / regn**. Vannteksturen bakes til PNG én gang.
- Regn er diagonale 1 px-streker med `animation: regn` (translateY og fade).
- Splash og profiler har Bergen-scenen bak merket (himmelgradient `#7E93A3 → #9FB2BD → #456E7C → #2F5462` og gavler).

---

## 8. App-komponenter (Kunde Bergen)
Alle stiler er inline. Tallene nedenfor er de faktiske verdiene.

**Frostet glass på fjord (mørke flater):**
```
background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.07));
border:1px solid rgba(255,255,255,.22);
box-shadow:inset 0 1.5px 0 rgba(255,255,255,.3),0 14px 24px -16px rgba(4,18,26,.8);
border-radius:22px;  backdrop-filter:blur(14–26px) saturate(1.3–1.4);
```

**Fjord-flate (knapper og kort):**
```
background:linear-gradient(160deg,#2A6272,#1E4F5C 60%,#173E48);
box-shadow:inset 0 1.5px 0 rgba(255,255,255,.26),0 16px 28px -22px rgba(4,18,26,.7);
```

**Oransje CTA med 3D-dybde (primærhandling):**
```
height:52px; border-radius:18px; color:#FFFFFF; font-size:15px; font-weight:800;
background:linear-gradient(180deg,#F9A273,#F26D3D 56%,#DD5A25);
box-shadow:inset 0 1.5px 0 rgba(255,255,255,.4),0 2px 0 #C4491A,0 16px 24px -12px rgba(200,70,25,.9);
active: transform:translateY(3px)
```

**Hvite «klistremerke»-knapper og ikoner (lys flate):** hvit fyll, 2 px hvit kant og stablet skygge:
```
box-shadow:0 0 0 1px rgba(35,32,29,.06),0 3px 0 rgba(190,178,155,.85),0 4px 0 rgba(120,100,70,.3),0 7px 8px -4px rgba(35,32,29,.4),0 14px 16px -10px rgba(35,32,29,.45),inset 0 2px 3px rgba(255,255,255,.5);
```

**Ark (bottom sheet):**
- `border-radius:28px 28px 0 0`, bakgrunn `#F5F3EF`, grep 44×5 px `rgba(35,32,29,.22)`.
- Animasjon: `arkOpp .42s cubic-bezier(.2,.9,.3,1)`.
- Skygge: `0 -24px 44px -22px rgba(15,31,43,.7)`.

**Segment-toggle:**
- Nedsenket spor (`rgba(0,0,0,.28)` + `inset 0 2px 4px rgba(0,0,0,.35)`) med en pille som glir over (transform + background .25 s).
- Alle toggle-seksjoner skal animeres mykt.

**Inputfelt:** hvite kort med floating label, og fargeskygge ved validering (mint = ok, rust = feil).

**Søkefelt og AI-skrivefelt:**
- Mørk teal-pille (`#2B5F6E→#1E4F5C`), 58–62 px høy.
- Oransje Ægil-ikon foran, oransje mikrofonpille med Ægil og oransje lukkeknapp (22 px radius).

**Status-pille:** en mørk glassstripe nederst i vannkortet, med mint «live»-prikk (5 px og glød).

**Stegviser (onboarding):** aktiv node er oransje, fullførte steg har mint hake og linjen mellom stegene er oransje.

**Radier:**
- Pille/sirkel: `999px` / `50%`
- Kort: 18–22 px
- Innerkort: 12–16 px
- Chips: 8–10 px
- Ark: 26–28 px

**Bunnmeny:** hjem / utforsk / bestillinger / kurv / meg.

**Frakt-bøye i kurven:** over 300 kr lyser «Gratis frakt» grønt.

## 9. Bevegelse
- Legg alle `@keyframes` i `<helmet><style>`, med norske navn. Kunde Bergen har ca. 300 slike.
- Bruk `transform`/`translate3d` (GPU). **Ikke bruk `filter: drop-shadow` på animerte lag**, det hakker.
- Easing:
  - Inn og ark: `cubic-bezier(.2,.9,.3,1)`
  - Sprett: `cubic-bezier(.3,1.2–1.5,.5,1)`
  - Film og kamerabevegelse: `cubic-bezier(.62,.02,.34,1)`
- Varighet:
  - Trykk: `transform .12–.16s ease`
  - Tilstandsskifte: .2–.3 s
  - Ark: .42 s
  - Skjerm inn: .26 s
- Produkt- og kategoribytte skal ha en myk overgang (fade og translate), aldri et hardt kutt.
- Respekter `prefers-reduced-motion` og slå av animasjonen.

## 10. Skjermer i Kunde Bergen (referanse)
- Flyten er Laster → Splash → Onboarding (landing, verv, org, vilkår, konto, reg, logg, telefon, kode, ferdig) → Hjem.
- Hjem har sjø-hero, fjordfiske-knapp, napp-kort, kategorivindu, forundringspose, utforsk og Ægil-relevanskort.
- Øvrige skjermer: Utforsk, Kategori, Butikk (Burger King: seilas, dreieskive, kjøkkenluka og søk), Kurv, Kasse og Sporing (stadie 0–3) → **Avslutt** → Meg (poeng, nivå, premiehylla, Ægil velger, Fløyen-ligaen og oppdrag), Fjordfiske/premiefangst og Ærend AI («agent»).
- Ark: adresse, dør, info, levering, betaling og hjelp (ring bud, melding til bud, finner ikke døra, noe mangler, kundeservice), leveringskode (PIN), QR og kart.
- Levert-skjermen er fjernet. Avslutt går rett til Meg med «Levert · +34 poeng».

## 11. AI-agentene (gjelder alle tre appene)
- Alle agentene er **foreslå-for-godkjenning**. Ingen agent tildeler ordre, endrer status eller flytter penger.
- Det finnes fire agenter:
  - **Produktonboarding** (Partner): lager utkast fra Kassal.app/EAN. Butikken godkjenner hvert produkt.
  - **Budkommunikasjon / WhatsApp** (Partner + Bud): tilbudet merkes «Fra Ærend AI» og har samme vilkår og kappløp som andre tilbud. Budet kan slå av varselet i profilen.
  - **Betalingssortering** (Partner + Bud): statusene er Foreslått → Godkjent → Utbetalt. Ærend-teamet godkjenner.
  - **Spør Ærend AI / Ægil** (Kunde): finner produkter og butikker. Kunden bestiller selv.
- Forslagskortet ser likt ut i alle appene:
  - Fjord-flate med mint etikett «ÆREND AI FORESLÅR»
  - Handlingene Godkjenn (oransje) / Endre / Avvis
  - Historikk med klokkeslett

## 12. Brand utenfor appen (kort)
- Hvert medium har faste regler:
  - **Appikon:** fjord-flate med merket. Lys variant på ull. Profilbildet er rundt.
  - **Plakat og OOH:** ett budskap per flate, med regnstreker og ekte butikknavn og tider.
  - **Sosiale medier:** fjord-flate med én rett og ekte pris. Merket står nede til høyre, alltid i samme størrelse og vinkel. Story har Bergen-scenen bak og én CTA i glød, med maks to linjer tekst.
  - **Emballasje og kjøretøy:** pose, eske og fjord-varebil med merket og «rend».
  - **Budets klær:** fjord-regnjakke med merket på ryggen (20 cm), bryst 30 mm og vevd lue. Refleks-kant på ryggtrykket. **Aldri** «Bud» eller slagord på klærne.
  - **Partner:** vindusmerket «Vi leverer med Ærend» (12 cm), visittkort på fjord.

## 13. Sjekkliste før levering
1. Er fargene fra paletten (bre bare i merket, maks ett glød-element per flate)?
2. Er merket vinklet −5° på riktig nivå (full, flat eller mono) for størrelsen?
3. Er typografien riktig for laget (brand: Schibsted, app: Plus Jakarta)?
4. Er teksten på bokmål, i du-form og uten utropstegn-spam, med konkrete tider og priser?
5. Er animasjonene GPU-vennlige, uten drop-shadow på animerte lag, og respekterer de reduced-motion?
6. Er status server-autoritativ, har 422-kodene egne tilstander, og kan strengene mappes til ARB?
7. Er det ingen Reen Dugnad-elementer (Nunito, squircle, lilla) i Ærend?
