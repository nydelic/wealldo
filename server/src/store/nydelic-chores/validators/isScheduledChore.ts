import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Validates that a chore is a scheduled chore.
 *
 * @throws {CommandValidationError} - If the chore is not scheduled.
 */
export const isScheduledChore = (choreId: string) =>
	createCommandValidator<NydelicStores, 'nydelic-chores'>(({ stateDraft }) => {
		const chore = stateDraft.choreDefinitions[choreId];
		if (chore && chore.kind !== 'scheduled') {
			throw new CommandValidationError(`Chore "${choreId}" is not a scheduled chore`);
		}
	});
