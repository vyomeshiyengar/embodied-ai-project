import { test, expect } from '@playwright/test';

test('glossary starts with all terms and search keeps sector context', async ({ page }) => {
  await page.goto('/glossary/');
  await expect(page.getByRole('button', { name: 'All terms' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('[data-gterm]:visible').count()).toBeGreaterThan(50);
  expect((await page.locator('[data-gsector]').allTextContents()).join(' ')).not.toMatch(/\b\d{2}\s/);
  await page.locator('[data-gsearch]').fill('BVLOS');
  await expect(page.locator('[data-gterm]:visible').first().locator('.context span')).not.toBeEmpty();
  await expect(page.locator('[data-gterm]:visible').first().locator('.context a')).toHaveAttribute('href', /\/sectors\//);
  await page.locator('[data-gsearch]').fill('');
  await page.getByRole('button', { name: 'Mobility', exact: true }).click();
  await expect(page.locator('[data-gsection]:visible')).toHaveCount(1);
});

test('glossary hover does not define generic words from parenthetical qualifiers', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/');
  await expect(page.locator('a.term', { hasText: /^software$/i })).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('.welcome .full a.term')).toHaveCount(0);
});

test('risks explains categories and ratings in plain language', async ({ page }) => {
  await page.goto('/sectors/autonomous-mobility/risks/');
  await expect(page.locator('.risk-guide')).toContainText('Black swan');
  await expect(page.locator('.legend')).toContainText('how serious');
  await expect(page.locator('.level').first()).toContainText('How likely');
  await expect(page.locator('.cats.cards [role="tab"]').first()).toContainText('How serious');
});

test('glossary and risks fit a phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/glossary/', '/sectors/public-safety/risks/']) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});
