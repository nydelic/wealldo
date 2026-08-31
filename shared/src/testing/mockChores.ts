import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = 1767090000000;
const kitchenListId = 'list-kitchen';
const bathroomListId = 'list-bathroom';

export const GENERIC_CHORES: StoreState['choreDefinitions'] = {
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
		schedulingStrategy: 'balanced'
	}
};

export const CUSTOM_CHORES_14: StoreState['choreDefinitions'] = {
	'chore-heavy-1': {
		id: 'chore-heavy-1',
		listId: kitchenListId,
		name: 'Heavy Chore 1',
		description: 'Heavy Chore 1',
		points: 10,
		kind: 'scheduled',
		recurrence: { kind: 'daily', interval: 1 },
		anchorDate: now - 2 * DAY_MS,
		lastCompletedAt: null,
		createdBy: 'player-1',
		checklist: null,
		assignee: 'player-1',
		completionsByAssignee: {},
		schedulingStrategy: 'balanced'
	},
	'chore-heavy-2': {
		id: 'chore-heavy-2',
		listId: kitchenListId,
		name: 'Heavy Chore 2',
		description: 'Heavy Chore 2',
		points: 10,
		kind: 'scheduled',
		recurrence: { kind: 'daily', interval: 1 },
		anchorDate: now - 2 * DAY_MS,
		lastCompletedAt: null,
		createdBy: 'player-1',
		checklist: null,
		assignee: 'player-1',
		completionsByAssignee: {},
		schedulingStrategy: 'balanced'
	},
	'chore-heavy-3': {
		id: 'chore-heavy-3',
		listId: kitchenListId,
		name: 'Heavy Chore 3',
		description: 'Heavy Chore 3',
		points: 10,
		kind: 'scheduled',
		recurrence: { kind: 'daily', interval: 1 },
		anchorDate: now - 2 * DAY_MS,
		lastCompletedAt: null,
		createdBy: 'player-1',
		checklist: null,
		assignee: 'player-1',
		completionsByAssignee: {},
		schedulingStrategy: 'balanced'
	}
};

export const CUSTOM_CHORES_15: StoreState['choreDefinitions'] = {
	'chore-stats-1': {
		id: 'chore-stats-1',
		listId: kitchenListId,
		name: 'Stats Chore',
		description: 'A chore for testing stats',
		points: 5,
		kind: 'scheduled',
		recurrence: { kind: 'weekly', interval: 1 },
		anchorDate: now - 1 * DAY_MS,
		lastCompletedAt: null,
		createdBy: 'player-1',
		checklist: null,
		assignee: 'player-1',
		completionsByAssignee: {
			'player-1': 10,
			'player-2': 5
		},
		schedulingStrategy: 'balanced'
	}
};
