import { describe, it, expect } from 'vitest';
import { mutUpdateChore } from './mutUpdateChore';
import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createState(): StoreState {
	const state = generateStore([]).initial;
	state.player = {
		p1: {
			user: 'u1',
			displayName: 'Alice',
			points: 10,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		},
		p2: {
			user: 'u2',
			displayName: 'Bob',
			points: 5,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		},
		p3: {
			user: 'u3',
			displayName: 'Clara',
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		}
	};
	state.choreDefinitions = {
		c1: {
			id: 'c1',
			kind: 'scheduled',
			listId: null,
			name: 'Fridge',
			description: '',
			checklist: null,
			points: 5,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: {},
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: 1000,
			assignee: 'p3',
			schedulingStrategy: 'balanced',
			assigneePool: null
		},
		c2: {
			id: 'c2',
			kind: 'continuous',
			listId: null,
			name: 'Wipe counter',
			description: '',
			checklist: null,
			points: 1,
			lastCompletedAt: null,
			createdBy: 'p1',
			completionsByAssignee: {}
		}
	};
	return state;
}

describe('mutUpdateChore with assigneePool', () => {
	it('auto-reassigns inside the new pool when narrowing excludes current assignee', () => {
		const state = createState();

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			}
		});

		const updated = state.choreDefinitions.c1;
		expect(updated.kind).toBe('scheduled');
		if (updated.kind === 'scheduled') {
			expect(updated.assigneePool).toEqual(['p1', 'p2']);
			// p2 has lower points than p1 (5 vs 10)
			expect(updated.assignee).toBe('p2');
		}
	});

	it('keeps current assignee when they remain in the updated pool', () => {
		const state = createState();

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p3']
			}
		});

		const updated = state.choreDefinitions.c1;
		if (updated.kind === 'scheduled') {
			expect(updated.assigneePool).toEqual(['p1', 'p3']);
			expect(updated.assignee).toBe('p3');
		}
	});

	it('resets assigneePool to null when explicitly cleared to everyone', () => {
		const state = createState();
		if (state.choreDefinitions.c1.kind === 'scheduled') {
			state.choreDefinitions.c1.assigneePool = ['p1', 'p2'];
			state.choreDefinitions.c1.assignee = 'p1';
		}

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				assigneePool: null
			}
		});

		const updated = state.choreDefinitions.c1;
		if (updated.kind === 'scheduled') {
			expect(updated.assigneePool).toBeNull();
			expect(updated.assignee).toBe('p1');
		}
	});

	it('clears assigneePool when switching strategy to fixed', () => {
		const state = createState();
		if (state.choreDefinitions.c1.kind === 'scheduled') {
			state.choreDefinitions.c1.assigneePool = ['p1', 'p2'];
		}

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'fixed',
				assignee: 'p3'
			}
		});

		const updated = state.choreDefinitions.c1;
		if (updated.kind === 'scheduled') {
			expect(updated.assigneePool).toBeNull();
			expect(updated.assignee).toBe('p3');
		}
	});

	it('sets anchorDate and assigns within pool when converting continuous to scheduled', () => {
		const state = createState();

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c2',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				recurrence: { kind: 'daily', interval: 1 },
				assigneePool: ['p1', 'p2']
			}
		});

		const updated = state.choreDefinitions.c2;
		expect(updated.kind).toBe('scheduled');
		if (updated.kind === 'scheduled') {
			expect(updated.anchorDate).toBeTypeOf('number');
			expect(updated.assigneePool).toEqual(['p1', 'p2']);
			expect(updated.assignee).toBe('p2');
		}
	});

	it('normalizes assigneePool to null when all current players are selected', () => {
		const state = createState();
		if (state.choreDefinitions.c1.kind === 'scheduled') {
			state.choreDefinitions.c1.assigneePool = ['p1', 'p2'];
			state.choreDefinitions.c1.assignee = 'p1';
		}

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				assigneePool: ['p3', 'p1', 'p2']
			}
		});

		const updated = state.choreDefinitions.c1;
		if (updated.kind === 'scheduled') {
			expect(updated.assigneePool).toBeNull();
			expect(updated.assignee).toBe('p1');
		}
	});

	it('preserves a soft manual assignment outside the pool when editing unrelated fields', () => {
		const state = createState();
		if (state.choreDefinitions.c1.kind === 'scheduled') {
			state.choreDefinitions.c1.assigneePool = ['p1', 'p2'];
			state.choreDefinitions.c1.assignee = 'p3';
		}

		mutUpdateChore({ stateDraft: state } as any, {
			choreId: 'c1',
			patch: {
				kind: 'scheduled',
				schedulingStrategy: 'balanced',
				description: 'Updated description',
				assigneePool: ['p2', 'p1']
			}
		});

		const updated = state.choreDefinitions.c1;
		if (updated.kind === 'scheduled') {
			expect(updated.description).toBe('Updated description');
			expect(updated.assigneePool).toEqual(['p1', 'p2']);
			expect(updated.assignee).toBe('p3');
		}
	});
});
