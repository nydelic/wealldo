import { describe, it, expect, vi } from 'vitest';

vi.mock('$server/database/db', () => ({
	db: {}
}));

import { migrateWealldoProjectState, type LegacyStoreState } from './getChoreStoreById';

describe('migrateWealldoProjectState', () => {
	it('migrates an unversioned state all the way to v4 with all required fields', () => {
		const state: LegacyStoreState = {
			choreDefinitions: {
				'chore-1': {}
			},
			player: {
				'player-1': {}
			},
			history: [{ kind: 'completion' }]
		};

		const changed = migrateWealldoProjectState('store-1', state);

		expect(changed).toBe(true);
		expect(state.version).toBe(4);
		expect(state.timezone).toBe('UTC');
		expect(state.corkboardNotes).toEqual({});
		expect(state.corkboardLinks).toEqual({});
		expect(state.finances).toEqual({
			expenses: [],
			shoppingList: [],
			settlements: [],
			previousShoppingItems: []
		});
		expect(state.choreDefinitions['chore-1']).toMatchObject({
			kind: 'scheduled',
			completionsByAssignee: {},
			overriddenNextDueDate: null,
			schedulingStrategy: 'balanced'
		});
		expect(state.player?.['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(state.history?.[0]).toMatchObject({
			kind: 'completion',
			assigneeId: null,
			overdueDays: null
		});
	});

	it('migrates a v3 state missing optional collections and overdue fields to v4', () => {
		const state: LegacyStoreState = {
			version: 3,
			choreDefinitions: {},
			player: {
				'player-1': {}
			},
			history: [{ kind: 'completion', assigneeId: 'player-1' }],
			finances: {
				expenses: [],
				shoppingList: [],
				settlements: []
			}
		};

		const changed = migrateWealldoProjectState('store-2', state);

		expect(changed).toBe(true);
		expect(state.version).toBe(4);
		expect(state.timezone).toBe('UTC');
		expect(state.corkboardNotes).toEqual({});
		expect(state.corkboardLinks).toEqual({});
		expect(state.finances?.previousShoppingItems).toEqual([]);
		expect(state.player?.['player-1'].overdueStats).toEqual({
			completedChores: 0,
			totalOverdueDays: 0
		});
		expect(state.history?.[0].overdueDays).toBeNull();
	});

	it('is a no-op when state is already at v4', () => {
		const state: LegacyStoreState = {
			version: 4,
			timezone: 'Europe/Zurich',
			choreDefinitions: {},
			player: { 'player-1': { overdueStats: { completedChores: 1, totalOverdueDays: 2 } } },
			history: [],
			corkboardNotes: {},
			corkboardLinks: {},
			finances: {
				expenses: [],
				shoppingList: [],
				settlements: [],
				previousShoppingItems: []
			}
		};

		const changed = migrateWealldoProjectState('store-3', state);
		expect(changed).toBe(false);
		expect(state.timezone).toBe('Europe/Zurich');
	});
});
