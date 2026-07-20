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
		await userPage.gotoStore('storeScheduling6');
		const page = userPage.page;
		const choreName = `Fixed Chore ${Date.now()}`;

		// 1. Create a fixed chore for Playwright 2
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();
		await page.getByTestId('chore-name').fill(choreName);
		await page.getByTestId('chore-strategy').click();
		await page.getByRole('option', { name: 'Fixed Assignee' }).click();

		await page.getByTestId('chore-assignee').click();
		await page.getByRole('option', { name: 'Playwright 2' }).click();

		await page.getByTestId('chore-submit').click();

		// Wait for it to appear
		await expect(page.getByText(choreName).first()).toBeVisible();

		// 2. Check board for assignee
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		// It's hard to select by exact ID if we don't have it, we'll locate by text
		const cardLocator = page.locator('[data-testid^="chore-card-"]').filter({ hasText: choreName });
		await expect(cardLocator).toContainText('Playwright 2');

		// 3. Complete it
		await cardLocator
			.getByRole('button')
			.filter({ has: page.locator('svg.lucide-check') })
			.click();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();

		// 4. Toggle show completed
		await page.getByText('Show completed').click();
		await expect(cardLocator).toContainText('Playwright 2');
	});

	test('should balance new chores via active assignments tie breaker', async () => {
		await userPage.gotoStore('storeScheduling7');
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
		// They should not ALL go to the same user. We expect at least one to be Playwright 1 and one Playwright 2
		const text1 = await card1.innerText();
		const text2 = await card2.innerText();
		const text3 = await card3.innerText();

		const texts = [text1, text2, text3].join(' ');
		expect(texts).toContain('Playwright 1');
		expect(texts).toContain('Playwright 2');
	});

	test('should redistribute non-fixed chores', async () => {
		await userPage.gotoStore('storeScheduling8');
		const page = userPage.page;

		await page.getByRole('link', { name: 'Corkboard', exact: true }).first().click();
		await page.getByRole('link', { name: 'Leaderboard', exact: true }).click();

		// Hit redistribute
		await page.getByRole('button', { name: 'Redistribute Chores' }).click();
		await page.getByRole('button', { name: 'Redistribute', exact: true }).click();

		// Just ensuring it doesn't crash
		await expect(page.getByRole('button', { name: 'Redistribute Chores' })).toBeVisible();
	});
});
