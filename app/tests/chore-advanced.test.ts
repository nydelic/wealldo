import { test as base, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';
import type { Page } from '@playwright/test';

// Extend the base test with a custom fixture providing two flatmates.
const test = base.extend<{
	players: {
		u1: UserPage;
		u2: UserPage;
		player1: Page;
		player2: Page;
	};
}>({
	players: async ({ browser }, use) => {
		const page1 = await browser.newPage();
		const page2 = await browser.newPage();

		const u1 = new UserPage(page1);
		const u2 = new UserPage(page2);

		await Promise.all([u1.login('user3'), u2.login('user4')]);

		await use({ u1, u2, player1: u1.page, player2: u2.page });

		await Promise.all([u1.close(), u2.close()]);
	}
});

test.describe('Advanced Chore Interactions (Multiplayer)', () => {
	test('Reassign, reschedule, fair scheduling, and reset scores', async ({ players }) => {
		const { u1, u2, player1, player2 } = players;
		await Promise.all([u1.gotoStore('storeChoreAdvanced'), u2.gotoStore('storeChoreAdvanced')]);

		// 1. Reassign a chore
		// Player 1 reassigns 'chore-dishes' to 'player-2' ('playwright_user_4').
		await player1.getByTestId('chore-menu-chore-dishes').click();
		await player1.getByTestId('reassign-chore-chore-dishes').click();

		await expect(player1.getByRole('dialog')).toBeVisible();
		await player1.getByRole('dialog').getByRole('button', { name: 'Select a user' }).click();
		await player1.getByRole('option', { name: 'playwright_user_4' }).click();
		await player1.getByRole('button', { name: 'Save' }).click();

		// Verify assignee changed to playwright_user_4 on BOTH screens (websocket sync)
		await expect(
			player1.getByTestId('chore-card-chore-dishes').getByText('playwright_user_4')
		).toBeVisible();
		await expect(
			player2.getByTestId('chore-card-chore-dishes').getByText('playwright_user_4')
		).toBeVisible();

		// 2. Reschedule a chore
		// Player 2 reschedules 'chore-trash'
		await player2.getByTestId('chore-menu-chore-trash').click();
		await player2.getByTestId('reschedule-chore-chore-trash').click();

		await expect(player2.getByRole('dialog')).toBeVisible();
		await player2.getByRole('dialog').locator('input[type="date"]').fill('2030-01-01');
		await player2.getByRole('button', { name: 'Save' }).click();

		// Verify it moved to 2030 on BOTH screens
		await expect(player1.getByTestId('chore-card-chore-trash')).toContainText('2030');
		await expect(player2.getByTestId('chore-card-chore-trash')).toContainText('2030');

		// 3. Reset Scores
		// Player 1 goes to leaderboard and resets scores
		await player1.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await player1.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await player1.getByRole('button', { name: 'Open menu' }).click();
		await player1.getByRole('menuitem', { name: /Reset Scores/i }).click();
		await player1.getByRole('alertdialog').getByRole('button', { name: 'Reset Scores' }).click();

		// Verify scores are 0 on Player 2's screen
		await player2.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await player2.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await expect(player2.getByTestId('points-player-1')).toHaveText('0 pts');
		await expect(player2.getByTestId('points-player-2')).toHaveText('0 pts');

		// 4. Fair rotation
		// Player 1 creates two new chores.
		await player1.getByRole('link', { name: 'Chores', exact: true }).click();
		await player1.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await player1.getByTestId('chore-name').fill('Fair Chore A');
		await player1.getByTestId('chore-points').fill('10');
		await player1.getByTestId('chore-submit').click();
		await expect(player1.getByTestId('chore-name')).toBeEmpty();

		// Player 1 Completes Chore A to give someone points
		await player1.getByRole('link', { name: 'Chores', exact: true }).click();
		const choreACard = player1
			.locator('.space-y-3 > div')
			.filter({ hasText: 'Fair Chore A' })
			.first();
		await choreACard.getByRole('button', { name: /Complete/i }).click();
		await player1.getByRole('alertdialog').getByRole('button', { name: 'Yes, I did it' }).click();

		// playwright_user_3 should now have 10 points.
		// Player 2 Create Chore B
		await player2.getByRole('link', { name: 'Chores', exact: true }).click();
		await player2.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await player2.getByTestId('chore-name').fill('Fair Chore B');
		await player2.getByTestId('chore-points').fill('5');
		await player2.getByTestId('chore-submit').click();

		// Player 1 goes back to Chores
		await player1.getByRole('link', { name: 'Chores', exact: true }).click();

		// Fair Chore B should be assigned to playwright_user_3.
		// Even though P1 has 10 leaderboard points and P2 has 0,
		// P2 has a massive backlog of active chores (18 projected points)
		// so the fair scheduler correctly assigns the new chore to P1 (10 < 18).
		const choreBCard = player1
			.locator('.space-y-3 > div')
			.filter({ hasText: 'Fair Chore B' })
			.first();
		await expect(choreBCard.getByText('playwright_user_3')).toBeVisible();
	});
});
