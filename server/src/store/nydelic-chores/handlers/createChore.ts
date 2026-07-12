import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
import { mutAddChore } from '../mutators/mutAddChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import { getNextAssigneeForChore } from '$shared/store/nydelic-chores/aggregators/getNextAssigneeForChore';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

export const createChore = createCommandHandler<NydelicStores, 'nydelic-chores', 'create-chore'>(
	'create-chore',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isValidPoints(commandData.points));
		if (commandData.kind !== 'continuous') {
			validateCommand(isValidRecurrence(commandData.recurrence!));
		}
		
		if (commandData.listId) {
			validateCommand(isExistingChoreList(commandData.listId));
		}

		const nextAssignee = getNextAssigneeForChore(state.current);
		let chore: ChoreDefinition;
		if (commandData.kind === 'continuous') {
			chore = {
				id: uuid(),
				kind: 'continuous',
				listId: commandData.listId ?? null,
				name: commandData.name,
				description: commandData.description,
				points: commandData.points,
				lastCompletedAt: null,
				createdBy: userPlayerId as string,
				checklist: commandData.checklist ?? null,
				completionsByAssignee: {}
			};
		} else {
			chore = {
				id: uuid(),
				kind: 'scheduled',
				listId: commandData.listId ?? null,
				name: commandData.name,
				description: commandData.description,
				points: commandData.points,
				recurrence: commandData.recurrence!,
				anchorDate: commandData.anchorDate ?? Date.now(),
				lastCompletedAt: null,
				createdBy: userPlayerId as string,
				assignee: nextAssignee.playerId,
				checklist: commandData.checklist ?? null,
				overriddenNextDueDate: null,
				completionsByAssignee: {}
			};
		}

		mut(mutAddChore, { chore });

		return {
			choreId: chore.id
		};
	}
);
