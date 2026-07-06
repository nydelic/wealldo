import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Validates that a chore definition with the provided id exists.
 *
 * @throws {CommandValidationError} - If the chore does not exist.
 */
export const isExistingChore = (choreId: string) =>
	createCommandValidator<NydelicStores, 'nydelic-chores'>(({ stateDraft }) => {
		if (!stateDraft.choreDefinitions[choreId]) {
			throw new CommandValidationError(`Chore "${choreId}" does not exist`);
		}
	});
