import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import type { TEST_USERS } from '$shared/testing/mockUsers';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createMockedStateWithUsers(
	users: ReadonlyArray<(typeof TEST_USERS)[keyof typeof TEST_USERS]>
): {
	type: 'wealldo-project';
	initial: StoreState;
	events: [];
} {
	// 1. Generate Store Data
	const generatedStore = generateStore(users.map((u) => ({ userId: u.id })));
	generatedStore.initial.player = {
		'player-1': {
			user: users[0].id,
			displayName: 'Playwright 1',
			points: 0
		},
		'player-2': {
			user: users[1].id,
			displayName: 'Playwright 2',
			points: 0
		}
	};

	// Use a fixed "now" basis so seeded due-dates are reproducible.
	const now = 1767090000000;

	const kitchenListId = 'list-kitchen';
	const bathroomListId = 'list-bathroom';

	generatedStore.initial.choreLists = {
		[kitchenListId]: {
			id: kitchenListId,
			name: 'Kitchen',
			description: 'Everything kitchen related'
		},
		[bathroomListId]: {
			id: bathroomListId,
			name: 'Bathroom',
			description: 'Bathroom upkeep'
		}
	};

	generatedStore.initial.choreDefinitions = {
		'chore-dishes': {
			id: 'chore-dishes',
			listId: kitchenListId,
			name: 'Do the dishes',
			description: 'Wash, dry and put away all dishes',
			points: 2,
			kind: 'scheduled',
			recurrence: { kind: 'daily', interval: 1 },
			anchorDate: now - 2 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: ['Wash', 'Dry', 'Put away'],
			assignee: 'player-1',
			completionsByAssignee: {},
			overriddenNextDueDate: null,
			schedulingStrategy: 'balanced'
		},
		'chore-trash': {
			id: 'chore-trash',
			listId: kitchenListId,
			name: 'Take out the trash',
			description: 'Empty bins and replace liners',
			points: 1,
			kind: 'scheduled',
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: now - 1 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: null,
			assignee: 'player-2',
			completionsByAssignee: {},
			overriddenNextDueDate: null,
			schedulingStrategy: 'balanced'
		},
		'chore-bathroom': {
			id: 'chore-bathroom',
			listId: bathroomListId,
			name: 'Clean the bathroom',
			description: 'Scrub sink, toilet and shower',
			points: 5,
			kind: 'scheduled',
			recurrence: { kind: 'monthly', interval: 1 },
			anchorDate: now + 5 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-2',
			checklist: ['Scrub sink', 'Scrub toilet', 'Scrub shower'],
			assignee: 'player-2',
			completionsByAssignee: {},
			overriddenNextDueDate: null,
			schedulingStrategy: 'balanced'
		}
	};

	return generatedStore;
}
