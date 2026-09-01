import { createCommandHandler } from '@nufs/server';
import { mutUpdatePlayerStats } from '../mutators/mutUpdatePlayerStats';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const updatePlayerStats = createCommandHandler<WealldoStores, 'wealldo-project', 'update-player-stats'>(
	'update-player-stats',
	async ({ commandData, validateCommand, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutUpdatePlayerStats, { ...commandData, actorId: userPlayerId as string });
	}
);
