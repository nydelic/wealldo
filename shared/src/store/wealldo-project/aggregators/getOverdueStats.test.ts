import { describe, it, expect } from 'vitest';
import { getOverdueDays, getPlayerOverdueStats } from './getOverdueStats';
import { dateToStartOfDayMs, parseDateInputInTimeZone } from '../../../utils/timezone';
import type { StoreState } from '../types/store-state';
import type { ChoreDefinition } from '../types/chore-definition';
import type { HistoryEvent } from '../types/history';
import type { Player } from '../types/player';

function makePlayer(
	id: string,
	points = 0,
	overdueStats: Player['overdueStats'] = { completedChores: 0, totalOverdueDays: 0 }
): Record<string, Player> {
	return {
		[id]: {
			user: `user-${id}`,
			displayName: id,
			points,
			overdueStats
		}
	};
}

function makeScheduledChore(
	id: string,
	assignee: string,
	anchorDate: number,
	opts: { isOneOffDone?: boolean } = {}
): ChoreDefinition {
	return {
		id,
		kind: 'scheduled',
		listId: null,
		name: id,
		description: '',
		points: 5,
		recurrence: opts.isOneOffDone ? { kind: 'none' } : { kind: 'daily', interval: 1 },
		anchorDate,
		lastCompletedAt: opts.isOneOffDone ? anchorDate : null,
		createdBy: assignee,
		assignee,
		checklist: null,
		completionsByAssignee: {},
		schedulingStrategy: 'fixed',
		assigneePool: null
	};
}

function makeState(options: {
	timezone?: string;
	players?: Record<string, Player>;
	chores?: Record<string, ChoreDefinition>;
	history?: HistoryEvent[];
}): StoreState {
	return {
		version: 5,
		timezone: options.timezone ?? 'UTC',
		player: options.players ?? {},
		choreDefinitions: options.chores ?? {},
		choreLists: {},
		history: options.history ?? [],
		corkboardNotes: {},
		corkboardLinks: {},
		finances: {
			expenses: [],
			shoppingList: [],
			settlements: [],
			previousShoppingItems: []
		}
	};
}

describe('getOverdueDays (0 grace period, timezone-aware)', () => {
	it('returns 0 on the same calendar day or before due date', () => {
		const due = parseDateInputInTimeZone('2026-06-10', 'UTC')!;
		expect(getOverdueDays(due, Date.UTC(2026, 5, 10, 23, 59, 0), 'UTC')).toBe(0);
		expect(getOverdueDays(due, Date.UTC(2026, 5, 9, 12, 0, 0), 'UTC')).toBe(0);
	});

	it('counts 1 day past due with no grace period', () => {
		const due = parseDateInputInTimeZone('2026-06-10', 'UTC')!;
		expect(getOverdueDays(due, Date.UTC(2026, 5, 11, 0, 5, 0), 'UTC')).toBe(1);
		expect(getOverdueDays(due, Date.UTC(2026, 5, 13, 18, 0, 0), 'UTC')).toBe(3);
	});

	it('respects the household timezone around midnight and DST transitions', () => {
		const zurichDue = parseDateInputInTimeZone('2026-06-10', 'Europe/Zurich')!; // 2026-06-09T22:00:00Z
		// June 10 at 23:00 in Zurich (21:00Z) is still due today -> 0d overdue
		expect(getOverdueDays(zurichDue, Date.UTC(2026, 5, 10, 21, 0, 0), 'Europe/Zurich')).toBe(0);
		// June 11 at 00:15 in Zurich (June 10 22:15Z) -> 1d overdue
		expect(getOverdueDays(zurichDue, Date.UTC(2026, 5, 10, 22, 15, 0), 'Europe/Zurich')).toBe(1);

		// DST spring-forward (23h day): March 29 -> March 30 in Zurich is still 1 calendar day
		const springDue = dateToStartOfDayMs(2026, 3, 29, 'Europe/Zurich');
		expect(getOverdueDays(springDue, Date.UTC(2026, 2, 30, 8, 0, 0), 'Europe/Zurich')).toBe(1);
	});
});

describe('getPlayerOverdueStats (persisted counters + live overdue chores)', () => {
	it('returns null mean and zeros when a player has no chores', () => {
		const state = makeState({ players: makePlayer('player-1', 0) });
		const stats = getPlayerOverdueStats(state, Date.UTC(2026, 5, 10, 12, 0, 0));

		expect(stats['player-1']).toEqual({
			meanOverdueDays: null,
			totalOverdueDays: 0,
			totalChores: 0,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 0
		});
	});

	it('derives completed totals from player.overdueStats instead of scanning history', () => {
		const state = makeState({
			players: {
				...makePlayer('player-1', 20, { completedChores: 4, totalOverdueDays: 6 }),
				...makePlayer('player-2', 5, { completedChores: 2, totalOverdueDays: 0 })
			},
			// History contains stale/unrelated events that must NOT be replayed into stats
			history: [
				{
					id: 'c-old',
					kind: 'completion',
					choreId: 'chore-1',
					choreName: 'Old',
					playerId: 'player-1',
					assigneeId: 'player-1',
					pointsAwarded: 5,
					completedAt: Date.UTC(2026, 5, 1, 10, 0, 0),
					overdueDays: 99
				}
			]
		});

		const stats = getPlayerOverdueStats(state, Date.UTC(2026, 5, 10, 12, 0, 0));
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 1.5,
			totalOverdueDays: 6,
			totalChores: 4,
			openOverdueCount: 0,
			completedOverdueDays: 6,
			completedChores: 4
		});
		expect(stats['player-2']).toEqual({
			meanOverdueDays: 0,
			totalOverdueDays: 0,
			totalChores: 2,
			openOverdueCount: 0,
			completedOverdueDays: 0,
			completedChores: 2
		});
	});

	it('combines persisted counters with live open overdue chores including 1d overdue', () => {
		const due1dAgo = parseDateInputInTimeZone('2026-06-09', 'UTC')!;
		const dueToday = parseDateInputInTimeZone('2026-06-10', 'UTC')!;
		const doneOneOff = parseDateInputInTimeZone('2026-06-01', 'UTC')!;

		const state = makeState({
			players: makePlayer('player-1', 10, { completedChores: 1, totalOverdueDays: 3 }),
			chores: {
				'chore-overdue-1d': makeScheduledChore('chore-overdue-1d', 'player-1', due1dAgo),
				'chore-today': makeScheduledChore('chore-today', 'player-1', dueToday),
				'chore-done-oneoff': makeScheduledChore('chore-done-oneoff', 'player-1', doneOneOff, {
					isOneOffDone: true
				})
			}
		});

		const stats = getPlayerOverdueStats(state, Date.UTC(2026, 5, 10, 15, 0, 0));
		expect(stats['player-1']).toEqual({
			meanOverdueDays: 2, // (3 + 1) / (1 + 1)
			totalOverdueDays: 4,
			totalChores: 2,
			openOverdueCount: 1,
			completedOverdueDays: 3,
			completedChores: 1
		});
	});

	it('ignores chores assigned to unknown or prototype-key assignees cleanly', () => {
		const due2dAgo = parseDateInputInTimeZone('2026-06-08', 'UTC')!;
		const state = makeState({
			players: makePlayer('player-1'),
			chores: {
				proto: makeScheduledChore('proto', '__proto__', due2dAgo),
				constructorKey: makeScheduledChore('constructorKey', 'constructor', due2dAgo)
			}
		});

		const stats = getPlayerOverdueStats(state, Date.UTC(2026, 5, 10, 12, 0, 0));
		expect(stats['player-1'].totalChores).toBe(0);
	});
});
