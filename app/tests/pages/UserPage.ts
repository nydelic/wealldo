import { expect, type Page, type Browser } from '@playwright/test';

export class UserPage {
	public readonly page: Page;
	private username: string | null;
	public userId: string | null = null;

	constructor(page: Page) {
		this.page = page;
		this.username = null;
	}

	public static createAndRestore = async (browser: Browser, storageStatePath: string) => {
		const page = await browser.newPage({ storageState: storageStatePath });
		const userPage = new UserPage(page);
		await userPage.restoreLogin(storageStatePath);
		return userPage;
	};

	async login(username: string, password: string) {
		expect(this.username, 'User is already logged in').toBeNull();
		expect(username?.length, 'Username must not be empty').toBeGreaterThan(0);

		await this.page.goto('/login');

		await this.page.getByLabel('Username or email').click();
		// TODO: remove or bug report. Since sveltekit experimental forms remote fns, something fights the .fill, some race condition clears the input
		await new Promise((r) => setTimeout(r, 500)); // wait a bit for the page to load properly
		await this.page.getByLabel('Username or email').fill(username);

		await this.page.getByLabel('Password').click();
		await this.page.getByLabel('Password').fill(password);
		await this.page.getByRole('button', { name: 'Login' }).click();

		await expect(this.page.getByRole('heading', { name: 'Logged in' })).toBeVisible();
		await expect(this.page.getByTestId('user-id')).toBeHidden();
		const userId = await this.page.getByTestId('user-id').innerText();

		this.username = username;
		this.userId = userId;
	}

	async storeLogin(path: string) {
		await this.page.goto('/');
		await expect(
			this.page.getByRole('heading', { name: `Welcome, ${this.username}!` })
		).toBeVisible();
		// mark local storage as "test user" & store username in local storage
		if (!this.username) {
			throw new Error('Username not set. Is this page logged in?');
		}
		if (!this.userId) {
			throw new Error('User ID not set. Is this page logged in?');
		}
		await this.page.evaluate(
			({ username, user_id }: { username: string; user_id: string }) => {
				localStorage.setItem('test_user', '1');
				localStorage.setItem('test_user_username', username);
				localStorage.setItem('test_user_id', user_id);
			},
			{ username: this.username, user_id: this.userId }
		);

		await this.page.context().storageState({ path });

		await this.page.close();
	}

	async restoreLogin(path: string) {
		await this.page.context().storageState({ path });
		await this.page.goto('/');
		// recover username
		const recoveredUserInfo = await this.page.evaluate(() => {
			return {
				username: localStorage.getItem('test_user_username'),
				userId: localStorage.getItem('test_user_id')
			};
		});
		const recoveredUsername = recoveredUserInfo.username;
		if (!recoveredUsername) {
			throw new Error('Username not found in local storage');
		}
		const recoveredUserId = recoveredUserInfo.userId;
		if (!recoveredUserId) {
			throw new Error('User ID not found in local storage');
		}
		this.userId = recoveredUserId;
		this.username = recoveredUsername;
	}

	async close() {
		await this.page.close();
	}
}
