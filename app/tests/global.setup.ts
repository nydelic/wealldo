import { test as base } from '@playwright/test';
import {
	STORAGE_STATE_U1,
	STORAGE_STATE_U2,
	STORAGE_STATE_U3,
	STORAGE_STATE_U4
} from '../playwright.config';
import path from 'path';
import { execSync } from 'child_process';
import { UserPage } from './pages/UserPage';

const setup = base.extend<{
	users: { user1: UserPage; user2: UserPage; user3: UserPage; user4: UserPage };
}>({
	users: async ({ browser }, use) => {
		const createUser = async (storageState: string, user: string, pass: string) => {
			const page = await browser.newPage({
				storageState: storageState
			});
			const userPage = new UserPage(page);
			await userPage.login(user, pass);
			return userPage;
		};

		const [user1, user2, user3, user4] = await Promise.all([
			createUser(STORAGE_STATE_U1, 'playwright_user_1', '4%P&3wvcN9@b&#Mq'),
			createUser(STORAGE_STATE_U2, 'playwright_user_2', 'zPGPC!Zm$tV&wx2#'),
			createUser(STORAGE_STATE_U3, 'playwright_user_3', '6pEks!EW$9alSQ8o'),
			createUser(STORAGE_STATE_U4, 'playwright_user_4', 'sM9L*mZ8LVMXoh7I')
		]);

		await use({ user1, user2, user3, user4 });
	}
});

setup.beforeAll(async () => {
	// db reset via npm run db:reset
	try {
		const projectRoot = path.resolve(new URL(import.meta.url).pathname, '../../../server');
		console.log('--- Seeding Database At ', projectRoot, '---');
		// This runs your npm script exactly as if you typed it in the terminal
		execSync('pnpm run db:reset', {
			stdio: 'inherit',
			cwd: projectRoot
		});

		console.log('--- Database Seeded Successfully ---');
	} catch (error) {
		console.error('--- Database Seeding Failed ---');
		console.error(error);
		// Exit the process so tests don't run on a broken DB
		process.exit(1);
	}
});

setup('_prepare storage for two players', async ({ users }) => {
	const { user1, user2, user3, user4 } = users;
	// first delete old users and create new ones:
	await Promise.all([
		user1.storeLogin(STORAGE_STATE_U1),
		user2.storeLogin(STORAGE_STATE_U2),
		user3.storeLogin(STORAGE_STATE_U3),
		user4.storeLogin(STORAGE_STATE_U4)
	]);
});
