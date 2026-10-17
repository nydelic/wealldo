import { TEST_USERS } from './mockUsers';
import { GENERIC_CHORES, CUSTOM_CHORES_14, CUSTOM_CHORES_15 } from './mockChores';

export const TEST_STORES = {
	// Corkboard test (corkboard.test.ts)
	storeCorkboard: {
		id: '00000000-0000-4000-8000-000000000001',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Advanced multiplayer test (chore-advanced.test.ts)
	storeChoreAdvanced: {
		id: '00000000-0000-4000-8000-000000000002',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},

	// Finances Expenses test (finances.test.ts - Test 1)
	storeFinancesExpenses: {
		id: '00000000-0000-4000-8000-000000000003',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Finances Shopping test (finances.test.ts - Test 2)
	storeFinancesShopping: {
		id: '00000000-0000-4000-8000-000000000004',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: {}
	},

	// Finances Settlements test (finances.test.ts - Test 3)
	storeFinancesSettlements: {
		id: '00000000-0000-4000-8000-000000000005',
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},

	// Finances Previous Items test (finances.test.ts - Test 4)
	storeFinancesPreviousItems: {
		id: '00000000-0000-4000-8000-000000000006',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Lifecycle CRUD test (chore-lifecycle.test.ts - Test 1)
	storeChoreLifecycleCrud: {
		id: '00000000-0000-4000-8000-000000000007',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Lifecycle Due Today test (chore-lifecycle.test.ts - Test 2)
	storeChoreLifecycleDueToday: {
		id: '00000000-0000-4000-8000-000000000008',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Showcase Screenshots test (showcase.test.ts)
	storeShowcase: {
		id: '00000000-0000-4000-8000-000000000009',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6],
		chores: GENERIC_CHORES
	},

	// Chore Filter test (chore-filter.test.ts)
	storeChoreFilter: {
		id: '00000000-0000-4000-8000-000000000010',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Scheduling Fixed test (chore-scheduling.test.ts - Test 1)
	storeChoreSchedulingFixed: {
		id: '00000000-0000-4000-8000-000000000011',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Scheduling Balance test (chore-scheduling.test.ts - Test 2)
	storeChoreSchedulingBalance: {
		id: '00000000-0000-4000-8000-000000000012',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: {}
	},

	// Chore Scheduling Redistribute test (chore-scheduling.test.ts - Test 3)
	storeChoreSchedulingRedistribute: {
		id: '00000000-0000-4000-8000-000000000013',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	// Chore Scheduling Fair test (chore-scheduling.test.ts - Test 4)
	storeChoreSchedulingFair: {
		id: '00000000-0000-4000-8000-000000000014',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: CUSTOM_CHORES_14,
		playerPoints: {
			[TEST_USERS.user2.id]: 50
		}
	},

	// Chore Stats UI test (chore-stats.test.ts)
	storeChoreStats: {
		id: '00000000-0000-4000-8000-000000000015',
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: CUSTOM_CHORES_15
	}
} as const;

export type TestStoreKey = keyof typeof TEST_STORES;
