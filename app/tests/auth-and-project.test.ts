import { test, expect } from '@playwright/test';
import { createDb } from '../../shared/src/database/createDb';
test.describe('Auth & Project Management', () => {
	test('Complete password reset flow', async ({ page }) => {
		const uniqueUser = `resetuser_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
		const uniqueEmail = `${uniqueUser}@example.com`;

		// 1. Registering
		await page.goto('/register');
		// TODO: remove or bug report. Since sveltekit experimental forms remote fns, something fights the .fill, some race condition clears the input
		await new Promise((r) => setTimeout(r, 500)); // wait a bit for the page to load properly
		await page.getByLabel('Username').click();
		await page.getByLabel('Username').fill(uniqueUser);
		await page.getByLabel('Email').click();
		await page.getByLabel('Email').fill(uniqueEmail);
		await page.getByLabel('Password').click();
		await page.getByLabel('Password').fill('OldPassword123!');
		await page.getByRole('button', { name: 'Register' }).click();

		// Wait for redirect to login page and login
		await page.waitForURL('**/login');
		await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
		// TODO: remove or bug report. Since sveltekit experimental forms remote fns, something fights the .fill, some race condition clears the input
		await new Promise((r) => setTimeout(r, 500)); // wait a bit for the page to load properly
		await page.getByLabel('Username or email').fill(uniqueEmail);
		await page.getByLabel('Password').fill('OldPassword123!');
		await page.getByRole('button', { name: 'Login' }).click();

		// Wait for redirect to dashboard/home
		await page.waitForURL('**/app');
		await expect(page.getByText(`Welcome, ${uniqueUser}!`)).toBeVisible({ timeout: 10000 });

		// Logout
		await page.getByRole('button', { name: 'Settings' }).click();
		await page.waitForURL('**/settings');
		await page.getByRole('button', { name: 'Logout' }).click();
		await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

		// 2. Request password reset
		await page.goto('/reset-password');
		await page.getByLabel('Email').fill(uniqueEmail);
		await page.getByRole('button', { name: 'Send Reset Link' }).click();

		await expect(
			page.getByText('If an account exists with that email, a password reset link has been sent.')
		).toBeVisible();

		// 3. Verify email was received by Mailpit sink and extract reset token / link
		const mailpitUrl = process.env.MAILPIT_API_URL || 'http://localhost:8025';
		let emailFound: { Text: string; HTML: string; Subject: string } | null = null;
		for (let i = 0; i < 20; i++) {
			try {
				const searchRes = await fetch(
					`${mailpitUrl}/api/v1/search?query=to:${encodeURIComponent(uniqueEmail)}`
				);
				if (searchRes.ok) {
					const data = (await searchRes.json()) as {
						messages?: Array<{ ID: string; Subject: string }>;
					};
					if (data.messages && data.messages.length > 0) {
						const msgRes = await fetch(`${mailpitUrl}/api/v1/message/${data.messages[0].ID}`);
						if (msgRes.ok) {
							emailFound = (await msgRes.json()) as { Text: string; HTML: string; Subject: string };
							break;
						}
					}
				}
			} catch {
				// Retry if Mailpit connection is momentarily unavailable
			}
			await page.waitForTimeout(500);
		}

		expect(emailFound, 'Password reset email was received in Mailpit').not.toBeNull();
		expect(emailFound?.Subject).toBe('Password Reset Request');

		// Extract reset URL link from email text
		const urlMatch = emailFound?.Text.match(/https?:\/\/[^\s]+/);
		expect(urlMatch).toBeTruthy();
		const resetUrl = new URL(urlMatch![0]);
		const resetPath = `${resetUrl.pathname}${resetUrl.search}`;
		const tokenFromUrl = resetUrl.searchParams.get('token');
		expect(tokenFromUrl).toBeTruthy();

		// Verify token matches the database record
		if (process.env.DATABASE_URL) {
			const db = createDb(process.env.DATABASE_URL);
			const row = await db
				.selectFrom('password_reset')
				.innerJoin('user', 'user.id', 'password_reset.user_id')
				.select('password_reset.token')
				.where('user.email', '=', uniqueEmail)
				.orderBy('password_reset.expires_at', 'desc')
				.limit(1)
				.executeTakeFirst();
			expect(row?.token).toBe(tokenFromUrl);
		}

		// Follow the reset link from the received email
		await page.goto(resetPath);

		await page.getByLabel('New Password').fill('NewPassword123!');
		await page.getByRole('button', { name: 'Reset Password' }).click();

		await expect(page.getByText('Your password has been successfully reset.')).toBeVisible();
		await page.getByRole('button', { name: 'Login Now' }).click();

		// 4. Logging in with new password
		await page.getByLabel('Username or email').fill(uniqueEmail);
		await page.getByLabel('Password').fill('NewPassword123!');
		await page.getByRole('button', { name: 'Login' }).click();

		await expect(page.getByText(`Welcome, ${uniqueUser}!`)).toBeVisible();

		await page.close();
	});

	test('Creating household, renaming, inviting, nicknames', async ({ page }) => {
		const uniqueUser = `projuser_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
		const uniqueEmail = `${uniqueUser}@example.com`;

		// 1. Registering
		await page.goto('/register');
		await page.waitForTimeout(500);
		await page.getByLabel('Username').fill(uniqueUser);
		await page.getByLabel('Email').fill(uniqueEmail);
		await page.getByLabel('Password').fill('Password123!');
		await page.getByRole('button', { name: 'Register' }).click();

		// Wait for redirect to login page and login
		await page.waitForURL('**/login');
		await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
		await page.waitForTimeout(500);
		await page.getByLabel('Username or email').fill(uniqueEmail);
		await page.getByLabel('Password').fill('Password123!');
		await page.getByRole('button', { name: 'Login' }).click();

		await page.waitForURL('**/app');
		await expect(page.getByText(`Welcome, ${uniqueUser}!`)).toBeVisible({ timeout: 10000 });

		// 1. Creating a new household
		await page.getByRole('button', { name: 'Create New Project' }).click();
		await page.getByPlaceholder('Project Name').fill('My First Project');
		// The Create button inside the dialog
		await page.getByRole('button', { name: 'Create', exact: true }).click();

		// Wait for redirect to store project page
		const settingsLink = page.getByRole('link', { name: 'Settings', exact: true });
		await expect(settingsLink).toBeVisible(); // or check URL

		// Go to Settings page
		await settingsLink.click();

		// 2. Renaming household
		await page.getByPlaceholder('New project name').fill('My Renamed Project');
		await page
			.locator('form')
			.filter({ has: page.getByPlaceholder('New project name') })
			.getByRole('button', { name: 'Change' })
			.click();

		await expect(page.getByText('The current project name is: My Renamed Project')).toBeVisible();

		// 3. Changing nickname
		await page.getByPlaceholder('New nickname').fill('Super Nick');
		await page
			.locator('form')
			.filter({ has: page.getByPlaceholder('New nickname') })
			.getByRole('button', { name: 'Change' })
			.click();

		await expect(page.getByRole('alertdialog').getByText('Change Nickname?')).toBeVisible();
		await page.getByRole('button', { name: 'Change Nickname' }).click();

		await expect(page.getByText('Your current nickname is: Super Nick')).toBeVisible();

		// 4. Generating invite links
		await page.getByRole('button', { name: 'Generate Invite Link' }).click();
		await expect(page.getByRole('button', { name: 'Regenerate Invite Link' })).toBeVisible();

		// Optionally check regenerate confirmation
		await page.getByRole('button', { name: 'Regenerate Invite Link' }).click();
		await expect(page.getByRole('alertdialog').getByText('Regenerate Invite Link?')).toBeVisible();
		await page.getByRole('button', { name: 'Regenerate', exact: true }).click();
		await expect(page.getByRole('button', { name: 'Regenerate Invite Link' })).toBeVisible();

		await page.close();
	});
});
