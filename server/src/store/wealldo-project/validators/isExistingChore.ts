import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validates that a chore definition with the provided id exists.
 *
 * @throws {CommandValidationError} - If the chore does not exist.
 */
export const isExistingChore = (choreId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (!stateDraft.choreDefinitions[choreId]) {
			throw new CommandValidationError(`Chore "${choreId}" does not exist`);
		}
	});
