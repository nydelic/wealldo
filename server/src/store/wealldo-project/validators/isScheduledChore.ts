import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validates that a chore is a scheduled chore.
 *
 * @throws {CommandValidationError} - If the chore is not scheduled.
 */
export const isScheduledChore = (choreId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		const chore = stateDraft.choreDefinitions[choreId];
		if (chore && chore.kind !== 'scheduled') {
			throw new CommandValidationError(`Chore "${choreId}" is not a scheduled chore`);
		}
	});
