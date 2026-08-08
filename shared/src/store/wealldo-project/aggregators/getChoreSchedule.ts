import type {
	ChoreDefinition,
	ScheduledChore as ScheduledChoreDefinition
} from '../types/chore-definition';
import type { StoreState } from '../types/store-state';
import { getNextDueDate } from './getNextDueDate';

const DAY_MS = 24 * 60 * 60 * 1000;

/** A chore paired with its computed next due date. */
export interface ScheduledChore {
	chore: ChoreDefinition;
	/** Epoch ms the chore is next due, or `null` if it has no future due date. */
	dueAt: number | null;
}

/**
 * Build the schedule for every chore, sorted by soonest due date first.
 * Chores with no future due date (`dueAt === null`) are placed last.
 */
export function getChoreSchedule(storeState: StoreState): ScheduledChore[] {
	return Object.values(storeState.choreDefinitions)
		.map((chore) => ({ chore, dueAt: getNextDueDate(chore) }))
		.sort((a, b) => {
			if (a.dueAt === null) return b.dueAt === null ? 0 : 1;
			if (b.dueAt === null) return -1;
			return a.dueAt - b.dueAt;
		});
}

/**
 * Chores that are due at or before `now` (overdue), soonest first.
 */
export function getOverdueChores(storeState: StoreState, now: number): ScheduledChore[] {
	return getChoreSchedule(storeState).filter(
		(scheduled) => scheduled.dueAt !== null && scheduled.dueAt <= now
	);
}

/**
 * Chores that are due after `now` (upcoming), soonest first.
 */
export function getUpcomingChores(
	storeState: StoreState,
	now: number
): ScheduledChore[] {
	return getChoreSchedule(storeState).filter((scheduled) => {
		if (scheduled.dueAt === null || scheduled.dueAt <= now) return false;
		return true;
	});
}
