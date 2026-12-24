import { TEST_USERS } from './mockUsers';
import {
	GENERIC_CHORES,
	FAIR_SCHEDULING_CHORES,
	STATS_CHORES,
	SHOWCASE_CHORES
} from './mockChores';

let counter = 0;
export function mockUuid(): string {
	counter += 1;
	return `00000000-0000-4000-8000-${counter.toString().padStart(12, '0')}`;
}

export const TEST_STORES = {
	storeCorkboard: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreAdvanced: {
		id: mockUuid(),
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},

	storeFinancesExpenses: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeFinancesShopping: {
		id: mockUuid(),
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: {}
	},

	storeFinancesSettlements: {
		id: mockUuid(),
		users: [TEST_USERS.user3, TEST_USERS.user4],
		chores: GENERIC_CHORES
	},

	storeFinancesPreviousItems: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreLifecycleCrud: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreLifecycleDueToday: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeShowcase: {
		id: mockUuid(),
		name: 'Sunny Flat',
		users: [TEST_USERS.showcaseUser5, TEST_USERS.showcaseUser6],
		chores: SHOWCASE_CHORES,
		playerPoints: {
			[TEST_USERS.showcaseUser5.id]: 24,
			[TEST_USERS.showcaseUser6.id]: 19
		}
	},

	storeChoreFilter: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreSchedulingFixed: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreSchedulingBalance: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: {}
	},

	storeChoreSchedulingRedistribute: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: GENERIC_CHORES
	},

	storeChoreSchedulingFair: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: FAIR_SCHEDULING_CHORES,
		playerPoints: {
			[TEST_USERS.user2.id]: 50
		}
	},

	storeChoreStats: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: STATS_CHORES
	},

	storeChoreOverdueStats: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2],
		chores: {}
	},

	storeChorePool: {
		id: mockUuid(),
		users: [TEST_USERS.user1, TEST_USERS.user2, TEST_USERS.user3],
		chores: {}
	}
} as const;

export type TestStoreKey = keyof typeof TEST_STORES;
