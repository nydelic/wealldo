import { createCommandHandler } from '@nufs/server';
import { mutRemoveChore } from '../mutators/mutRemoveChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const deleteChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-chore'>(
	'delete-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExistingChore(commandData.choreId));
		mut(mutRemoveChore, { choreId: commandData.choreId });

	}
);
