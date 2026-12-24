import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { UserPage } from './pages/UserPage';

const SCREENSHOT_DIR = path.resolve('test-results/screenshots/overdue-stats');
const DAY_MS = 24 * 60 * 60 * 1000;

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

async function expectOverdueHue(locator: Locator, expectedHue: string) {
	await expect
		.poll(() =>
			locator.evaluate((el) => getComputedStyle(el).getPropertyValue('--overdue-h').trim())
		)
		.toBe(expectedHue);
}

function toDateInputInTimeZone(offsetDays: number, timeZone: string): string {
	return new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).format(new Date(Date.now() + offsetDays * DAY_MS));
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

	test('should track overdue days, household timezone, and completion attribution', async () => {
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

		// 2. Reschedule Late Chore to 3 days ago (store starts in UTC) -> 3d overdue on the board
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
		await rescheduleDialog.locator('input[type="date"]').fill(toDateInputInTimeZone(-3, 'UTC'));
		await rescheduleDialog.getByRole('button', { name: 'Save' }).click();

		const overdueCard = page
			.getByTestId('overdue-list')
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Late Chore' });
		await expect(overdueCard).toBeVisible();
		await expect(overdueCard).toHaveClass(/overdue-card/);
		await expectOverdueHue(overdueCard, '48');
		const overdue3dBadge = overdueCard.locator('[data-testid^="overdue-badge-"]');
		await expect(overdue3dBadge).toHaveText('3d overdue');
		await expect(overdue3dBadge).toHaveClass(/overdue-badge/);
		await expectOverdueHue(overdue3dBadge, '48');
		await captureScreenshot(page, testInfo, '01-board-overdue-badge-light');
		await captureScreenshot(page, testInfo, '01-board-overdue-badge-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});

		// 3. Before completing, Leaderboard already reflects live open overdue chore
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 3d late');
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-1'), '48');
		await expect(page.getByTestId('overdue-summary-player-1')).toHaveText('1 overdue now');
		await expect(page.getByTestId('overdue-stat-player-2')).toBeHidden();
		await expect(page.getByTestId('overdue-summary-player-2')).toBeHidden();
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
		await expect(lateHistoryBadge).toHaveClass(/overdue-badge/);
		await expectOverdueHue(lateHistoryBadge, '48');
		await captureScreenshot(page, testInfo, '03-history-late-badge-light');

		// Leaderboard keeps persisted 3d late mean, without "overdue now"
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 3d late');
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();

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
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-1'), '107');
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();
		await captureScreenshot(page, testInfo, '04-leaderboard-mixed-amber-mobile', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light'
		});

		// 6. Edit overdue stats manually (2 fields) without touching points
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

		await editDialog.getByTestId('reset-player-overdue-player-1').click();
		await expect(editDialog).toContainText('No completed chores tracked');

		await editDialog.getByTestId('edit-overdue-chores-player-1').fill('2');
		await editDialog.getByTestId('edit-overdue-days-player-1').fill('0');
		await expect(editDialog).toContainText('Completed avg: On time');
		await editDialog.getByRole('button', { name: 'Save Changes' }).click();
		await expect(editDialog).not.toBeVisible();

		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('On time');
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-1'), '162');
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();
		await expect(page.getByTestId('points-player-1')).toHaveText('10 pts');
		await captureScreenshot(page, testInfo, '06-leaderboard-on-time-light');

		// 6b. Verify >= 5d overdue clamps to deep red (--overdue-h: 24)
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Edit Stats/i }).click();
		const severeEditDialog = page.getByRole('dialog');
		await expect(severeEditDialog).toBeVisible();
		await severeEditDialog.getByTestId('edit-overdue-chores-player-1').fill('1');
		await severeEditDialog.getByTestId('edit-overdue-days-player-1').fill('6');
		await severeEditDialog.getByRole('button', { name: 'Save Changes' }).click();
		await expect(severeEditDialog).not.toBeVisible();

		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 6d late');
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-1'), '24');
		await captureScreenshot(page, testInfo, '06b-leaderboard-severe-6d-light');
		await captureScreenshot(page, testInfo, '06b-leaderboard-severe-6d-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});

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
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();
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

		// 9. Configure Household Timezone in Project Settings and verify persistence
		await page.getByRole('link', { name: 'Settings', exact: true }).click();
		const tzSelect = page.getByTestId('project-timezone-select');
		await expect(tzSelect).toHaveValue('UTC');
		await tzSelect.selectOption('Europe/Zurich');
		await captureScreenshot(page, testInfo, '09-settings-timezone-light');
		await page.getByTestId('save-timezone-button').click();
		await expect(page.getByTestId('save-timezone-button')).toBeDisabled();

		await page.reload();
		await expect(page.getByTestId('project-timezone-select')).toHaveValue('Europe/Zurich');

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'History', exact: true }).click();
		await expect(page.getByTestId('history-list')).toContainText(
			'changed the household timezone to Europe/Zurich'
		);

		// 10. Completing someone else's overdue chore: cover for assignee vs "It was actually my chore"
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill('Shared Overdue 2d');
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Daily' }).click();
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();
		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'playwright_user_2' }).click();
		await page.getByTestId('chore-submit').click();
		await expect(page.getByText('Shared Overdue 2d').first()).toBeVisible();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		const shared2dCard = page
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Shared Overdue 2d' })
			.first();
		await shared2dCard.locator('[data-testid^="chore-menu-"]').click();
		await page.getByRole('menuitem', { name: 'Reschedule' }).click();
		await page
			.getByRole('dialog')
			.locator('input[type="date"]')
			.fill(toDateInputInTimeZone(-2, 'Europe/Zurich'));
		await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();

		await page.getByLabel('Complete Shared Overdue 2d').click();
		const attributionDialog = page.getByRole('alertdialog');
		await expect(attributionDialog).toContainText('You will always receive the +5 pts');
		await expect(attributionDialog.getByTestId('complete-attribution-assignee')).toHaveAttribute(
			'aria-checked',
			'true'
		);
		await expect(attributionDialog.getByTestId('complete-attribution-assignee')).toContainText(
			'2d overdue counts toward playwright_user_2'
		);
		await expect(attributionDialog.getByTestId('complete-attribution-self')).toContainText(
			'It was actually my chore'
		);
		await captureScreenshot(page, testInfo, '10-complete-other-attribution-light');
		await captureScreenshot(page, testInfo, '10-complete-other-attribution-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});
		await attributionDialog.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(attributionDialog).toBeHidden();

		// player-1 got the points; player-2 got the 2d overdue stat
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('points-player-1')).toHaveText('5 pts');
		await expect(page.getByTestId('overdue-stat-player-1')).toBeHidden();
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();
		await expect(page.getByTestId('points-player-2')).toHaveText('0 pts');
		await expect(page.getByTestId('overdue-stat-player-2')).toHaveText('avg 2d late');
		await expect(page.getByTestId('overdue-stat-player-2')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-2'), '82');
		await expect(page.getByTestId('overdue-summary-player-2')).toBeHidden();

		// 11. Second chore (1d overdue -> tests 0 grace period) attributed to self ("It was actually my chore")
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill('Wrongly Assigned 1d');
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Daily' }).click();
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();
		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'playwright_user_2' }).click();
		await page.getByTestId('chore-submit').click();
		await expect(page.getByText('Wrongly Assigned 1d').first()).toBeVisible();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		const wrong1dCard = page
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Wrongly Assigned 1d' })
			.first();
		await wrong1dCard.locator('[data-testid^="chore-menu-"]').click();
		await page.getByRole('menuitem', { name: 'Reschedule' }).click();
		await page
			.getByRole('dialog')
			.locator('input[type="date"]')
			.fill(toDateInputInTimeZone(-1, 'Europe/Zurich'));
		await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();

		const overdueWrongCard = page
			.getByTestId('overdue-list')
			.locator('[data-testid^="chore-card-"]')
			.filter({ hasText: 'Wrongly Assigned 1d' });
		await expect(overdueWrongCard).toHaveClass(/overdue-card/);
		await expectOverdueHue(overdueWrongCard, '132');
		const overdue1dBadge = overdueWrongCard.locator('[data-testid^="overdue-badge-"]');
		await expect(overdue1dBadge).toHaveText('1d overdue');
		await expect(overdue1dBadge).toHaveClass(/overdue-badge/);
		await expectOverdueHue(overdue1dBadge, '132');
		await captureScreenshot(page, testInfo, '11-board-overdue-1d-light');

		await page.getByLabel('Complete Wrongly Assigned 1d').click();
		await page.getByTestId('complete-attribution-self').click();
		await expect(page.getByTestId('complete-attribution-self')).toHaveAttribute(
			'aria-checked',
			'true'
		);
		await expect(page.getByTestId('complete-attribution-self')).toContainText(
			'1d overdue counts toward you instead'
		);
		await page.getByRole('alertdialog').getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('alertdialog')).toBeHidden();

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(page.getByTestId('points-player-1')).toHaveText('10 pts');
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveText('avg 1d late');
		await expect(page.getByTestId('overdue-stat-player-1')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-1'), '132');
		await expect(page.getByTestId('overdue-summary-player-1')).toBeHidden();
		await expect(page.getByTestId('overdue-stat-player-2')).toHaveText('avg 2d late');
		await expect(page.getByTestId('overdue-stat-player-2')).toHaveClass(/overdue-badge/);
		await expectOverdueHue(page.getByTestId('overdue-stat-player-2'), '82');
		await expect(page.getByTestId('overdue-summary-player-2')).toBeHidden();

		await page.getByRole('link', { name: 'History', exact: true }).click();
		const topHistoryCard = page.getByTestId('history-list').locator('> div').first();
		await expect(topHistoryCard).toContainText('Wrongly Assigned 1d');
		await expect(topHistoryCard).toContainText('1d late');
		const topHistoryLateBadge = topHistoryCard.locator('[data-testid^="history-late-"]');
		await expect(topHistoryLateBadge).toHaveClass(/overdue-badge/);
		await expectOverdueHue(topHistoryLateBadge, '132');
		await expect(topHistoryCard).not.toContainText('for playwright_user_2');
	});
});
