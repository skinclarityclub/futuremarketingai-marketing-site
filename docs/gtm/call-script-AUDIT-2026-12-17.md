---
title: Verkoopscript nagelopen tegen de live site (17-12-2026)
tags:
  - '#gtm'
  - '#sales'
  - '#audit'
created: 2026-12-17
source: PR 138, fmai-bureau, opdracht regisseur
---

# Verkoopscript nagelopen tegen de live site

Uitgangspunt van de regisseur: de live site is leidend. Welk aanbod uiteindelijk geldt, beslist Daley; de tekstwijzigingen in `call-script.md` (zelfde PR) volgen de site en zijn een voorstel. Bron live site: https://future-marketing.ai/nl/pricing (`fmai-nextjs/messages/nl.json`, namespace `pricing`; constanten `fmai-nextjs/src/lib/pricing-data.ts:26-35` en `src/lib/constants.ts:10-11`; gecontroleerd op origin/main na PR 137).

## A. Het aanbod: script tegen site

| # | Punt | Script (oud, regel) | Site letterlijk (url, regel) | Wat een prospect nu kan horen | Voorstel |
|---|---|---|---|---|---|
| 1 | Maandprijs | "EUR 997 per maand, alle vaardigheden inbegrepen" (r.180) | "Clyde kost €{price} per maand excl. btw, met {included} klantmerken inbegrepen en €{extra} per extra klantmerk" = 1.297, 5 merken, 199 extra (pricing, nl.json:1072; pricing-data.ts:27-30) | 997 in het gesprek en 1.297 op de site: 300 per maand verschil, op de eerste dag zichtbaar | 1.297 excl. btw voor 5 klantmerken |
| 2 | Aantal plekken | "We openen nu 10 plekken voor oprichtersleden" (r.175) | "Drie plekken tegen de introductieprijs. Daarna is hij weg." (nl.json:723); FOUNDING_SPOTS_TOTAL = 3 (constants.ts:10) | 10 plekken tegenover 3 | 3 plekken |
| 3 | Normale prijs | "Normaal wordt dat EUR 1.997" (r.181) | "We verwachten rond de €2.400-2.500 per maand voor 5 klantmerken" (nl.json:1146; pricing-data.ts:42 REGULAR_EXPECTED) | 1.997 als anker; de site noemt 2.400-2.500 als verwachting | Verwachting noemen, nooit als vaste prijs |
| 4 | Vastzetten | "levenslang vast" (r.181), "de prijs stijgt nooit zolang je lid bent" (Bezwaar 1) | "Prijs {lock} betaalde maanden vast" = 12; "daarna betaal je {loyalty}% minder dan de reguliere prijs, zolang je klant blijft" = 30% (nl.json:1085, 1090; pricing-data.ts:33-34) | Levenslang tegenover 12 maanden: een belofte die de site niet doet | 12 betaalde maanden, daarna 30% korting |
| 5 | Looptijd en opzeggen | "minimale looptijd is 6 maanden ... 30 dagen opzegtermijn ... Geen lock-in" (Bezwaar 4) | "Je zegt per maand op, vóór de volgende periode, zonder boete" (pricing.faq.items.q5, nl.json:~1179); "maandelijks opzegbaar" (nl.json:1085) | Zes maanden minimum tegenover maandelijks opzegbaar | Maandelijks opzegbaar; vermeld dat prijsbescherming vervalt bij stoppen of pauzeren (zelfde q5) |
| 6 | Proef | "pilot van 2 weken" (Bezwaar 2), "30 dagen ... in feite jullie pilot" (Bezwaar 7), "Na 30 dagen evalueren we samen" (Bezwaar 5, Fase 7) | "Is er een proefperiode? Nee. De introductieprijs is zelf de openingsdeal. Je begint met een gesprek van 30 minuten ... Je zegt per maand op." (pricing.faq.items.q4, nl.json:1175) | Een pilot en een 30-dagen-evaluatie die niet bestaan | Geen proefperiode; wel gesprek van 30 min, dan vier weken onboarding, per maand opzeggen |
| 7 | Wat is inbegrepen | "Alle 6 vaardigheden: content, social media, ads, leads, voice en reporting" (r.179) | "Advertenties, AI-video en voice-over zitten er niet in." (nl.json:1096); "Voice Agent en Reel Builder staan nog op binnenkort." (nl.json:1123) | Ads en voice beloofd die niet in het aanbod zitten (voice bestaat nog niet) | Het hele product per klantmerk (strategie, content, goedkeuring, publicatie, rapportage); ads, video, voice-over uitgesloten |
| 8 | Onboarding | "white-glove ... wij configureren alles. Jij hoeft niks te leren. ... 15 minuten per maand" (Bezwaar 3) | "€0 onboarding: Daley zet de start van vier weken met je op" (nl.json:1083); "Vier weken, en ongeveer tien uur van jouw tijd in de eerste maand" (pricing.faq.items.q7, nl.json:1187) | 15 minuten tegenover ongeveer tien uur in de eerste maand | Vier weken, ongeveer tien uur, EUR 0 |
| 9 | Extra's | "Maandelijkse strategie-call" (r.183), "WhatsApp of Slack" (r.182), "Prioriteit bij nieuwe features" (r.184) | "Een directe WhatsApp-lijn met Daley" (nl.json:1115); "Dat bepaalt wat er daarna gebouwd wordt" (nl.json:1088). Strategie-call en Slack staan nergens op de site | Twee extra's die niet in het aanbod staan | Alleen WhatsApp-lijn en inspraak noemen |
| 10 | Productnaam | "AI Marketing Medewerker" (r.14, 35, 119, 173) | De site heet het product Clyde | Een naam die de site niet gebruikt | Clyde |
| 11 | Plekken-druk | "De plekken gaan snel" (Bezwaar 6) | FOUNDING_SPOTS_TAKEN = 0 (constants.ts:11); badge "{taken} van {total} plekken bezet" (nl.json:4563) | Schaarste-claim bij 0 van 3 bezet | "Er zijn 3 plekken", geen tempo-claim |

## B. Overige beloften, cijfers en vergelijkingen

| Regel | Zin (oud) | Oordeel | Bron | Voorstel |
|---|---|---|---|---|
| 103 | "halen er misschien 5% van de waarde uit" | niet te bewijzen | geen bron | Weggehaald |
| 123 | "content die klinkt alsof jullie team het heeft geschreven" | te sterk | site: "in de merkstem van die klant ... Alles komt als concept bij jou binnen" (skills-index.make.sub, nl.json) | Merkstem + concept + akkoord |
| 127 | "de AI kent ... jullie klantdata" | te sterk | site: Clyde bewaart per klant "de merkstem, de strategie, de agenda en de rapporten" (pricing.faq.items.q1) | Geheugen per klant |
| 133 | "automatisch gepland en geplaatst op alle kanalen" | te sterk | site: "Niets gaat live zonder jouw akkoord" (pricing.included.items.n2, nl.json:1104); kanalen: Instagram, Facebook, LinkedIn, TikTok, YouTube, X en Threads waar ze passen (n6) | Na akkoord inplannen; akkoord benadrukken |
| 137 | "past de boodschap aan per kanaal" | klopt | pricing.credits: "een variant voor een ander kanaal" | "per kanaal een variant" |
| 143, 147 | weekrapport "automatisch" bij elke klant, "huisstijl", "stuurt het door" | te sterk | `src/app/api/cron/client-report/route.ts:121-130` (alleen klant met rapportagevaardigheid actief), `:278` (geen gemeten activiteit = overgeslagen), `:175` (brand_name = org.name); site: "Per klant een weekrapport uit de echte cijfers, dat je klant in zijn portaal leest" (skills-index.measure.sub, nl.json:3485) | "Per klant een weekrapport in de app, uit de echte cijfers"; geen "elke klant", geen huisstijl, geen "stuurt door" |
| 149 | "brengt dat terug naar minuten" | niet te bewijzen | geen meting | Tijdwinst samen meten in de onboarding |
| 153 | Lead Qualifier "gescoord en gekwalificeerd" | te sterk | site: DM-automatisering, trefwoord geeft een DM met link, "jij keurt het goed" (skills-lead-qualifier.hero.subtitle) | Beschrijving van de site |
| 154 | Ad Creator "gegenereerd en geoptimaliseerd" | te sterk | "Advertenties en het beheer daarvan zitten niet in het aanbod." (skills-ad-manager.faq.items.q3) | Niet aanbieden |
| 155 | Voice Agent "24/7 beantwoord" | klopt niet | "Voice Agent ... binnenkort" (pricing.included.soon, nl.json:1123) | Niet als beschikbaar noemen |
| 186, 195-196, 208 | "minder dan een derde van een junior marketeer", "EUR 3.000-5.000", "werkt 24/7, wordt niet ziek" | niet te bewijzen / te sterk | 1.297 tegen 3.000-5.000 is 26-43%, dus niet altijd minder dan een derde; geen bron voor het juniorsalaris; "24/7" staat niet op de site (credits kunnen op raken: pricing.credits.body2) | Per klantmerk: ongeveer EUR 259 (pricing.faq.items.q11, nl.json:1203) |
| 212 | "de AI is getraind op jouw merk" | te sterk | Clyde leest het merk, het wordt afgestemd (q7); trust.faq.items.training: het model wordt niet op klantdata getraind | "leest per klant het merk, samen afstemmen tot het klopt" |
| 224 | "onze eerste klant ... resultaten veelbelovend" | niet te bewijzen | site: "Case · onze eerste klant" (nl.json:2874), "SKC is onze eerste klant" (nl.json:972) | Alleen noemen wat de case-pagina openbaar zegt |
| 255 | "ik hou er graag eentje voor jullie vast tot [datum]" | niet te bewijzen | geen reserveringsproces op de site | Alleen beloven als dat echt kan; ongewijzigd laten staan |

Gelijk gebleven: gespreksopbouw, vragen, luistersignalen, bezwaarbehandeling als structuur (Fase 1-3, 6-7), de checklists, Call Metrics. De demo-structuur van de vaardigheden is alleen herschreven waar een belofte afweek.

## C. Waar het oude aanbod nog meer staat (alleen gelezen, niet aangeraakt)

Het oude aanbod (997, 10 plekken, levenslang, 6 maanden, "AI Marketing Medewerker", "alle 6 skills") staat niet meer op de site of in de chatbot- en LLM-teksten (concierge-kb, support-kb, llms.txt en llms-full.txt zijn gelijk aan de site). Het staat nog wel in:

| Plek | Wat | Risico |
|---|---|---|
| `docs/gtm/founding-member-agreement.md` (r.45, 78, 88-94, 112) | Het contractsjabloon: EUR 997, regulier 1.997, levenslang vast, minimale looptijd 6 maanden, 10 oprichtersleden | Hoog: het wordt na de call opgestuurd (script Fase 7) en spreekt de site direct tegen. Niet in deze PR aangepast, het is een contract: Daley beslist |
| `docs/gtm/outreach-templates.md` (r.151-153, 161, 171-172, 191, 197, 261-301) | Mailsjablonen met 10 plekken, 997/1.997, maandelijkse strategie-call, levenslang, 6 maanden, junior-vergelijking | Hoog: klaarliggende mails |
| `docs/gtm/linkedin-profile-copy.md` (r.40-48, 62-70, 82-83, 108-138) | Profieltekst: "6 inplugbare skills", EUR 997 (normaal 1.997), 10 plekken, "voor altijd vergrendeld" | Hoog als dit zo op LinkedIn staat (niet te zien vanuit de repo; Daley of regisseur controleert het profiel) |
| `docs/gtm/linkedin-content-calendar.md` (r.71, 73) | Lanceringspost: 10 plekken, EUR 997, alle 6 skills, link futuremarketingai.nl | Middel |
| `docs/gtm/demo-video-script.md` (r.52, 119-124) | "Zes inplugbare skills ... 24/7", "10 marketingbureaus ... EUR 997 ... voor altijd vergrendeld" | Middel (voor een video) |
| Live site, `fmai-nextjs/messages/nl.json:972` (en `en.json:972`) | Tijdlijn op de over-ons-pagina, Q1 2026, "current": "De eerste 10 plekken aangekondigd." | Laag tot middel: historisch bedoeld, maar staat als huidige mijlpaal en noemt 10 tegenover 3 op de pricing-pagina. Niet aangepast; eigen beslissing |
| Vault `Agency/Pricing.md` ("Canonical", actueel per 2026-05-06) | EUR 997/1497/1997 + 697 founding, "levenslang, 10 plekken" | Hoog voor wie de vault als bron leest: heet "Canonical" maar is van mei |
| Vault `Agency/FutureMarketingAI Marketing Context.md` (r.75, 81, 125) | "Founding Member: EUR 997/mo", anker "junior marketeer EUR 45K/jaar tegen EUR 997" | Middel: marketingcontext die een contentmotor kan lezen |
| `docs/brand/fmai-founder-golden-set.md` (r.65, 75, 199) en `docs/brand/fmai-founder-voice.md` (r.134) | Voorbeeldposts met EUR 997/maand als echt getal | Middel: voorbeelden waarop FMai-posts gesteld worden |
| `scripts/cm-regression/challenge.json`, `scripts/cm-reader-calibrate/manifest.json` (fma-app) | Regressietests van de contentmotor met EUR 997, tien merken, 299 per extra merk | Laag: testbestanden, geen uitgaande tekst |
| `docs/plans/*`, `.planning/*` | Historische plannen | Geen: geschiedenis |

Niet kunnen controleren: LinkedIn zelf, mails die buiten de repo klaarstaan, offertes die al verstuurd zijn. Dat vraagt toegang tot accounts (Daley).
