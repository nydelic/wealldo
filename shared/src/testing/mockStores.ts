import { TEST_USERS } from './mockUsers';

export const TEST_STORES = {
	store1: {
		id: '00000000-0000-4000-8000-000000000001',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	store2: {
		id: '00000000-0000-4000-8000-000000000002',
		users: [TEST_USERS.user3, TEST_USERS.user4]
	},
	store3: {
		id: '00000000-0000-4000-8000-000000000003',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	store4: {
		id: '00000000-0000-4000-8000-000000000004',
		users: [TEST_USERS.user3, TEST_USERS.user4]
	},
	store5: {
		id: '00000000-0000-4000-8000-000000000005',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	storeScheduling6: {
		id: '00000000-0000-4000-8000-000000000006',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	storeScheduling7: {
		id: '00000000-0000-4000-8000-000000000007',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	storeScheduling8: {
		id: '00000000-0000-4000-8000-000000000008',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	showcaseStore9: {
		id: '00000000-0000-4000-8000-000000000009',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6]
	},
	showcaseStore10: {
		id: '00000000-0000-4000-8000-000000000010',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6]
	},
	storeFilter11: {
		id: '00000000-0000-4000-8000-000000000011',
		users: [TEST_USERS.user1, TEST_USERS.user2]
	},
	storeEmpty12: {
		id: '00000000-0000-4000-8000-000000000012',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		emptyChores: true
	},
	storeEmpty13: {
		id: '00000000-0000-4000-8000-000000000013',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		emptyChores: true
	}
} as const;

export type TestStoreKey = keyof typeof TEST_STORES;
