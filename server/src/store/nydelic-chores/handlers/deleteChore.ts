import { createCommandHandler } from '@nufs/server';
import { mutRemoveChore } from '../mutators/mutRemoveChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { deleteChoreReminders } from '../sideEffects/syncChoreReminders';

export const deleteChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-chore'>(
	'delete-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExistingChore(commandData.choreId));
		mut(mutRemoveChore, { choreId: commandData.choreId });

		try {
			await deleteChoreReminders(meta.storeId, commandData.choreId);
		} catch (error) {
			console.error('Failed to clear chore reminders after delete:', error);
		}
	}
);
