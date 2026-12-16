import { test, expect, type Page, type TestInfo } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { UserPage } from './pages/UserPage';

const SCREENSHOT_DIR = path.resolve('test-results/screenshots/overdue-stats');

async function captureScreenshot(
	page: Page,
	testInfo: TestInfo,
	name: string,
	options: {
		viewport?: { width: number; height: number };
		colorScheme?: 'light' | 'dark';
	} = {}
) {
	fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
	const previousViewport = page.viewportSize();
	try {
		if (options.viewport) {
			await page.setViewportSize(options.viewport);
		}
		if (options.colorScheme) {
			await page.emulateMedia({ colorScheme: options.colorScheme });
		}
		await page.waitForTimeout(250);

		const noHorizontalOverflow = await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth
		);
		expect(noHorizontalOverflow, `Unexpected horizontal overflow on ${name}`).toBe(true);

		const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
		await page.screenshot({ path: filePath });
		await testInfo.attach(name, { path: filePath, contentType: 'image/png' });
	} finally {
		if (options.colorScheme) {
			await page.emulateMedia({ colorScheme: 'light' });
		}
		if (options.viewport && previousViewport) {
			await page.setViewportSize(previousViewport);
		}
	}
}

function toLocalDateInput(offsetDays: number): string {
	const d = new Date();
	d.setDate(d.getDate() + offsetDays);
	const yyyy = d.getFullYear();
	const mm = String(d.getMonth() + 1).padStart(2, '0');
	const dd = String(d.getDate()).padStart(2, '0');
	return `${yyyy}-${mm}-${dd}`;
}

test.describe('Chore Stats UI', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		await page.addInitScript(() => {
			localStorage.setItem('notifications_banner_dismissed', '1');
			localStorage.setItem('install_instructions_dismissed', '1');
		});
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
		await userPage.gotoStore('storeChoreStats');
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

	test('should track overdue days on board, history, and leaderboard', async () => {
		const testInfo = test.info();
		await userPage.gotoStore('storeChoreOverdueStats');
		const page = userPage.page;

		// 1. Create a scheduled daily chore assigned to playwright_user_1
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill('Late Chore');
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Daily' }).click();
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();
		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'playwright_user_1' }).click();
		await page.getByTestId('chore-submit').click();
		await expect(page.getByText('Late Chore').first()).toBeVisible();

		// 2. Reschedule Late Chore to 3 days ago so it is 3d overdue on the board
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		const lateCard = page
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Late Chore' })
			.first();
		await expect(lateCard).toBeVisible();
		await lateCard.locator('[data-testid^="chore-menu-"]').click();
		await page.getByRole('menuitem', { name: 'Reschedule' }).click();

		const rescheduleDialog = page.getByRole('dialog');
		await expect(rescheduleDialog).toBeVisible();
		await rescheduleDialog.locator('input[type="date"]').fill(toLocalDateInput(-3));
		await rescheduleDialog.getByRole('button', { name: 'Save' }).click();

		const overdueCard = page
			.getByTestId('overdue-list')
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Late Chore' });
		await expect(overdueCard).toBeVisible();
		await expect(overdueCard.locator('[data-testid^="overdue-badge-"]')).toHaveText('3d overdue');
		await captureScreenshot(page, testInfo, '01-board-overdue-badge-light');
		await captureScreenshot(page, testInfo, '01-board-overdue-badge-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});

		// 3. Before completing, Leaderboard already reflects live open overdue chore
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 3d late');
		await expect(page.getByTestId('overdue-summary-player-1')).toContainText(
			'1 chore · 1 late · 1 overdue now'
		);
		await expect(page.getByTestId('overdue-stat-player-2')).toBeHidden();
		await expect(page.getByTestId('overdue-summary-player-2')).toHaveText(
			'No scheduled chores yet'
		);
		await captureScreenshot(page, testInfo, '02-leaderboard-live-overdue-light');
		await captureScreenshot(page, testInfo, '02-leaderboard-live-overdue-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});

		// 4. Complete Late Chore and check History shows 3d late
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await page.getByLabel('Complete Late Chore').click();
		await page.getByRole('alertdialog').getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'History', exact: true }).click();
		const lateHistoryBadge = page
			.getByTestId('history-list')
			.locator('[data-testid^="history-late-"]')
			.first();
		await expect(lateHistoryBadge).toHaveText('3d late');
		await captureScreenshot(page, testInfo, '03-history-late-badge-light');

		// Leaderboard still keeps 3d late mean, without "overdue now"
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 3d late');
		await expect(page.getByTestId('overdue-summary-player-1')).toHaveText('1 chore · 1 late');

		// 5. Create and complete an on-time chore -> mean drops to (3 + 0) / 2 = 1.5d
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill('On Time Chore');
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Daily' }).click();
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();
		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'playwright_user_1' }).click();
		await page.getByTestId('chore-submit').click();
		await expect(page.getByText('On Time Chore').first()).toBeVisible();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await page.getByLabel('Complete On Time Chore').click();
		await page.getByRole('alertdialog').getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 1.5d late');
		await expect(page.getByTestId('overdue-summary-player-1')).toHaveText('2 chores · 1 late');
		await captureScreenshot(page, testInfo, '04-leaderboard-mixed-amber-mobile', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light'
		});

		// 6. Edit overdue stats manually (e.g. fix a forgotten completion) without touching points
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Edit Stats/i }).click();
		const editDialog = page.getByRole('dialog');
		await expect(editDialog).toBeVisible();
		await expect(editDialog).toContainText('Completed avg: 1.5d late');
		await captureScreenshot(page, testInfo, '05-edit-stats-dialog-mobile-light', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light'
		});
		await captureScreenshot(page, testInfo, '05-edit-stats-dialog-dark', {
			colorScheme: 'dark'
		});

		// Test Reset to 0 button updates preview immediately, then set back to 2 on-time chores
		await editDialog.getByTestId('reset-player-overdue-player-1').click();
		await expect(editDialog).toContainText('No completed chores tracked');

		await editDialog.getByTestId('edit-overdue-chores-player-1').fill('2');
		await editDialog.getByTestId('edit-overdue-days-player-1').fill('0');
		await editDialog.getByTestId('edit-overdue-late-player-1').fill('0');
		await expect(editDialog).toContainText('Completed avg: On time');
		await editDialog.getByRole('button', { name: 'Save Changes' }).click();
		await expect(editDialog).not.toBeVisible();

		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('On time');
		await expect(page.getByTestId('overdue-summary-player-1')).toHaveText('2 chores · 0 late');
		await expect(page.getByTestId('points-player-1')).toHaveText('10 pts');
		await captureScreenshot(page, testInfo, '06-leaderboard-on-time-light');

		// 7. Reset Overdue Stats clears overdue stats while preserving points
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Reset Overdue Stats/i }).click();
		await expect(page.getByRole('alertdialog')).toBeVisible();
		await captureScreenshot(page, testInfo, '07-reset-overdue-dialog-light');
		await page
			.getByRole('alertdialog')
			.getByRole('button', { name: 'Reset Overdue Stats' })
			.click();
		await expect(page.getByTestId('overdue-stat-player-1')).toBeHidden();
		await expect(page.getByTestId('overdue-summary-player-1')).toHaveText(
			'No scheduled chores yet'
		);
		await expect(page.getByTestId('points-player-1')).toHaveText('10 pts');

		// Verify overdue-stats-reset appears in History
		await page.getByRole('link', { name: 'History', exact: true }).click();
		await expect(page.getByTestId('history-list')).toContainText('reset the overdue stats!');
		await captureScreenshot(page, testInfo, '08-history-overdue-reset-light');

		// 8. Reset Scores clears points as well
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Reset Scores/i }).click();
		await page.getByRole('alertdialog').getByRole('button', { name: 'Reset Scores' }).click();
		await expect(page.getByTestId('points-player-1')).toHaveText('0 pts');
	});
});
