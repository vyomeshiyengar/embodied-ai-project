/**
 * Technology families: technologies that arrive together ("they come as a pack", GovEx handoff, Dec 2026).
 * Each technology is grouped by the kind of machine it is, reusing the 3D world's mapping (kindFor in
 * src/world/layouts.ts). This is the team's grouping, not a sourced fact; sector owners can adjust FAMILY_OF.
 */
import { sectors, type Sector, type TypeItem } from './content';
import { kindFor } from '../world/layouts';
import type { ModelKind } from '../world/schema';

export interface Family { id: string; label: string }

export const FAMILIES: Family[] = [
  { id: 'road', label: 'Driverless road vehicles' },
  { id: 'air', label: 'Drones and drone networks' },
  { id: 'delivery', label: 'Delivery and logistics robots' },
  { id: 'ground', label: 'Ground robots for security, rescue and inspection' },
  { id: 'legged', label: 'Legged robots' },
  { id: 'water', label: 'Water robots' },
  { id: 'grounds', label: 'Cleaning and grounds robots' },
  { id: 'humanoid', label: 'Humanoid robots' },
  { id: 'care', label: 'Care and health robots' },
  { id: 'arms', label: 'Robot arms, wearables and building systems' },
  { id: 'systems', label: 'Sensing, networks and control centers' },
];

const FAMILY_OF: Record<ModelKind, string> = {
  robotaxi: 'road', pod: 'road', shuttle: 'road', truck: 'road', 'delivery-van': 'road',
  drone: 'air', 'drone-hub': 'air',
  'sidewalk-robot': 'delivery', 'hybrid-robot': 'delivery', 'hospital-cart': 'delivery', 'warehouse-robot': 'delivery', 'site-carrier': 'delivery',
  'patrol-robot': 'ground',
  quadruped: 'legged',
  boat: 'water',
  'cleaning-robot': 'grounds', mower: 'grounds', 'line-painter': 'grounds', 'sand-rover': 'grounds',
  humanoid: 'humanoid',
  companion: 'care', telepresence: 'care', 'surgical-robot': 'care', 'uv-robot': 'care',
  exoskeleton: 'arms', 'robot-arm': 'arms', 'printer-gantry': 'arms',
  'sensor-pole': 'systems', 'network-tower': 'systems', 'control-desk': 'systems',
} as Record<ModelKind, string>;

export const familyOf = (t: Pick<TypeItem, 'name'>): Family =>
  FAMILIES.find((f) => f.id === FAMILY_OF[kindFor(t.name)]) ?? FAMILIES.find((f) => f.id === 'ground')!;

export interface Member { sector: Sector; type: TypeItem }

/** Every technology in every sector, by family, in FAMILIES order; empty families left out. */
export function familyIndex(): { family: Family; members: Member[] }[] {
  return FAMILIES.map((family) => ({
    family,
    members: sectors.flatMap((sector) => sector.types.filter((t) => familyOf(t).id === family.id).map((type) => ({ sector, type }))),
  })).filter((f) => f.members.length);
}

/** For one technology: the others in its family, in the same sector and in other sectors. */
export function comesWith(sector: Sector, type: TypeItem) {
  const fam = familyOf(type);
  const all = familyIndex().find((f) => f.family.id === fam.id)?.members ?? [];
  return {
    family: fam,
    here: all.filter((m) => m.sector.id === sector.id && m.type.id !== type.id).map((m) => m.type),
    elsewhere: all.filter((m) => m.sector.id !== sector.id),
  };
}

/** A sector's technologies counted by family, largest first. */
export function sectorFamilies(sector: Sector) {
  const counts = new Map<string, { family: Family; n: number }>();
  for (const t of sector.types) {
    const f = familyOf(t);
    counts.set(f.id, { family: f, n: (counts.get(f.id)?.n ?? 0) + 1 });
  }
  return [...counts.values()].sort((a, b) => b.n - a.n);
}
