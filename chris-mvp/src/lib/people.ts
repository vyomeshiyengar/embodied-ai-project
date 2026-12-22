/**
 * Who's at the table: the people and organizations a sector's technologies touch, gathered from the
 * risks' "who is affected" and "most vulnerable" fields and the sector's players. Nothing new is written:
 * phrases are split, grouped with the keyword table below (the team's reading) and counted.
 */
import type { Sector } from './content';

export type GroupKey = 'responders' | 'city' | 'workers' | 'residents';
export const GROUPS: { key: GroupKey; label: string }[] = [
  { key: 'city', label: 'City departments and staff' },
  { key: 'responders', label: 'First responders' },
  { key: 'workers', label: 'Workers and businesses' },
  { key: 'residents', label: 'Residents and vulnerable groups' },
];

/** First match wins; anything else is residents. Kept readable so sector owners can check it. */
const RULES: [RegExp, GroupKey][] = [
  [/^(people|residents?|children|families|visitors|patients|pedestrians|bystanders|communities)\b/i, 'residents'],
  [/\b(dispatch\w*|patrol|lifeguards?|crossing guards?|emergency (managers?|teams?|management))\b/i, 'responders'],
  [/\b(police|fire|firefighters?|ems|paramedics?|first responders?|sar|search and rescue|dispatch|officers?|aircrews?|emergency services?)\b/i, 'responders'],
  [/\b(drivers?|couriers?|operators?|workers?|vendors?|business(es)?|insurers?|contractors?|technicians?|unions?|nurses?|porters?|surgeons?|clinicians?|manufacturers?|pilots?|performers?|organi[sz]ers?|aides?|caregivers?|landlords?)\b/i, 'workers'],
  [/\b(city|department|311|courts?|transit agenc(y|ies)|public works|inspectors?|staff|crews?|it|regulators?|councils?|agenc(y|ies)|case managers?|utilities|utility|schools?|libraries|library|hospitals?|airports?)\b/i, 'city'],
];
export const groupOf = (term: string): GroupKey => RULES.find(([re]) => re.test(term))?.[1] ?? 'residents';

const STOP = /^(that|who|which|especially|if|when|where|whose|including|e\.g\.)\b/i;
/** Phrases that name things, not people (the team's reading; extend as content grows). */
const NOT_PEOPLE = /^(cities|city|whole city|critical sites?|events?|investigations?|all future programs|departments?|small|large|dialysis|firefighting aircraft|police legitimacy|data|systems?|infrastructure|power and water plants)$/i;
/** Split "x and y" only when x reads as a group of people on its own, so "Black and Latino neighborhoods" stays whole. */
const ownGroup = (x: string) => x.trim().split(/\s+/).length > 1 || /s$/i.test(x.trim()) || /^(children|police|fire|staff|people|ems|public|wildlife|anyone|everyone)$/i.test(x.trim());
const splitAnd = (part: string) => {
  const bits = part.split(/\s+(?:and|or|&)\s+/i);
  const out: string[] = [];
  for (const b of bits) {
    if (out.length && !ownGroup(out[out.length - 1])) out[out.length - 1] += ` and ${b}`;
    else out.push(b);
  }
  return out;
};
const tidy = (t: string) => t.replace(/\s+/g, ' ').replace(/^[\s\-–]+|[\s.:]+$/g, '').replace(/^(and|or)\s+/i, '').replace(/^(the|all|other|some|many)\s+/i, (m) => (/^all\b/i.test(m) ? m : ''));
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Split a free-text "who is affected" line into short phrases. */
export function splitPeople(text: string): string[] {
  const inner = [...text.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const outer = text.replace(/\([^)]*\)/g, ',');
  return [outer, ...inner]
    .flatMap((part) => part.split(/[,;.]/))
    .flatMap(splitAnd)
    .map((p) => tidy(p.split(/\s+(?:if|when|who|that|whose|relying|seeking)\s+/i)[0]))
    .filter((p) => p.length > 2 && p.split(' ').length <= 6 && !STOP.test(p) && !NOT_PEOPLE.test(p))
    .map(cap);
}

/** Matching key for a phrase: lower case, plural s dropped, so "Pedestrians" and "pedestrian" match. */
export const keyOf = (term: string) => term.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/s\b/g, '').trim();

/** The people keys a risk names (used to filter risks by person). */
export const riskPeopleKeys = (r: Sector['risks'][number]) =>
  [...new Set([...splitPeople(r.who_affected ?? ''), ...r.most_vulnerable.flatMap(splitPeople)].map(keyOf))];

export interface Person { term: string; key: string; group: GroupKey; risks: string[] }

/** People named across a sector's risks, by group, most often named first. */
export function atTheTable(s: Sector) {
  const byKey = new Map<string, Person>();
  for (const r of s.risks) {
    const terms = new Set([...splitPeople(r.who_affected ?? ''), ...r.most_vulnerable.flatMap(splitPeople)]);
    for (const term of terms) {
      const key = keyOf(term);
      const p = byKey.get(key) ?? { term, key, group: groupOf(term), risks: [] };
      if (!p.risks.includes(r.id)) p.risks.push(r.id);
      byKey.set(key, p);
    }
  }
  const people = [...byKey.values()].sort((a, b) => b.risks.length - a.risks.length || a.term.localeCompare(b.term));
  return {
    groups: GROUPS.map((g) => ({ ...g, people: people.filter((p) => p.group === g.key) })).filter((g) => g.people.length),
    players: s.players,
    total: people.length,
  };
}
