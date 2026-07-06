import { createCommandHandler } from '@nufs/server';
import { mutRemoveChoreList } from '../mutators/mutRemoveChoreList';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';

export const deleteChoreList = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
	'delete-chore-list'
>('delete-chore-list', async ({ validateCommand, commandData, mut, meta }) => {
	validateCommand(isPlayerJoined(meta.playerId));
	validateCommand(isExistingChoreList(commandData.listId));
	mut(mutRemoveChoreList, { listId: commandData.listId });
});
