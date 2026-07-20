export const TEST_USERS = {
	user1: {
		id: '00000000-0000-4000-8000-000000000001',
		username: 'playwright_user_1',
		email: 'playwright_user_1@wealldo.app',
		password: '4%P&3wvcN9@b&#Mq'
	},
	user2: {
		id: '00000000-0000-4000-8000-000000000002',
		username: 'playwright_user_2',
		email: 'playwright_user_2@wealldo.app',
		password: 'zPGPC!Zm$tV&wx2#'
	},
	user3: {
		id: '00000000-0000-4000-8000-000000000003',
		username: 'playwright_user_3',
		email: 'playwright_user_3@wealldo.app',
		password: '6pEks!EW$9alSQ8o'
	},
	user4: {
		id: '00000000-0000-4000-8000-000000000004',
		username: 'playwright_user_4',
		email: 'playwright_user_4@wealldo.app',
		password: 'sM9L*mZ8LVMXoh7I'
	}
} as const;

export type TestUserKey = keyof typeof TEST_USERS;
