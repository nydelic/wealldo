import type {
	ChoreDefinition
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

/** Truncate an epoch ms timestamp to the start of its local day. */
export function startOfDay(epochMs: number): number {
	const d = new Date(epochMs);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}

/** Return the end of the local day for an epoch ms timestamp. */
export function endOfDay(epochMs: number): number {
	const d = new Date(epochMs);
	d.setHours(23, 59, 59, 999);
	return d.getTime();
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
 * Chores that are due strictly before today (overdue), soonest first.
 */
export function getOverdueChores(storeState: StoreState, now: number): ScheduledChore[] {
	const todayStart = startOfDay(now);
	return getChoreSchedule(storeState).filter(
		(scheduled) => scheduled.dueAt !== null && scheduled.dueAt < todayStart
	);
}

/**
 * Chores that are due today, soonest first.
 */
export function getTodayChores(storeState: StoreState, now: number): ScheduledChore[] {
	const todayStart = startOfDay(now);
	const todayEnd = endOfDay(now);
	return getChoreSchedule(storeState).filter(
		(scheduled) =>
			scheduled.dueAt !== null && scheduled.dueAt >= todayStart && scheduled.dueAt <= todayEnd
	);
}

/**
 * Chores that are due after today (upcoming), soonest first.
 */
export function getUpcomingChores(
	storeState: StoreState,
	now: number
): ScheduledChore[] {
	const todayEnd = endOfDay(now);
	return getChoreSchedule(storeState).filter((scheduled) => {
		if (scheduled.dueAt === null || scheduled.dueAt <= todayEnd) return false;
		return true;
	});
}
