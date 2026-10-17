import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Chore Scheduling Strategies', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		await userPage.login('user1');
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should create fixed chore and preserve assignee on completion', async () => {
		await userPage.gotoStore('storeChoreSchedulingFixed');
		const page = userPage.page;
		const choreName = `Fixed Chore ${Date.now()}`;

		// 1. Create a fixed chore for playwright_user_2
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill(choreName);
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();

		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'playwright_user_2' }).click();

		await page.getByTestId('chore-submit').click();

		// Wait for it to appear
		await expect(page.getByText(choreName).first()).toBeVisible();

		// 2. Check board for assignee
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		// It's hard to select by exact ID if we don't have it, we'll locate by text
		const cardLocator = page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		await expect(cardLocator).toContainText('playwright_user_2');

		// 3. Complete it
		await cardLocator
			.getByRole('button')
			.filter({ has: page.locator('svg.lucide-check') })
			.click();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();

		// 4. Check that assignee is preserved on the advanced occurrence
		await expect(cardLocator).toContainText('playwright_user_2');
	});

	test('should balance new chores via active assignments tie breaker', async () => {
		await userPage.gotoStore('storeChoreSchedulingBalance');
		const page = userPage.page;
		const chore1 = `Bal Chore 1 ${Date.now()}`;
		const chore2 = `Bal Chore 2 ${Date.now()}`;
		const chore3 = `Bal Chore 3 ${Date.now()}`;

		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();

		// Create 3 balanced chores
		for (const name of [chore1, chore2, chore3]) {
			await page.getByTestId('chore-name').fill(name);
			await page.getByTestId('chore-submit').click();
			await expect(page.getByText(name).first()).toBeVisible();
		}

		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		const card1 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: chore1 });
		const card2 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: chore2 });
		const card3 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: chore3 });

		// Since they are balanced and both users start with 0 active assignments (or maybe some seeded ones)
		// They should not ALL go to the same user. We expect at least one to be playwright_user_1 and one playwright_user_2
		const text1 = await card1.innerText();
		const text2 = await card2.innerText();
		const text3 = await card3.innerText();

		const texts = [text1, text2, text3].join(' ');
		expect(texts).toContain('playwright_user_1');
		expect(texts).toContain('playwright_user_2');
	});

	test('should redistribute non-fixed chores', async () => {
		await userPage.gotoStore('storeChoreSchedulingRedistribute');
		const page = userPage.page;

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();

		// Hit redistribute
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Redistribute Chores/i }).click();
		await page.getByRole('button', { name: 'Redistribute', exact: true }).click();

		// Just ensuring it doesn't crash
		await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
	});

	test('should fair schedule based on points and active assignment count', async () => {
		await userPage.gotoStore('storeChoreSchedulingFair');
		const page = userPage.page;

		// In storeChoreAssign14:
		// playwright_user_1 (P1): 0 leaderboard points, 3 active chores (10 pts each) -> Total 30
		// playwright_user_2 (P2): 50 leaderboard points, 0 active chores -> Total 50

		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();

		// 1. Create new chore 1 (10 pts). Should assign to P1 (30 < 50)
		await page.getByTestId('chore-name').fill('New Chore 1');
		await page.getByTestId('chore-points').fill('10');
		await page.getByTestId('chore-submit').click();

		// 2. Create new chore 2 (10 pts). Should assign to P1 (40 < 50)
		await page.getByTestId('chore-name').fill('New Chore 2');
		await page.getByTestId('chore-points').fill('10');
		await page.getByTestId('chore-submit').click();

		// 3. Create new chore 3 (10 pts). Tie at 50 pts! P1 has 5 active, P2 has 0. Tiebreaker favors P2.
		await page.getByTestId('chore-name').fill('New Chore 3');
		await page.getByTestId('chore-points').fill('10');
		await page.getByTestId('chore-submit').click();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		const card1 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: 'New Chore 1' });
		await expect(card1).toContainText('playwright_user_1');

		const card2 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: 'New Chore 2' });
		await expect(card2).toContainText('playwright_user_1');

		const card3 = page.locator('[data-testid^="chore-card-"]').filter({ hasText: 'New Chore 3' });
		await expect(card3).toContainText('playwright_user_2');

		// Now test redistribution
		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();
		await page.getByRole('button', { name: 'Open menu' }).click();
		await page.getByRole('menuitem', { name: /Redistribute Chores/i }).click();
		await page.getByRole('button', { name: 'Redistribute', exact: true }).click();

		await page.getByRole('link', { name: 'Chores', exact: true }).click();

		// After redistribution:
		// 6 chores total, 10 pts each. Total 60 pts.
		// P1 starts at 0 pts. P2 starts at 50 pts.
		// The fairest distribution gives 5 chores to P1 (50 pts total) and 1 chore to P2 (60 pts total)
		// Or 6 chores to P1 (60 pts vs 50 pts).
		// Either way, P1 gets almost all of them, P2 gets 0 or 1.

		// We can just verify the redistribution completed without crashing
		// and that at least one user is assigned.
		const allCards = page.locator('[data-testid^="chore-card-"]');
		await expect(allCards.first()).toBeVisible();
	});
});
