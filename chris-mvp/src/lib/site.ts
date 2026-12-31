/**
 * Site-wide names and demo settings. Change the tool's name here, in one place.
 */
export const SITE_NAME = 'Embodied AI City Playbook';
export const SITE_SHORT = 'EACP';
export const SITE_TAGLINE = 'A playbook on robots, drones and driverless vehicles for city staff.';
export const SITE_DESCRIPTION =
  'A playbook that gives city staff a shared mental model of embodied AI across 10 city sectors: types, likely and black swan risks, regulations, and what places are doing.';

/** Risk category labels (fixed project vocabulary: likely | black_swan). */
export const RISK_LABEL = { likely: 'Likely', black_swan: 'Black swan' } as const;

/** Public repository: corrections are filed as GitHub issues there. */
export const REPO_URL = 'https://github.com/vyomeshiyengar/embodied-ai-project';
export const CORRECTION_URL = `${REPO_URL}/issues/new?title=${encodeURIComponent('Correction: ')}`;
