import { getOverdueChores, startOfDay } from './getChoreSchedule';
import type { StoreState } from '../types/store-state';

/** Number of calendar days past due ignored before counting overdue days. */
export const OVERDUE_GRACE_DAYS = 1;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Per-player overdue timeliness stats for the current score cycle. */
export interface PlayerOverdueStats {
	/** Mean overdue days across tracked scheduled chores and live overdue chores, or `null` if none. */
	meanOverdueDays: number | null;
	/** Sum of counted overdue days (completed past grace + live open overdue past grace). */
	totalOverdueDays: number;
	/** Total tracked chores in the mean denominator (tracked completions + live open overdue past grace). */
	totalChores: number;
	/** Number of chores past grace (late completions + live open overdue past grace). */
	lateCount: number;
	/** Number of currently open scheduled chores assigned to the player that are past grace. */
	openOverdueCount: number;
}

/**
 * Calendar days past due (no grace applied — used for live board badges).
 */
export function getRawDaysPastDue(dueAt: number, referenceMs: number): number {
	const diffDays = Math.round((startOfDay(referenceMs) - startOfDay(dueAt)) / DAY_MS);
	return Math.max(0, diffDays);
}

/**
 * Overdue days counted toward stats:
 * - `<= graceDays` past due: ignored (`0`)
 * - `> graceDays` past due: full calendar days late (`2`, `3`, `4`, ...)
 */
export function getOverdueDays(
	dueAt: number,
	referenceMs: number,
	graceDays: number = OVERDUE_GRACE_DAYS
): number {
	const rawDays = getRawDaysPastDue(dueAt, referenceMs);
	return rawDays <= graceDays ? 0 : rawDays;
}

/**
 * Compute mean overdue days and counts per player for the current score cycle
 * (completions after the most recent `'scores-reset'` event plus live currently-overdue chores).
 */
export function getPlayerOverdueStats(
	storeState: StoreState,
	now: number,
	graceDays: number = OVERDUE_GRACE_DAYS
): Record<string, PlayerOverdueStats> {
	const result: Record<string, PlayerOverdueStats> = {};
	for (const playerId of Object.keys(storeState.player)) {
		result[playerId] = {
			meanOverdueDays: null,
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0,
			openOverdueCount: 0
		};
	}

	let lastResetIdx = -1;
	for (let i = storeState.history.length - 1; i >= 0; i--) {
		if (storeState.history[i].kind === 'scores-reset') {
			lastResetIdx = i;
			break;
		}
	}

	const cycleEvents =
		lastResetIdx >= 0 ? storeState.history.slice(lastResetIdx + 1) : storeState.history;

	for (const event of cycleEvents) {
		if (event.kind !== 'completion') continue;
		if (event.dueAt === null || event.assigneeId === null) continue;

		const stats = result[event.assigneeId];
		if (!stats) continue;

		const overdueDays = getOverdueDays(event.dueAt, event.completedAt, graceDays);

		if (event.playerId === event.assigneeId) {
			stats.totalChores += 1;
			stats.totalOverdueDays += overdueDays;
			if (overdueDays > 0) {
				stats.lateCount += 1;
			}
		} else if (overdueDays > 0) {
			stats.totalChores += 1;
			stats.totalOverdueDays += overdueDays;
			stats.lateCount += 1;
		}
	}

	for (const { chore, dueAt } of getOverdueChores(storeState, now)) {
		if (chore.kind !== 'scheduled' || dueAt === null) continue;
		const overdueDays = getOverdueDays(dueAt, now, graceDays);
		if (overdueDays <= 0) continue;

		const stats = result[chore.assignee];
		if (!stats) continue;

		stats.totalChores += 1;
		stats.totalOverdueDays += overdueDays;
		stats.lateCount += 1;
		stats.openOverdueCount += 1;
	}

	for (const stats of Object.values(result)) {
		stats.meanOverdueDays =
			stats.totalChores > 0 ? stats.totalOverdueDays / stats.totalChores : null;
	}

	return result;
}
