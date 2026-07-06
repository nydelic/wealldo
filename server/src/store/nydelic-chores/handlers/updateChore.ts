import { createCommandHandler } from '@nufs/server';
import { mutUpdateChore } from '../mutators/mutUpdateChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';

export const updateChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-chore'>(
	'update-chore',
	async ({ validateCommand, commandData, mut, meta }) => {
		validateCommand(isPlayerJoined(meta.playerId));
		validateCommand(isExistingChore(commandData.choreId));

		if (commandData.patch.points !== undefined) {
			validateCommand(isValidPoints(commandData.patch.points));
		}
		if (commandData.patch.recurrence !== undefined) {
			validateCommand(isValidRecurrence(commandData.patch.recurrence));
		}
		if (commandData.patch.listId) {
			validateCommand(isExistingChoreList(commandData.patch.listId));
		}

		mut(mutUpdateChore, { choreId: commandData.choreId, patch: commandData.patch });
	}
);
