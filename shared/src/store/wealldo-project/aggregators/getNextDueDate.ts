import type { ChoreDefinition, ScheduledChore } from '../types/chore-definition';
import type { Recurrence } from '../types/recurrence';

const DAY_MS = 24 * 60 * 60 * 1000;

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
 * Calculates the next occurrence of a recurrence strictly after `referenceTime`.
 */
export function advanceToNextOccurrence(
	anchorDate: number,
	recurrence: Recurrence,
	referenceTime: number
): number {
	if (recurrence.kind === 'none') {
		return anchorDate;
	}

	if (recurrence.kind === 'daily') {
		const stepMs = Math.max(1, recurrence.interval) * DAY_MS;
		return advanceBy(anchorDate, referenceTime, stepMs);
	}

	if (recurrence.kind === 'weekly') {
		const stepMs = Math.max(1, recurrence.interval) * 7 * DAY_MS;
		// Without specific weekdays, behave like a simple weekly cadence.
		if (!recurrence.weekdays || recurrence.weekdays.length === 0) {
			return advanceBy(anchorDate, referenceTime, stepMs);
		}
		// With weekdays, find the next matching weekday strictly after reference.
		const sorted = [...new Set(recurrence.weekdays)].sort((a: number, b: number) => a - b);
		for (let dayOffset = 1; dayOffset <= 7; dayOffset++) {
			const candidate = startOfDay(referenceTime) + dayOffset * DAY_MS;
			if (sorted.includes(new Date(candidate).getDay())) {
				return candidate;
			}
		}
		return startOfDay(referenceTime) + DAY_MS;
	}

	if (recurrence.kind === 'monthly') {
		// monthly
		const intervalMonths = Math.max(1, recurrence.interval);
		let next = new Date(anchorDate);
		if (recurrence.dayOfMonth !== undefined) {
			next.setDate(recurrence.dayOfMonth);
		}
		// Advance month-by-month until strictly after the reference point.
		let guard = 0;
		while (next.getTime() <= referenceTime && guard < 1000) {
			next = new Date(next);
			next.setMonth(next.getMonth() + intervalMonths);
			guard++;
		}
		return next.getTime();
	}

	return anchorDate;
}

/** Advance `anchor` by whole `stepMs` increments until strictly past `reference`. */
function advanceBy(anchor: number, reference: number, stepMs: number): number {
	if (anchor > reference) {
		return anchor;
	}
	const steps = Math.floor((reference - anchor) / stepMs) + 1;
	return anchor + steps * stepMs;
}

/** Truncate an epoch ms timestamp to the start of its local day. */
function startOfDay(epochMs: number): number {
	const d = new Date(epochMs);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
