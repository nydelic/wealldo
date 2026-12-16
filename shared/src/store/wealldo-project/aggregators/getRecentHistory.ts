import type { HistoryEvent } from '../types/history';
import type { StoreState } from '../types/store-state';

/**
 * Returns the most recent history events, up to a specified limit.
 */
export function getRecentHistory(
	state: Pick<StoreState, 'history'>,
	limit: number = 10
): HistoryEvent[] {
	return [...state.history]
		.sort((a, b) => {
			const aTime = a.kind === 'completion' ? a.completedAt : a.timestamp;
			const bTime = b.kind === 'completion' ? b.completedAt : b.timestamp;
			return bTime - aTime;
		})
		.slice(0, limit);
}
