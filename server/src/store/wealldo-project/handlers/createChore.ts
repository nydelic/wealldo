import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { ChoreDefinition } from '$shared/store/wealldo-project/types/chore-definition';
import { mutAddChore } from '../mutators/mutAddChore';
import { isExistingChoreList } from '../validators/isExistingChoreList';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isValidPoints } from '../validators/isValidPoints';
import { isValidRecurrence } from '../validators/isValidRecurrence';
import { isValidAssigneePool } from '../validators/isValidAssigneePool';
import { normalizeAssigneePool } from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const createChore = createCommandHandler<WealldoStores, 'wealldo-project', 'create-chore'>(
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

		let initialAssignee: string | undefined;
		let normalizedPool: string[] | null = null;
		if (commandData.kind === 'scheduled') {
			if (commandData.schedulingStrategy === 'fixed') {
				initialAssignee = commandData.assignee;
				validateCommand(isPlayerJoined(initialAssignee));
			} else {
				validateCommand(isValidAssigneePool(commandData.assigneePool));
				normalizedPool = normalizeAssigneePool(state.current, commandData.assigneePool);
				initialAssignee = getNextAssigneeForChore(
					state.current,
					undefined,
					commandData.schedulingStrategy,
					normalizedPool
				).playerId;
			}
		}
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
				recurrence: commandData.recurrence,
				anchorDate: commandData.anchorDate ?? Date.now(),
				lastCompletedAt: null,
				createdBy: userPlayerId as string,
				assignee: initialAssignee!,
				checklist: commandData.checklist ?? null,
				schedulingStrategy: commandData.schedulingStrategy,
				assigneePool: normalizedPool,
				completionsByAssignee: {}
			};
		}

		mut(mutAddChore, { chore });

		return {
			choreId: chore.id
		};
	}
);
