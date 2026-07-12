import { createCommandHandler } from '@nufs/server';
import { mutRescheduleChore } from '../mutators/mutRescheduleChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isScheduledChore } from '../validators/isScheduledChore';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const rescheduleChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'reschedule-chore'>(
	'reschedule-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExistingChore(commandData.choreId));
		validateCommand(isScheduledChore(commandData.choreId));

		mut(mutRescheduleChore, { choreId: commandData.choreId, nextDueDate: commandData.nextDueDate });
	}
);
