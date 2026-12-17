import type { ChoreDefinition } from '../types/chore-definition';
import type { StoreState } from '../types/store-state';
import { endOfDayInTimeZone, startOfDayInTimeZone } from '../../../utils/timezone';
import { getNextDueDate } from './getNextDueDate';

/** A chore paired with its computed next due date. */
export interface ScheduledChore {
	chore: ChoreDefinition;
	/** Epoch ms the chore is next due, or `null` if it has no future due date. */
	dueAt: number | null;
}

/** Truncate an epoch ms timestamp to the start of its day in `timeZone` (defaults to UTC). */
export function startOfDay(epochMs: number, timeZone?: string): number {
	return startOfDayInTimeZone(epochMs, timeZone);
}

/** Return the end of the day for an epoch ms timestamp in `timeZone` (defaults to UTC). */
export function endOfDay(epochMs: number, timeZone?: string): number {
	return endOfDayInTimeZone(epochMs, timeZone);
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
 * Chores that are due strictly before today in the store's timezone (overdue), soonest first.
 */
export function getOverdueChores(storeState: StoreState, now: number): ScheduledChore[] {
	const todayStart = startOfDay(now, storeState.timezone);
	return getChoreSchedule(storeState).filter(
		(scheduled) => scheduled.dueAt !== null && scheduled.dueAt < todayStart
	);
}

/**
 * Chores that are due today in the store's timezone, soonest first.
 */
export function getTodayChores(storeState: StoreState, now: number): ScheduledChore[] {
	const todayStart = startOfDay(now, storeState.timezone);
	const todayEnd = endOfDay(now, storeState.timezone);
	return getChoreSchedule(storeState).filter(
		(scheduled) =>
			scheduled.dueAt !== null && scheduled.dueAt >= todayStart && scheduled.dueAt <= todayEnd
	);
}

/**
 * Chores that are due after today in the store's timezone (upcoming), soonest first.
 */
export function getUpcomingChores(storeState: StoreState, now: number): ScheduledChore[] {
	const todayEnd = endOfDay(now, storeState.timezone);
	return getChoreSchedule(storeState).filter((scheduled) => {
		if (scheduled.dueAt === null || scheduled.dueAt <= todayEnd) return false;
		return true;
	});
}
