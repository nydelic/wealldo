import { describe, it, expect } from 'vitest';
import {
	getEligiblePlayerIds,
	hasRestrictedAssigneePool,
	normalizeAssigneePool
} from './getEligiblePlayerIds';
import { generateStore } from '../generators/generateStore';
import type { StoreState } from '../types/store-state';
import type { ChoreDefinition, ScheduledChore } from '../types/chore-definition';

function createStateWithPlayers(playerIds: string[]): StoreState {
	const state = generateStore([]).initial;
	for (const playerId of playerIds) {
		state.player[playerId] = {
			user: `user-${playerId}`,
			displayName: playerId,
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		};
	}
	return state;
}

function makeScheduledChore(overrides: Partial<ScheduledChore> = {}): ScheduledChore {
	return {
		id: 'chore-1',
		kind: 'scheduled',
		listId: null,
		name: 'Clean Fridge',
		description: '',
		checklist: null,
		points: 5,
		lastCompletedAt: null,
		createdBy: 'p1',
		completionsByAssignee: {},
		recurrence: { kind: 'weekly', interval: 1 },
		anchorDate: 1000,
		assignee: 'p1',
		schedulingStrategy: 'balanced',
		assigneePool: null,
		...overrides
	};
}

describe('normalizeAssigneePool', () => {
	const state = createStateWithPlayers(['p1', 'p2', 'p3']);

	it('returns null for null, undefined, or empty pool', () => {
		expect(normalizeAssigneePool(state, null)).toBeNull();
		expect(normalizeAssigneePool(state, undefined)).toBeNull();
		expect(normalizeAssigneePool(state, [])).toBeNull();
	});

	it('returns null when all current players are selected', () => {
		expect(normalizeAssigneePool(state, ['p3', 'p1', 'p2'])).toBeNull();
	});

	it('returns a deduplicated strict subset in stable store player order', () => {
		expect(normalizeAssigneePool(state, ['p3', 'p1', 'p3', 'unknown', 'toString'])).toEqual([
			'p1',
			'p3'
		]);
	});

	it('returns null when no pooled players remain or only prototype keys are provided', () => {
		expect(normalizeAssigneePool(state, ['departed-1', 'departed-2'])).toBeNull();
		expect(normalizeAssigneePool(state, ['toString', 'constructor'])).toBeNull();
	});
});

describe('getEligiblePlayerIds', () => {
	const state = createStateWithPlayers(['p1', 'p2', 'p3']);

	it('returns all players when pool is null or empty', () => {
		expect(getEligiblePlayerIds(state, null)).toEqual(['p1', 'p2', 'p3']);
		expect(getEligiblePlayerIds(state, [])).toEqual(['p1', 'p2', 'p3']);
	});

	it('filters to joined players, deduplicates, and uses stable store player order', () => {
		expect(getEligiblePlayerIds(state, ['p2', 'p1', 'p2', 'unknown'])).toEqual(['p1', 'p2']);
	});

	it('falls back to all current players when none of the pooled players remain', () => {
		expect(getEligiblePlayerIds(state, ['departed-1', 'departed-2'])).toEqual(['p1', 'p2', 'p3']);
	});

	it('ignores Object.prototype property names in pool', () => {
		expect(getEligiblePlayerIds(state, ['toString', 'constructor'])).toEqual(['p1', 'p2', 'p3']);
	});
});

describe('hasRestrictedAssigneePool', () => {
	const state = createStateWithPlayers(['p1', 'p2', 'p3']);

	it('returns true for scheduled non-fixed chores with a strict subset of joined players', () => {
		const chore = makeScheduledChore({ assigneePool: ['p1', 'p2'] });
		expect(hasRestrictedAssigneePool(state, chore)).toBe(true);
	});

	it('returns false when pool is null, empty, or covers all current players', () => {
		expect(hasRestrictedAssigneePool(state, makeScheduledChore({ assigneePool: null }))).toBe(
			false
		);
		expect(hasRestrictedAssigneePool(state, makeScheduledChore({ assigneePool: [] }))).toBe(false);
		expect(
			hasRestrictedAssigneePool(state, makeScheduledChore({ assigneePool: ['p1', 'p2', 'p3'] }))
		).toBe(false);
	});

	it('returns false when none of the pooled players are in the store', () => {
		expect(
			hasRestrictedAssigneePool(state, makeScheduledChore({ assigneePool: ['missing'] }))
		).toBe(false);
	});

	it('returns false for fixed or continuous chores', () => {
		expect(
			hasRestrictedAssigneePool(
				state,
				makeScheduledChore({ schedulingStrategy: 'fixed', assigneePool: ['p1'] })
			)
		).toBe(false);
		const continuousChore: ChoreDefinition = {
			id: 'chore-c',
			kind: 'continuous',
			listId: null,
			name: 'Wipe counter',
			description: '',
			checklist: null,
			points: 1,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: {}
		};
		expect(hasRestrictedAssigneePool(state, continuousChore)).toBe(false);
	});

	it('returns false when pool only contains Object.prototype property names', () => {
		expect(
			hasRestrictedAssigneePool(
				state,
				makeScheduledChore({ assigneePool: ['toString', 'constructor'] })
			)
		).toBe(false);
	});
});
