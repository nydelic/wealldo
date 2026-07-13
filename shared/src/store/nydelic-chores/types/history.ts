import type { Completion } from './completion';

export type HistoryEvent =
	| CompletionEvent
	| JoinLeaveUpdateEvent
	| AnnoyEvent
	| ScoresResetEvent
	| CorkboardUpdateEvent;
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

export interface CorkboardUpdateEvent {
	id: string;
	kind: 'corkboard-update';
	action: 'add-note' | 'update-note' | 'delete-note' | 'add-link' | 'update-link' | 'delete-link';
	playerId: string;
	timestamp: number;
}
