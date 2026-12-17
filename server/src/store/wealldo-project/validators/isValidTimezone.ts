import { CommandValidationError, createCommandValidator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isValidTimeZone } from '$shared/utils/timezone';

/**
 * Validates that the provided timezone string is a supported IANA timezone identifier.
 *
 * @throws {CommandValidationError} - If the timezone is invalid.
 */
export const isValidTimezone = (timezone: unknown) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(() => {
		if (typeof timezone !== 'string' || !isValidTimeZone(timezone)) {
			throw new CommandValidationError('Invalid timezone');
		}
	});
