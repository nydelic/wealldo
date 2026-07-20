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
 * Returns the period in milliseconds for simple daily/weekly recurrences.
 * Returns `null` for complex/irregular recurrences (monthly, weekday-specific, none).
 */
function getSimplePeriodMs(chore: ScheduledChoreDefinition): number | null {
	const { recurrence } = chore;
	if (recurrence.kind === 'daily') {
		return Math.max(1, recurrence.interval) * DAY_MS;
	}
	if (recurrence.kind === 'weekly' && (!recurrence.weekdays || recurrence.weekdays.length === 0)) {
		return Math.max(1, recurrence.interval) * 7 * DAY_MS;
	}
	return null;
}

/**
 * Returns true if the chore was already completed within its current period,
 * meaning it does not need attention until the next period starts.
 *
 * The current period starts at `dueAt - periodMs`. If `lastCompletedAt` falls
 * on or after that start, the chore has been done for this cycle and should
 * be hidden from the "Upcoming" section.
 */
export function isCompletedForCurrentPeriod(
	chore: ScheduledChoreDefinition,
	dueAt: number
): boolean {
	if (chore.lastCompletedAt === null) return false;
	const periodMs = getSimplePeriodMs(chore);
	if (periodMs === null) return false;
	return chore.lastCompletedAt >= dueAt - periodMs;
}

/**
 * Chores that are due after `now` (upcoming), soonest first.
 * Excludes chores that have already been completed for their current period
 * so that a just-completed weekly chore doesn't immediately reappear.
 */
export function getUpcomingChores(
	storeState: StoreState,
	now: number,
	includeCompleted: boolean = false
): ScheduledChore[] {
	return getChoreSchedule(storeState).filter((scheduled) => {
		if (scheduled.dueAt === null || scheduled.dueAt <= now) return false;
		if (
			!includeCompleted &&
			scheduled.chore.kind === 'scheduled' &&
			isCompletedForCurrentPeriod(scheduled.chore, scheduled.dueAt)
		) {
			return false;
		}
		return true;
	});
}
