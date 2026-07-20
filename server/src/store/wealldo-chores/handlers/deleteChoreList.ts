import { createCommandHandler } from '@nufs/server';
import { mutRemoveChoreList } from '../mutators/mutRemoveChoreList';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import getPlayerIdFromUser from '$shared/store/wealldo-chores/aggregators/getPlayerIdFromUser';

export const deleteChoreList = createCommandHandler<
	WealldoStores,
	'wealldo-chores',
	'delete-chore-list'
>('delete-chore-list', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChoreList(commandData.listId));
	mut(mutRemoveChoreList, { listId: commandData.listId });
});
