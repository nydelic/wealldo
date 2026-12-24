import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validate that an optional chore `assigneePool` is either null/undefined
 * (meaning everyone) or a non-empty list of currently joined `playerId`s.
 */
export const isValidAssigneePool = (assigneePool: string[] | null | undefined) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (assigneePool === undefined || assigneePool === null) {
			return;
		}
		if (!Array.isArray(assigneePool) || assigneePool.length === 0) {
			throw new CommandValidationError(
				'Assignee pool must contain at least one member or be set to everyone.'
			);
		}
		for (const playerId of assigneePool) {
			if (
				typeof playerId !== 'string' ||
				!playerId ||
				!Object.hasOwn(stateDraft.player, playerId)
			) {
				throw new CommandValidationError(`Player "${playerId}" is not a member of this project.`);
			}
		}
	});
