import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function loginAsEditor(page: import('@playwright/test').Page) {
	await page.goto('/en/login');
	await page.getByLabel(/email/i).fill('editor@demo.test');
	await page.getByLabel(/password/i).fill('demo1234');
	await page.getByRole('button', { name: /sign in/i }).click();
	await expect(page).toHaveURL(/\/en\/dashboard/);
}

test('login, edit status optimistically, and roll back on forced failure', async ({ page }) => {
	await loginAsEditor(page);

	await page.goto('/en/dashboard/items');
	await expect(page.getByRole('heading', { name: /campaigns/i })).toBeVisible();

	const statusCombobox = page.getByRole('combobox', { name: /edit status/i }).first();
	await expect(statusCombobox).toBeVisible({ timeout: 15_000 });

	const accessibility = await new AxeBuilder({ page }).analyze();
	const serious = accessibility.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical'
	);
	expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

	// Stable chrome-only clip (avoids OS font diffs across the full data table).
	await expect(page.getByRole('banner')).toHaveScreenshot('dashboard-header.png');

	const previousLabel = (await statusCombobox.textContent())?.trim() ?? '';

	// Simulate a failed mutation without a product "force fail" UI.
	await page.route('**/dashboard/items?**', async (route) => {
		if (route.request().method() !== 'POST') {
			await route.continue();
			return;
		}
		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				type: 'failure',
				status: 500,
				data: { code: 'forced', message: 'forced failure' }
			})
		});
	});

	await statusCombobox.click();
	const listbox = page.getByRole('listbox');
	await expect(listbox).toBeVisible();
	await listbox.getByRole('option').nth(1).click();

	await expect(
		page.getByRole('status').filter({ hasText: /update failed|zurückgesetzt|reverted/i })
	).toBeVisible({
		timeout: 10_000
	});

	await expect(statusCombobox).toHaveText(previousLabel);
});

test('login and edit status successfully', async ({ page }) => {
	await loginAsEditor(page);
	await page.goto('/en/dashboard/items');

	const statusCombobox = page.getByRole('combobox', { name: /edit status/i }).first();
	await expect(statusCombobox).toBeVisible({ timeout: 15_000 });

	await statusCombobox.click();
	const listbox = page.getByRole('listbox');
	await expect(listbox).toBeVisible();
	await listbox.getByRole('option').nth(1).click();

	await expect(
		page.getByRole('status').filter({ hasText: /status updated|status aktualisiert/i })
	).toBeVisible({
		timeout: 10_000
	});
});
