import { db } from '$server/database/db';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { StoreInstance } from '@nufs/server';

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

	return row.data as unknown as StoreInstance<NydelicStores, TStoreTypeId>;
}

export default getNydelicStoreById;
