import type { DBClient } from '$shared/database/createDb';

/**
 * Checks whether the given user belongs to the specified household store.
 */
export async function isUserMemberOfStore(
	database: Pick<DBClient, 'selectFrom'>,
	userId: string,
	storeId: string
): Promise<boolean> {
	const membership = await database
		.selectFrom('user_store')
		.select('store_id')
		.where('user_id', '=', userId)
		.where('store_id', '=', storeId)
		.executeTakeFirst();

	return Boolean(membership);
}
