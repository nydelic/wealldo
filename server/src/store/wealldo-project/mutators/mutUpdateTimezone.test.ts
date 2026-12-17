import { describe, it, expect } from 'vitest';
import { mutUpdateTimezone } from './mutUpdateTimezone';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

function createDraftState(timezone = 'UTC'): StoreState {
	return {
		version: 4,
		timezone,
		choreDefinitions: {},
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

describe('mutUpdateTimezone', () => {
	it('updates store timezone and appends a timezone-update history event', () => {
		const stateDraft = createDraftState('UTC');

		mutUpdateTimezone({ stateDraft } as any, {
			timezone: 'Europe/Zurich',
			actorId: 'player-1'
		});

		expect(stateDraft.timezone).toBe('Europe/Zurich');
		expect(stateDraft.history).toHaveLength(1);
		expect(stateDraft.history[0]).toMatchObject({
			kind: 'timezone-update',
			playerId: 'player-1',
			timezone: 'Europe/Zurich'
		});
	});

	it('is a no-op when setting the same timezone', () => {
		const stateDraft = createDraftState('Europe/Zurich');

		mutUpdateTimezone({ stateDraft } as any, {
			timezone: 'Europe/Zurich',
			actorId: 'player-1'
		});

		expect(stateDraft.history).toHaveLength(0);
	});
});
