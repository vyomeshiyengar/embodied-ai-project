"""Insert Phase 2 research (benefits, public response, outlooks, sources) into a sector YAML.

Usage: python3 scripts/apply-research.py docs/research/phase2/04.json

The JSON file holds what was researched for one sector; this script writes it into
src/content/sectors/<id>-*.yaml by text insertion, so the rest of the generated file keeps its
formatting. Every item gets `review: pending` until a sector owner checks it. Running it twice
replaces the earlier insert (it removes the blocks it wrote before).
"""
import glob
import json
import sys

import yaml

BEGIN, END = '# phase2:begin', '# phase2:end'


def q(text):
    return json.dumps(text, ensure_ascii=False)


def strip_previous(lines):
    out, skip = [], False
    for line in lines:
        if line.strip() == BEGIN:
            skip = True
            continue
        if line.strip() == END:
            skip = False
            continue
        if not skip:
            out.append(line)
    return out


def main(path):
    data = json.load(open(path))
    sid = data['sector']
    [yml] = glob.glob(f'src/content/sectors/{sid}-*.yaml')
    lines = strip_previous(open(yml).read().split('\n'))
    current = yaml.safe_load('\n'.join(lines))
    types = {t['id'] for t in current['types']}
    known = {s['id'] for s in current['sources']}

    # Outlooks: after the "progression:" line of each type.
    for tid, o in data.get('outlooks', {}).items():
        assert tid in types, f'unknown type {tid}'
        start = lines.index(f'  - id: {tid}')
        at = next(i for i in range(start, len(lines)) if lines[i].startswith('    progression:'))
        block = [f'    {BEGIN}', '    outlook:', f'      text: {q(o["text"])}', '      sources:']
        block += [f'        - {s}' for s in o['sources']]
        block += [f'      as_of: {o["as_of"]}', '      review: pending', f'    {END}']
        lines[at + 1:at + 1] = block

    # Benefits and public response: just before the top-level "sources:".
    at = lines.index('sources:')
    block = [BEGIN]
    for key, fields in (('benefits', ('title', 'detail')), ('public_response', ('place', 'reaction', 'city_action'))):
        items = data.get(key, [])
        if not items:
            continue
        block.append(f'{key}:')
        for it in items:
            block.append(f'  - id: {it["id"]}')
            for f in fields:
                block.append(f'    {f}: {q(it[f])}')
            if key == 'benefits':
                for t in it.get('type_ids', []):
                    assert t in types, f'unknown type {t}'
                block.append('    type_ids: [' + ', '.join(it.get('type_ids', [])) + ']')
            block.append('    sources:')
            block += [f'      - {s}' for s in it['sources']]
            block += [f'    as_of: {it["as_of"]}', '    review: pending']
    block.append(END)
    lines[at:at] = block

    # New sources: at the end of the sources list (before the next top-level key).
    at = lines.index('sources:') + 1
    while at < len(lines) and (lines[at].startswith('  ') or lines[at] == ''):
        at += 1
    block = [BEGIN]
    for s in data.get('sources', []):
        assert s['id'] not in known, f'source id {s["id"]} already exists'
        block += [f'  - id: {s["id"]}', f'    publisher: {q(s["publisher"])}', f'    title: {q(s["title"])}', f'    url: {s["url"]}']
        if s.get('published'):
            block.append(f'    published: {q(s["published"])}')
    block.append(END)
    lines[at:at] = block

    open(yml, 'w').write('\n'.join(lines))
    yaml.safe_load(open(yml))  # still valid YAML
    print(f'{yml}: {len(data.get("benefits", []))} benefits, {len(data.get("public_response", []))} responses, '
          f'{len(data.get("outlooks", {}))} outlooks, {len(data.get("sources", []))} sources')


if __name__ == '__main__':
    main(sys.argv[1])
