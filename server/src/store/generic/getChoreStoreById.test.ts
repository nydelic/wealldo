import { describe, it, expect, vi } from 'vitest';

vi.mock('$server/database/db', () => ({
	db: {}
}));

import { migrateWealldoProjectState, type LegacyStoreState } from './getChoreStoreById';

describe('migrateWealldoProjectState', () => {
	it('migrates an unversioned state all the way to v5 with all required fields', () => {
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
		expect(state.version).toBe(5);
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
			schedulingStrategy: 'balanced',
			assigneePool: null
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

	it('migrates a v3 state missing optional collections and overdue fields to v5', () => {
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
		expect(state.version).toBe(5);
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

	it('migrates a v4 state to v5 by backfilling and normalizing assigneePool on scheduled chores', () => {
		const state: LegacyStoreState = {
			version: 4,
			timezone: 'UTC',
			player: {
				'player-1': { overdueStats: { completedChores: 0, totalOverdueDays: 0 } },
				'player-2': { overdueStats: { completedChores: 0, totalOverdueDays: 0 } },
				'player-3': { overdueStats: { completedChores: 0, totalOverdueDays: 0 } }
			},
			choreDefinitions: {
				missingPool: { kind: 'scheduled', schedulingStrategy: 'balanced' },
				validPool: {
					kind: 'scheduled',
					schedulingStrategy: 'balanced',
					assigneePool: ['player-2', 'player-1', 'player-2', 'unknown']
				},
				fullPool: {
					kind: 'scheduled',
					schedulingStrategy: 'balanced',
					assigneePool: ['player-1', 'player-2', 'player-3']
				},
				fixedWithPool: {
					kind: 'scheduled',
					schedulingStrategy: 'fixed',
					assigneePool: ['player-1']
				},
				continuous: { kind: 'continuous' }
			},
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

		const changed = migrateWealldoProjectState('store-v4', state);

		expect(changed).toBe(true);
		expect(state.version).toBe(5);
		expect(state.choreDefinitions.missingPool.assigneePool).toBeNull();
		expect(state.choreDefinitions.validPool.assigneePool).toEqual(['player-1', 'player-2']);
		expect(state.choreDefinitions.fullPool.assigneePool).toBeNull();
		expect(state.choreDefinitions.fixedWithPool.assigneePool).toBeNull();
		expect(state.choreDefinitions.continuous.assigneePool).toBeUndefined();
	});

	it('is a no-op when state is already at v5', () => {
		const state: LegacyStoreState = {
			version: 5,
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
