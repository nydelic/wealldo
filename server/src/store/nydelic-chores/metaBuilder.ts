import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { MetaBuilder } from '@nufs/server';

export const metaBuilderChores: MetaBuilder<NydelicStores, 'nydelic-chores'> = async (
	storeId,
	user,
	instance
) => {
	const userPlayerId = getPlayerIdFromUser(user.id, instance.initial);
	return {
		storeId,
		playerId: userPlayerId
	};
};
