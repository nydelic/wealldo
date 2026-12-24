import { describe, it, expect } from 'vitest';
import { mutResetOverdueStats } from './mutResetOverdueStats';
import { mutResetScores } from './mutResetScores';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createDraftState(): StoreState {
	return {
		version: 5,
		timezone: 'UTC',
		choreDefinitions: {},
		choreLists: {},
		history: [],
		corkboardNotes: {},
		corkboardLinks: {},
		player: {
			'player-1': {
				user: 'user-1',
				displayName: 'Alex',
				points: 25,
				overdueStats: { completedChores: 4, totalOverdueDays: 7 }
			},
			'player-2': {
				user: 'user-2',
				displayName: 'Sam',
				points: 15,
				overdueStats: { completedChores: 2, totalOverdueDays: 1 }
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

describe('mutResetOverdueStats & mutResetScores', () => {
	it('mutResetOverdueStats zeroes overdueStats while preserving points', () => {
		const stateDraft = createDraftState();

		mutResetOverdueStats({ stateDraft } as any, { resetBy: 'player-1' });

		expect(stateDraft.player['player-1'].points).toBe(25);
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.player['player-2'].points).toBe(15);
		expect(stateDraft.player['player-2'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.history).toHaveLength(1);
		expect(stateDraft.history[0]).toMatchObject({
			kind: 'overdue-stats-reset',
			resetBy: 'player-1'
		});
	});

	it('mutResetScores zeroes both points and overdueStats', () => {
		const stateDraft = createDraftState();

		mutResetScores({ stateDraft } as any, { resetBy: 'player-1' });

		expect(stateDraft.player['player-1'].points).toBe(0);
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.player['player-2'].points).toBe(0);
		expect(stateDraft.player['player-2'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.history).toHaveLength(1);
		expect(stateDraft.history[0]).toMatchObject({
			kind: 'scores-reset',
			resetBy: 'player-1'
		});
	});
});
