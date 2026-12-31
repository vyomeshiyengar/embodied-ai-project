"""Write docs/research/phase2-research.md from docs/research/phase2/*.json (the review list for sector owners)."""
import glob
import json

def src(d, ids):
    m = {s['id']: s for s in d.get('sources', [])}
    out = []
    for i in ids:
        s = m.get(i)
        out.append(f'[{s["publisher"]}]({s["url"]})' if s else f'`{i}` (existing sector source)')
    return '<br>'.join(out)

def cell(t):
    return t.replace('|', '\\|')

lines = ['# Phase 2 research: benefits, public response, outlooks', '',
         'Researched on the web for the GovEx handoff (Dec 31, 2026). Every item below is in the app with `review: pending`, '
         'shows a "Pending team review" tag, and is left out of `npm run build:strict`.', '',
         '**To approve an item:** check the source, edit the text in `docs/research/phase2/NN.json` if needed, run '
         '`python3 scripts/apply-research.py docs/research/phase2/NN.json`, then delete `review: pending` from that item in the sector YAML. '
         'To reject one, delete it from the JSON and re-run the script.', '',
         'Vendor case studies and company figures are labeled as such in the text. Gaps are left as "Not researched yet" in the app.', '']
for f in sorted(glob.glob('docs/research/phase2/*.json')):
    d = json.load(open(f))
    lines += [f'## Sector {d["sector"]}', '']
    if d.get('benefits'):
        lines += ['**Benefits**', '', '| Item | Detail | Sources | As of | Status |', '| :-- | :-- | :-- | :-- | :-- |']
        lines += [f'| {cell(b["title"])} | {cell(b["detail"])} | {src(d, b["sources"])} | {b["as_of"]} | Pending review |' for b in d['benefits']]
        lines.append('')
    if d.get('public_response'):
        lines += ['**Public response**', '', '| Place | What residents did | What happened next | Sources | As of | Status |', '| :-- | :-- | :-- | :-- | :-- | :-- |']
        lines += [f'| {cell(r["place"])} | {cell(r["reaction"])} | {cell(r["city_action"])} | {src(d, r["sources"])} | {r["as_of"]} | Pending review |' for r in d['public_response']]
        lines.append('')
    if d.get('outlooks'):
        lines += ['**In 3 to 5 years (outlook)**', '', '| Technology | Outlook | Sources | As of | Status |', '| :-- | :-- | :-- | :-- | :-- |']
        lines += [f'| `{t}` | {cell(o["text"])} | {src(d, o["sources"])} | {o["as_of"]} | Pending review |' for t, o in d['outlooks'].items()]
        lines.append('')
open('docs/research/phase2-research.md', 'w').write('\n'.join(lines))
print('wrote docs/research/phase2-research.md')
