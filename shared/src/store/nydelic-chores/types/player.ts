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
}
