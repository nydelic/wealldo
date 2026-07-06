import { createCommandHandler } from '@nufs/server';
import { mutRemoveChore } from '../mutators/mutRemoveChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const deleteChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-chore'>(
	'delete-chore',
	async ({ validateCommand, commandData, mut, meta }) => {
		validateCommand(isPlayerJoined(meta.playerId));
		validateCommand(isExistingChore(commandData.choreId));
		mut(mutRemoveChore, { choreId: commandData.choreId });
	}
);
