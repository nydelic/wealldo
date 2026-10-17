let counter = 0;
export function mockUuid(): string {
	counter += 1;
	return `00000000-0000-4000-8000-${counter.toString().padStart(12, '0')}`;
}

export const TEST_USERS = {
	user1: {
		id: mockUuid(),
		username: 'playwright_user_1',
		email: 'playwright_user_1@wealldo.app',
		password: '4%P&3wvcN9@b&#Mq'
	},
	user2: {
		id: mockUuid(),
		username: 'playwright_user_2',
		email: 'playwright_user_2@wealldo.app',
		password: 'zPGPC!Zm$tV&wx2#'
	},
	user3: {
		id: mockUuid(),
		username: 'playwright_user_3',
		email: 'playwright_user_3@wealldo.app',
		password: '6pEks!EW$9alSQ8o'
	},
	user4: {
		id: mockUuid(),
		username: 'playwright_user_4',
		email: 'playwright_user_4@wealldo.app',
		password: 'sM9L*mZ8LVMXoh7I'
	},
	showcaseUser5: {
		id: mockUuid(),
		username: 'Isabel',
		email: 'isabel@wealldo.app',
		password: 'showcasePassword123!'
	},
	showcaseUser6: {
		id: mockUuid(),
		username: 'Miguel',
		email: 'miguel@wealldo.app',
		password: 'showcasePassword123!'
	}
} as const;

export type TestUserKey = keyof typeof TEST_USERS;
