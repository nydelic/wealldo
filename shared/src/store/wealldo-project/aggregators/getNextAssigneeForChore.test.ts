import { describe, it, expect } from 'vitest';
import { getNextAssigneeForChore } from './getNextAssigneeForChore';
import { generateStore } from '../generators/generateStore';
import type { StoreState } from '../types/store-state';

function createBaseState(): StoreState {
	const state = generateStore([]).initial;
	state.player = {
		p1: {
			user: 'u1',
			displayName: 'Alice',
			points: 20,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		},
		p2: {
			user: 'u2',
			displayName: 'Bob',
			points: 30,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		},
		p3: {
			user: 'u3',
			displayName: 'Clara',
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		}
	};
	return state;
}

describe('getNextAssigneeForChore with assigneePool', () => {
	it('restricts candidates to chore.assigneePool even when excluded player has 0 points', () => {
		const state = createBaseState();
		state.choreDefinitions['fridge'] = {
			id: 'fridge',
			kind: 'scheduled',
			listId: null,
			name: 'Clean Fridge',
			description: '',
			checklist: null,
			points: 5,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: { p1: 2, p2: 1 },
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: 1000,
			assignee: 'p1',
			schedulingStrategy: 'balanced',
			assigneePool: ['p1', 'p2']
		};

		// p3 has 0 completions and 0 points, but is excluded; p2 has fewer completions than p1
		expect(getNextAssigneeForChore(state, 'fridge').playerId).toBe('p2');
	});

	it('respects explicit assigneePool parameter during initial chore creation', () => {
		const state = createBaseState();
		// p3 has 0 points, p1 has 20, p2 has 30 -> only p1 and p2 are eligible, so p1 wins
		const next = getNextAssigneeForChore(state, undefined, 'balanced', ['p1', 'p2']);
		expect(next.playerId).toBe('p1');
	});

	it('respects assigneePool under score_only strategy', () => {
		const state = createBaseState();
		state.choreDefinitions['fridge'] = {
			id: 'fridge',
			kind: 'scheduled',
			listId: null,
			name: 'Clean Fridge',
			description: '',
			checklist: null,
			points: 5,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: { p1: 0, p2: 10 },
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: 1000,
			assignee: 'p2',
			schedulingStrategy: 'score_only',
			assigneePool: ['p1', 'p2']
		};

		// Even though p3 has 0 points, score_only must pick lowest score inside the pool (p1)
		expect(getNextAssigneeForChore(state, 'fridge').playerId).toBe('p1');
	});

	it('tie-breaks within the pool by active assignment points and active count', () => {
		const state = createBaseState();
		state.player.p1.points = 10;
		state.player.p2.points = 10;
		state.choreDefinitions['existing'] = {
			id: 'existing',
			kind: 'scheduled',
			listId: null,
			name: 'Dishes',
			description: '',
			checklist: null,
			points: 5,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: {},
			recurrence: { kind: 'daily', interval: 1 },
			anchorDate: 1000,
			assignee: 'p1',
			schedulingStrategy: 'balanced',
			assigneePool: null
		};

		// p1 has 10 + 5 active = 15, p2 has 10 + 0 active = 10, p3 is excluded
		expect(getNextAssigneeForChore(state, undefined, 'balanced', ['p1', 'p2']).playerId).toBe('p2');
	});

	it('ignores completion counts for players outside the pool and falls back if pool empties', () => {
		const state = createBaseState();
		state.choreDefinitions['fridge'] = {
			id: 'fridge',
			kind: 'scheduled',
			listId: null,
			name: 'Clean Fridge',
			description: '',
			checklist: null,
			points: 5,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: { p3: 0, p1: 3, p2: 2 },
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: 1000,
			assignee: 'p1',
			schedulingStrategy: 'balanced',
			assigneePool: ['p1', 'p2']
		};

		expect(getNextAssigneeForChore(state, 'fridge').playerId).toBe('p2');

		// Defensive fallback if all pooled members have left
		state.choreDefinitions['fridge'].assigneePool = ['departed'];
		expect(getNextAssigneeForChore(state, 'fridge').playerId).toBe('p3');
	});
});
