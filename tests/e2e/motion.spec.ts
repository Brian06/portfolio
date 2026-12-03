import { test, expect, ready } from './fixtures';

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the whole route at once and hides nothing', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await expect(page.locator('html')).not.toHaveClass(/\bmotion\b/);
    await expect(page.locator('[data-stop]:not([data-reached])')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('still shows all the content', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Brian Salazar' })).toBeVisible();
    await expect(page.getByText('Copy prompt')).toBeVisible();
    for (const id of ['about', 'experience', 'projects', 'technologies', 'contact']) {
      await page.locator(`#${id} h2`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id} h2`)).toBeVisible();
    }
  });
});
