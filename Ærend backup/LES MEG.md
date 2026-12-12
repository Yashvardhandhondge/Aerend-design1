# Ærend — komplett backup

Dato: 6. september 2026

## Slik åpner du filene
Legg hele mappen på maskinen din og åpne en `.dc.html`-fil i nettleseren. `support.js` og `assets/` må ligge i samme mappe (de gjør det i denne pakken). Sidefilene (`AEgil-tweak`, `AErend-agent-C`, `AErend-bud-B`, `AErend-partner-P`) lastes automatisk av hovedfilene — ikke flytt dem.

## Prototypene

**Ærend Kunde Bergen.dc.html** — kundeappen.
- Hjem i tre soner med vindusscene, kategorier i sjøen, Fjordfiske og Forundringspose
- Butikk og kategori som levende feed, kasse, sporing, Meg med saldo og ligaer
- Varsler-senteret (bjelle, 13 varseltyper, sveip for Fjern / Ikke slike varsler)
- Ægil-chatten med animert Ægil i headeren, minne, nivåer og gamifisert onboarding
- Tweaks: 34 chat-tweaks (T01–T34) + 4 agentfunksjoner (C1 Gaveagenten, C2 Noe galt med bestillingen, C3 Bestill fra bilde, C4 Dørtolkning)
- Avspilling: «Tweaks»-knappen i Ægil-chatten åpner listen; ‹ › blar gjennom alle tilstandene

**Ærend Bud.dc.html** — budappen.
- Av vakt, på vakt, tilbud med nedtelling, åtte etapper, bevis, problem, inntjening, onboarding
- Tweaks: B1 Flerspråklig live-modus, B2 Problem med stemme og bilde, B3 Dørnotat med stemme, B4 Forklar turen, samt «Språk i live-modus»
- Avspilling: «Agent-tweaks»-chip over telefonen. Inngangene i appen: hold-for-å-snakke i Meld problem, «Forklar» på Oppdrag fullført og i Inntjening, «Si noe om døren for neste bud», Språk i menyen

**Ærend Partner.dc.html** — partnerappen.
- Drift med fire ordrestadier, Trenger deg, varer, poser, feed, innsikt, oppgjør, onboarding
- Tweaks: P1 Skriv beskrivelsen, P2 Bildeforbedring, P3 Kampanjeforslag, P4 Sett opp med Ægil, P5 Åpningstidsunntak
- Avspilling: «Agent-tweaks»-chip over telefonen, og radene under Mer

## Spesifikasjonsark (alle tilstander side om side)
- `Ærend Kunde - agentfunksjoner C1-C4.dc.html` — 33 rammer, med koherensramme kunde/bud
- `Ærend Bud - agentfunksjoner B1-B4.dc.html` — 29 rammer, natt- og storværvarianter
- `Ærend Partner - agentfunksjoner P1-P5.dc.html` — 33 rammer, tre koherensrammer
- `Ægil-chatten - tweaks.dc.html` — alle 34 chat-tweaks med av/på og tre hele samtaler
- `Ærend Bud og Partner - register og system.dc.html` — register og systemark

## Merk
Tweaks-panelet er en del av designverktøyet. Åpner du filene i en vanlig nettleser, brukes standardverdiene (alle på, unntatt T32 Ukens lille oppdrag). Brytere inne i appene («Tweaks»- og «Agent-tweaks»-arkene) virker uansett.
