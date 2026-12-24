import { describe, it, expect } from 'vitest';
import { mutLeaveProject } from './mutLeaveProject';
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
	return state;
}

describe('mutLeaveProject with assigneePool', () => {
	it('removes departing player from a 2-person pool and reassigns inside the remaining pool', () => {
		const state = createState();
		state.choreDefinitions = {
			fridge: {
				id: 'fridge',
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
				assignee: 'p2',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			}
		};

		mutLeaveProject({ stateDraft: state } as any, { playerId: 'p2' });

		const fridge = state.choreDefinitions.fridge;
		expect(fridge.kind).toBe('scheduled');
		if (fridge.kind === 'scheduled') {
			expect(fridge.assigneePool).toEqual(['p1']);
			// Must stay inside remaining pool (p1), not go to p3 even though p3 has 0 points
			expect(fridge.assignee).toBe('p1');
		}
	});

	it('falls back to null (everyone) and reassigns if the last pooled member leaves', () => {
		const state = createState();
		state.choreDefinitions = {
			solo: {
				id: 'solo',
				kind: 'scheduled',
				listId: null,
				name: 'Solo Task',
				description: '',
				checklist: null,
				points: 5,
				lastCompletedAt: null,
				createdBy: 'p2',
				completionsByAssignee: {},
				recurrence: { kind: 'weekly', interval: 1 },
				anchorDate: 1000,
				assignee: 'p2',
				schedulingStrategy: 'balanced',
				assigneePool: ['p2']
			}
		};

		mutLeaveProject({ stateDraft: state } as any, { playerId: 'p2' });

		const solo = state.choreDefinitions.solo;
		if (solo.kind === 'scheduled') {
			expect(solo.assigneePool).toBeNull();
			// Lowest points among remaining (p1=10, p3=0) -> p3
			expect(solo.assignee).toBe('p3');
		}
	});

	it('preserves explicit pool when an uninvolved player leaves and a strict subset remains', () => {
		const state = createState();
		state.player.p4 = {
			user: 'u4',
			displayName: 'Dan',
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		};
		state.choreDefinitions = {
			fridge: {
				id: 'fridge',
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
				assignee: 'p1',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			}
		};

		mutLeaveProject({ stateDraft: state } as any, { playerId: 'p4' });

		const fridge = state.choreDefinitions.fridge;
		if (fridge.kind === 'scheduled') {
			expect(fridge.assigneePool).toEqual(['p1', 'p2']);
			expect(fridge.assignee).toBe('p1');
		}
	});

	it('normalizes pool to null when leaving leaves all remaining players in the pool', () => {
		const state = createState();
		state.choreDefinitions = {
			fridge: {
				id: 'fridge',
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
				assignee: 'p1',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			}
		};

		mutLeaveProject({ stateDraft: state } as any, { playerId: 'p3' });

		const fridge = state.choreDefinitions.fridge;
		if (fridge.kind === 'scheduled') {
			expect(fridge.assigneePool).toBeNull();
			expect(fridge.assignee).toBe('p1');
		}
	});

	it('reassigns constrained-pool orphaned chores before household-wide chores', () => {
		const state = createState();
		state.player.p1.points = 0;
		state.player.p3.points = 0;
		// Put household-wide chore before restricted-pool chore in insertion order
		state.choreDefinitions = {
			global1: {
				id: 'global1',
				kind: 'scheduled',
				listId: null,
				name: 'Global Task',
				description: '',
				checklist: null,
				points: 10,
				lastCompletedAt: null,
				createdBy: 'p1',
				completionsByAssignee: {},
				recurrence: { kind: 'weekly', interval: 1 },
				anchorDate: 1000,
				assignee: 'p2',
				schedulingStrategy: 'balanced',
				assigneePool: null
			},
			fridge: {
				id: 'fridge',
				kind: 'scheduled',
				listId: null,
				name: 'Fridge',
				description: '',
				checklist: null,
				points: 10,
				lastCompletedAt: null,
				createdBy: 'p1',
				completionsByAssignee: {},
				recurrence: { kind: 'weekly', interval: 1 },
				anchorDate: 1000,
				assignee: 'p2',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			}
		};

		mutLeaveProject({ stateDraft: state } as any, { playerId: 'p2' });

		const fridge = state.choreDefinitions.fridge;
		const global1 = state.choreDefinitions.global1;
		if (fridge.kind === 'scheduled' && global1.kind === 'scheduled') {
			expect(fridge.assigneePool).toEqual(['p1']);
			expect(fridge.assignee).toBe('p1');
			// Because fridge was assigned to p1 first (10 active pts), p3 gets global1
			expect(global1.assignee).toBe('p3');
		}
	});
});
