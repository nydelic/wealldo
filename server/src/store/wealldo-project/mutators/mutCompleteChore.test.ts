import { describe, it, expect } from 'vitest';
import { mutCompleteChore } from './mutCompleteChore';
import { parseDateInputInTimeZone } from '$shared/utils/timezone';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createDraftState(timezone = 'Europe/Zurich'): StoreState {
	const due = parseDateInputInTimeZone('2026-06-10', timezone)!;
	return {
		version: 5,
		timezone,
		choreDefinitions: {
			'chore-sched': {
				id: 'chore-sched',
				kind: 'scheduled',
				listId: null,
				name: 'Dishes',
				description: '',
				points: 5,
				recurrence: { kind: 'daily', interval: 1 },
				anchorDate: due,
				lastCompletedAt: null,
				createdBy: 'player-1',
				assignee: 'player-1',
				checklist: null,
				completionsByAssignee: {},
				schedulingStrategy: 'fixed',
				assigneePool: null
			},
			'chore-cont': {
				id: 'chore-cont',
				kind: 'continuous',
				listId: null,
				name: 'Water plants',
				description: '',
				points: 3,
				lastCompletedAt: null,
				createdBy: 'player-1',
				checklist: null,
				completionsByAssignee: {}
			}
		},
		choreLists: {},
		history: [],
		corkboardNotes: {},
		corkboardLinks: {},
		player: {
			'player-1': {
				user: 'user-1',
				displayName: 'Alex',
				points: 0,
				overdueStats: { completedChores: 0, totalOverdueDays: 0 }
			},
			'player-2': {
				user: 'user-2',
				displayName: 'Sam',
				points: 0,
				overdueStats: { completedChores: 0, totalOverdueDays: 0 }
			}
		},
		finances: {
			expenses: [],
			shoppingList: [],
			settlements: [],
			previousShoppingItems: []
		}
	};
}

describe('mutCompleteChore', () => {
	it('increments overdueStats on the attributed assigneeId while awarding points to completer', () => {
		const stateDraft = createDraftState('Europe/Zurich');
		const completedAt = Date.UTC(2026, 5, 12, 10, 0, 0); // 12:00 Zurich on June 12

		// player-2 completes player-1's chore for player-1 (2d late)
		mutCompleteChore({ stateDraft } as any, {
			completion: {
				id: 'comp-1',
				choreId: 'chore-sched',
				choreName: 'Dishes',
				playerId: 'player-2',
				assigneeId: 'player-1',
				pointsAwarded: 5,
				completedAt,
				overdueDays: 2
			}
		});

		expect(stateDraft.player['player-2'].points).toBe(5);
		expect(stateDraft.player['player-2'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.player['player-1'].points).toBe(0);
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 1,
			totalOverdueDays: 2
		});

		// anchorDate advances in Europe/Zurich timezone to June 13 00:00 Zurich (2026-06-12T22:00:00Z)
		expect(stateDraft.choreDefinitions['chore-sched'].kind).toBe('scheduled');
		if (stateDraft.choreDefinitions['chore-sched'].kind === 'scheduled') {
			expect(stateDraft.choreDefinitions['chore-sched'].anchorDate).toBe(
				parseDateInputInTimeZone('2026-06-13', 'Europe/Zurich')
			);
		}
	});

	it('attributes overdue stats to completer when assigneeId equals playerId (self-takeover)', () => {
		const stateDraft = createDraftState('UTC');

		mutCompleteChore({ stateDraft } as any, {
			completion: {
				id: 'comp-2',
				choreId: 'chore-sched',
				choreName: 'Dishes',
				playerId: 'player-2',
				assigneeId: 'player-2',
				pointsAwarded: 5,
				completedAt: Date.UTC(2026, 5, 11, 10, 0, 0),
				overdueDays: 1
			}
		});

		expect(stateDraft.player['player-2'].points).toBe(5);
		expect(stateDraft.player['player-2'].overdueStats).toEqual({
			completedChores: 1,
			totalOverdueDays: 1
		});
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
	});

	it('does not track overdueStats for continuous chores', () => {
		const stateDraft = createDraftState('UTC');

		mutCompleteChore({ stateDraft } as any, {
			completion: {
				id: 'comp-3',
				choreId: 'chore-cont',
				choreName: 'Water plants',
				playerId: 'player-1',
				assigneeId: null,
				pointsAwarded: 3,
				completedAt: Date.UTC(2026, 5, 10, 10, 0, 0),
				overdueDays: null
			}
		});

		expect(stateDraft.player['player-1'].points).toBe(3);
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
	});

	it('rotates a soft-reassigned pooled chore back into its pool on completion', () => {
		const stateDraft = createDraftState('UTC');
		stateDraft.player['player-3'] = {
			user: 'user-3',
			displayName: 'Clara',
			points: 0,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		};
		stateDraft.choreDefinitions['chore-pooled'] = {
			id: 'chore-pooled',
			kind: 'scheduled',
			listId: null,
			name: 'Fridge',
			description: '',
			points: 5,
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: parseDateInputInTimeZone('2026-06-10', 'UTC')!,
			lastCompletedAt: null,
			createdBy: 'player-1',
			assignee: 'player-3',
			checklist: null,
			completionsByAssignee: { 'player-1': 2, 'player-2': 1 },
			schedulingStrategy: 'balanced',
			assigneePool: ['player-1', 'player-2']
		};

		mutCompleteChore({ stateDraft } as any, {
			completion: {
				id: 'comp-pool',
				choreId: 'chore-pooled',
				choreName: 'Fridge',
				playerId: 'player-3',
				assigneeId: 'player-3',
				pointsAwarded: 5,
				completedAt: Date.UTC(2026, 5, 10, 12, 0, 0),
				overdueDays: 0
			}
		});

		const chore = stateDraft.choreDefinitions['chore-pooled'];
		expect(chore.kind).toBe('scheduled');
		if (chore.kind === 'scheduled') {
			expect(chore.assignee).toBe('player-2');
		}
	});
});
