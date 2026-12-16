import { describe, it, expect } from 'vitest';
import { mutUpdatePlayerStats } from './mutUpdatePlayerStats';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createDraftState(): StoreState {
	return {
		version: 4,
		choreDefinitions: {},
		choreLists: {},
		history: [],
		player: {
			'player-1': {
				user: 'user-1',
				displayName: 'Alex',
				points: 10
			}
		},
		finances: {
			expenses: [],
			shoppingList: [],
			settlements: []
		}
	};
}

describe('mutUpdatePlayerStats', () => {
	it('anchors overdueStatsOverride to the pushed stats-update event id', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					totalOverdueDays: 4,
					totalChores: 3,
					lateCount: 2
				}
			}
		});

		expect(stateDraft.history).toHaveLength(1);
		const event = stateDraft.history[0];
		expect(event.kind).toBe('stats-update');
		expect(stateDraft.player['player-1'].overdueStatsOverride).toEqual({
			fromHistoryEventId: event.id,
			totalOverdueDays: 4,
			totalChores: 3,
			lateCount: 2
		});
	});

	it('sanitizes NaN and negative numbers safely', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				points: Number.NaN,
				overdueStats: {
					totalOverdueDays: Number.NaN,
					totalChores: -3,
					lateCount: Number.POSITIVE_INFINITY
				}
			}
		});

		expect(stateDraft.player['player-1'].points).toBe(10);
		expect(stateDraft.player['player-1'].overdueStatsOverride).toMatchObject({
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0
		});
	});

	it('clamps contradictory overdue stat combinations', () => {
		const draftZeroChores = createDraftState();
		mutUpdatePlayerStats({ stateDraft: draftZeroChores } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					totalOverdueDays: 5,
					totalChores: 0,
					lateCount: 2
				}
			}
		});
		expect(draftZeroChores.player['player-1'].overdueStatsOverride).toMatchObject({
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0
		});

		const draftZeroDays = createDraftState();
		mutUpdatePlayerStats({ stateDraft: draftZeroDays } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					totalOverdueDays: 0,
					totalChores: 3,
					lateCount: 2
				}
			}
		});
		expect(draftZeroDays.player['player-1'].overdueStatsOverride).toMatchObject({
			totalOverdueDays: 0,
			totalChores: 3,
			lateCount: 0
		});

		const draftPositiveDaysZeroLate = createDraftState();
		mutUpdatePlayerStats({ stateDraft: draftPositiveDaysZeroLate } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					totalOverdueDays: 4,
					totalChores: 2,
					lateCount: 0
				}
			}
		});
		expect(draftPositiveDaysZeroLate.player['player-1'].overdueStatsOverride).toMatchObject({
			totalOverdueDays: 4,
			totalChores: 2,
			lateCount: 1
		});

		const draftLateExceedsDays = createDraftState();
		mutUpdatePlayerStats({ stateDraft: draftLateExceedsDays } as any, {
			playerId: 'player-1',
			actorId: 'player-1',
			patch: {
				overdueStats: {
					totalOverdueDays: 1,
					totalChores: 5,
					lateCount: 4
				}
			}
		});
		expect(draftLateExceedsDays.player['player-1'].overdueStatsOverride).toMatchObject({
			totalOverdueDays: 1,
			totalChores: 5,
			lateCount: 1
		});
	});

	it('ignores prototype property names safely for playerId and choreCompletions', () => {
		const stateDraft = createDraftState();

		mutUpdatePlayerStats({ stateDraft } as any, {
			playerId: 'toString',
			actorId: 'player-1',
			patch: {
				points: 99,
				overdueStats: {
					totalOverdueDays: 2,
					totalChores: 2,
					lateCount: 1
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
