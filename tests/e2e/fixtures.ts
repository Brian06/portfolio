import { test as base, expect, type Page } from '@playwright/test';

/**
 * `page` fails the test on any uncaught error or console error, so every
 * test also checks that the page runs cleanly.
 */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use(page);
    expect(errors, 'errors in the page').toEqual([]);
  },
});

export { expect };

/** Wait until the route script has set everything up. */
export async function ready(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-ready', '');
}

/** Scroll to the very bottom of the page. */
export async function scrollToBottom(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
}

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 832; // 52rem
