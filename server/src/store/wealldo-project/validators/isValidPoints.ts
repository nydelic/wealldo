import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validates that a points value is a non-negative integer.
 *
 * @throws {CommandValidationError} - If points are invalid.
 */
export const isValidPoints = (points: number) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(() => {
		if (!Number.isInteger(points) || points < 0) {
			throw new CommandValidationError('Points must be a non-negative integer');
		}
	});
