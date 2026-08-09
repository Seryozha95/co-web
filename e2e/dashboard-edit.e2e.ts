import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('login, edit status optimistically, and roll back on forced failure', async ({ page }) => {
	await page.goto('/en/login');
	await page.getByLabel(/email/i).fill('editor@demo.test');
	await page.getByLabel(/password/i).fill('demo1234');
	await page.getByRole('button', { name: /sign in/i }).click();
	await expect(page).toHaveURL(/\/en\/dashboard/);

	await page.goto('/en/dashboard/items');
	await expect(page.getByRole('heading', { name: /campaigns/i })).toBeVisible();

	const statusCombobox = page.getByRole('combobox', { name: /edit status/i }).first();
	await expect(statusCombobox).toBeVisible({ timeout: 15_000 });

	const accessibility = await new AxeBuilder({ page }).analyze();
	const serious = accessibility.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical'
	);
	expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

	await page.screenshot({ path: 'test-results/dashboard-items.png', fullPage: true });

	await page.getByTestId('force-fail').check();

	await statusCombobox.click();
	const listbox = page.getByRole('listbox');
	await expect(listbox).toBeVisible();
	await listbox.getByRole('option').nth(1).click();

	await expect(page.getByText(/update failed|reverted|zurückgesetzt/i)).toBeVisible({
		timeout: 10_000
	});
});
