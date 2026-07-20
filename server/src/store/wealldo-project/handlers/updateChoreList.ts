import { createCommandHandler } from '@nufs/server';
import { mutUpdateChoreList } from '../mutators/mutUpdateChoreList';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const updateChoreList = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'update-chore-list'
>('update-chore-list', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChoreList(commandData.listId));
	mut(mutUpdateChoreList, { listId: commandData.listId, patch: commandData.patch });
});
