import type { StoreState } from '$shared/store/nydelic-chores/types/store-state';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Build the initial state for a `nydelic-chores` household.
 *
 * Each user becomes a player with zero points. Chores, lists and completion
 * history start empty — flatmates populate them via store actions.
 */
export function generateStore(
	users: { userId: string }[]
) {
	const playerMap: StoreState['player'] = {};

	return {
		type: 'nydelic-chores',
		initial: {
			choreDefinitions: {},
			choreLists: {},
			completions: [],
			player: playerMap
		},
		events: []
	};
}
