/**
 * Who you'll negotiate with: a sector's rules counted by level of authority, with the federal agencies,
 * states and other countries their names mention. Built from the regulations data only.
 */
import type { Sector } from './content';

const AGENCIES = ['NHTSA', 'FAA', 'FMCSA', 'FHWA', 'FTA', 'FCC', 'FDA', 'OSHA', 'EPA', 'DOJ', 'DHS', 'USDOT', 'DOT', 'PHMSA', 'NTSB', 'CPSC', 'FEMA', 'HUD', 'NIST', 'TSA', 'CBP'];
const STATES = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];

// "Virginia" must not match "West Virginia".
const found = (names: string[], list: string[]) =>
  list.filter((x) => names.some((n) => new RegExp(`(?<!West )\\b${x}\\b`).test(n)));

export interface Level { key: 'federal' | 'state' | 'city' | 'international' | 'voluntary'; label: string; n: number; named: string[]; empty: string }

export function negotiation(s: Sector) {
  const rules = s.regulations.rules;
  const of = (k: Level['key']) => rules.filter((r) => r.level === k);
  const names = (k: Level['key']) => of(k).map((r) => `${r.name} ${r.level_label ?? ''}`);
  const levels: Level[] = [
    { key: 'federal', label: 'Federal', n: of('federal').length, named: found(names('federal'), AGENCIES).filter((a, _, all) => !(a === 'DOT' && all.includes('USDOT'))), empty: 'No federal rule yet' },
    { key: 'state', label: 'State', n: of('state').length, named: found(names('state'), STATES), empty: 'No state rule yet' },
    { key: 'city', label: 'City and local', n: of('city').length, named: [], empty: 'No city rule yet' },
    { key: 'international', label: 'Global', n: of('international').length, named: [...new Set(of('international').map((r) => r.level_label).filter((x): x is string => !!x))].slice(0, 6), empty: 'No rule outside the US yet' },
    { key: 'voluntary', label: 'Standards', n: of('voluntary').length, named: [], empty: 'No standard yet' },
  ];
  return { levels, gaps: s.regulations.gaps.length };
}
