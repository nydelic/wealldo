import { createCommandHandler } from '@nufs/server';
import { mutUpdateChore } from '../mutators/mutUpdateChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const updateChore = createCommandHandler<WealldoStores, 'wealldo-project', 'update-chore'>(
	'update-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExistingChore(commandData.choreId));

		if (commandData.patch.points !== undefined) {
			validateCommand(isValidPoints(commandData.patch.points));
		}
		if ('recurrence' in commandData.patch && commandData.patch.recurrence !== undefined) {
			validateCommand(isValidRecurrence(commandData.patch.recurrence));
		}
		if (commandData.patch.listId) {
			validateCommand(isExistingChoreList(commandData.patch.listId));
		}

		mut(mutUpdateChore, { choreId: commandData.choreId, patch: commandData.patch });
	}
);
