import { createCommandHandler } from '@nufs/server';
import { mutResetScores } from '../mutators/mutResetScores';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const resetScores = createCommandHandler<WealldoStores, 'wealldo-project', 'reset-scores'>(
	'reset-scores',
	async ({ validateCommand, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutResetScores, { resetBy: userPlayerId as string });
	}
);
