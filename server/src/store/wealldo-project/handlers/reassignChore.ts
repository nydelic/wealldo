import { createCommandHandler } from '@nufs/server';
import { mutReassignChore } from '../mutators/mutReassignChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isScheduledChore } from '../validators/isScheduledChore';
import { isEligibleAssignee } from '../validators/isEligibleAssignee';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const reassignChore = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'reassign-chore'
>('reassign-chore', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChore(commandData.choreId));
	validateCommand(isScheduledChore(commandData.choreId));
	validateCommand(isPlayerJoined(commandData.assigneeId));
	validateCommand(isEligibleAssignee(commandData.choreId, commandData.assigneeId));

	mut(mutReassignChore, { choreId: commandData.choreId, assigneeId: commandData.assigneeId });
});
