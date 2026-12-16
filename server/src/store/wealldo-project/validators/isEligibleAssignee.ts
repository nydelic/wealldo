import { createCommandValidator, CommandValidationError } from '@nufs/server';
import { getEligiblePlayerIds } from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validate that a manual reassignment target is allowed by the chore's
 * assignee pool when the chore is restricted to a subgroup.
 */
export const isEligibleAssignee = (choreId: string, assigneeId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		const chore = stateDraft.choreDefinitions[choreId];
		if (
			chore &&
			chore.kind === 'scheduled' &&
			chore.schedulingStrategy !== 'fixed' &&
			chore.assigneePool &&
			chore.assigneePool.length > 0
		) {
			const eligible = getEligiblePlayerIds(stateDraft, chore.assigneePool);
			if (!eligible.includes(assigneeId)) {
				throw new CommandValidationError("Selected player is not in this chore's assignee pool.");
			}
		}
	});
