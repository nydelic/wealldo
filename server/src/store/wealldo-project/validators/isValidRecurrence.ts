import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { Recurrence } from '$shared/store/wealldo-project/types/recurrence';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Validates a recurrence rule: known kind, positive interval, and sane
 * weekday / day-of-month bounds.
 *
 * @throws {CommandValidationError} - If the recurrence is malformed.
 */
export const isValidRecurrence = (recurrence: Recurrence) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(() => {
		if (recurrence.kind === 'none' || recurrence.kind === 'continuous') {
			return;
		}

		if (!Number.isInteger(recurrence.interval) || recurrence.interval < 1) {
			throw new CommandValidationError('Recurrence interval must be a positive integer');
		}

		if (recurrence.kind === 'weekly' && recurrence.weekdays) {
			const allValid = recurrence.weekdays.every(
				(day) => Number.isInteger(day) && day >= 0 && day <= 6
			);
			if (!allValid) {
				throw new CommandValidationError('Weekdays must be integers between 0 (Sun) and 6 (Sat)');
			}
		}

		if (recurrence.kind === 'monthly' && recurrence.dayOfMonth !== undefined) {
			if (
				!Number.isInteger(recurrence.dayOfMonth) ||
				recurrence.dayOfMonth < 1 ||
				recurrence.dayOfMonth > 31
			) {
				throw new CommandValidationError('Day of month must be an integer between 1 and 31');
			}
		}
	});
