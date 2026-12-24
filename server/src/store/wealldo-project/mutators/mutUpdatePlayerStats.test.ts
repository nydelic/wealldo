import { describe, it, expect } from 'vitest';
import { mutUpdatePlayerStats } from './mutUpdatePlayerStats';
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
				points: 10,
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

describe('mutUpdatePlayerStats', () => {
	it('updates player.overdueStats directly and pushes a stats-update history event', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					completedChores: 3,
					totalOverdueDays: 4
				}
			}
		});

		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 3,
			totalOverdueDays: 4
		});
		expect(stateDraft.history).toHaveLength(1);
		expect(stateDraft.history[0]).toMatchObject({
			kind: 'stats-update',
			playerId: 'player-1'
		});
	});

	it('is a no-op when overdueStats matches the current counters', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					completedChores: 0,
					totalOverdueDays: 0
				}
			}
		});

		expect(stateDraft.history).toHaveLength(0);
	});

	it('sanitizes NaN and negative numbers safely and zeroes overdue days when completedChores is 0', () => {
		const stateDraft = createDraftState();
		stateDraft.player['player-1'].overdueStats = { completedChores: 2, totalOverdueDays: 5 };

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				points: Number.NaN,
				overdueStats: {
					completedChores: -3,
					totalOverdueDays: 5
				}
			}
		});

		expect(stateDraft.player['player-1'].points).toBe(10);
		expect(stateDraft.player['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(stateDraft.history).toHaveLength(1);
	});

	it('ignores prototype property names safely for playerId and choreCompletions', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'toString',
			actorId: 'player-1',
			patch: {
				points: 99,
				overdueStats: {
					completedChores: 2,
					totalOverdueDays: 2
				}
			}
		});
		expect(stateDraft.history).toHaveLength(0);

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				choreCompletions: {
					toString: 3,
					constructor: 1
				}
			}
		});
		expect(stateDraft.history).toHaveLength(0);
	});
});
