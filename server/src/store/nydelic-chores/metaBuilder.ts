import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { MetaBuilder } from '@nufs/server';

export const metaBuilderChores: MetaBuilder<NydelicStores, 'nydelic-chores'> = async (
	storeId,
	user,
	instance
) => {
	let userPlayerId: string | null = null;
	try {
		userPlayerId = getPlayerIdFromUser(user.id, instance.initial);
	} catch (e) {
		// User might not be in initial state or not in store yet
	}
	
	// If not found in initial, we might need to check events, but we don't have currentState here easily unless it's passed.
	// Actually, if they are not found, we just return null for playerId.

	return {
		storeId,
		playerId: userPlayerId as string, // Will be null if not found, typing might be tricky
		userId: user.id
	};
};
