/**
 * Manual baseline override for a player's completed overdue stats.
 * Completions at or after `fromHistoryIndex` continue accumulating on top of this baseline.
 */
export interface OverdueStatsOverride {
	/** History array index from which subsequent completion events accumulate. */
	fromHistoryIndex: number;
	/** Baseline total overdue days for completed chores. */
	totalOverdueDays: number;
	/** Baseline count of tracked scheduled chores completed. */
	totalChores: number;
	/** Baseline count of late scheduled chores completed. */
	lateCount: number;
}

/**
 * A flatmate participating in the household chores store.
 */
export interface Player {
	/** The platform `userId` this player maps to. */
	user: string;
	/** Display name shown in the UI / leaderboard. */
	displayName: string;
	/** Total points earned from completing chores. */
	points: number;
	/** Optional manual override baseline for overdue chore stats. */
	overdueStatsOverride?: OverdueStatsOverride;
}
