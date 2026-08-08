import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Lifecycle', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		// Each test logs in individually now
		await userPage.login('user1');
		await userPage.gotoStore('store5');
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should create, edit, complete, and delete chores', async () => {
		const page = userPage.page;
		const uniqueId = Date.now().toString();
		const continuousName = `My Continuous Chore ${uniqueId}`;
		const scheduledName = `My Scheduled Chore ${uniqueId}`;

		// 1. Navigate to Manage page to create chores
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();

		// Test Validation error (empty name)
		await page.getByTestId('chore-submit').click();
		// Expect the input to be invalid (native HTML5 validation)
		const nameInput = page.getByTestId('chore-name');
		const isValid = await nameInput.evaluate((el: HTMLInputElement) => el.validity.valid);
		expect(isValid).toBe(false);

		// 2. Create Continuous Chore
		await nameInput.fill(continuousName);
		await page.getByTestId('chore-description').fill('Continuous desc');
		await page.getByTestId('chore-points').fill('15');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Continuous' }).click();
		await page.getByTestId('chore-submit').click();

		// Create Scheduled Chore
		await nameInput.fill(scheduledName);
		await page.getByTestId('chore-points').fill('10');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Weekly' }).click();
		await page.getByTestId('chore-submit').click();

		// Wait for both to appear in the Manage lists
		await expect(page.getByText(continuousName).first()).toBeVisible();
		await expect(page.getByText(scheduledName).first()).toBeVisible();

		// 3. Edit Scheduled Chore
		const scheduledChoreItem = page.locator('li').filter({ hasText: scheduledName });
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
		const continuousChoreItem = page.locator('li').filter({ hasText: continuousName });
		await continuousChoreItem.getByLabel('Delete chore').click();
		await page.getByRole('button', { name: 'Delete', exact: true }).click();

		// Wait for it to be removed
		await expect(page.getByText(continuousName)).not.toBeVisible();

		// 5. Basic completion of chore on the Board
		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		const scheduledCard = page
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: scheduledName });
		await expect(scheduledCard).toBeVisible();

		const todayDateStr = new Date().toLocaleDateString();
		const nextWeekDateStr = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString();

		await expect(scheduledCard).toContainText(`due ${todayDateStr}`);

		await page.getByLabel(`Complete ${scheduledName}`).click();

		// Wait for confirm dialog
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeVisible();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();

		await expect(scheduledCard).toBeVisible();
		// Due date should have advanced
		await expect(scheduledCard).toContainText(`due ${nextWeekDateStr}`);

		// 6. Check points
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		// Points should be 20 for the current user
		await expect(page.getByText('20 pts').first()).toBeVisible({ timeout: 5000 });
	});
});
