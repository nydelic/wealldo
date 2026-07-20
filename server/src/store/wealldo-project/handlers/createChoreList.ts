import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { ChoreList } from '$shared/store/wealldo-project/types/chore-list';
import { mutAddChoreList } from '../mutators/mutAddChoreList';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const createChoreList = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'create-chore-list'
>('create-chore-list', async ({ commandData, mut, meta, validateCommand, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	const list: ChoreList = {
		id: uuid(),
		name: commandData.name,
		description: commandData.description
	};

	mut(mutAddChoreList, { list });
});
