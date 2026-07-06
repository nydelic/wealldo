import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
import { mutAddChore } from '../mutators/mutAddChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import { getLowestRankingPlayer } from '$shared/store/nydelic-chores/aggregators/getLowestRankingPlayer';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { syncChoreReminders } from '../sideEffects/syncChoreReminders';

export const createChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'create-chore'>(
	'create-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isValidPoints(commandData.points));
		validateCommand(isValidRecurrence(commandData.recurrence));
		if (commandData.listId) {
			validateCommand(isExistingChoreList(commandData.listId));
		}

		const lowestRankingPlayer = getLowestRankingPlayer(state.current);

		const chore: ChoreDefinition = {
			id: uuid(),
			listId: commandData.listId ?? null,
			name: commandData.name,
			description: commandData.description,
			points: commandData.points,
			recurrence: commandData.recurrence,
			anchorDate: commandData.anchorDate ?? Date.now(),
			lastCompletedAt: null,
			createdBy: userPlayerId as string,
			assignee: lowestRankingPlayer.playerId,
			checklist: commandData.checklist ?? null
		};

		mut(mutAddChore, { chore });

		try {
			await syncChoreReminders(meta.storeId, chore.id, state.current);
		} catch (error) {
			console.error('Failed to sync chore reminders after create:', error);
		}
	}
);
