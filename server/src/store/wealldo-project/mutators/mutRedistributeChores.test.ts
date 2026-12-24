import { describe, it, expect } from 'vitest';
import { mutRedistributeChores } from './mutRedistributeChores';
import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createState(): StoreState {
	const state = generateStore([]).initial;
	state.player = {
		p1: {
			user: 'u1',
			displayName: 'Alice',
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		},
		p2: {
			user: 'u2',
			displayName: 'Bob',
			points: 0,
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

describe('mutRedistributeChores with assigneePool', () => {
	it('keeps pooled chores inside their pools and assigns constrained pools first', () => {
		const state = createState();
		// Put household chores before pooled chores in object insertion order
		// to prove constrained-first sorting drives global balance.
		state.choreDefinitions = {
			global1: {
				id: 'global1',
				kind: 'scheduled',
				listId: null,
				name: 'Living Room',
				description: '',
				checklist: null,
				points: 10,
				lastCompletedAt: null,
				createdBy: 'p1',
				completionsByAssignee: {},
				recurrence: { kind: 'weekly', interval: 1 },
				anchorDate: 1000,
				assignee: 'p1',
				schedulingStrategy: 'balanced',
				assigneePool: null
			},
			fridge1: {
				id: 'fridge1',
				kind: 'scheduled',
				listId: null,
				name: 'Fridge A',
				description: '',
				checklist: null,
				points: 10,
				lastCompletedAt: null,
				createdBy: 'p1',
				completionsByAssignee: {},
				recurrence: { kind: 'weekly', interval: 1 },
				anchorDate: 1000,
				assignee: 'p1',
				schedulingStrategy: 'balanced',
				assigneePool: ['p1', 'p2']
			},
			fridge2: {
				id: 'fridge2',
				kind: 'scheduled',
				listId: null,
				name: 'Fridge B',
				description: '',
				checklist: null,
				points: 10,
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

		mutRedistributeChores({ stateDraft: state } as any, { actorId: 'p1' });

		const fridge1 = state.choreDefinitions.fridge1;
		const fridge2 = state.choreDefinitions.fridge2;
		const global1 = state.choreDefinitions.global1;

		if (
			fridge1.kind === 'scheduled' &&
			fridge2.kind === 'scheduled' &&
			global1.kind === 'scheduled'
		) {
			expect(['p1', 'p2']).toContain(fridge1.assignee);
			expect(['p1', 'p2']).toContain(fridge2.assignee);
			expect(fridge1.assignee).not.toBe(fridge2.assignee);
			// Because fridge1 and fridge2 were assigned to p1 & p2 first (10 pts each),
			// p3 (0 pts) gets global1!
			expect(global1.assignee).toBe('p3');
		}
	});
});
