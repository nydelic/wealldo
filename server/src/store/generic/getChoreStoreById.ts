import { db } from '$server/database/db';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import { DEFAULT_TIMEZONE, isValidTimeZone } from '$shared/utils/timezone';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { StoreInstance } from '@nufs/server';

interface LegacyChore {
	kind?: 'scheduled' | 'continuous';
	completionsByAssignee?: Record<string, number>;
	overriddenNextDueDate?: number | null;
	schedulingStrategy?: 'balanced' | 'score_only' | 'fixed';
	assigneePool?: string[] | null;
}

interface LegacyHistoryEvent {
	kind?: string;
	assigneeId?: string | null;
	overdueDays?: number | null;
}

interface LegacyPlayer {
	overdueStats?: {
		completedChores: number;
		totalOverdueDays: number;
	};
}

export interface LegacyStoreState {
	version?: number;
	timezone?: string;
	choreDefinitions: Record<string, LegacyChore>;
	player?: Record<string, LegacyPlayer>;
	history?: LegacyHistoryEvent[];
	corkboardNotes?: StoreState['corkboardNotes'];
	corkboardLinks?: StoreState['corkboardLinks'];
	finances?: Partial<StoreState['finances']>;
}

/**
 * Migrate a persisted `wealldo-project` state object in-place to the current v5 schema.
 * Returns `true` if any migration step ran.
 */
export function migrateWealldoProjectState(id: string, state: LegacyStoreState): boolean {
	let changed = false;

	if (state.version === undefined) {
		console.log(`Migrating wealldo-project store "${id}" to version 0`);
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (!chore.kind) chore.kind = 'scheduled';
			if (!chore.completionsByAssignee) chore.completionsByAssignee = {};
			if (chore.overriddenNextDueDate === undefined) chore.overriddenNextDueDate = null;
		}

		for (const event of state.history || []) {
			if (event.kind === 'completion' && event.assigneeId === undefined) {
				event.assigneeId = null;
			}
		}

		state.version = 0;
		changed = true;
	}

	if (state.version === 0) {
		console.log(`Migrating wealldo-project store "${id}" to version 1`);
		state.corkboardNotes = {};
		state.corkboardLinks = {};
		state.version = 1;
		changed = true;
	}

	if (state.version === 1) {
		console.log(`Migrating wealldo-project store "${id}" to version 2`);
		state.finances = {
			expenses: [],
			shoppingList: [],
			settlements: [],
			previousShoppingItems: []
		};
		state.version = 2;
		changed = true;
	}

	if (state.version === 2) {
		console.log(`Migrating wealldo-project store "${id}" to version 3`);
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (chore.kind === 'scheduled' && !chore.schedulingStrategy) {
				chore.schedulingStrategy = 'balanced';
			}
		}
		state.version = 3;
		changed = true;
	}

	if (state.version === 3) {
		console.log(`Migrating wealldo-project store "${id}" to version 4`);
		state.timezone = isValidTimeZone(state.timezone ?? '') ? state.timezone : DEFAULT_TIMEZONE;
		state.history ??= [];
		state.player ??= {};
		state.corkboardNotes ??= {};
		state.corkboardLinks ??= {};

		if (!state.finances) {
			state.finances = {
				expenses: [],
				shoppingList: [],
				settlements: [],
				previousShoppingItems: []
			};
		} else {
			state.finances.expenses ??= [];
			state.finances.shoppingList ??= [];
			state.finances.settlements ??= [];
			state.finances.previousShoppingItems ??= [];
		}

		for (const playerId in state.player) {
			const player = state.player[playerId];
			player.overdueStats ??= { completedChores: 0, totalOverdueDays: 0 };
		}

		for (const event of state.history) {
			if (event.kind === 'completion' && event.overdueDays === undefined) {
				event.overdueDays = null;
			}
		}

		state.version = 4;
		changed = true;
	}

	if (state.version === 4) {
		console.log(`Migrating wealldo-project store "${id}" to version 5`);
		const playerIds = Object.keys(state.player ?? {});
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (chore.kind !== 'scheduled') continue;

			if (
				chore.schedulingStrategy === 'fixed' ||
				!Array.isArray(chore.assigneePool) ||
				chore.assigneePool.length === 0
			) {
				chore.assigneePool = null;
			} else {
				const poolSet = new Set(chore.assigneePool);
				const valid = playerIds.filter((playerId) => poolSet.has(playerId));
				chore.assigneePool = valid.length > 0 && valid.length < playerIds.length ? valid : null;
			}
		}
		state.version = 5;
		changed = true;
	}

	return changed;
}

async function migrateWealldoProjectStore(
	id: string,
	store: StoreInstance<WealldoStores, 'wealldo-project'>
) {
	const state: LegacyStoreState = store.initial;
	const changed = migrateWealldoProjectState(id, state);

	if (changed) {
		await db
			.updateTable('wealldo-project')
			.set({ data: JSON.stringify(store) })
			.where('id', '=', id)
			.execute();
	}
}

/**
 * Load a `StoreInstance` from db by id. Throws if the store does not exist.
 *
 * @param id - Store id/key to load from db
 */
export async function getChoreStoreById(
	id: string
): Promise<StoreInstance<WealldoStores, 'wealldo-project'>> {
	const row = await db
		.selectFrom('wealldo-project')
		.select('data')
		.where('id', '=', id)
		.executeTakeFirst();
	if (!row || !row.data) {
		throw new Error(`Store "${id}" not found`);
	}

	if (typeof row.data !== 'object') {
		throw new Error(`Store "${id}" has invalid data`);
	}

	const store = row.data as unknown as StoreInstance<WealldoStores, 'wealldo-project'>;

	await migrateWealldoProjectStore(id, store);

	return store;
}
