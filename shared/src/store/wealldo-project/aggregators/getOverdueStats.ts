import { getOverdueChores } from './getChoreSchedule';
import type { StoreState } from '../types/store-state';
import { calendarDaysBetween, normalizeTimeZone } from '../../../utils/timezone';

/** Per-player overdue timeliness stats for the current cycle. */
export interface PlayerOverdueStats {
	/** Mean overdue days across completed scheduled chores and live overdue chores, or `null` if none. */
	meanOverdueDays: number | null;
	/** Sum of overdue days (persisted completed overdue days + live open overdue days). */
	totalOverdueDays: number;
	/** Total tracked chores in the mean denominator (completed scheduled chores + live open overdue chores). */
	totalChores: number;
	/** Number of currently open scheduled chores assigned to the player that are overdue. */
	openOverdueCount: number;
	/** Persisted completed overdue days (used for manual stat editing). */
	completedOverdueDays: number;
	/** Persisted completed scheduled chore count (used for manual stat editing). */
	completedChores: number;
}

/**
 * Calendar days past due in `timeZone` (zero grace period).
 */
export function getOverdueDays(dueAt: number, referenceMs: number, timeZone?: string): number {
	const diffDays = calendarDaysBetween(dueAt, referenceMs, normalizeTimeZone(timeZone));
	return Math.max(0, diffDays);
}

/**
 * Compute mean overdue days and counts per player by combining persisted
 * `player.overdueStats` counters with live currently-overdue scheduled chores.
 */
export function getPlayerOverdueStats(
	storeState: StoreState,
	now: number
): Record<string, PlayerOverdueStats> {
	const tz = normalizeTimeZone(storeState.timezone);
	const result: Record<string, PlayerOverdueStats> = {};

	for (const [playerId, player] of Object.entries(storeState.player)) {
		const completedChores = Math.max(0, Math.round(player.overdueStats.completedChores));
		const completedOverdueDays =
			completedChores === 0 ? 0 : Math.max(0, Math.round(player.overdueStats.totalOverdueDays));

		result[playerId] = {
			meanOverdueDays: null,
			totalOverdueDays: completedOverdueDays,
			totalChores: completedChores,
			openOverdueCount: 0,
			completedOverdueDays,
			completedChores
		};
	}

	for (const { chore, dueAt } of getOverdueChores(storeState, now)) {
		if (chore.kind !== 'scheduled' || dueAt === null) continue;
		const overdueDays = getOverdueDays(dueAt, now, tz);
		if (overdueDays <= 0) continue;

		const stats = Object.hasOwn(result, chore.assignee) ? result[chore.assignee] : undefined;
		if (!stats) continue;

		stats.totalChores += 1;
		stats.totalOverdueDays += overdueDays;
		stats.openOverdueCount += 1;
	}

	for (const stats of Object.values(result)) {
		stats.meanOverdueDays =
			stats.totalChores > 0 ? stats.totalOverdueDays / stats.totalChores : null;
	}

	return result;
}
