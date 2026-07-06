import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Validates that a chore list with the provided id exists.
 *
 * @throws {CommandValidationError} - If the list does not exist.
 */
export const isExistingChoreList = (listId: string) =>
	createCommandValidator<NydelicStores, 'nydelic-chores'>(({ stateDraft }) => {
		if (!stateDraft.choreLists[listId]) {
			throw new CommandValidationError(`Chore list "${listId}" does not exist`);
		}
	});
