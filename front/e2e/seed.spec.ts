import { test, expect } from './fixtures';

test('seed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
});
