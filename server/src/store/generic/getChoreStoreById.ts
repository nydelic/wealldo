import { db } from '$server/database/db';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { StoreInstance } from '@nufs/server';

async function migrateNydelicChoresStore(
	id: string,
	store: StoreInstance<NydelicStores, 'nydelic-chores'>
) {
	const state = store.initial as any;
	let changed = false;

	if (state.version === undefined) {
		console.log(`Migrating nydelic-chores store "${id}" to version 0`);
		// Migration to version 0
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
		console.log(`Migrating nydelic-chores store "${id}" to version 1`);
		state.corkboardNotes = {};
		state.corkboardLinks = {};
		state.version = 1;
		changed = true;
	}

	if (state.version === 1) {
		console.log(`Migrating nydelic-chores store "${id}" to version 2`);
		state.finances = {
			expenses: [],
			shoppingList: [],
			settlements: []
		};
		state.version = 2;
		changed = true;
	}

	if (state.version === 2) {
		console.log(`Migrating nydelic-chores store "${id}" to version 3`);
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (chore.kind === 'scheduled' && !chore.schedulingStrategy) {
				chore.schedulingStrategy = 'balanced';
			}
		}
		state.version = 3;
		changed = true;
	}

	if (changed) {
		// Write migrated data back to db
		await db
			.updateTable('store')
			.set({ data: store as any })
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
): Promise<StoreInstance<NydelicStores, 'nydelic-chores'>> {
	const row = await db
		.selectFrom('store')
		.select('data')
		.where('id', '=', id)
		.where('store_type_id', '=', 'nydelic-chores')
		.executeTakeFirst();
	if (!row || !row.data) {
		throw new Error(`Store "${id}" not found`);
	}

	// TODO: schema validation?
	if (typeof row.data !== 'object') {
		throw new Error(`Store "${id}" has invalid data`);
	}

	const store = row.data as unknown as StoreInstance<NydelicStores, 'nydelic-chores'>;

	await migrateNydelicChoresStore(
		id,
		store as unknown as StoreInstance<NydelicStores, 'nydelic-chores'>
	);

	return store;
}
