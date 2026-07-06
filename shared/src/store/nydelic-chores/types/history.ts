import type { Completion } from './completion';

export type HistoryEvent = CompletionEvent | JoinLeaveUpdateEvent | AnnoyEvent;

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
