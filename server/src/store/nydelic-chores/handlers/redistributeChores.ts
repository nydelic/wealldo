import { createCommandHandler } from '@nufs/server';
import { mutRedistributeChores } from '../mutators/mutRedistributeChores';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const redistributeChores = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
	'redistribute-chores'
>('redistribute-chores', async ({ validateCommand, mut, state, meta }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	mut(mutRedistributeChores);
});
