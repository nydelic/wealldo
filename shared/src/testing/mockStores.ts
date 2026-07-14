import { TEST_USERS } from './mockUsers';

export const TEST_STORES = {
	store1: {
		id: '00000000-0000-0000-0000-000000000001',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	store2: {
		id: '00000000-0000-0000-0000-000000000002',
		users: [TEST_USERS.user3, TEST_USERS.user4]
	},
	store3: {
		id: '00000000-0000-0000-0000-000000000003',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	store4: {
		id: '00000000-0000-0000-0000-000000000004',
		users: [TEST_USERS.user3, TEST_USERS.user4]
	},
	store5: {
		id: '00000000-0000-0000-0000-000000000005',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	}
} as const;

export type TestStoreKey = keyof typeof TEST_STORES;
