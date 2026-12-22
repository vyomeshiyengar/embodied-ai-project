import { test, expect } from '@playwright/test';

// GovEx handoff feedback (Dec 2026), revised: stakeholder roundtable, related technologies, authorities summary.

test('overview: no leader tiles; Stakeholders cards above a 3D roundtable fill the detail panel', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/', { waitUntil: 'load' });
  await expect(page.locator('.lb, .tile')).toHaveCount(0);
  const section = page.locator('[data-stakeholders]');
  await expect(section.locator('h2')).toHaveText('Stakeholders');
  const cards = section.locator('[data-stake]');
  await expect(cards.first()).toBeVisible();
  expect(await cards.allTextContents()).toEqual(expect.arrayContaining([expect.stringContaining('City government'), expect.stringContaining('Emergency services'), expect.stringContaining('Residents and communities')]));
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('[data-stake-world] canvas')).toBeVisible({ timeout: 30_000 });
  await section.locator('[data-stake="responders"]').click();
  await expect(section.locator('[data-stake="responders"]')).toHaveAttribute('aria-pressed', 'true');
  const detail = section.locator('[data-stake-detail="responders"]');
  await expect(detail).toBeVisible();
  await expect(detail.locator('h3')).toHaveText('Emergency services');
  await expect(detail.locator('li').first()).toBeVisible();
  // No links to risks from stakeholders.
  await expect(section.locator('a[href*="/risks/"]')).toHaveCount(0);
  await expect(section.locator('[data-stake-world]')).toHaveAttribute('data-selected', 'responders');
  await expect(page).toHaveURL(/\?stakeholder=responders/);
});

test('stakeholders: deep link and the industry group lists operators with their companies', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/?stakeholder=industry', { waitUntil: 'load' });
  const detail = page.locator('[data-stake-detail="industry"]');
  await expect(detail).toBeVisible();
  await expect(detail.locator('h3')).toHaveText('Industry: operators and vendors');
  await expect(detail.locator('li strong').first()).not.toBeEmpty();
  // Sectors with no stakeholder data say so plainly.
  await page.goto('/sectors/sanitation-waste/', { waitUntil: 'load' });
  await expect(page.locator('[data-stakeholders] [data-stake]').first()).toBeVisible();
});

test('related technologies: a technology lists its family here and in other sectors', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/?type=t-driverless-trucks-class-8', { waitUntil: 'load' });
  const rel = page.locator('article:not([hidden]) [data-comes]');
  await expect(rel.locator('h4')).toHaveText('Related technologies');
  await expect(rel.locator('a[href*="?type="]').first()).toBeVisible();
  await rel.locator('[data-goto-type]').first().click();
  await expect(page.locator('[data-type][aria-pressed="true"]')).not.toHaveAttribute('data-type', 't-driverless-trucks-class-8');
});

test('the technologies grid page is gone and nothing links to it', async ({ page, request }) => {
  expect((await request.get('/technologies/')).status()).toBe(404);
  await page.goto('/playbook/', { waitUntil: 'load' });
  await expect(page.locator('a[href*="/technologies/"]')).toHaveCount(0);
});

test('authorities involved: rule counts match the regulation layers', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/regulations/', { waitUntil: 'load' });
  await expect(page.locator('.neg h2')).toHaveText('Authorities involved');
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
