import { test, expect } from '@playwright/test';

// GovEx handoff feedback (Dec 2026): leader brief, who's at the table, technology families, negotiation map.

test('leader brief: four tiles at the top of a sector, each linking deeper', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/', { waitUntil: 'load' });
  const tiles = page.locator('.lb .tile');
  await expect(tiles).toHaveCount(4);
  await expect(tiles.locator('h3')).toHaveText(["What's coming", "Who's at the table", 'Top risks', "Who you'll negotiate with"]);
  // Top risks open the exact risk on the Risks page.
  const risk = tiles.nth(2).locator('ol a').first();
  const title = (await risk.textContent())!.trim();
  await risk.click();
  await expect(page).toHaveURL(/\/risks\/#/);
  await expect(page.locator('.detail:visible h2')).toHaveText(title);
});

test("who's at the table: a person links to the risks that name them, and the filter clears", async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/', { waitUntil: 'load' });
  const chip = page.locator('.att [data-who-chip="pedestrian"]');
  await expect(chip).toBeVisible();
  const named = Number(await chip.locator('.n').textContent());
  await chip.click();
  await expect(page).toHaveURL(/risks\/\?who=pedestrian/);
  await expect(page.locator('[data-whofilter]')).toBeVisible();
  await expect(page.locator('[data-who-name]')).toHaveText('Pedestrians');
  const shown = await page.locator('.rp .cats.cards [role=tab]:not([hidden])').count();
  expect(shown).toBe(named);
  await page.locator('[data-who-clear]').click();
  await expect(page.locator('[data-whofilter]')).toBeHidden();
  expect(await page.locator('.rp .cats.cards [role=tab]:not([hidden])').count()).toBeGreaterThan(named);
});

test('comes with: a technology lists its family here and in other sectors', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/?type=t-driverless-trucks-class-8', { waitUntil: 'load' });
  const comes = page.locator('article:not([hidden]) [data-comes]');
  await expect(comes).toBeVisible();
  await comes.locator('[data-goto-type]').first().click();
  await expect(page.locator('[data-type][aria-pressed="true"]')).not.toHaveAttribute('data-type', 't-driverless-trucks-class-8');
  await expect(page.locator('article:not([hidden]) [data-comes] a[href*="/technologies/#fam-road"]')).toBeVisible();
});

test('technologies page: a family by sector grid and a list per family', async ({ page }) => {
  await page.goto('/technologies/', { waitUntil: 'load' });
  await expect(page.locator('h1')).toHaveText('Technologies across sectors');
  await expect(page.locator('.famgrid thead th')).toHaveCount(12);
  const drones = page.locator('.famgrid tr[data-family="air"]');
  await expect(drones.locator('.tot')).not.toHaveText('0');
  await page.locator('a[href="#fam-air"]').click();
  await expect(page.locator('#fam-air a').first()).toHaveAttribute('href', /\/sectors\/.+\?type=/);
  // The Playbook page links here.
  await page.goto('/playbook/', { waitUntil: 'load' });
  await expect(page.locator('a', { hasText: 'See where the same machines show up across sectors' })).toHaveAttribute('href', /\/technologies\/$/);
});

test('negotiation map: rule counts match the regulation layers', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/regulations/', { waitUntil: 'load' });
  for (const level of ['federal', 'state', 'city', 'international']) {
    const tab = await page.locator(`#tab-${level} .n`).textContent();
    const n = Number(tab!.match(/\d+/)![0]);
    const count = page.locator(`.neg [data-level="${level}"] [data-count]`);
    if (n) await expect(count).toHaveText(`${n} rule${n === 1 ? '' : 's'}`);
    else await expect(count).toContainText('No ');
  }
  await expect(page.locator('.neg [data-level="federal"] .named')).toContainText('NHTSA');
});

test('trust signals: content date and a correction link in the footer, citation on About', async ({ page }) => {
  await page.goto('/playbook/', { waitUntil: 'load' });
  await expect(page.locator('footer [data-updated]')).toContainText(/Content updated \w{3} \d{1,2}, \d{4}/);
  await expect(page.locator('footer a', { hasText: 'Report a correction' })).toHaveAttribute('href', /github\.com\/vyomeshiyengar\/embodied-ai-project\/issues\/new/);
  await page.goto('/about/', { waitUntil: 'load' });
  await expect(page.locator('#current-heading')).toHaveText('How this stays current');
  await expect(page.locator('main')).toContainText('Cite this:');
});
