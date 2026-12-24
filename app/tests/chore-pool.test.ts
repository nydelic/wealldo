import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { UserPage } from './pages/UserPage';

const SCREENSHOT_DIR = path.resolve('test-results/screenshots/assignee-pool');

async function captureScreenshot(
	page: Page,
	testInfo: TestInfo,
	name: string,
	options: {
		viewport?: { width: number; height: number };
		colorScheme?: 'light' | 'dark';
		scrollTo?: Locator;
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
		if (options.scrollTo) {
			await options.scrollTo.evaluate((el) =>
				el.scrollIntoView({ block: 'center', behavior: 'instant' })
			);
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

test.describe('Chore Assignee Pools', () => {
	let u1: UserPage;
	let u2: UserPage;

	test.beforeEach(async ({ browser }) => {
		const context1 = await browser.newContext();
		const context2 = await browser.newContext();
		await Promise.all([
			context1.addInitScript(() => {
				localStorage.setItem('notifications_banner_dismissed', '1');
				localStorage.setItem('install_instructions_dismissed', '1');
			}),
			context2.addInitScript(() => {
				localStorage.setItem('notifications_banner_dismissed', '1');
				localStorage.setItem('install_instructions_dismissed', '1');
			})
		]);
		u1 = new UserPage(await context1.newPage());
		u2 = new UserPage(await context2.newPage());
		await Promise.all([u1.login('user1'), u2.login('user2')]);
	});

	test.afterEach(async () => {
		await Promise.all([u1?.page.context().close(), u2?.page.context().close()]);
	});

	test('should rotate pooled chores within the subgroup, allow soft reassignment, and update pools on edit', async () => {
		const testInfo = test.info();
		await Promise.all([u1.gotoStore('storeChorePool'), u2.gotoStore('storeChorePool')]);
		const page = u1.page;
		const choreName = `Fridge A ${Date.now()}`;

		// 1. Create a chore restricted to playwright_user_1 and playwright_user_2 (excluding user3)
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill(choreName);

		await page.getByTestId('pool-clear').click();
		await expect(page.getByTestId('pool-error')).toBeVisible();
		await expect(page.getByTestId('chore-submit')).toBeDisabled();
		await captureScreenshot(page, testInfo, '01-form-pool-empty-validation-light', {
			scrollTo: page.getByTestId('pool-error')
		});

		await page.getByTestId('pool-player-player-1').click();
		await page.getByTestId('pool-player-player-2').click();
		await expect(page.getByTestId('chore-submit')).toBeEnabled();
		await captureScreenshot(page, testInfo, '02-form-pool-selected-mobile-light', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light',
			scrollTo: page.getByTestId('pool-player-player-2')
		});
		await captureScreenshot(page, testInfo, '02-form-pool-selected-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark',
			scrollTo: page.getByTestId('pool-player-player-2')
		});

		await page.getByTestId('chore-submit').click();
		await expect(page.getByText(choreName).first()).toBeVisible();

		// Verify manage list displays tap-friendly pool badge popover
		const manageItem = page.locator('li').filter({ hasText: choreName });
		const managePoolBadge = manageItem.locator('[data-testid^="manage-pool-badge-"]');
		await expect(managePoolBadge).toBeVisible();
		await expect(managePoolBadge).toHaveText('2/3');
		await managePoolBadge.scrollIntoViewIfNeeded();
		await managePoolBadge.click();
		const popover = page.locator('[data-slot="popover-content"]').last();
		await expect(popover).toContainText('Rotation (2 of 3)');
		await expect(popover).toContainText('playwright_user_1');
		await expect(popover).toContainText('playwright_user_2');
		await expect(popover).not.toContainText('playwright_user_3');
		await captureScreenshot(page, testInfo, '03-manage-list-pool-badge-light');
		await page.keyboard.press('Escape');

		// 2. Verify board card displays pool badge popover and assigns inside pool (never user3)
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		const card1 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		const card2 = u2.page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		await expect(card1).toBeVisible();
		await expect(card2).toBeVisible();
		const boardPoolBadge = card1.locator('[data-testid^="chore-pool-badge-"]');
		await expect(boardPoolBadge).toBeVisible();
		await expect(boardPoolBadge).toHaveText('2/3');
		await expect(card1).not.toContainText('playwright_user_3');
		await boardPoolBadge.click();
		await expect(popover).toContainText('Rotation (2 of 3)');
		await expect(popover).toContainText('playwright_user_1');
		await expect(popover).toContainText('playwright_user_2');
		await expect(popover).not.toContainText('playwright_user_3');
		await captureScreenshot(page, testInfo, '04-board-pool-badge-mobile-light', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light'
		});
		await page.keyboard.press('Escape');
		await captureScreenshot(page, testInfo, '04-board-pool-badge-mobile-dark', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'dark'
		});

		const initialText = await card1.innerText();
		const firstIsUser1 = initialText.includes('playwright_user_1');
		const rotationOrder = firstIsUser1
			? [
					{ actor: u1, actorName: 'playwright_user_1', nextName: 'playwright_user_2' },
					{ actor: u2, actorName: 'playwright_user_2', nextName: 'playwright_user_1' },
					{ actor: u1, actorName: 'playwright_user_1', nextName: 'playwright_user_2' }
				]
			: [
					{ actor: u2, actorName: 'playwright_user_2', nextName: 'playwright_user_1' },
					{ actor: u1, actorName: 'playwright_user_1', nextName: 'playwright_user_2' },
					{ actor: u2, actorName: 'playwright_user_2', nextName: 'playwright_user_1' }
				];

		// Complete 3 times with the assigned user each turn; rotation alternates strictly inside pool
		for (const turn of rotationOrder) {
			await expect(card1).toContainText(turn.actorName);
			await turn.actor.page.getByLabel(`Complete ${choreName}`).click();
			await expect(
				turn.actor.page.getByRole('heading', { name: 'Confirm Completion' })
			).toBeVisible();
			await turn.actor.page.getByRole('button', { name: 'Yes, I did it' }).click();
			await expect(
				turn.actor.page.getByRole('heading', { name: 'Confirm Completion' })
			).toBeHidden();

			await expect(card1).toContainText(turn.nextName);
			await expect(card1).not.toContainText('playwright_user_3');
		}

		// 3. View Stats dialog shows rotation pool members
		await card1.locator('[data-testid^="chore-menu-"]').click();
		await page.locator('[data-testid^="stats-chore-"]').click();
		const statsDialog = page.getByRole('dialog');
		await expect(statsDialog).toBeVisible();
		const statsPool = statsDialog.getByTestId('stats-rotation-pool');
		await expect(statsPool).toContainText('playwright_user_1');
		await expect(statsPool).toContainText('playwright_user_2');
		await expect(statsPool).not.toContainText('playwright_user_3');
		await statsDialog.locator('[data-slot="button"]', { hasText: 'Close' }).click();
		await expect(statsDialog).toBeHidden();

		// 4. Soft manual reassignment groups pool members first and allows one-off cover outside pool
		await card1.locator('[data-testid^="chore-menu-"]').click();
		await page.locator('[data-testid^="reassign-chore-"]').click();

		const reassignDialog = page.getByRole('dialog');
		await expect(reassignDialog).toBeVisible();
		await expect(reassignDialog).toContainText('one-off reassignment');
		await reassignDialog.getByRole('button', { name: 'Select a user' }).click();

		await expect(page.getByText('In rotation', { exact: true })).toBeVisible();
		await expect(page.getByText('Other members', { exact: true })).toBeVisible();
		await expect(page.getByRole('option', { name: 'playwright_user_1' })).toBeVisible();
		await expect(page.getByRole('option', { name: 'playwright_user_2' })).toBeVisible();
		await page.getByRole('option', { name: 'playwright_user_3' }).click();
		await expect(reassignDialog.getByTestId('reassign-outside-pool-note')).toBeVisible();
		await captureScreenshot(page, testInfo, '05-reassign-dialog-soft-override-light');

		await reassignDialog.getByRole('button', { name: 'Save' }).click();
		await expect(reassignDialog).toBeHidden();
		await expect(card1).toContainText('playwright_user_3');

		// Completing the soft-reassigned chore rotates back into the pool
		await page.getByLabel(`Complete ${choreName}`).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeVisible();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();
		await expect(card1).not.toContainText('playwright_user_3');
		await expect(card1).toContainText(/playwright_user_[12]/);

		// 5. Editing pool to exclude current assignee automatically reassigns within the new pool
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await manageItem.getByLabel('Edit chore').click();
		await expect(page.getByText('Edit a chore')).toBeVisible();

		const editDialog = page.locator('[role="dialog"]');
		await editDialog.getByTestId('pool-clear').click();
		await editDialog.getByTestId('pool-player-player-3').click();
		await expect(editDialog).toContainText('Only 1 member selected');
		await expect(editDialog).toContainText(
			'saving will automatically reassign this chore within the new pool.'
		);
		await captureScreenshot(page, testInfo, '06-edit-dialog-reassign-warning-mobile-light', {
			viewport: { width: 390, height: 844 },
			colorScheme: 'light',
			scrollTo: editDialog.getByTestId('pool-player-player-3')
		});
		await captureScreenshot(page, testInfo, '06-edit-dialog-reassign-warning-dark', {
			colorScheme: 'dark',
			scrollTo: editDialog.getByTestId('pool-player-player-3')
		});
		await editDialog.getByTestId('chore-submit').click();
		await expect(page.getByText('Edit a chore')).toBeHidden();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(card1).toContainText('playwright_user_3');
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toHaveText('1/3');
		await captureScreenshot(page, testInfo, '07-board-after-narrowing-light');

		// 6. Switching back to Everyone clears the pool badge
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await manageItem.getByLabel('Edit chore').click();
		await expect(page.getByText('Edit a chore')).toBeVisible();

		await editDialog.getByTestId('pool-select-everyone').click();
		await editDialog.getByTestId('chore-submit').click();
		await expect(page.getByText('Edit a chore')).toBeHidden();

		await expect(manageItem.locator('[data-testid^="manage-pool-badge-"]')).toBeHidden();
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toBeHidden();
	});
});
