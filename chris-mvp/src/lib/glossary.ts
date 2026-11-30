/**
 * Glossary terms from every sector's research (sector YAML `terms`), prepared for hover definitions
 * across the site (src/scripts/glossary-hover.ts). Each term gets the words to look for in page text:
 * "VLOS / BVLOS" matches VLOS and BVLOS, "ODD (operational design domain)" matches both forms.
 */
import { sectors } from './content';

/** Concepts used across the sector pages and the toolkit. */
export const sharedTerms = [
  { term: 'Embodied AI', definition: 'AI used in a physical system that senses its surroundings and takes actions in the world, such as a robot or automated vehicle.', page: '/playbook/', label: 'Playbook' },
  { term: 'Use case', definition: 'A specific task a technology is used for, in a particular place or service.', page: '/playbook/', label: 'Playbook' },
  { term: 'Likelihood', definition: 'A judgment about how plausible a risk is. The playbook ratings are not statistical probabilities.', page: '/sectors/autonomous-mobility/risks/', label: 'Risks' },
  { term: 'Severity', definition: 'A judgment about how serious the harm could be if a risk occurs.', page: '/sectors/autonomous-mobility/risks/', label: 'Risks' },
  { term: 'Pilot', definition: 'A limited trial used to learn whether a technology works in a real setting before wider use.', page: '/toolkit/', label: 'Toolkit' },
  { term: 'Time-boxed experiment', definition: 'A trial with a set end date, clear questions to answer, and a decision point to continue, change, or stop.', page: '/toolkit/', label: 'Toolkit' },
] as const;

export interface GlossaryEntry { term: string; definition: string; sector: string; slug: string; anchor: string; match: string[] }

export const termAnchor = (sectorId: string, term: string) =>
  `g${sectorId}-${term.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

// Words too common or too vague to underline wherever they appear.
const SKIP = new Set(['sensors', 'perception', 'recall', 'recall (software)', 'waiver', 'interceptor', 'swarm', 'drone', 'rover', 'crawler',
  'quadruped', 'humanoid', 'calibration', 'teleoperation', 'autonomy level', 'dual use', 'incidental data', 'critical infrastructure', 'telemetry',
  'computer vision', 'anomaly detection', 'citizen science', 'low-cost sensor', 'preemption', 'uas', 'uav']);

function forms(term: string): string[] {
  const out = new Set<string>();
  const paren = /\(([^)]*)\)/.exec(term)?.[1];
  const beforeParen = term.split('(')[0].trim();
  const base = term.replace(/\(.*?\)/g, '').trim();
  for (const part of base.split(/\s*\/\s*/)) if (part) out.add(part.trim());
  // Parentheses may be qualifiers, not synonyms: "Recall (software)" must not match "software".
  if (paren && !/^e\.g\./i.test(paren)) {
    const normalized = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const initials = (s: string) => {
      const words = s.split(/[^a-z0-9]+/i).filter(Boolean);
      return [words.map((w) => w[0]).join(''), words.filter((w) => !['a', 'an', 'as', 'of', 'the'].includes(w.toLowerCase())).map((w) => w[0]).join('')];
    };
    const abbreviation = beforeParen.split(/\s*\/\s*/).at(-1)?.trim() ?? '';
    const equivalent = normalized(abbreviation) === normalized(paren)
      || initials(abbreviation).includes(normalized(paren))
      || (/^[A-Z][A-Z0-9-]{1,9}$/.test(abbreviation) && initials(paren).includes(normalized(abbreviation)));
    if (equivalent) out.add(paren.trim());
  }
  return [...out].filter((f) => f.length >= 3 && !SKIP.has(f.toLowerCase()) && !/\bvs\.?\b/i.test(f));
}

export function glossaryEntries(): GlossaryEntry[] {
  return [...sharedTerms.map((t) => ({ term: t.term, definition: t.definition, sector: 'shared', slug: '', anchor: termAnchor('shared', t.term), match: forms(t.term) })),
    ...sectors.flatMap((s) => s.terms.map((t) => ({ term: t.term, definition: t.definition, sector: s.id, slug: s.slug, anchor: termAnchor(s.id, t.term), match: forms(t.term) })))]
    .filter((e) => e.match.length && e.definition);
}
