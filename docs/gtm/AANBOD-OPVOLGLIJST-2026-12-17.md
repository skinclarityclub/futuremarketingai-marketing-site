---
title: Aanbod volgt de site, opvolglijst (17-12-2026)
tags:
  - '#gtm'
  - '#aanbod'
created: 2026-12-17
source: kaart 510 (zaak 2ca9d886), Daley koos de live site als leidend
---

# Opvolglijst bij het gelijktrekken aan de live site

Niets uit deze PR is verstuurd of gepubliceerd. Het contract gaat nooit naar een prospect voordat Daley de definitieve tekst zelf heeft gelezen en de juridische review klaar is.

## 1. Wat de site niet zegt: voorstel per punt (Daley beslist)

| Punt | Oud | Voorstel |
|---|---|---|
| Maandelijkse strategie-call | in script, mails, contract | Schrappen. Een directe WhatsApp-lijn staat wel op de site. Wil Daley een call, dan als wens en niet als belofte |
| Feedbackplicht (maandelijks, 15 min) | contract art. 6.1 en 6.3 | Alleen als uitnodiging, niet als verplichting (contract art. 6) |
| Testimonial en case study | contract art. 6.2 | Alleen met voorafgaande schriftelijke goedkeuring van het bureau over de inhoud; geen termijn van 3 maanden |
| Slack | script, contract | Schrappen, staat niet op de site |
| Prioriteit bij nieuwe features | script, contract | "Inspraak op wat we daarna bouwen" (site) |

## 2. Wat de site zelf tegenspreekt (Daley en jurist)

1. Opzeggen: prijspagina (`fmai-nextjs/messages/nl.json:1179`) zegt per maand, vóór de volgende periode; de servicevoorwaarden (`:1736`) zeggen 30 dagen schriftelijke opzegtermijn voor beide partijen. Het contract volgt nu de prijspagina.
2. Export: 30 dagen vanaf opzegging (`:1183`) tegenover vanaf beëindiging (`:1736`).
3. Partij, recht en forum: de site noemt FutureMarketingAI OÜ, Ests recht en de rechtbank van Harju in Tallinn (`:1712`, `:1740`); het sjabloon is Nederlands.
4. Aansprakelijkheid: twaalf maanden betaalde vergoedingen (`:1728`) tegenover één maand in het sjabloon.
5. Over-ons-tijdlijn op de site (`nl.json:972`, `en.json:972`): "De eerste 10 plekken aangekondigd" naast 3 plekken op de pricing-pagina. Dit is openbare tekst en gaat eerst langs Daley; niet aangepast.

## 3. Ongecontroleerde algemene claims in de interne documenten (geen onderdeel van het aanbod)

Codex vond ze in deze documenten; ze zijn niet aangepast, wel gemarkeerd met een noot bovenaan. Controleer ze met een bron of schrap ze voor je iets publiceert:

- `linkedin-content-calendar.md`: de 95%/5%-claim, drie jaar werkervaring, twaalf maanden bouwtijd, vijftig gesprekken, bereik- en algoritmecijfers, piekuren.
- `linkedin-profile-copy.md` (regel 158-168): bereik- en responscijfers (32% bij twee verschillende uitkomsten).
- `outreach-templates.md`: responspercentages, Sales Navigator-prijs, DDMA-ledenaantal.
- `demo-video-script.md`: "rapportages die niemand leest", aantal tools, distributiecijfers.
- `launch-checklist.md`: regel 53 en 148, dezelfde soort cijfers.
- Profielnaam: de site noemt Daley van Diest; het oude profieldocument noemde een andere achternaam (aangepast naar de site).

## 4. Buiten deze PR

- Vault: `Agency/Pricing.md` en `Agency/FutureMarketingAI Marketing Context.md` zijn direct bijgewerkt (de site is canoniek).
- fma-app: `docs/brand/fmai-founder-golden-set.md`, `fmai-founder-voice.md` (voorbeeldposts met EUR 997) en `scripts/cm-regression/challenge.json`, `scripts/cm-reader-calibrate/manifest.json` (regressietests met EUR 997, tien merken): niet aangepast; ze sturen de contentmotor en vragen een eigen beslissing en toets.
- De drie klaarliggende mails blijven liggen.
