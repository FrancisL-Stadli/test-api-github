import { test, expect } from '@playwright/test';

test.describe('UI Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('button component is interactive', async ({ page }) => {
    // Example test - adjust selectors based on your actual components
    const button = page.locator('button').first();
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  });

  test('input component accepts text', async ({ page }) => {
    // Example test - adjust selectors based on your actual components
    const input = page.locator('input').first();
    if (await input.isVisible()) {
      await input.fill('test input');
      await expect(input).toHaveValue('test input');
    }
  });
});
