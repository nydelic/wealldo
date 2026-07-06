import { db } from '$server/database/db';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { StoreInstance } from '@nufs/server';

/**
 * Persist the store update into db.
 */
export async function updateNydelicStore<TStoreTypeId extends 'nydelic-chores'>(
	storeId: string,
	instance: StoreInstance<NydelicStores, TStoreTypeId>
) {
	await db
		.updateTable('store')
		.set({ data: JSON.stringify(instance) })
		.where('id', '=', storeId)
		.execute();
}
