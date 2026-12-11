import { getOverdueChores, startOfDay } from './getChoreSchedule';
import type { StoreState } from '../types/store-state';

/** Number of calendar days past due ignored before counting overdue days. */
export const OVERDUE_GRACE_DAYS = 1;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Per-player overdue timeliness stats for the current cycle. */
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
	/** Completed overdue days excluding live open overdue chores (used for manual stat editing). */
	completedOverdueDays: number;
	/** Completed tracked scheduled chore count excluding live open overdue chores. */
	completedChores: number;
	/** Completed late chore count excluding live open overdue chores. */
	completedLateCount: number;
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
 * Compute mean overdue days and counts per player for the current cycle
 * (completions after the most recent `'scores-reset'` or `'overdue-stats-reset'` event,
 * respecting any per-player manual `overdueStatsOverride`, plus live currently-overdue chores).
 */
export function getPlayerOverdueStats(
	storeState: StoreState,
	now: number,
	graceDays: number = OVERDUE_GRACE_DAYS
): Record<string, PlayerOverdueStats> {
	let lastResetIdx = -1;
	for (let i = storeState.history.length - 1; i >= 0; i--) {
		const kind = storeState.history[i].kind;
		if (kind === 'scores-reset' || kind === 'overdue-stats-reset') {
			lastResetIdx = i;
			break;
		}
	}

	const result: Record<string, PlayerOverdueStats> = {};
	const playerStartIdx: Record<string, number> = {};

	for (const [playerId, player] of Object.entries(storeState.player)) {
		const override = player.overdueStatsOverride;
		const useOverride = override !== undefined && override.fromHistoryIndex > lastResetIdx;

		const baseOverdueDays = useOverride ? override.totalOverdueDays : 0;
		const baseChores = useOverride ? override.totalChores : 0;
		const baseLate = useOverride ? override.lateCount : 0;

		result[playerId] = {
			meanOverdueDays: null,
			totalOverdueDays: baseOverdueDays,
			totalChores: baseChores,
			lateCount: baseLate,
			openOverdueCount: 0,
			completedOverdueDays: baseOverdueDays,
			completedChores: baseChores,
			completedLateCount: baseLate
		};

		playerStartIdx[playerId] = useOverride ? override.fromHistoryIndex : lastResetIdx + 1;
	}

	const scanStartIdx = Math.max(0, lastResetIdx + 1);
	for (let idx = scanStartIdx; idx < storeState.history.length; idx++) {
		const event = storeState.history[idx];
		if (event.kind !== 'completion') continue;
		if (event.dueAt === null || event.assigneeId === null) continue;

		const stats = result[event.assigneeId];
		if (!stats || idx < playerStartIdx[event.assigneeId]) continue;

		const overdueDays = getOverdueDays(event.dueAt, event.completedAt, graceDays);

		if (event.playerId === event.assigneeId || overdueDays > 0) {
			stats.completedChores += 1;
			stats.completedOverdueDays += overdueDays;
			stats.totalChores += 1;
			stats.totalOverdueDays += overdueDays;
			if (overdueDays > 0) {
				stats.completedLateCount += 1;
				stats.lateCount += 1;
			}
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
