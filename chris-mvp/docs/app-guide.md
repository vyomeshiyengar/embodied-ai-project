# EACP playbook: how it works

## Pages
- `/` Welcome: the EACP wordmark over a 3D street, and **Start**.
- `/playbook/` chooses a sector (`/explore/` redirects there).
- **Sector steps** (`/sectors/<slug>/...`), with Back and Next at the bottom of each, and a breadcrumb that switches sector on the same step:
  1. **Overview** (`/sectors/<slug>/`): a short summary (stage, up to three points, why it matters, who's involved), then **type cards** above the **3D world**, with a detail panel. Each panel has a **Today / In 3 to 5 years** switch: Today shows examples and what happened when adopted; In 3 to 5 years shows `progression`, or else the researched `outlook`. Cards and world stay in step through two window events (`eacp-world-select`, `eacp-world-picked`). `?type=<id>` deep-links. Then **Benefits** (documented positive impacts, with technology chips), **Stakeholders**: category cards above a 3D roundtable, with a detail panel (`?stakeholder=<key>` deep-links), and **Public response**: what residents did and what happened next, case by case. Old `story/`, `types/` and `city/` URLs redirect here.
  2. **Risks:** Likely, Black swan, Looking ahead. Technology chips filter the risks, using `type_ids` set from `scripts/risk-types.mjs`, the team's reading of the research for sector owners to review. Each risk also carries one or two **MIT AI Risk Repository** domains (the 7 domains of its Domain Taxonomy, airisk.mit.edu), set from `scripts/risk-domains.mjs` by unique risk id prefix; the build fails if a risk matches no prefix or more than one. A domain filter row combines with the technology filter, and `?tech=` and `?domain=` deep-link. Risk cards across the top, the selected risk full width below.
  3. **Regulations:** layers Global (non-US), Federal, State, City and local, Standards, and Gaps.
  4. **On the map** (`/sectors/<slug>/map/`): the map locked to the sector, with a link to the full `/map/`.
- `/toolkit/`: the mental model cycle, and tools filtered by step or status. Hover or focus a tool for a one-liner; select it for examples and sources. `?tool=<id>` deep-links. `/recommendations/` redirects here.
- `/map/`: every case and place worldwide, with a sector filter, hover cards and a detail drawer. `?sector=` and `?place=` deep-link.
- `/glossary/`: terms by sector, with search. Each term has an anchor (`#g<sector>-<term>`).
- `/about/`: who made it, how facts are sourced, open source and access.

## The 3D world (`src/world/`)
- `CityWorld.tsx`, `Landscape.tsx`, `ZoneTile.tsx`, `models.tsx` and `schema.ts` come from Vyomesh's MVP (`vyomesh-mvp/src/components/world/`). They are low-poly scenes built from three.js primitives, with no model files.
- `layouts.ts` builds each sector's world at build time:
  - **Sectors 01, 05, 06, 08, 09:** Vyomesh's scene layouts (`departments/*.json`: ground, roads, zones, where his machines stand).
  - **Other sectors:** a connected city landscape sized for their technologies.
  - **Our types:** each is mapped to one of his models by name (`KIND` table) and placed in a matching zone.
- `WorldIsland.tsx` is the React island on the Overview. It loads when visible. Without WebGL it shows a short note, and the cards still work.

## GovEx handoff feedback (Dec 2026)
All of it is built from existing sourced fields; nothing new is written.
- **Stakeholders** (`src/components/Stakeholders.astro`, `src/lib/people.ts`, scene in `src/world/Roundtable.tsx` and `StakeholderIsland.tsx`): the people each risk names (`who_affected`, `most_vulnerable`), split into short phrases and grouped into City government, Emergency services, Workforce and businesses, and Residents and communities by a keyword table (the team's reading; edit `RULES` and `NOT_PEOPLE` there). Players become Industry: operators and vendors. Each category's one-line description lives in `GROUPS`. The 3D roundtable is illustrative: one cluster of low-poly figures per category; hover for a preview, select (or pick a card) for the full list. Cards and scene stay in step through `eacp-stake-select` and `eacp-stake-picked`; the cards work without WebGL.
- **Related technologies** (`src/lib/families.ts`): in each technology's panel, others of the same kind in this sector and in other sectors, grouped by the 3D world's `kindFor` mapping. Edit `FAMILY_OF` to regroup. Risks that apply to several technologies say "Shared across N technologies".
- **Trust signals:** the footer shows the newest sector "as of" date and a "Report a correction" link (a GitHub issue, `CORRECTION_URL` in `src/lib/site.ts`). About has "How this stays current" and "Cite this".

## Glossary hovers
`src/scripts/glossary-hover.ts` marks the first use of each glossary term in each section of a page (each tab panel counts separately). Hover or focus shows the definition in the shared tooltip (`src/scripts/popover.ts`). Terms come from `/glossary-terms.json` (`src/lib/glossary.ts`). Headings, links, buttons, tabs and maps are skipped.

## Content
- **Sector content:** `src/content/sectors/NN-slug.yaml`, validated by the zod schema in `src/lib/content.ts`. It was generated from the team's research docs by an importer that lives with those docs in Chris's research repo (neither is in this public repo). Here, edit the YAML directly, or ask Chris to re-import after a sector doc changes.
- **Toolkit content:** `src/data/toolkit.json`, validated by `src/lib/toolkit.ts`.
- Rules: copy, never invent. Every fact keeps a source and a date. The app never imports or shows interview notes.

## Review status
`docs/review-inventory.md` lists entries still without a linked source or a documented case. Regenerate it with `npm run content:review` after editing content.

## Sources mode
Items without a linked source show "Source pending". `npm run build:strict` leaves them out, for tests with officials.

**Phase 2 research (benefits, public response, outlooks).** Researched on the web in Dec 2026 and marked `review: pending`, so each shows a "Pending team review" tag and `build:strict` leaves it out. The research lives in `docs/research/phase2/NN.json` (one file per sector) and is listed for owners in `docs/research/phase2-research.md`. `python3 scripts/apply-research.py docs/research/phase2/NN.json` writes a file into its sector YAML between `# phase2:begin` and `# phase2:end` markers (re-running replaces the earlier insert); `python3 scripts/phase2-report.py` regenerates the review list. To approve an item, delete its `review: pending` line in the YAML. `npm run content:report` counts pending items per sector. Technologies with no sourced outlook show "Not researched yet".

## Deploy
Static output in `dist/`. Vercel settings are in `vercel.json` (Root Directory `chris-mvp`); any static host works. To host under a sub-path, build with `BASE_PATH=/eacp/ npm run build`.

## Accessibility
- **Target:** WCAG 2.2 AA.
- **Keyboard:** every tab list, card and 3D label works by keyboard.
- **Map:** has a list view.
- **Motion:** the header's "Reduce motion" switch, or the system setting, stops camera movement.
