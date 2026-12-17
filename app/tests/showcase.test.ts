import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';

test.describe('Showcase Screenshots', () => {
	let userPage: UserPage;

	// Use a standard mobile viewport (iPhone 12/13/14 sizing)
	test.use({ viewport: { width: 390, height: 844 } });

	test.beforeEach(async ({ browser }) => {
		const page = await browser.newPage();
		userPage = new UserPage(page);
		await userPage.login('showcaseUser5');
		await page.addInitScript(() => {
			localStorage.setItem('showcase', '1');
		});
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('generate all showcase screenshots', async () => {
		await userPage.gotoStore('storeShowcase');
		const page = userPage.page;

		// --- 1. SETUP CHORES ---
		await page.getByRole('link', { name: 'Manage Chores', exact: true }).click();

		// Add "Take out the trash" (Continuous only — no overlap with scheduled chores)
		await page.getByTestId('chore-name').fill('Take out the trash');
		await page
			.getByTestId('chore-description')
			.fill('Empty kitchen bins and bring bags to the curb');
		await page.getByTestId('chore-points').fill('5');
		await page.getByTestId('chore-recurrence').click();
		await page.getByRole('option', { name: 'Continuous' }).click();
		await page.getByTestId('chore-submit').click();

		// Complete the continuous chore to reflect active household points and let highlight settle
		await page.waitForTimeout(500); // Wait for form submission
		await page.getByRole('link', { name: 'Chores', exact: true }).click();
		await expect(page.getByTestId('overdue-list')).toContainText('Clean the bathroom');
		await expect(page.getByTestId('today-list')).toContainText('Do the dishes');
		await expect(page.getByTestId('upcoming-list')).toContainText('Vacuum living room');
		await expect(page.getByTestId('continuous-list')).toContainText('Take out the trash');

		await page.getByLabel('Complete Take out the trash').click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeVisible();
		await page.getByRole('button', { name: 'Yes, I did it' }).click();
		await expect(page.getByRole('heading', { name: 'Confirm Completion' })).toBeHidden();

		// Scroll back to top and wait past the 2000ms green flash so all 4 sections frame cleanly
		await page.evaluate(() => window.scrollTo(0, 0));
		await page.waitForTimeout(2500);
		await page.emulateMedia({ colorScheme: 'light' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/chores-showcase-light.png' });
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/chores-showcase-dark.png' });
		await page.emulateMedia({ colorScheme: 'light' }); // reset

		// --- 2. SETUP FINANCES ---
		await page.waitForTimeout(500); // Wait for animations
		await page.getByRole('link', { name: 'Finances', exact: true }).click();

		// Add Groceries
		await page.getByRole('button', { name: 'Add Expense' }).first().click();
		await page.getByLabel('Description').fill('Whole Foods Groceries');
		await page.getByLabel('Amount').fill('125.50');
		await page.getByRole('dialog').getByRole('button', { name: 'Add Expense' }).click();
		await expect(page.getByText('Whole Foods Groceries').first()).toBeVisible();

		// Add Cleaning Supplies
		await page.getByRole('button', { name: 'Add Expense' }).first().click();
		await page.getByLabel('Description').fill('Cleaning Supplies');
		await page.getByLabel('Amount').fill('32.40');
		await page.getByRole('dialog').getByRole('button', { name: 'Add Expense' }).click();
		await expect(page.getByText('Cleaning Supplies').first()).toBeVisible();

		// Take Expenses Screenshot
		await page.waitForTimeout(1000); // Wait for UI to settle
		await page.emulateMedia({ colorScheme: 'light' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/expenses-showcase-light.png' });
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/expenses-showcase-dark.png' });
		await page.emulateMedia({ colorScheme: 'light' }); // reset

		// --- 3. SETUP CORKBOARD ---
		await page.waitForTimeout(500); // Wait for animations
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Corkboard' })).toBeVisible();

		await page.getByRole('button', { name: 'Edit Corkboard' }).click();

		// Add Link
		await page.getByLabel('Title').fill('Wi-Fi Password');
		await page.getByLabel('URL').fill('https://example.com/wifi');
		await page.getByRole('button', { name: 'Add', exact: true }).click();

		// Add Note
		await page
			.getByPlaceholder('Write a new note here...')
			.fill('Next week is trash duty switch! Make sure to take out recycling on Tuesday.');
		await page.getByRole('button', { name: 'Add Note' }).click();

		await page.getByRole('button', { name: 'Done Editing' }).click();

		// Take Corkboard Screenshot
		await page.waitForTimeout(1000); // Wait for UI to settle
		await page.emulateMedia({ colorScheme: 'light' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/corkboard-showcase-light.png' });
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.waitForTimeout(500);
		await page.screenshot({ path: 'test-results/screenshots/corkboard-showcase-dark.png' });
	});
});
