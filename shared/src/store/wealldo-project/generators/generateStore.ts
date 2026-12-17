import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import { normalizeTimeZone } from '../../../utils/timezone';

/**
 * Build the initial state for a `wealldo-project` household.
 *
 * Each user becomes a player with zero points. Chores, lists and completion
 * history start empty — flatmates populate them via store actions.
 */
export function generateStore(
	_users: { userId: string }[],
	options?: { timezone?: string }
): {
	type: 'wealldo-project';
	initial: StoreState;
	events: [];
} {
	const playerMap: StoreState['player'] = {};

	return {
		type: 'wealldo-project',
		initial: {
			version: 4,
			timezone: normalizeTimeZone(options?.timezone),
			choreDefinitions: {},
			choreLists: {},
			history: [],
			player: playerMap,
			finances: {
				expenses: [],
				shoppingList: [],
				settlements: [],
				previousShoppingItems: []
			},
			corkboardNotes: {},
			corkboardLinks: {}
		},
		events: []
	};
}
