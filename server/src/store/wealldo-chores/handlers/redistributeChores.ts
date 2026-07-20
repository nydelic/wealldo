import { createCommandHandler } from '@nufs/server';
import { mutRedistributeChores } from '../mutators/mutRedistributeChores';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-chores/aggregators/getPlayerIdFromUser';

export const redistributeChores = createCommandHandler<
	WealldoStores,
	'wealldo-chores',
	'redistribute-chores'
>('redistribute-chores', async ({ validateCommand, mut, state, meta }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	mut(mutRedistributeChores);
});
