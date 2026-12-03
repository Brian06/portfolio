import { test, expect, ready, scrollToBottom } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await ready(page);
});

test('draws the route through every stop', async ({ page }) => {
  const path = await page.locator('[data-route-plan]').getAttribute('d');
  expect(path).toMatch(/^M/);
  // One colour per line, with a hard edge (two stops) at each change.
  const lines = await page
    .locator('[data-line]')
    .evaluateAll((els) =>
      [...new Set(els.map((el) => (el as HTMLElement).dataset.line))].filter(Boolean),
    );
  await expect(page.locator('[data-route-lines] stop')).toHaveCount(1 + (lines.length - 1) * 2);
});

test('fills in stops while scrolling and reaches the end at the bottom', async ({ page }) => {
  const stops = page.locator('[data-stop]');
  const reached = page.locator('[data-stop][data-reached]');
  const total = await stops.count();
  expect(total).toBeGreaterThan(5);
  expect(await reached.count()).toBeLessThan(total);

  await scrollToBottom(page);
  await expect(reached).toHaveCount(total);
});

test('Pip follows the route and takes the colour of each line', async ({ page }) => {
  const pip = page.locator('[data-mascot]');
  await expect(pip).toHaveAttribute('data-placed', '');
  await expect(pip).toBeVisible();
  const colour = () => pip.evaluate((el) => el.style.getPropertyValue('--route'));
  const start = await colour();
  const y = () => pip.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const startY = await y();

  await scrollToBottom(page);
  await expect.poll(colour).toBe('var(--l-contact)');
  expect(start).not.toBe('var(--l-contact)');
  await expect.poll(y).toBeGreaterThan(startY + 1000);
});

test("Pip's gadgets stay in place after many section changes", async ({ page }) => {
  // Regression: each time a gadget came back it was drawn a little higher.
  const offsets = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<SVGElement>('[data-mascot] *')].map((el) => {
        const cache = (el as unknown as { _gsap?: { xOffset?: number; yOffset?: number } })._gsap;
        return Math.abs(cache?.xOffset ?? 0) + Math.abs(cache?.yOffset ?? 0);
      }),
    );
  const ids = ['about', 'experience', 'projects', 'technologies', 'contact'];
  for (let round = 0; round < 2; round++) {
    for (const id of [...ids, ...ids.toReversed()]) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(700); // let the pose change and its loop start
    }
  }
  expect(Math.max(...(await offsets()))).toBeLessThan(0.5);
});
