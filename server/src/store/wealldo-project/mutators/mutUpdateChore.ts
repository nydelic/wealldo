import { createMutator } from '@nufs/server';
import {
	getEligiblePlayerIds,
	normalizeAssigneePool
} from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { ScheduledChore } from '$shared/store/wealldo-project/types/chore-definition';
import type { StoreCommandMap } from '$shared/store/wealldo-project/types/store-command-map';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutUpdateChoreArgs {
	choreId: string;
	/** Partial set of editable fields to apply. */
	patch: StoreCommandMap['update-chore']['data']['patch'];
}

/**
 * Apply a partial update to an existing chore definition.
 */
export const mutUpdateChore = createMutator<WealldoStores, 'wealldo-project', MutUpdateChoreArgs>(
	({ stateDraft }, { choreId, patch }) => {
		const existing = stateDraft.choreDefinitions[choreId];
		if (!existing) {
			throw new Error(`Cannot update missing chore ${choreId}`);
		}

		const baseFields = {
			id: existing.id,
			listId: patch.listId !== undefined ? patch.listId : existing.listId,
			name: patch.name !== undefined ? patch.name : existing.name,
			description: patch.description !== undefined ? patch.description : existing.description,
			checklist: patch.checklist !== undefined ? patch.checklist : existing.checklist,
			points: patch.points !== undefined ? patch.points : existing.points,
			lastCompletedAt: existing.lastCompletedAt,
			createdBy: existing.createdBy,
			completionsByAssignee: existing.completionsByAssignee
		};

		if (patch.kind === 'continuous') {
			stateDraft.choreDefinitions[choreId] = {
				...baseFields,
				kind: 'continuous'
			};
			return;
		}

		const recurrence =
			patch.recurrence ??
			(existing.kind === 'scheduled' ? existing.recurrence : { kind: 'weekly', interval: 1 });
		const anchorDate =
			patch.anchorDate ?? (existing.kind === 'scheduled' ? existing.anchorDate : Date.now());

		const previousPool =
			existing.kind === 'scheduled'
				? normalizeAssigneePool(stateDraft, existing.assigneePool)
				: null;

		let assigneePool: string[] | null;
		let assignee: string;

		if (patch.schedulingStrategy === 'fixed') {
			assigneePool = null;
			assignee =
				patch.assignee !== undefined
					? patch.assignee
					: existing.kind === 'scheduled'
						? existing.assignee
						: '';
		} else {
			if (patch.assigneePool !== undefined) {
				assigneePool = normalizeAssigneePool(stateDraft, patch.assigneePool);
			} else if (existing.kind === 'scheduled') {
				assigneePool = normalizeAssigneePool(stateDraft, existing.assigneePool);
			} else {
				assigneePool = null;
			}

			assignee = existing.kind === 'scheduled' ? existing.assignee : '';
		}

		const updated: ScheduledChore = {
			...baseFields,
			kind: 'scheduled',
			recurrence,
			anchorDate,
			schedulingStrategy: patch.schedulingStrategy,
			assignee,
			assigneePool
		};

		stateDraft.choreDefinitions[choreId] = updated;

		const draftChore = stateDraft.choreDefinitions[choreId];
		if (draftChore.kind === 'scheduled' && Object.keys(stateDraft.player).length > 0) {
			if (draftChore.schedulingStrategy === 'fixed') {
				if (!draftChore.assignee || !Object.hasOwn(stateDraft.player, draftChore.assignee)) {
					draftChore.assignee = getNextAssigneeForChore(stateDraft, choreId).playerId;
				}
			} else {
				const poolChanged =
					previousPool?.length !== draftChore.assigneePool?.length ||
					Boolean(previousPool?.some((id, idx) => id !== draftChore.assigneePool?.[idx]));
				const eligible = getEligiblePlayerIds(stateDraft, draftChore.assigneePool);
				if (
					!draftChore.assignee ||
					!Object.hasOwn(stateDraft.player, draftChore.assignee) ||
					(poolChanged && !eligible.includes(draftChore.assignee))
				) {
					draftChore.assignee = getNextAssigneeForChore(stateDraft, choreId).playerId;
				}
			}
		}
	}
);
