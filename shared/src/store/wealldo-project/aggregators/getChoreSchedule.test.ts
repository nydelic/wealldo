import { describe, it, expect } from 'vitest';
import {
	getChoreSchedule,
	getOverdueChores,
	getTodayChores,
	getUpcomingChores,
	startOfDay,
	endOfDay
} from './getChoreSchedule';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import type { ChoreDefinition } from '../types/chore-definition';

function createMockState(chores: Record<string, ChoreDefinition>, timezone = 'UTC'): StoreState {
	return {
		version: 5,
		timezone,
		choreDefinitions: chores,
		player: {},
		choreLists: {},
		history: [],
		corkboardNotes: {},
		corkboardLinks: {},
		finances: { expenses: [], shoppingList: [], settlements: [], previousShoppingItems: [] }
	};
}

function makeChore(id: string, name: string, dueAt: number | null): ChoreDefinition {
	if (dueAt === null) {
		return {
			id,
			name,
			description: 'Test description',
			kind: 'continuous',
			points: 5,
			listId: null,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: null,
			completionsByAssignee: {}
		};
	}
	return {
		id,
		name,
		description: 'Test description',
		kind: 'scheduled',
		recurrence: { kind: 'none' },
		anchorDate: dueAt,
		lastCompletedAt: null,
		points: 5,
		listId: null,
		createdBy: 'player-1',
		checklist: null,
		assignee: 'player-1',
		completionsByAssignee: {},
		schedulingStrategy: 'fixed',
		assigneePool: null
	};
}

describe('getChoreSchedule aggregators', () => {
	// A fixed midday timestamp in UTC: 2026-10-17 12:00:00Z
	const fixedNow = Date.UTC(2026, 9, 17, 12, 0, 0);
	const todayStart = startOfDay(fixedNow, 'UTC');
	const todayEnd = endOfDay(fixedNow, 'UTC');

	const overdueChore = makeChore('c-overdue', 'Overdue Chore', todayStart - 1000); // 1 sec before today started
	const todayMorningChore = makeChore(
		'c-today-am',
		'Today Morning',
		todayStart + 8 * 60 * 60 * 1000
	); // 8 AM today
	const todayAfternoonChore = makeChore('c-today-pm', 'Today PM', todayStart + 16 * 60 * 60 * 1000); // 4 PM today
	const upcomingChore = makeChore('c-upcoming', 'Upcoming Tomorrow', todayEnd + 1000); // 1 sec into tomorrow
	const continuousChore = makeChore('c-continuous', 'Continuous Chore', null);

	const state = createMockState({
		'c-overdue': overdueChore,
		'c-today-am': todayMorningChore,
		'c-today-pm': todayAfternoonChore,
		'c-upcoming': upcomingChore,
		'c-continuous': continuousChore
	});

	it('getOverdueChores should only return chores due before start of today', () => {
		const result = getOverdueChores(state, fixedNow);
		expect(result.map((s) => s.chore.id)).toEqual(['c-overdue']);
	});

	it('getTodayChores should return all chores due today, sorted by due time', () => {
		const result = getTodayChores(state, fixedNow);
		expect(result.map((s) => s.chore.id)).toEqual(['c-today-am', 'c-today-pm']);
	});

	it('getUpcomingChores should only return chores due after today', () => {
		const result = getUpcomingChores(state, fixedNow);
		expect(result.map((s) => s.chore.id)).toEqual(['c-upcoming']);
	});

	it('should not mark chores due earlier today as overdue', () => {
		const overdueResult = getOverdueChores(state, fixedNow);
		const todayAmOverdue = overdueResult.some((s) => s.chore.id === 'c-today-am');
		expect(todayAmOverdue).toBe(false);
	});

	it('should not mark chores due later today as upcoming', () => {
		const upcomingResult = getUpcomingChores(state, fixedNow);
		const todayPmUpcoming = upcomingResult.some((s) => s.chore.id === 'c-today-pm');
		expect(todayPmUpcoming).toBe(false);
	});

	it('continuous chores should not be in overdue, today, or upcoming', () => {
		expect(getOverdueChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(
			false
		);
		expect(getTodayChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(false);
		expect(getUpcomingChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(
			false
		);
	});

	it('getChoreSchedule should place continuous (null dueAt) chores at the end', () => {
		const schedule = getChoreSchedule(state);
		const last = schedule[schedule.length - 1];
		expect(last.chore.id).toBe('c-continuous');
		expect(last.dueAt).toBeNull();
	});

	it('respects the household timezone when classifying today vs overdue chores', () => {
		// 2026-06-10T22:30:00Z -> June 11 00:30 in Europe/Zurich (UTC+2), June 10 18:30 in America/New_York (UTC-4)
		const now = Date.UTC(2026, 5, 10, 22, 30, 0);
		// Chore due June 10 in Europe/Zurich starts at 2026-06-09T22:00:00Z (and due June 10 in New York starts at 2026-06-10T04:00:00Z)
		const zurichDueJune10 = startOfDay(Date.UTC(2026, 5, 10, 12, 0, 0), 'Europe/Zurich');
		const nyDueJune10 = startOfDay(Date.UTC(2026, 5, 10, 12, 0, 0), 'America/New_York');

		const zurichState = createMockState(
			{ c1: makeChore('c1', 'Zurich Chore', zurichDueJune10) },
			'Europe/Zurich'
		);
		const nyState = createMockState(
			{ c1: makeChore('c1', 'NY Chore', nyDueJune10) },
			'America/New_York'
		);

		expect(getOverdueChores(zurichState, now).map((s) => s.chore.id)).toEqual(['c1']);
		expect(getTodayChores(nyState, now).map((s) => s.chore.id)).toEqual(['c1']);
	});
});
