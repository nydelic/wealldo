import type { Recurrence } from './recurrence';

/**
 * A reusable chore definition that lives in the shared household state.
 *
 * Dates are stored as epoch milliseconds (`number`) rather than ISO strings
 * to avoid malformed/ambiguous string handling.
 */
export interface ChoreDefinition {
	/** Unique id for the chore definition. */
	id: string;
	/** Optional grouping list this chore belongs to (`null` if ungrouped). */
	listId: string | null;
	/** Human readable name of the chore. */
	name: string;
	/** Longer description / instructions for the chore. */
	description: string;
	/** Simple checklist for the chore */
	checklist: string[] | null;
	/** Points awarded to the player who completes the chore. */
	points: number;
	/** How often the chore repeats. */
	recurrence: Recurrence;
	/** Epoch ms used as the basis for recurrence calculations. */
	anchorDate: number;
	/** Epoch ms of the most recent completion, or `null` if never completed. */
	lastCompletedAt: number | null;
	/** `playerId` of the player who created the chore. */
	createdBy: string;
	/** `playerId` of the player who is assigned to complete the chore next. */
	assignee: string;
}
