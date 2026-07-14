import { expect, type Page } from '@playwright/test';
import { TEST_USERS, type TestUserKey } from '$shared/testing/mockUsers';

export class UserPage {
	public readonly page: Page;
	private username: string | null;
	public userId: string | null = null;

	constructor(page: Page) {
		this.page = page;
		this.username = null;
	}

	async login(userKey: TestUserKey) {
		const user = TEST_USERS[userKey];
		expect(this.username, 'User is already logged in').toBeNull();

		await this.page.goto('/login');

		await expect(this.page.getByLabel('Username or email')).toBeVisible();
		// TODO: remove or bug report. Since sveltekit experimental forms remote fns, something fights the .fill, some race condition clears the input
		await new Promise((r) => setTimeout(r, 500)); // wait a bit for the page to load properly
		await this.page.getByLabel('Username or email').click();
		await this.page.getByLabel('Username or email').fill(user.email);

		await this.page.getByLabel('Password').click();
		await this.page.getByLabel('Password').fill(user.password);
		await this.page.getByRole('button', { name: 'Login' }).click();

		await expect(this.page.getByTestId('user-id')).toBeHidden();
		const userId = await this.page.getByTestId('user-id').innerText();

		this.username = user.email;
		this.userId = userId;
	}

	async close() {
		await this.page.close();
	}
}
