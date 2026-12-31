# Embodied AI City Playbook (EACP): the live playbook

A web playbook that gives city staff a shared mental model of embodied AI (robots, drones, autonomous vehicles) across 10 city sectors: which technologies exist, likely and black swan risks, which regulations apply around the world, and documented cases on a map. Built by the CMU Heinz Policy Innovation Lab team for the Bloomberg Center for Government Excellence (GovEx).

This folder is the version the team shares with our GovEx partner. It has no accounts or personal features. Chris Oueis keeps a fuller working version (sign-in, Share, MyEACP, a photo-real 3D city) in a separate repository; shared features are built there first and copied here.

Static site: Astro, TypeScript, plain CSS, React Three Fiber for the 3D world, MapLibre GL for the map. No server, database, accounts or API keys.

## What's in it
- **Playbook:** choose a sector, then four steps:
  - **Overview:** a short summary, then the sector's technologies as cards above a 3D world. Pick a card or a label in the world to read how it operates, where it runs, related technologies and what happened when cities adopted it, with sources. A switch shows each technology today and in 3 to 5 years. Below, **Benefits**, **Stakeholders** (a 3D roundtable of the groups these technologies touch; hover or pick a group to see who it includes) and **Public response** (what residents did and what happened next).
  - **Risks:** likely, black swan and looking ahead, filtered by technology and by MIT AI Risk Repository domain. Risk cards sit across the top; the selected risk reads full width below, with Previous and Next.
  - **Regulations:** Global, Federal, State, City and local, and Standards layers, plus gaps.
  - **On the map:** the sector's cases and places, inside the flow.
- **Toolkit:** the team's mental model as a cycle (Understand the tech; Assess risks and reversibility; Run a small time-boxed experiment; Decide, adapt or roll back), then tools cities have used or are piloting, with sources, and the team's three proposals.
- **Technologies across sectors:** where the same kind of machine shows up in several sectors.
- **Map:** every documented case worldwide.
- **Glossary:** every term from the research. Terms used anywhere in the site show their definition on hover or focus.
- **About:** who made it, how facts are sourced, and the open-source licenses.

**What's real and what isn't:** every fact shows a source and an "as of" date. The 3D world is illustrative. The research behind the global cases, global rules and toolkit is in `docs/global-cases.md`, `docs/global-regulations.md` and `docs/toolkit.md`; `docs/review-inventory.md` lists what is still unverified. Benefits, public response and outlooks are web research pending team review (`docs/research/phase2-research.md`); `npm run build:strict` leaves them out.

## Run it
Needs Node.js 22 (see `.nvmrc`).

```bash
cd chris-mvp
npm ci
npm run dev          # http://localhost:4321
```

Build and test:

```bash
npm run build
npx playwright install chromium   # first time only
npm test                          # pages, axe accessibility checks, flows, Overview 3D world, Toolkit, map
npm run check:public              # no interview notes or codes in the app
npm run content:review            # refresh docs/review-inventory.md after editing content
```

## Deploy on Vercel
Import this repository with **Root Directory** `chris-mvp`. Settings come from `chris-mvp/vercel.json` (Astro, `npm ci`, `npm run build`, output `dist`). No environment variables are needed. Turn on "skip deployments when there are no changes to the root directory" so commits to `vyomesh-mvp/` don't rebuild this site.

## Folder map
```
src/content/sectors/   sector content (YAML, one file per sector, schema-checked at build)
src/data/toolkit.json  Toolkit steps and tools (schema in src/lib/toolkit.ts)
src/pages/             welcome, playbook, sector steps, toolkit, map, glossary, about
src/world/             the 3D world on each Overview (from Vyomesh's MVP) and how our types are placed in it (layouts.ts)
src/lib/, src/scripts/ data, map, tooltips, glossary hovers, page scripts
src/styles/tokens.css  colors, fonts and spacing in one place
scripts/               reports, release check, static server
tests/                 Playwright + axe
docs/                  research notes; app-guide.md (how each part works); review-inventory.md (what is unverified)
```

## Credits and license
- **3D world:** Vyomesh Iyengar's design from his MVP (`../vyomesh-mvp/`), adapted to this site's colors and content.
- **License:** code under Apache 2.0 (`LICENSE`); written content (sector YAML, toolkit text, glossary, docs) under CC BY 4.0 (`../LICENSE-CONTENT.md`). Libraries and data: `THIRD_PARTY_NOTICES.md`. Map data © OpenStreetMap contributors, © OpenMapTiles; tiles by OpenFreeMap.
