import type { ChoreDefinition } from '../types/chore-definition';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Compute the next due date (epoch ms) for a chore.
 *
 * The calculation starts from the later of the chore's `anchorDate` and its
 * `lastCompletedAt` (if it has ever been completed), then advances by the
 * recurrence rule until the result is strictly after that reference point.
 *
 * For non-recurring (`none`) chores: returns `anchorDate` if never completed,
 * otherwise `null` (a one-off chore is "done" once completed).
 */
export function getNextDueDate(chore: ChoreDefinition): number | null {
	if (chore.kind === 'continuous') {
		return null;
	}

	const { recurrence, anchorDate, lastCompletedAt, overriddenNextDueDate } = chore;

	if (overriddenNextDueDate !== null && overriddenNextDueDate !== undefined) {
		return overriddenNextDueDate;
	}

	if (recurrence.kind === 'none') {
		return lastCompletedAt === null ? anchorDate : null;
	}

	// Reference point we must advance strictly past.
	const reference = lastCompletedAt ?? anchorDate - 1;

	if (recurrence.kind === 'daily') {
		const stepMs = Math.max(1, recurrence.interval) * DAY_MS;
		return advanceBy(anchorDate, reference, stepMs);
	}

	if (recurrence.kind === 'weekly') {
		const stepMs = Math.max(1, recurrence.interval) * 7 * DAY_MS;
		// Without specific weekdays, behave like a simple weekly cadence.
		if (!recurrence.weekdays || recurrence.weekdays.length === 0) {
			return advanceBy(anchorDate, reference, stepMs);
		}
		// With weekdays, find the next matching weekday strictly after reference.
		const sorted = [...new Set(recurrence.weekdays)].sort((a: number, b: number) => a - b);
		for (let dayOffset = 1; dayOffset <= 7; dayOffset++) {
			const candidate = startOfDay(reference) + dayOffset * DAY_MS;
			if (sorted.includes(new Date(candidate).getDay())) {
				return candidate;
			}
		}
		return startOfDay(reference) + DAY_MS;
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
		while (next.getTime() <= reference && guard < 1000) {
			next = new Date(next);
			next.setMonth(next.getMonth() + intervalMonths);
			guard++;
		}
		return next.getTime();
	}

	return null;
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
