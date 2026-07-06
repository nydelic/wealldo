import { createCommandHandler } from '@nufs/server';
import { mutUpdateChore } from '../mutators/mutUpdateChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { syncChoreReminders } from '../sideEffects/syncChoreReminders';

export const updateChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-chore'>(
	'update-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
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

		try {
			await syncChoreReminders(meta.storeId, commandData.choreId, state.current);
		} catch (error) {
			console.error('Failed to sync chore reminders after update:', error);
		}
	}
);
