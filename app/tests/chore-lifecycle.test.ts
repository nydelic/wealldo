import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Lifecycle', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		// Each test logs in individually now
		await userPage.login('user1');
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should create, edit, complete, and delete chores', async () => {
		await userPage.gotoStore('storeChoreLifecycleCrud');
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

		// Due today section should be displayed with our chore
		const dueTodayHeading = page
			.getByRole('heading', { level: 2 })
			.filter({ hasText: 'Due today' });
		await expect(dueTodayHeading).toBeVisible();

		const todayList = page.getByTestId('today-list');
		await expect(todayList).toBeVisible();

		const scheduledCard = todayList
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: scheduledName });
		await expect(scheduledCard).toBeVisible();

		const todayDateStr = new Date().toLocaleDateString();
		const nextWeekDateStr = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString();

		await expect(scheduledCard).toContainText(`due ${todayDateStr}`);
		// Should have "Due today" badge and NOT "Overdue" badge
		await expect(scheduledCard.getByText('Due today', { exact: true })).toBeVisible();
		await expect(scheduledCard.getByText('Overdue', { exact: true })).not.toBeVisible();

		await page.getByLabel(`Complete ${scheduledName}`).click();

		// Wait for confirm dialog
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeVisible();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();

		// Due date should have advanced and chore moved to upcoming
		const upcomingList = page.getByTestId('upcoming-list');
		const advancedCard = upcomingList
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: scheduledName });
		await expect(advancedCard).toBeVisible();
		await expect(advancedCard).toContainText(`due ${nextWeekDateStr}`);
		await expect(advancedCard.getByText('Due today', { exact: true })).not.toBeVisible();

		// The Due today section should NOT display when empty
		await expect(
			page.getByRole('heading', { level: 2 }).filter({ hasText: 'Due today' })
		).not.toBeVisible();
		await expect(page.getByTestId('today-list')).not.toBeVisible();

		// 6. Check points
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		// Points should be 20 for the current user
		await expect(page.getByText('20 pts').first()).toBeVisible({ timeout: 5000 });
	});

	test('should display chores due today in Due today section and not display Due today section when empty', async () => {
		await userPage.gotoStore('storeChoreLifecycleDueToday');
		const page = userPage.page;
		const todayChoreName = `Due Today Chore ${Date.now()}`;

		// Initial state on Board: Due today section should not be displayed when empty
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(
			page.getByRole('heading', { level: 2 }).filter({ hasText: 'Due today' })
		).not.toBeVisible();
		await expect(page.getByTestId('today-list')).not.toBeVisible();

		// Create a chore due today
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill(todayChoreName);
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Daily' }).click();
		await page.getByTestId('chore-submit').click();

		// Go back to Chores board
		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		// Due today section must now be visible with the newly created chore
		await expect(
			page.getByRole('heading', { level: 2 }).filter({ hasText: 'Due today' })
		).toBeVisible();
		const todayCard = page
			.getByTestId('today-list')
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: todayChoreName });
		await expect(todayCard).toBeVisible();
		await expect(todayCard.getByText('Due today', { exact: true })).toBeVisible();
		await expect(todayCard.getByText('Overdue', { exact: true })).not.toBeVisible();

		// Complete the chore
		await page.getByLabel(`Complete ${todayChoreName}`).click();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();

		// Once completed, it moves to tomorrow (upcoming) and Due today section disappears
		await expect(
			page.getByRole('heading', { level: 2 }).filter({ hasText: 'Due today' })
		).not.toBeVisible();
		await expect(page.getByTestId('today-list')).not.toBeVisible();
		await expect(
			page
				.getByTestId('upcoming-list')
				.locator('[data-testid^="chore-card-"]')
				.filter({ hasText: todayChoreName })
		).toBeVisible();
	});
});
