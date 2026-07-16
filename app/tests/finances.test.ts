import { test, expect, type Browser } from '@playwright/test';
import { UserPage } from './pages/UserPage';
import type { TestUserKey } from '$shared/testing/mockUsers';
import type { TestStoreKey } from '$shared/testing/mockStores';

test.describe('Finances Features', () => {
	async function setupTest(browser: Browser, userKey: TestUserKey, storeKey: TestStoreKey) {
		const page = await browser.newPage();
		const userPage = new UserPage(page);
		await userPage.login(userKey);
		await userPage.gotoStore(storeKey);
		return userPage;
	}

	test('should be able to add, edit, and delete an expense', async ({ browser }) => {
		const userPage = await setupTest(browser, 'user1', 'store1');
		const page = userPage.page;

		// Navigate to Finances via Corkboard
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await page.getByRole('link', { name: /Finances/i }).click();
		await expect(page.getByRole('heading', { name: 'Expenses', exact: true })).toBeVisible();

		// Add an expense
		await page.getByRole('button', { name: 'Add Expense' }).first().click();
		await page.getByLabel('Description').fill('Groceries');
		await page.getByLabel('Amount').fill('45.00');
		await page.getByRole('dialog').getByRole('button', { name: 'Add Expense' }).click();

		// Wait for expense to appear
		await expect(page.getByText('Groceries').first()).toBeVisible();
		await expect(page.getByText('$45.00').first()).toBeVisible();

		// Edit the expense
		const expenseItem = page.locator('.flex-col', { hasText: 'Groceries' }).locator('..');
		await expenseItem.getByRole('button', { name: 'Edit expense' }).click();

		await page.getByLabel('Description').fill('Weekly Groceries');
		await page.getByLabel('Amount').fill('50.00');
		await page.getByRole('dialog').getByRole('button', { name: 'Save Changes' }).click();

		// Wait for expense to update
		await expect(page.getByText('Weekly Groceries').first()).toBeVisible();
		await expect(page.getByText('$50.00').first()).toBeVisible();

		// Delete the expense
		const updatedExpenseItem = page
			.locator('.flex-col', { hasText: 'Weekly Groceries' })
			.locator('..');
		await updatedExpenseItem.getByRole('button', { name: 'Delete expense' }).click();

		// Confirm deletion
		await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

		// Wait for expense to disappear
		await expect(page.getByText('Weekly Groceries')).not.toBeVisible();

		await userPage.close();
	});

	test('should manage the shopping list and mark items as bought', async ({ browser }) => {
		const userPage = await setupTest(browser, 'user3', 'store2');
		const page = userPage.page;

		// Navigate to Shopping List via Corkboard
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await page.getByRole('link', { name: /Finances/i }).click();
		await page.getByRole('link', { name: 'Shopping', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Shopping List', exact: true })).toBeVisible();

		// Add a shopping item
		await page.getByPlaceholder('Add a new item...').fill('Oat Milk');
		await page.getByRole('button', { name: 'Add', exact: true }).click();

		// Wait for item to appear
		await expect(page.getByText('Oat Milk').first()).toBeVisible();

		// Mark shopping item as bought
		await page.getByRole('button', { name: 'Mark as bought' }).click();

		// Fill in amount in the dialog
		await page.getByLabel('Amount').fill('3.20');
		await page.getByRole('dialog').getByRole('button', { name: 'Mark as Bought' }).click();

		// Wait for item to disappear from shopping list
		await expect(page.getByText('Oat Milk', { exact: true })).not.toBeVisible();

		// Go back to Expenses and verify the new expense from shopping list
		await page.getByRole('link', { name: 'Expenses', exact: true }).click();
		await expect(page.getByText('Oat Milk').first()).toBeVisible();
		await expect(page.getByText('$3.20').first()).toBeVisible();

		await userPage.close();
	});

	test('should calculate and archive settlements', async ({ browser }) => {
		const userPage = await setupTest(browser, 'user4', 'store2');
		const page = userPage.page;

		// Navigate to Finances via Corkboard
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await page.getByRole('link', { name: /Finances/i }).click();
		await expect(page.getByRole('heading', { name: 'Expenses', exact: true })).toBeVisible();

		// Add a test expense to ensure there is something to settle
		await page.getByRole('button', { name: 'Add Expense' }).first().click();
		await page.getByLabel('Description').fill('Shared Utilities');
		await page.getByLabel('Amount').fill('100.00');
		await page.getByRole('dialog').getByRole('button', { name: 'Add Expense' }).click();

		await expect(page.getByText('Shared Utilities').first()).toBeVisible();

		// Settle up
		await page.getByRole('button', { name: 'Settle Up' }).click();
		await expect(page.getByRole('heading', { name: 'Settle Up' })).toBeVisible();

		// Confirm settle
		await page.getByRole('button', { name: 'Mark as Settled' }).click();

		// Expenses should now be empty of the settled items
		await expect(page.getByText('Shared Utilities')).not.toBeVisible();

		// Go to Settlements Archive
		await page.getByRole('link', { name: 'Settlements', exact: true }).click();
		await expect(
			page.getByRole('heading', { name: 'Past Settlements', exact: true })
		).toBeVisible();

		// Should see the settlements page loaded correctly
		await expect(page.getByText('Settlements').first()).toBeVisible();

		await userPage.close();
	});
});
