import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Validates that a points value is a non-negative integer.
 *
 * @throws {CommandValidationError} - If points are invalid.
 */
export const isValidPoints = (points: number) =>
	createCommandValidator<NydelicStores, 'nydelic-chores'>(() => {
		if (!Number.isInteger(points) || points < 0) {
			throw new CommandValidationError('Points must be a non-negative integer');
		}
	});
