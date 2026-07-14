import { test, expect } from '@playwright/test';
import { UserPage } from './pages/UserPage';
import { STORAGE_STATE_U1 } from '../playwright.config';

test.describe('Corkboard Lifecycle', () => {
	let userPage: UserPage;

	test.beforeEach(async ({ browser }) => {
		userPage = await UserPage.createAndRestore(browser, STORAGE_STATE_U1);
		const page = userPage.page;
		await page.goto('/');

		// Verify we are redirected to the project store automatically
		await expect(page).toHaveURL(/\/([a-f0-9-]{36})/);
	});

	test.afterEach(async () => {
		if (userPage) {
			await userPage.close();
		}
	});

	test('should add, edit, and delete links and notes', async () => {
		const page = userPage.page;

		// 1. Navigate to Corkboard page
		await page.getByRole('link', { name: 'Corkboard', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Corkboard' })).toBeVisible();

		// 2. Enter Edit Mode
		await page.getByRole('button', { name: 'Edit Corkboard' }).click();
		await expect(page.getByRole('button', { name: 'Done Editing' })).toBeVisible();

		// 3. Add an External Link
		await page.getByLabel('Title').fill('My Test Link');
		await page.getByLabel('URL').fill('https://example.com');
		// Add link (use the Add button next to URL input)
		await page.getByRole('button', { name: 'Add', exact: true }).click();

		// Wait for link to appear
		const newLink = page.getByRole('link', { name: 'My Test Link' });
		await expect(newLink).toBeVisible();
		await expect(newLink).toHaveAttribute('href', 'https://example.com');

		// 4. Add a Pinned Note
		await page.getByPlaceholder('Write a new note here...').fill('This is a test pinned note.');
		await page.getByRole('button', { name: 'Add Note' }).click();

		// Wait for note to appear (textarea with value in edit mode)
		const addedNoteTextarea = page.locator('textarea').first();
		await expect(addedNoteTextarea).toHaveValue('This is a test pinned note.');

		// 5. Exit Edit Mode
		await page.getByRole('button', { name: 'Done Editing' }).click();
		await expect(page.getByRole('button', { name: 'Edit Corkboard' })).toBeVisible();

		// Note should now be rendered as plain text in a div
		await expect(page.getByText('This is a test pinned note.')).toBeVisible();

		// 6. Enter Edit Mode again to delete
		await page.getByRole('button', { name: 'Edit Corkboard' }).click();

		// Delete Link
		// The delete button is within the link container. It only shows on hover, but Playwright can force click.
		const linkContainer = newLink.locator('..'); // go up to group relative container
		await linkContainer
			.locator('button', { has: page.locator('.lucide-trash-2') })
			.click({ force: true });
		// Wait for it to disappear
		await expect(newLink).not.toBeVisible();

		// Delete Note
		const noteDeleteButton = page
			.locator('button', { has: page.locator('.lucide-trash-2') })
			.first();
		await page.waitForTimeout(500); // ensure the button is fully rendered and actionable
		await noteDeleteButton.click();
		await expect(page.locator('textarea[placeholder="Empty note..."]')).toHaveCount(0);

		// Verify empty states
		await page.getByRole('button', { name: 'Done Editing' }).click();
		await expect(page.getByText(/No custom links added yet/)).toBeVisible();
		await expect(page.getByText(/No notes added yet/)).toBeVisible();
	});
});
