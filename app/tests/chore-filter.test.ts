import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Filtering', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		await userPage.login('user1');
		await userPage.gotoStore('storeChoreFilter');
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should toggle between all chores and my chores on seed data', async () => {
		const page = userPage.page;

		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		// storeFilter11 gets the standard mocked chore data from `createMockedStateWithUsers`.
		// player-1 (user1) gets assigned 'Do the dishes'
		// player-2 (user2) gets assigned 'Take out the trash'

		await expect(page.getByText('Do the dishes').first()).toBeVisible();
		await expect(page.getByText('Take out the trash').first()).toBeVisible();

		// Click the "My Chores" toggle
		await page.getByRole('button', { name: 'Toggle my chores only' }).click();

		// 'Take out the trash' should be hidden, 'Do the dishes' should be visible
		await expect(page.getByText('Do the dishes').first()).toBeVisible();
		await expect(page.getByText('Take out the trash').first()).toBeHidden();

		// Click toggle again to show all
		await page.getByRole('button', { name: 'Toggle my chores only' }).click();

		await expect(page.getByText('Do the dishes').first()).toBeVisible();
		await expect(page.getByText('Take out the trash').first()).toBeVisible();

		// Verify localStorage persistence
		await page.getByRole('button', { name: 'Toggle my chores only' }).click();
		await expect(page.getByText('Take out the trash').first()).toBeHidden();

		await page.reload();

		// Wait for reload and verify filter is still active
		await expect(page.getByText('Do the dishes').first()).toBeVisible();
		await expect(page.getByText('Take out the trash').first()).toBeHidden();
	});
});
