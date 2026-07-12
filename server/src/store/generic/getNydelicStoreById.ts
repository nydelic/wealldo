import { db } from '$server/database/db';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { StoreInstance } from '@nufs/server';

async function migrateNydelicChoresStore(
	id: string,
	store: StoreInstance<NydelicStores, 'nydelic-chores'>
) {
	const state = store.initial as any;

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
async function getNydelicStoreById<TStoreTypeId extends 'nydelic-chores'>(
	id: string,
	storeTypeId: TStoreTypeId
): Promise<StoreInstance<NydelicStores, TStoreTypeId>> {
	const row = await db
		.selectFrom('store')
		.select('data')
		.where('id', '=', id)
		.where('store_type_id', '=', storeTypeId)
		.executeTakeFirst();
	if (!row || !row.data) {
		throw new Error(`Store "${id}" not found`);
	}

	// TODO: schema validation?
	if (typeof row.data !== 'object') {
		throw new Error(`Store "${id}" has invalid data`);
	}

	const store = row.data as unknown as StoreInstance<NydelicStores, TStoreTypeId>;

	// Run migrations
	if (storeTypeId === 'nydelic-chores') {
		await migrateNydelicChoresStore(
			id,
			store as unknown as StoreInstance<NydelicStores, 'nydelic-chores'>
		);
	}

	return store;
}

export default getNydelicStoreById;
