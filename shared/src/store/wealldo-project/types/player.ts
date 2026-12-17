/**
 * Persisted overdue counters for completed scheduled chores attributed to a player.
 * Live currently-overdue chores are added dynamically on read.
 */
export interface PlayerOverdueCounters {
	/** Number of completed scheduled chores attributed to this player since last reset. */
	completedChores: number;
	/** Sum of calendar days overdue across completed scheduled chores attributed to this player. */
	totalOverdueDays: number;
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
	/** Persisted overdue stats for completed scheduled chores. */
	overdueStats: PlayerOverdueCounters;
}
