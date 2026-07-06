import { createCommandHandler } from '@nufs/server';
import { mutRemoveChoreList } from '../mutators/mutRemoveChoreList';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const deleteChoreList = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
	'delete-chore-list'
>('delete-chore-list', async ({ validateCommand, commandData, mut }) => {
	validateCommand(isExistingChoreList(commandData.listId));
	mut(mutRemoveChoreList, { listId: commandData.listId });
});
