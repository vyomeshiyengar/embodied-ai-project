#!/usr/bin/env node
/** Regenerate the editorial fact-check inventory from site content. */
import fs from 'node:fs';
import YAML from 'yaml';

const contentDir = new URL('../src/content/sectors/', import.meta.url);
const sections = [
  ['types', 'Technologies', (d) => d.types, ''],
  ['risks', 'Risks', (d) => d.risks, 'risks/'],
  ['regulations', 'Regulations', (d) => d.regulations.rules, 'regulations/'],
  ['pins', 'Map', (d) => d.pins, 'map/'],
];
const sectors = fs.readdirSync(contentDir).filter((f) => f.endsWith('.yaml')).sort().map((file) =>
  YAML.parse(fs.readFileSync(new URL(file, contentDir), 'utf8')));
const toolkit = JSON.parse(fs.readFileSync(new URL('../src/data/toolkit.json', import.meta.url), 'utf8'));
const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const lines = [
  '# Editorial fact-check inventory',
  '',
  `Generated from the current \`chris-mvp\` content on ${today}. This is an editorial status report, not a claim that every linked source has been independently replicated.`,
  '',
];
const flagged = [];
let unsourced = 0;
for (const sector of sectors) {
  for (const [key, , getItems] of sections) {
    for (const item of getItems(sector)) {
      if (item.unconfirmed?.length || item.review === 'pending' || item.tags?.includes('global-cases')) {
        flagged.push(`${sector.name} / ${key}: ${item.name || item.title || item.place || item.id}`);
      }
      if (!item.sources?.length) unsourced++;
    }
  }
}
const toolkitPending = (Array.isArray(toolkit) ? toolkit : toolkit.tools || []).filter((item) => item.review === 'pending');
lines.push('## Explicit review labels', '',
  `- Fact-check or team-review flags remaining in sector content: **${flagged.length}**.`,
  `- Team-review flags remaining in the toolkit: **${toolkitPending.length}**.`,
  `- Sector entries without a linked source: **${unsourced}**.`,
  '',
  'The four explicit “Fact-check pending” entries and the 47 “Pending team review” entries from the previous snapshot have been checked, corrected where necessary, and given sources. A source link alone does not establish the accuracy of an unrelated claim; the entries below still need evidence or a narrower statement.',
  '',
  '## Material corrections', '',
  '- Corrected the status and scope of drone, AI, machinery, product-liability, privacy, and robot-safety rules. The FAA Part 108 rule remains proposed; the IMO adopted a voluntary autonomous cargo-ship code in 2026; the revised ISO 13482 is still under publication.',
  '- Narrowed map and technology descriptions where original sources supported a pilot, proposal, or research project rather than a broader city deployment.',
  '- Removed an unsupported Pittsburgh map case and a noise-monitoring technology entry that lacked evidence of an autonomous embodied-AI deployment.',
  '- Labelled unsourced risk examples as illustrative planning scenarios and removed incident wording from cases that could not be substantiated.',
  '',
  '## What remains unverified', '');
for (const sector of sectors) {
  const groups = sections.map(([key, label, getItems, suffix]) => ({ key, label, suffix, items: getItems(sector).filter((x) => !x.sources?.length) })).filter((g) => g.items.length);
  if (!groups.length) continue;
  lines.push(`### ${sector.id} ${sector.name} (${groups.reduce((n, g) => n + g.items.length, 0)})`, '');
  for (const group of groups) {
    lines.push(`#### ${group.label} (${group.items.length})`, '');
    for (const item of group.items) {
      const title = item.name || item.title || item.place || item.id;
      const reason = group.key === 'risks'
        ? 'Scenario or likelihood has not been tied to a documented case or study.'
        : group.key === 'regulations'
          ? 'The current multi-jurisdiction or legal claim needs direct authority for each part.'
          : group.key === 'pins'
            ? 'Place and activity have not been confirmed by a direct source.'
            : 'Deployment or capability claim needs a direct source.';
      lines.push(`- [${title}](https://cmu-embodied-ai.vercel.app/sectors/${sector.slug}/${group.suffix}) — ${reason} ` + '`' + item.id + '`');
    }
    lines.push('');
  }
}
if (flagged.length || toolkitPending.length) {
  lines.push('## Remaining explicit flags', '', ...flagged.map((x) => `- ${x}`), ...toolkitPending.map((x) => `- Toolkit: ${x.name}`), '');
}
lines.push('## Editorial guidance', '',
  'Risk likelihood and severity are judgement calls. A source about a possible hazard cannot, by itself, validate a specific probability rating. Keep hypothetical scenarios labelled as such, remove unsupported deployment or incident claims, and check law dates before publication.', '');
fs.writeFileSync(new URL('../docs/review-inventory.md', import.meta.url), lines.join('\n'));
console.log(`Wrote docs/review-inventory.md: ${unsourced} unsourced entries, ${flagged.length + toolkitPending.length} explicit review flags.`);
