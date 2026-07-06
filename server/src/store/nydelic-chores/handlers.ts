import type { CommandHandlerMap } from '@nufs/server';
import { createChore } from './handlers/createChore';
import { updateChore } from './handlers/updateChore';
import { deleteChore } from './handlers/deleteChore';
import { completeChore } from './handlers/completeChore';
import { createChoreList } from './handlers/createChoreList';
import { updateChoreList } from './handlers/updateChoreList';
import { deleteChoreList } from './handlers/deleteChoreList';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const handlers: CommandHandlerMap<NydelicStores, 'nydelic-chores'> = {
	'create-chore': createChore,
	'update-chore': updateChore,
	'delete-chore': deleteChore,
	'complete-chore': completeChore,
	'create-chore-list': createChoreList,
	'update-chore-list': updateChoreList,
	'delete-chore-list': deleteChoreList
};
