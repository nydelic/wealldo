import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { MetaBuilder } from '@nufs/server';

export const metaBuilderChores: MetaBuilder<NydelicStores, 'nydelic-chores'> = async (
	storeId,
	user,
	instance
) => {
	// If not found in initial, we might need to check events, but we don't have currentState here easily unless it's passed.
	// Actually, if they are not found, we just return null for playerId.

	return {
		storeId,
		userId: user.id
	};
};
