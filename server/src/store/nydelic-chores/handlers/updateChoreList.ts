import { createCommandHandler } from '@nufs/server';
import { mutUpdateChoreList } from '../mutators/mutUpdateChoreList';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const updateChoreList = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
	'update-chore-list'
>('update-chore-list', async ({ validateCommand, commandData, mut }) => {
	validateCommand(isExistingChoreList(commandData.listId));
	mut(mutUpdateChoreList, { listId: commandData.listId, patch: commandData.patch });
});
