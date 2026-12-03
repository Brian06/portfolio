import { test, expect, ready } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await ready(page);
});

test('shows the name, role and every section', async ({ page }) => {
  await expect(page).toHaveTitle(/Brian Salazar/);
  await expect(page.getByRole('heading', { level: 1, name: 'Brian Salazar' })).toBeVisible();
  for (const name of ['About', 'Experience', 'Personal projects', 'Technologies']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
  }
  await expect(
    page.getByRole('heading', { level: 2, name: 'Have a project or opportunity in mind?' }),
  ).toBeAttached();
});

test('lists experience from the first role to the current one', async ({ page }) => {
  const jobs = page.locator('#experience ol > li');
  await expect(jobs.first()).toContainText('2017');
  await expect(jobs.first()).toContainText('Junior Engineer');
  await expect(jobs.last()).toContainText('present');
  await expect(jobs.last()).toContainText('Staff Engineer');
});

test('opens external links in a new tab safely', async ({ page }) => {
  const external = page.locator('a[href^="http"]');
  expect(await external.count()).toBeGreaterThan(0);
  for (const link of await external.all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
});

test('shows the project screenshot', async ({ page }) => {
  const image = page.locator('#projects img').first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  // It loads lazily, so wait for it.
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
    .toBeGreaterThan(0);
});

test('the skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard navigation is for desktop');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});
