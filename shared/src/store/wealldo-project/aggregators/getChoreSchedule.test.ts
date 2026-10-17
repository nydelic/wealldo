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

function createMockState(chores: Record<string, ChoreDefinition>): StoreState {
	return {
		choreDefinitions: chores,
		player: {},
		choreLists: {},
		finances: { expenses: [], settlements: [] },
		recentHistory: [],
		notes: {}
	} as unknown as StoreState;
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
		schedulingStrategy: 'fixed'
	};
}

describe('getChoreSchedule aggregators', () => {
	const DAY_MS = 24 * 60 * 60 * 1000;
	// A fixed midday timestamp: 2026-10-17 12:00:00 local time
	const fixedNow = new Date(2026, 9, 17, 12, 0, 0).getTime();
	const todayStart = startOfDay(fixedNow);
	const todayEnd = endOfDay(fixedNow);

	const overdueChore = makeChore('c-overdue', 'Overdue Chore', todayStart - 1000); // 1 sec before today started
	const todayMorningChore = makeChore('c-today-am', 'Today Morning', todayStart + 8 * 60 * 60 * 1000); // 8 AM today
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
		expect(getOverdueChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(false);
		expect(getTodayChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(false);
		expect(getUpcomingChores(state, fixedNow).some((s) => s.chore.id === 'c-continuous')).toBe(false);
	});

	it('getChoreSchedule should place continuous (null dueAt) chores at the end', () => {
		const schedule = getChoreSchedule(state);
		const last = schedule[schedule.length - 1];
		expect(last.chore.id).toBe('c-continuous');
		expect(last.dueAt).toBeNull();
	});
});
