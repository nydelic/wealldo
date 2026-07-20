import type { Recurrence } from './recurrence';

interface BaseChore {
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
	/** Epoch ms of the most recent completion, or `null` if never completed. */
	lastCompletedAt: number | null;
	/** `playerId` of the player who created the chore. */
	createdBy: string;
	/** Track completions by player id to ensure fair scheduling. */
	completionsByAssignee: Record<string, number>;
}

export interface ScheduledChore extends BaseChore {
	kind: 'scheduled';
	/** How often the chore repeats. (Will not be 'continuous') */
	recurrence: Recurrence;
	/** Epoch ms used as the basis for recurrence calculations. */
	anchorDate: number;
	/** `playerId` of the player who is assigned to complete the chore next. */
	assignee: string;
	/** Optional manual override for the next due date. */
	overriddenNextDueDate: number | null;
	/** The strategy used for reassigning the chore after completion. */
	schedulingStrategy: 'balanced' | 'score_only' | 'fixed';
}

export interface ContinuousChore extends BaseChore {
	kind: 'continuous';
}

/**
 * A reusable chore definition that lives in the shared household state.
 * Dates are stored as epoch milliseconds (`number`) rather than ISO strings
 * to avoid malformed/ambiguous string handling.
 */
export type ChoreDefinition = ScheduledChore | ContinuousChore;
