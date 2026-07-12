import { createCommandHandler } from '@nufs/server';
import { mutReassignChore } from '../mutators/mutReassignChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isScheduledChore } from '../validators/isScheduledChore';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const reassignChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'reassign-chore'>(
	'reassign-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExistingChore(commandData.choreId));
		validateCommand(isScheduledChore(commandData.choreId));
		validateCommand(isPlayerJoined(commandData.assigneeId));

		mut(mutReassignChore, { choreId: commandData.choreId, assigneeId: commandData.assigneeId });
	}
);
