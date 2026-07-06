import type { Completion } from '../types/completion';
import type { StoreState } from '../types/store-state';

/**
 * The most recent chore completions, newest first.
 *
 * @param limit - Maximum number of records to return (defaults to 10).
 */
export function getRecentCompletions(storeState: StoreState, limit = 10): Completion[] {
	return [...storeState.completions]
		.sort((a, b) => b.completedAt - a.completedAt)
		.slice(0, limit);
}
