import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';
import { STORAGE_STATE_U1 } from '../playwright.config';

test.describe('Chore Lifecycle', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		userPage = await UserPage.createAndRestore(browser, STORAGE_STATE_U1);
		const page = userPage.page;
		await page.goto('/');

		// Verify we are redirected to the project store automatically
		await expect(page).toHaveURL(/\/([a-f0-9-]{36})/);
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should create, edit, complete, and delete chores', async () => {
		const page = userPage.page;

		// 1. Navigate to Manage page to create chores
		await page.getByRole('link', { name: 'Manage', exact: true }).click();

		// Test Validation error (empty name)
		await page.getByTestId('chore-submit').click();
		// Expect the input to be invalid (native HTML5 validation)
		const nameInput = page.getByTestId('chore-name');
		const isValid = await nameInput.evaluate((el: HTMLInputElement) => el.validity.valid);
		expect(isValid).toBe(false);

		// 2. Create Continuous Chore
		await nameInput.fill('My Continuous Chore');
		await page.getByTestId('chore-description').fill('Continuous desc');
		await page.getByTestId('chore-points').fill('15');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Continuous' }).click();
		await page.getByTestId('chore-submit').click();

		// Create Scheduled Chore
		await nameInput.fill('My Scheduled Chore');
		await page.getByTestId('chore-points').fill('10');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Weekly' }).click();
		await page.getByTestId('chore-submit').click();

		// Wait for both to appear in the Manage lists
		await expect(page.getByText('My Continuous Chore').first()).toBeVisible();
		await expect(page.getByText('My Scheduled Chore').first()).toBeVisible();

		// 3. Edit Scheduled Chore
		const scheduledChoreItem = page.locator('li').filter({ hasText: 'My Scheduled Chore' });
		await scheduledChoreItem.getByLabel('Edit chore').click();

		// Edit modal/form appears
		await expect(page.getByText('Edit a chore')).toBeVisible();
		// Use locator inside dialog in case it overlaps with main form
		const dialog = page.locator('[role="dialog"]');
		await dialog.getByTestId('chore-points').fill('20');
		await dialog.getByTestId('chore-submit').click();

		// Wait for modal to close
		await expect(page.getByText('Edit a chore')).not.toBeVisible();

		// 4. Delete Continuous Chore
		const continuousChoreItem = page.locator('li').filter({ hasText: 'My Continuous Chore' });
		await continuousChoreItem.getByLabel('Delete chore').click();
		await page.getByRole('button', { name: 'Delete', exact: true }).click();

		// Wait for it to be removed
		await expect(page.getByText('My Continuous Chore')).not.toBeVisible();

		// 5. Basic completion of chore on the Board
		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		// Wait for the card to be visible
		await expect(page.getByText('My Scheduled Chore').first()).toBeVisible();

		await page.getByLabel('Complete My Scheduled Chore').click();

		// Wait for confirm dialog
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeVisible();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();
		await expect(page.getByText('My Scheduled Chore').first()).toBeHidden();

		// 6. Check points
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		// Points should be 20 for the current user
		await expect(page.getByText('20 pts').first()).toBeVisible({ timeout: 5000 });
	});
});
