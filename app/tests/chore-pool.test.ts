import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Assignee Pools', () => {
	let u1: UserPage;
	let u2: UserPage;

	test.beforeEach(async ({ browser }) => {
		const context1 = await browser.newContext();
		const context2 = await browser.newContext();
		u1 = new UserPage(await context1.newPage());
		u2 = new UserPage(await context2.newPage());
		await Promise.all([u1.login('user1'), u2.login('user2')]);
	});

	test.afterEach(async () => {
		await Promise.all([u1?.page.context().close(), u2?.page.context().close()]);
	});

	test('should rotate pooled chores within the subgroup, restrict reassign, and update pools on edit', async () => {
		await Promise.all([u1.gotoStore('storeChorePool'), u2.gotoStore('storeChorePool')]);
		const page = u1.page;
		const choreName = `Fridge A ${Date.now()}`;

		// 1. Create a chore restricted to playwright_user_1 and playwright_user_2 (excluding user3)
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill(choreName);

		await page.getByTestId('pool-mode-specific').click();
		await expect(page.getByTestId('pool-error')).toBeVisible();
		await expect(page.getByTestId('chore-submit')).toBeDisabled();

		await page.getByTestId('pool-player-player-1').click();
		await page.getByTestId('pool-player-player-2').click();
		await expect(page.getByTestId('chore-submit')).toBeEnabled();

		await page.getByTestId('chore-submit').click();
		await expect(page.getByText(choreName).first()).toBeVisible();

		// Verify manage list displays pool badge count
		const manageItem = page.locator('li').filter({ hasText: choreName });
		await expect(manageItem.locator('[data-testid^="manage-pool-badge-"]')).toBeVisible();
		await expect(manageItem.locator('[data-testid^="manage-pool-badge-"]')).toHaveText('2');

		// 2. Verify board card displays pool badge and assigns inside pool (never user3)
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		const card1 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		const card2 = u2.page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		await expect(card1).toBeVisible();
		await expect(card2).toBeVisible();
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toBeVisible();
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toHaveText('2');
		await expect(card1).not.toContainText('playwright_user_3');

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

		// 3. Reassign dialog only lists eligible pool members
		await card1.locator('[data-testid^="chore-menu-"]').click();
		await page.locator('[data-testid^="reassign-chore-"]').click();

		const reassignDialog = page.getByRole('dialog');
		await expect(reassignDialog).toBeVisible();
		await expect(reassignDialog).toContainText("Select a new assignee from this chore's pool.");
		await reassignDialog.getByRole('button', { name: 'Select a user' }).click();

		await expect(page.getByRole('option', { name: 'playwright_user_1' })).toBeVisible();
		await expect(page.getByRole('option', { name: 'playwright_user_2' })).toBeVisible();
		await expect(page.getByRole('option', { name: 'playwright_user_3' })).toHaveCount(0);

		await page.keyboard.press('Escape');
		await reassignDialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(reassignDialog).toBeHidden();

		// 4. Editing pool to exclude current assignee automatically reassigns within the new pool
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await manageItem.getByLabel('Edit chore').click();
		await expect(page.getByText('Edit a chore')).toBeVisible();

		const editDialog = page.locator('[role="dialog"]');
		await editDialog.getByTestId('pool-player-player-3').click();
		await editDialog.getByTestId('pool-player-player-1').click();
		await editDialog.getByTestId('pool-player-player-2').click();
		await editDialog.getByTestId('chore-submit').click();
		await expect(page.getByText('Edit a chore')).toBeHidden();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(card1).toContainText('playwright_user_3');
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toHaveText('1');

		// 5. Switching back to Everyone clears the pool badge
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await manageItem.getByLabel('Edit chore').click();
		await expect(page.getByText('Edit a chore')).toBeVisible();

		await editDialog.getByTestId('pool-mode-everyone').click();
		await editDialog.getByTestId('chore-submit').click();
		await expect(page.getByText('Edit a chore')).toBeHidden();

		await expect(manageItem.locator('[data-testid^="manage-pool-badge-"]')).toBeHidden();
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(card1.locator('[data-testid^="chore-pool-badge-"]')).toBeHidden();
	});
});
