import { db } from '$server/database/db';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { MetaBuilder } from '@nufs/server';

export type MembershipChecker = (userId: string, storeId: string) => Promise<boolean>;

/**
 * Creates a store `MetaBuilder` that rejects WebSocket subscriptions from users
 * who do not belong to the requested household store.
 */
export function createMetaBuilderChores(
	checkMembership: MembershipChecker
): MetaBuilder<WealldoStores, 'wealldo-project'> {
	return async (storeId, user, _instance) => {
		const isMember = await checkMembership(user.id, storeId);
		if (!isMember) {
			throw new Error(`Forbidden: user "${user.id}" is not a member of store "${storeId}"`);
		}

		return {
			storeId,
			userId: user.id
		};
	};
}

export const metaBuilderChores = createMetaBuilderChores(async (userId, storeId) => {
	const row = await db
		.selectFrom('user_store')
		.select('store_id')
		.where('user_id', '=', userId)
		.where('store_id', '=', storeId)
		.executeTakeFirst();

	return Boolean(row);
});
