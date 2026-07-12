import { createCommandHandler } from '@nufs/server';
import { mutResetScores } from '../mutators/mutResetScores';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const resetScores = createCommandHandler<NydelicStores, 'nydelic-chores', 'reset-scores'>(
	'reset-scores',
	async ({ validateCommand, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutResetScores, { resetBy: userPlayerId as string });
	}
);
