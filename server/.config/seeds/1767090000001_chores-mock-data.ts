import type { Kysely } from 'kysely';
import type { DB } from '$shared/database/db';
import { createMockedStateWithUsers } from './utils/createMockedStateWithUsers';
import { TEST_STORES } from '$shared/testing/mockStores';

/**
 * Seeds a deterministic `wealldo-project` household so the E2E test and
 * local development have a populated board. Reuses playwright users.
 */
export async function seed(db: Kysely<DB>): Promise<void> {
	for (const store of Object.values(TEST_STORES)) {
		const isEmptyStore = 'emptyChores' in store && store.emptyChores === true;
		const generatedStore = createMockedStateWithUsers(store.users, isEmptyStore);

		await db
			.insertInto('wealldo-project')
			.values({
				id: store.id,
				data: JSON.stringify(generatedStore)
			})
			.execute();

		await db
			.insertInto('user_store')
			.values(store.users.map((u) => ({ user_id: u.id, store_id: store.id })))
			.execute();
	}
}
