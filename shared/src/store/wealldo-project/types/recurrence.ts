/**
 * How often a chore repeats.
 *
 * - `none`: a one-off chore that does not repeat.
 * - `daily`: repeats every `interval` days.
 * - `weekly`: repeats every `interval` weeks, optionally restricted to
 *   specific `weekdays` (0 = Sunday ... 6 = Saturday).
 * - `monthly`: repeats every `interval` months, optionally anchored to a
 *   specific `dayOfMonth` (1-31).
 */
export type Recurrence =
	| { kind: 'none' }
	| { kind: 'daily'; interval: number }
	| { kind: 'weekly'; interval: number; weekdays?: number[] }
	| { kind: 'monthly'; interval: number; dayOfMonth?: number }
	| { kind: 'continuous' };

/** The discriminant values a {@link Recurrence} can take. */
export type RecurrenceKind = Recurrence['kind'];
