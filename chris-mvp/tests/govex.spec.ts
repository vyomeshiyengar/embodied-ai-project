import { test, expect } from '@playwright/test';

// GovEx handoff feedback (Dec 2026), revised: stakeholder roundtable, related technologies.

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

test('regulations: no authorities summary above the layers', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/regulations/', { waitUntil: 'load' });
  await expect(page.locator('.neg')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Authorities involved');
});

test('trust signals: content date and a correction link in the footer, citation on About', async ({ page }) => {
  await page.goto('/playbook/', { waitUntil: 'load' });
  await expect(page.locator('footer [data-updated]')).toContainText(/Content updated \w{3} \d{1,2}, \d{4}/);
  await expect(page.locator('footer a', { hasText: 'Report a correction' })).toHaveAttribute('href', /github\.com\/vyomeshiyengar\/embodied-ai-project\/issues\/new/);
  await page.goto('/about/', { waitUntil: 'load' });
  await expect(page.locator('#current-heading')).toHaveText('How this stays current');
  await expect(page.locator('main')).toContainText('Cite this:');
});

// Phase 2: today vs 3 to 5 years, benefits, public response, MIT AI Risk Repository domains.

test('technology panel: Today / In 3 to 5 years toggle switches the panel', async ({ page }) => {
  await page.goto('/sectors/sanitation-waste/?type=t-autonomous-street-cleaners', { waitUntil: 'load' });
  const art = page.locator('article[data-detail="t-autonomous-street-cleaners"]');
  await expect(art).toBeVisible();
  const now = art.locator('[data-when="now"]');
  const next = art.locator('[data-when="next"]');
  await expect(now).toBeVisible();
  await expect(next).toBeHidden();
  await art.getByRole('tab', { name: 'In 3 to 5 years' }).click();
  await expect(next).toBeVisible();
  await expect(now).toBeHidden();
  await expect(next.locator('.sources a').first()).toBeVisible();
  await expect(next.getByText('Pending team review')).toBeVisible();
  await art.getByRole('tab', { name: 'Today' }).click();
  await expect(now).toBeVisible();
});

test('overview: Benefits and Public response cards carry sources', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/', { waitUntil: 'load' });
  const ben = page.locator('[data-benefits] .ben-card');
  expect(await ben.count()).toBeGreaterThan(0);
  for (const card of await ben.all()) await expect(card.locator('.sources a').first()).toBeVisible();
  const pr = page.locator('[data-public-response] .pr-card');
  expect(await pr.count()).toBeGreaterThan(0);
  for (const card of await pr.all()) {
    await expect(card.getByText('What residents did')).toBeVisible();
    await expect(card.getByText('What happened next')).toBeVisible();
    await expect(card.locator('.sources a').first()).toBeVisible();
  }
});

test('risks: every card has an MIT domain chip and the domain filter narrows the list', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/risks/', { waitUntil: 'load' });
  const tabs = page.locator('[data-domains]');
  const total = await tabs.count();
  expect(total).toBeGreaterThan(0);
  for (const t of await tabs.all()) expect((await t.getAttribute('data-domains'))?.length).toBeGreaterThan(0);
  expect(await page.locator('[data-risk-domains] .dchip').count()).toBeGreaterThanOrEqual(total);
  const row = page.locator('[data-domainfilter]');
  await expect(row.getByRole('link', { name: 'MIT AI Risk Repository' })).toHaveAttribute('href', 'https://airisk.mit.edu/');
  await row.locator('[data-domain="privacy"]').click();
  const visible = await tabs.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).closest('[hidden]') && (e as HTMLElement).offsetParent !== null).length);
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(total);
  // Deep link selects the same domain.
  await page.goto('/sectors/autonomous-mobility/risks/?domain=privacy', { waitUntil: 'load' });
  await expect(page.locator('[data-domainfilter] [data-domain="privacy"]')).toHaveAttribute('aria-pressed', 'true');
});
