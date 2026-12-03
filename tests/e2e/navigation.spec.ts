import { test, expect, ready } from './fixtures';

const sections = [
  { link: 'About', id: 'about' },
  { link: 'Experience', id: 'experience' },
  { link: 'Projects', id: 'projects' },
  { link: 'Technologies', id: 'technologies' },
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await ready(page);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'The full navbar is for desktop');

  for (const { link, id } of sections) {
    test(`${link} scrolls to its section and is marked current`, async ({ page }) => {
      const nav = page.getByRole('navigation', { name: 'Primary' });
      await nav.getByRole('link', { name: link }).click();

      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      // The section starts just below the navbar.
      await expect
        .poll(() => page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top))
        .toBeLessThan(120);
      await expect(nav.getByRole('link', { name: link })).toHaveAttribute('aria-current', 'true');
    });
  }

  test('Contact goes to the contact section', async ({ page }) => {
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact h2')).toBeInViewport();
  });
});

test.describe('mobile menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'The menu is for small screens');

  test('opens, closes with Escape, and closes after choosing a section', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Open menu' });
    const menu = page.locator('#menu');
    await expect(menu).toBeHidden();

    await button.click();
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expect(menu).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();

    await button.click();
    await menu.getByRole('link', { name: 'Projects' }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects h2')).toBeInViewport();
  });
});
