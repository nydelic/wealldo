import type { Completion } from './completion';

export type HistoryEvent =
	| CompletionEvent
	| JoinLeaveUpdateEvent
	| AnnoyEvent
	| ScoresResetEvent
	| OverdueStatsResetEvent
	| RedistributeChoresEvent
	| StatsUpdateEvent
	| TimezoneUpdateEvent
	| CorkboardUpdateEvent
	| ShoppingListUpdateEvent
	| ExpenseUpdateEvent
	| SettlementUpdateEvent;
export interface CompletionEvent extends Completion {
	kind: 'completion';
}

export interface JoinLeaveUpdateEvent {
	id: string;
	kind: 'join' | 'leave' | 'update';
	playerId: string;
	nickname: string;
	timestamp: number;
}

export interface AnnoyEvent {
	id: string;
	kind: 'annoy';
	actorPlayerId: string;
	targetPlayerId: string;
	choreId: string;
	timestamp: number;
}

export interface ScoresResetEvent {
	id: string;
	kind: 'scores-reset';
	resetBy: string;
	timestamp: number;
}

export interface OverdueStatsResetEvent {
	id: string;
	kind: 'overdue-stats-reset';
	resetBy: string;
	timestamp: number;
}

export interface RedistributeChoresEvent {
	id: string;
	kind: 'redistribute-chores';
	playerId: string;
	timestamp: number;
}

export interface StatsUpdateEvent {
	id: string;
	kind: 'stats-update';
	playerId: string;
	timestamp: number;
}

export interface TimezoneUpdateEvent {
	id: string;
	kind: 'timezone-update';
	playerId: string;
	timezone: string;
	timestamp: number;
}

export interface CorkboardUpdateEvent {
	id: string;
	kind: 'corkboard-update';
	action: 'add-note' | 'update-note' | 'delete-note' | 'add-link' | 'update-link' | 'delete-link';
	playerId: string;
	timestamp: number;
}

export interface ShoppingListUpdateEvent {
	id: string;
	kind: 'shopping-list-update';
	action: 'add-item';
	itemId: string;
	itemName: string;
	playerId: string;
	timestamp: number;
}

export interface ExpenseUpdateEvent {
	id: string;
	kind: 'expense-update';
	action: 'add-expense' | 'edit-expense' | 'delete-expense';
	expenseId: string;
	expenseName: string;
	playerId: string;
	timestamp: number;
}

export interface SettlementUpdateEvent {
	id: string;
	kind: 'settlement-update';
	action: 'create-settlement';
	settlementId: string;
	playerId: string;
	timestamp: number;
}
