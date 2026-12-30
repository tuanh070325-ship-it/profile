import { expect, test } from '@playwright/test';

test('production subpath, navigation, and sticky header', async ({ page }) => {
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith('http://127.0.0.1:4173') && response.status() >= 400) {
      problems.push(response.url());
    }
  });
  await page.goto('./?demo=legacy#intro');
  await expect(page).toHaveURL(/\/profile\/$/);
  await page.getByRole('button', { name: 'Next chapter' }).click();
  await expect(page).toHaveURL(/#expertise$/);
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/#journey$/);
  await page.getByRole('button', { name: 'Previous chapter' }).click();
  await expect(page).toHaveURL(/#expertise$/);
  await page.goto('./#community');
  await expect(page.locator('#community')).toBeVisible();
  for (const image of await page.locator('.community-evidence img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(element => element.decode());
  }
  expect(await page.locator('header').evaluate(header => header.getBoundingClientRect().top)).toBe(0);
  expect(problems).toEqual([]);
});

test('mobile layout, portrait, language, and saved color theme', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto('http://127.0.0.1:4173/profile/');
  await page.locator('.portrait').tap();
  await expect(page.locator('.portrait')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.locator('#theme').focus();
  await page.keyboard.down('Space');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.up('Space');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#intro h1')).toHaveText('PhapLe');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.close();
});
