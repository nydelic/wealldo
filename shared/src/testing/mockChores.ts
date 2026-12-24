import type { ChoreDefinition } from '$shared/store/wealldo-project/types/chore-definition';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = 1767090000000;
const kitchenListId = 'list-kitchen';
const bathroomListId = 'list-bathroom';

function localNoon(referenceNow: number): number {
	const d = new Date(referenceNow);
	d.setHours(12, 0, 0, 0);
	return d.getTime();
}

function toChoreDefinitions(chores: ChoreDefinition[]): StoreState['choreDefinitions'] {
	const result: StoreState['choreDefinitions'] = {};
	for (const chore of chores) {
		result[chore.id] = chore;
	}
	return result;
}

const DISHES_CHORE: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const TRASH_CHORE: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const BATHROOM_CHORE: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const HEAVY_CHORE_1: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const HEAVY_CHORE_2: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const HEAVY_CHORE_3: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

const STATS_CHORE: ChoreDefinition = {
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
	schedulingStrategy: 'balanced',
	assigneePool: null
};

export const GENERIC_CHORES: StoreState['choreDefinitions'] = toChoreDefinitions([
	DISHES_CHORE,
	TRASH_CHORE,
	BATHROOM_CHORE
]);

export const FAIR_SCHEDULING_CHORES: StoreState['choreDefinitions'] = toChoreDefinitions([
	HEAVY_CHORE_1,
	HEAVY_CHORE_2,
	HEAVY_CHORE_3
]);

export const STATS_CHORES: StoreState['choreDefinitions'] = toChoreDefinitions([STATS_CHORE]);

/**
 * Deterministic showcase chores relative to `referenceNow` so the demo board
 * shows populated Overdue, Due today, and Upcoming sections with zero overlap
 * with continuous chores added by `showcase.test.ts`.
 */
export function createShowcaseChores(
	referenceNow: number = Date.now()
): StoreState['choreDefinitions'] {
	const noonToday = localNoon(referenceNow);
	return toChoreDefinitions([
		{
			id: 'showcase-chore-bathroom',
			listId: bathroomListId,
			name: 'Clean the bathroom',
			description: 'Scrub sink, mirror, toilet and shower',
			points: 5,
			kind: 'scheduled',
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: noonToday - 2 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: ['Scrub sink & mirror', 'Clean toilet', 'Rinse shower'],
			assignee: 'player-2',
			completionsByAssignee: {
				'player-1': 3,
				'player-2': 2
			},
			schedulingStrategy: 'balanced',
			assigneePool: null
		},
		{
			id: 'showcase-chore-dishes',
			listId: kitchenListId,
			name: 'Do the dishes',
			description: 'Wash, dry and put away all dishes',
			points: 2,
			kind: 'scheduled',
			recurrence: { kind: 'daily', interval: 1 },
			anchorDate: noonToday,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: ['Wash & rinse', 'Dry', 'Put away'],
			assignee: 'player-1',
			completionsByAssignee: {
				'player-1': 5,
				'player-2': 4
			},
			schedulingStrategy: 'balanced',
			assigneePool: null
		},
		{
			id: 'showcase-chore-vacuum',
			listId: kitchenListId,
			name: 'Vacuum living room',
			description: 'Vacuum rug, sofa area, and hallway',
			points: 4,
			kind: 'scheduled',
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: noonToday + 3 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-2',
			checklist: ['Vacuum rug', 'Vacuum hallway'],
			assignee: 'player-2',
			completionsByAssignee: {
				'player-1': 2,
				'player-2': 2
			},
			schedulingStrategy: 'balanced',
			assigneePool: null
		}
	]);
}

export const SHOWCASE_CHORES: StoreState['choreDefinitions'] = createShowcaseChores();
