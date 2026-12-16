import { describe, it, expect } from 'vitest';
import {
	OVERDUE_GRACE_DAYS,
	getOverdueDays,
	getPlayerOverdueStats,
	getRawDaysPastDue
} from './getOverdueStats';
import type { ChoreDefinition } from '../types/chore-definition';
import type { CompletionEvent, HistoryEvent } from '../types/history';
import type { OverdueStatsOverride } from '../types/player';
import type { StoreState } from '../types/store-state';

const DAY_MS = 24 * 60 * 60 * 1000;

function createState(options: {
	players?: string[];
	playerOverrides?: Record<string, OverdueStatsOverride>;
	chores?: Record<string, ChoreDefinition>;
	history?: HistoryEvent[];
}): StoreState {
	const players: StoreState['player'] = {};
	for (const id of options.players ?? ['player-1', 'player-2']) {
		players[id] = {
			user: `user-${id}`,
			displayName: `Name ${id}`,
			points: 0,
			...(options.playerOverrides?.[id]
				? { overdueStatsOverride: options.playerOverrides[id] }
				: {})
		};
	}

	return {
		version: 4,
		choreDefinitions: options.chores ?? {},
		choreLists: {},
		history: options.history ?? [],
		player: players,
		finances: {
			expenses: [],
			shoppingList: [],
			settlements: []
		}
	};
}

function makeScheduledChore(
	id: string,
	assignee: string,
	anchorDate: number,
	overrides: Partial<Extract<ChoreDefinition, { kind: 'scheduled' }>> = {}
): ChoreDefinition {
	return {
		id,
		listId: null,
		name: `Chore ${id}`,
		description: '',
		checklist: null,
		points: 5,
		lastCompletedAt: null,
		createdBy: 'player-1',
		completionsByAssignee: {},
		kind: 'scheduled',
		recurrence: { kind: 'daily', interval: 1 },
		anchorDate,
		assignee,
		schedulingStrategy: 'balanced',
		...overrides
	};
}

function makeCompletion(
	id: string,
	playerId: string,
	assigneeId: string | null,
	dueAt: number | null,
	completedAt: number
): CompletionEvent {
	return {
		id,
		kind: 'completion',
		choreId: 'chore-1',
		choreName: 'Chore 1',
		playerId,
		assigneeId,
		pointsAwarded: 5,
		completedAt,
		dueAt
	};
}

describe('getRawDaysPastDue and getOverdueDays', () => {
	const dueNoon = new Date(2026, 9, 10, 12, 0, 0).getTime();

	it('returns 0 for early and same-day references', () => {
		const dayBefore = new Date(2026, 9, 9, 23, 0, 0).getTime();
		const sameDayEarly = new Date(2026, 9, 10, 0, 5, 0).getTime();
		const sameDayLate = new Date(2026, 9, 10, 23, 59, 0).getTime();

		expect(getRawDaysPastDue(dueNoon, dayBefore)).toBe(0);
		expect(getRawDaysPastDue(dueNoon, sameDayEarly)).toBe(0);
		expect(getRawDaysPastDue(dueNoon, sameDayLate)).toBe(0);
	});

	it('returns exact calendar days past due for late references', () => {
		const oneDayLate = new Date(2026, 9, 11, 0, 1, 0).getTime();
		const fiveDaysLate = new Date(2026, 9, 15, 22, 0, 0).getTime();

		expect(getRawDaysPastDue(dueNoon, oneDayLate)).toBe(1);
		expect(getRawDaysPastDue(dueNoon, fiveDaysLate)).toBe(5);
	});

	it('handles DST spring-forward and fall-back transitions cleanly', () => {
		// US DST 2026: March 8 (23h day) and Nov 1 (25h day)
		const beforeSpringDst = new Date(2026, 2, 7, 12, 0, 0).getTime();
		const afterSpringDst = new Date(2026, 2, 9, 12, 0, 0).getTime();
		expect(getRawDaysPastDue(beforeSpringDst, afterSpringDst)).toBe(2);

		const beforeFallDst = new Date(2026, 9, 31, 12, 0, 0).getTime();
		const afterFallDst = new Date(2026, 10, 2, 12, 0, 0).getTime();
		expect(getRawDaysPastDue(beforeFallDst, afterFallDst)).toBe(2);
	});

	it('ignores <= 1 day late and preserves full day count for >= 2 days late', () => {
		expect(OVERDUE_GRACE_DAYS).toBe(1);
		expect(getOverdueDays(dueNoon, dueNoon)).toBe(0);
		expect(getOverdueDays(dueNoon, dueNoon + 1 * DAY_MS)).toBe(0);
		expect(getOverdueDays(dueNoon, dueNoon + 2 * DAY_MS)).toBe(2);
		expect(getOverdueDays(dueNoon, dueNoon + 4 * DAY_MS)).toBe(4);
	});
});

describe('getPlayerOverdueStats', () => {
	const now = new Date(2026, 9, 20, 12, 0, 0).getTime();

	it('returns null mean and zeroes when a player has no tracked chores', () => {
		const state = createState({});
		const stats = getPlayerOverdueStats(state, now);

		expect(stats['player-1']).toEqual({
			meanOverdueDays: null,
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 0,
			completedLateCount: 0
		});
	});

	it('computes mean overdue days across on-time, grace-ignored, and late completions', () => {
		const due = new Date(2026, 9, 10, 9, 0, 0).getTime();
		const state = createState({
			history: [
				makeCompletion('c1', 'player-1', 'player-1', due, due), // 0d -> 0
				makeCompletion('c2', 'player-1', 'player-1', due, due + 1 * DAY_MS), // 1d -> 0 (grace)
				makeCompletion('c3', 'player-1', 'player-1', due, due + 2 * DAY_MS), // 2d -> 2
				makeCompletion('c4', 'player-1', 'player-1', due, due + 4 * DAY_MS) // 4d -> 4
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 1.5, // (0 + 0 + 2 + 4) / 4
			totalOverdueDays: 6,
			totalChores: 4,
			lateCount: 2,
			openOverdueCount: 0,
			completedOverdueDays: 6,
			completedChores: 4,
			completedLateCount: 2
		});
	});

	it('includes currently open overdue chores past grace live without persisting', () => {
		const due = new Date(2026, 9, 10, 9, 0, 0).getTime();
		const state = createState({
			chores: {
				'open-4d': makeScheduledChore('open-4d', 'player-1', now - 4 * DAY_MS),
				'open-1d-grace': makeScheduledChore('open-1d-grace', 'player-1', now - 1 * DAY_MS)
			},
			history: [
				makeCompletion('c1', 'player-1', 'player-1', due, due),
				makeCompletion('c2', 'player-1', 'player-1', due, due),
				makeCompletion('c3', 'player-1', 'player-1', due, due),
				makeCompletion('c4', 'player-1', 'player-1', due, due)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		// 4 on-time completions + 1 open chore 4d overdue = 4 / 5 = 0.8 (1d open chore ignored by grace)
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 0.8,
			totalOverdueDays: 4,
			totalChores: 5,
			lateCount: 1,
			openOverdueCount: 1,
			completedOverdueDays: 0,
			completedChores: 4,
			completedLateCount: 0
		});
	});

	it('attributes rescued overdue chores to assigneeId and never penalizes the helper', () => {
		const due = new Date(2026, 9, 10, 9, 0, 0).getTime();
		const state = createState({
			history: [
				// player-2 rescued player-1's 3-day-overdue chore
				makeCompletion('c1', 'player-2', 'player-1', due, due + 3 * DAY_MS),
				// player-2 proactively covered player-1's on-time chore (ignored for both)
				makeCompletion('c2', 'player-2', 'player-1', due, due)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 3,
			totalOverdueDays: 3,
			totalChores: 1,
			lateCount: 1,
			openOverdueCount: 0,
			completedOverdueDays: 3,
			completedChores: 1,
			completedLateCount: 1
		});
		expect(stats['player-2']).toEqual({
			meanOverdueDays: null,
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 0,
			completedLateCount: 0
		});
	});

	it('excludes continuous chores and legacy pre-v4 completions with null dueAt', () => {
		const due = new Date(2026, 9, 10, 9, 0, 0).getTime();
		const state = createState({
			chores: {
				cont: {
					id: 'cont',
					listId: null,
					name: 'Continuous',
					description: '',
					checklist: null,
					points: 2,
					lastCompletedAt: null,
					createdBy: 'player-1',
					completionsByAssignee: {},
					kind: 'continuous'
				}
			},
			history: [
				makeCompletion('c-legacy', 'player-1', 'player-1', null, due + 5 * DAY_MS),
				makeCompletion('c-cont', 'player-1', null, null, due + 5 * DAY_MS),
				makeCompletion('c-real', 'player-1', 'player-1', due, due)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 0,
			totalOverdueDays: 0,
			totalChores: 1,
			lateCount: 0,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 1,
			completedLateCount: 0
		});
	});

	it('scopes historical completions to the current cycle since last scores-reset', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			chores: {
				'open-2d': makeScheduledChore('open-2d', 'player-1', now - 2 * DAY_MS)
			},
			history: [
				makeCompletion('before-reset', 'player-1', 'player-1', due, due + 10 * DAY_MS),
				{
					id: 'reset-1',
					kind: 'scores-reset',
					resetBy: 'player-1',
					timestamp: due + 11 * DAY_MS
				},
				makeCompletion('after-reset', 'player-1', 'player-1', due + 12 * DAY_MS, due + 12 * DAY_MS)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		// 1 on-time completion after reset + 1 open 2d-overdue chore = 2 / 2 = 1
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 1,
			totalOverdueDays: 2,
			totalChores: 2,
			lateCount: 1,
			openOverdueCount: 1,
			completedOverdueDays: 0,
			completedChores: 1,
			completedLateCount: 0
		});
	});

	it('resets historical overdue stats on overdue-stats-reset event without affecting later completions', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			history: [
				makeCompletion('before-reset', 'player-1', 'player-1', due, due + 6 * DAY_MS),
				{
					id: 'overdue-reset-1',
					kind: 'overdue-stats-reset',
					resetBy: 'player-1',
					timestamp: due + 7 * DAY_MS
				},
				makeCompletion('after-reset', 'player-1', 'player-1', due + 8 * DAY_MS, due + 8 * DAY_MS)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 0,
			totalOverdueDays: 0,
			totalChores: 1,
			lateCount: 0,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 1,
			completedLateCount: 0
		});
	});

	it('applies per-player overdueStatsOverride anchored by event id and accumulates subsequent completions', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			playerOverrides: {
				'player-1': {
					fromHistoryEventId: 'stats-update-1',
					totalOverdueDays: 1,
					totalChores: 3,
					lateCount: 1
				}
			},
			history: [
				// before override, replaced by override
				makeCompletion('mistake-late', 'player-1', 'player-1', due, due + 9 * DAY_MS),
				// anchor event pushed at override time
				{
					id: 'stats-update-1',
					kind: 'stats-update',
					playerId: 'player-1',
					timestamp: due + 10 * DAY_MS
				},
				// new completion after override (2d late)
				makeCompletion('after-edit', 'player-1', 'player-1', due + 11 * DAY_MS, due + 13 * DAY_MS)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		// Baseline (1d, 3 chores, 1 late) + new completion (2d, 1 chore, 1 late) = 3d / 4 chores = 0.75
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 0.75,
			totalOverdueDays: 3,
			totalChores: 4,
			lateCount: 2,
			openOverdueCount: 0,
			completedOverdueDays: 3,
			completedChores: 4,
			completedLateCount: 2
		});
	});

	it('continues accumulating after pruned anchor event when no later reset exists', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			playerOverrides: {
				'player-1': {
					fromHistoryEventId: 'pruned-stats-update-id',
					totalOverdueDays: 2,
					totalChores: 2,
					lateCount: 1
				}
			},
			history: [
				// Only post-override completions remain after history pruning
				makeCompletion('after-prune', 'player-1', 'player-1', due, due + 4 * DAY_MS)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		// Baseline (2d, 2 chores, 1 late) + surviving completion (4d, 1 chore, 1 late) = 6 / 3 = 2
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 2,
			totalOverdueDays: 6,
			totalChores: 3,
			lateCount: 2,
			openOverdueCount: 0,
			completedOverdueDays: 6,
			completedChores: 3,
			completedLateCount: 2
		});
	});

	it('ignores stale overdueStatsOverride from before a later reset event', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			playerOverrides: {
				'player-1': {
					fromHistoryEventId: 'stats-update-old',
					totalOverdueDays: 5,
					totalChores: 2,
					lateCount: 1
				}
			},
			history: [
				{
					id: 'stats-update-old',
					kind: 'stats-update',
					playerId: 'player-1',
					timestamp: due + 1 * DAY_MS
				},
				{
					id: 'overdue-reset-1',
					kind: 'overdue-stats-reset',
					resetBy: 'player-1',
					timestamp: due + 2 * DAY_MS
				}
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1'].meanOverdueDays).toBeNull();
		expect(stats['player-1'].totalChores).toBe(0);
	});

	it('supports legacy fromHistoryIndex fallback on overdueStatsOverride', () => {
		const due = new Date(2026, 9, 5, 9, 0, 0).getTime();
		const state = createState({
			playerOverrides: {
				'player-1': {
					fromHistoryIndex: 1,
					totalOverdueDays: 0,
					totalChores: 2,
					lateCount: 0
				}
			},
			history: [
				makeCompletion('before-legacy', 'player-1', 'player-1', due, due + 5 * DAY_MS),
				makeCompletion('after-legacy', 'player-1', 'player-1', due + 6 * DAY_MS, due + 9 * DAY_MS)
			]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1'].totalOverdueDays).toBe(3);
		expect(stats['player-1'].totalChores).toBe(3);
		expect(stats['player-1'].meanOverdueDays).toBe(1);
	});

	it('does not count completed one-off chores as open overdue', () => {
		const state = createState({
			chores: {
				'done-once': makeScheduledChore('done-once', 'player-1', now - 5 * DAY_MS, {
					recurrence: { kind: 'none' },
					lastCompletedAt: now - 5 * DAY_MS
				})
			}
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1'].openOverdueCount).toBe(0);
		expect(stats['player-1'].meanOverdueDays).toBeNull();
	});

	it('safely ignores prototype keys in completion assigneeId and open chore assignee', () => {
		const due = new Date(2026, 9, 10, 9, 0, 0).getTime();
		const state = createState({
			chores: {
				'proto-open': makeScheduledChore('proto-open', 'constructor', now - 3 * DAY_MS)
			},
			history: [makeCompletion('c-proto', 'player-1', 'toString', due, due + 3 * DAY_MS)]
		});

		const stats = getPlayerOverdueStats(state, now);
		expect(stats['player-1'].totalChores).toBe(0);
		expect(stats['player-1'].meanOverdueDays).toBeNull();
		expect(Object.hasOwn(stats, 'toString')).toBe(false);
		expect(Object.hasOwn(stats, 'constructor')).toBe(false);
	});
});
