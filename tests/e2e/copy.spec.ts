import { test, expect, ready } from './fixtures';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('copies the email address', async ({ page }) => {
  await page.goto('/#contact');
  await ready(page);
  // Found by its place, not its name, because the name changes once copied.
  const button = page.locator('#contact').getByRole('button');
  await expect(button).toHaveText('Copy address');
  await button.click();

  await expect(button).toHaveText('Address copied');
  const href = await page.locator('#contact a[href^="mailto:"]').getAttribute('href');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(href?.slice(7));
  // The button goes back to its label after a moment.
  await expect(button).toHaveText('Copy address', { timeout: 5000 });
});

test('copies the summary prompt with the page address filled in', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Copy prompt' }).click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).not.toMatch(/\{(url|name)\}/);
  expect(text).toContain('Brian Salazar');
});
