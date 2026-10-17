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
		const userPage = await setupTest(browser, 'user1', 'storeFinancesExpenses');
		const page = userPage.page;

		await page.getByRole('link', { name: 'Finances', exact: true }).click();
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
		const userPage = await setupTest(browser, 'user3', 'storeFinancesShopping');
		const page = userPage.page;

		await page.getByRole('link', { name: 'Finances', exact: true }).click();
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
		await expect(
			page.getByTestId('active-items').getByText('Oat Milk', { exact: true })
		).not.toBeVisible();

		// Go back to Expenses and verify the new expense from shopping list
		await page.getByRole('link', { name: 'Expenses', exact: true }).click();
		await expect(page.getByText('Oat Milk').first()).toBeVisible();
		await expect(page.getByText('$3.20').first()).toBeVisible();

		await userPage.close();
	});

	test('should calculate and archive settlements', async ({ browser }) => {
		const userPage = await setupTest(browser, 'user4', 'storeFinancesSettlements');
		const page = userPage.page;

		// Navigate to Finances via Corkboard
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Corkboard' })).toBeVisible();
		await page.getByRole('link', { name: 'Finances', exact: true }).click();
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

	test('should manage previous shopping items correctly', async ({ browser }) => {
		// Use a dedicated store (storeFinancesPreviousItems) to prevent parallel test interference
		const userPage = await setupTest(browser, 'user1', 'storeFinancesPreviousItems');
		const page = userPage.page;

		// Navigate to Shopping List
		await page.getByRole('link', { name: 'Finances', exact: true }).click();
		await page.getByRole('link', { name: 'Shopping', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Shopping List', exact: true })).toBeVisible();

		// 1. Add a new item
		await page.getByPlaceholder('Add a new item...').fill('Almond Milk');
		await page.getByRole('button', { name: 'Add', exact: true }).click();

		await expect(page.getByText('Almond Milk').first()).toBeVisible();

		// 2. Mark as bought to push it to the previous items catalog
		await page.getByRole('button', { name: 'Mark as bought' }).click();
		await page.getByLabel('Amount').fill('4.50');
		await page.getByRole('dialog').getByRole('button', { name: 'Mark as Bought' }).click();

		// Wait for it to disappear from active
		await expect(
			page.getByTestId('active-items').getByText('Almond Milk', { exact: true })
		).not.toBeVisible();

		// 3. Verify it appears in Previous Items
		await expect(page.getByRole('heading', { name: 'Previous Items' })).toBeVisible();
		const previousItemContainer = page
			.getByTestId('previous-items')
			.locator('> div')
			.filter({ hasText: 'Almond Milk' });
		await expect(previousItemContainer).toBeVisible();

		// 4. Test "Add" action from previous list
		await previousItemContainer.getByRole('button', { name: 'Add' }).click();

		// Verify it is removed from previous items
		await expect(page.getByRole('heading', { name: 'Previous Items' })).not.toBeVisible();

		// Verify it is back in active list
		await expect(page.getByText('Almond Milk').first()).toBeVisible();

		// 5. Mark as bought again to test the "Delete" from previous
		await page.getByRole('button', { name: 'Mark as bought' }).click();
		await page.getByLabel('Amount').fill('4.50');
		await page.getByRole('dialog').getByRole('button', { name: 'Mark as Bought' }).click();

		// 6. Delete from previous
		const newPreviousItemContainer = page
			.getByTestId('previous-items')
			.locator('> div')
			.filter({ hasText: 'Almond Milk' });
		await newPreviousItemContainer
			.getByRole('button', { name: 'Delete item from previous' })
			.click();

		// Confirm deletion
		await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

		// Wait for it to disappear completely
		await expect(page.getByRole('heading', { name: 'Previous Items' })).not.toBeVisible();

		await userPage.close();
	});
});
