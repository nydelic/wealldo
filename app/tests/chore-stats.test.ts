import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Stats UI', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		// Login as user1
		await userPage.login('user1');
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should display completion stats in dialog when requested', async () => {
		await userPage.gotoStore('storeChoreStats15');
		const page = userPage.page;

		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		await page.getByTestId('chore-menu-chore-stats-1').click();
		await page.getByTestId('stats-chore-chore-stats-1').click();

		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		await expect(dialog.getByText('Completion Stats')).toBeVisible();

		await expect(dialog.getByText('playwright_user_1')).toBeVisible();
		await expect(dialog.getByText('10 times')).toBeVisible();

		await expect(dialog.getByText('playwright_user_2')).toBeVisible();
		await expect(dialog.getByText('5 times')).toBeVisible();

		await dialog.getByRole('button', { name: 'Close' }).first().click();
		await expect(dialog).not.toBeVisible();
	});
});
