import type { ChoreDefinition } from '../types/chore-definition';
import type { Recurrence } from '../types/recurrence';
import {
	addDaysInTimeZone,
	calendarDaysBetween,
	dateToStartOfDayMs,
	getTimeZoneParts,
	normalizeTimeZone
} from '../../../utils/timezone';

/**
 * Compute the next due date (epoch ms) for a chore.
 *
 * For scheduled chores, this simply returns `anchorDate`, which is advanced
 * automatically upon completion.
 * For non-recurring (`none`) chores: returns `anchorDate` if never completed,
 * otherwise `null` (a one-off chore is "done" once completed).
 */
export function getNextDueDate(chore: ChoreDefinition): number | null {
	if (chore.kind === 'continuous') {
		return null;
	}

	const { recurrence, anchorDate, lastCompletedAt } = chore;

	if (recurrence.kind === 'none') {
		return lastCompletedAt === null ? anchorDate : null;
	}

	return anchorDate;
}

/**
 * Calculates the next occurrence of a recurrence strictly after `referenceTime`,
 * anchored to midnight in `timeZone` (defaults to UTC).
 */
export function advanceToNextOccurrence(
	anchorDate: number,
	recurrence: Recurrence,
	referenceTime: number,
	timeZone?: string
): number {
	const tz = normalizeTimeZone(timeZone);

	if (recurrence.kind === 'none') {
		return anchorDate;
	}

	if (recurrence.kind === 'daily') {
		const stepDays = Math.max(1, recurrence.interval);
		return advanceByCalendarDays(anchorDate, referenceTime, stepDays, tz);
	}

	if (recurrence.kind === 'weekly') {
		const stepDays = Math.max(1, recurrence.interval) * 7;
		// Without specific weekdays, behave like a simple weekly cadence.
		if (!recurrence.weekdays || recurrence.weekdays.length === 0) {
			return advanceByCalendarDays(anchorDate, referenceTime, stepDays, tz);
		}
		// With weekdays, find the next matching weekday strictly after reference.
		const sorted = [...new Set(recurrence.weekdays)].sort((a: number, b: number) => a - b);
		for (let dayOffset = 1; dayOffset <= 7; dayOffset++) {
			const candidate = addDaysInTimeZone(referenceTime, dayOffset, tz);
			if (sorted.includes(getTimeZoneParts(candidate, tz).weekday)) {
				return candidate;
			}
		}
		return addDaysInTimeZone(referenceTime, 1, tz);
	}

	if (recurrence.kind === 'monthly') {
		const intervalMonths = Math.max(1, recurrence.interval);
		const anchorParts = getTimeZoneParts(anchorDate, tz);
		const targetDayOfMonth = recurrence.dayOfMonth ?? anchorParts.day;

		let monthOffset = 0;
		for (let guard = 0; guard < 1000; guard++) {
			const totalMonths = anchorParts.year * 12 + (anchorParts.month - 1) + monthOffset;
			const targetYear = Math.floor(totalMonths / 12);
			const targetMonth = (totalMonths % 12) + 1;
			const daysInMonth = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
			const clampedDay = Math.min(targetDayOfMonth, daysInMonth);
			const candidate = dateToStartOfDayMs(targetYear, targetMonth, clampedDay, tz);
			if (candidate > referenceTime) {
				return candidate;
			}
			monthOffset += intervalMonths;
		}
		return anchorDate;
	}

	return anchorDate;
}

/** Advance `anchor` by whole `stepDays` increments in `tz` until strictly past `reference`. */
function advanceByCalendarDays(
	anchor: number,
	reference: number,
	stepDays: number,
	timeZone: string
): number {
	if (anchor > reference) {
		return anchor;
	}
	const diffDays = Math.max(0, calendarDaysBetween(anchor, reference, timeZone));
	let steps = Math.floor(diffDays / stepDays) + 1;
	let candidate = addDaysInTimeZone(anchor, steps * stepDays, timeZone);
	while (candidate <= reference) {
		steps += 1;
		candidate = addDaysInTimeZone(anchor, steps * stepDays, timeZone);
	}
	return candidate;
}
