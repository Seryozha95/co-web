import { expect, test } from '@playwright/test';

test('anonymous search navigates to a post', async ({ page }) => {
	await page.goto('/en/search');
	await page.getByLabel(/search posts/i).fill('streaming');
	await page.getByRole('button', { name: /search/i }).click();
	await expect(page.getByRole('link', { name: /streaming/i }).first()).toBeVisible();
	await page
		.getByRole('link', { name: /streaming/i })
		.first()
		.click();
	await expect(page).toHaveURL(/\/en\/blog\//);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
