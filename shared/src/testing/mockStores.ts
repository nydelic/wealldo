import { TEST_USERS } from './mockUsers';
import { GENERIC_CHORES, CUSTOM_CHORES_14, CUSTOM_CHORES_15 } from './mockChores';

export const TEST_STORES = {
	store1: {
		id: '00000000-0000-4000-8000-000000000001',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	store2: {
		id: '00000000-0000-4000-8000-000000000002',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},
	store3: {
		id: '00000000-0000-4000-8000-000000000003',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	store4: {
		id: '00000000-0000-4000-8000-000000000004',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},
	store5: {
		id: '00000000-0000-4000-8000-000000000005',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	storeScheduling6: {
		id: '00000000-0000-4000-8000-000000000006',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	storeScheduling7: {
		id: '00000000-0000-4000-8000-000000000007',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	storeScheduling8: {
		id: '00000000-0000-4000-8000-000000000008',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	showcaseStore9: {
		id: '00000000-0000-4000-8000-000000000009',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6],
		chores: GENERIC_CHORES
	},
	showcaseStore10: {
		id: '00000000-0000-4000-8000-000000000010',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6],
		chores: GENERIC_CHORES
	},
	storeFilter11: {
		id: '00000000-0000-4000-8000-000000000011',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},
	storeEmpty12: {
		id: '00000000-0000-4000-8000-000000000012',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: {}
	},
	storeEmpty13: {
		id: '00000000-0000-4000-8000-000000000013',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: {}
	},
	storeChoreAssign14: {
		id: '00000000-0000-4000-8000-000000000014',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: CUSTOM_CHORES_14,
		playerPoints: {
			[TEST_USERS.user2.id]: 50
		}
	},
	storeChoreStats15: {
		id: '00000000-0000-4000-8000-000000000015',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: CUSTOM_CHORES_15
	}
} as const;

export type TestStoreKey = keyof typeof TEST_STORES;
