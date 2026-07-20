import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validates that a chore list with the provided id exists.
 *
 * @throws {CommandValidationError} - If the list does not exist.
 */
export const isExistingChoreList = (listId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (!stateDraft.choreLists[listId]) {
			throw new CommandValidationError(`Chore list "${listId}" does not exist`);
		}
	});
