/**
 * An immutable record of a chore being completed by a player.
 *
 * Used to build the household completion history and award points.
 * `completedAt` is stored as epoch milliseconds (`number`).
 */
export interface Completion {
	/** Unique id for the completion record. */
	id: string;
	/** The `choreId` that was completed. */
	choreId: string;
	/** Denormalized chore name, so history survives chore deletion/renames. */
	choreName: string;
	/** The `playerId` who completed the chore. */
	playerId: string;
	/** The `playerId` who was assigned to complete the chore. null if continuous. */
	assigneeId: string | null;
	/** Points awarded for this completion. */
	pointsAwarded: number;
	/** Epoch ms at which the chore was completed. */
	completedAt: number;
	/** Calendar days overdue at completion time for display in history (`null` for continuous/migrated completions). */
	overdueDays: number | null;
}
