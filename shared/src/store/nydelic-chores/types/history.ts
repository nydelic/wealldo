import type { Completion } from './completion';

export type HistoryEvent = CompletionEvent | JoinLeaveUpdateEvent;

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
