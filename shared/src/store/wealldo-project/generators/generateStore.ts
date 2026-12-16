import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

/**
 * Build the initial state for a `wealldo-project` household.
 *
 * Each user becomes a player with zero points. Chores, lists and completion
 * history start empty — flatmates populate them via store actions.
 */
export function generateStore(_users: { userId: string }[]): {
	type: 'wealldo-project';
	initial: StoreState;
	events: [];
} {
	const playerMap: StoreState['player'] = {};

	return {
		type: 'wealldo-project',
		initial: {
			version: 4,
			choreDefinitions: {},
			choreLists: {},
			history: [],
			player: playerMap,
			finances: {
				expenses: [],
				shoppingList: [],
				settlements: []
			},
			corkboardNotes: {},
			corkboardLinks: {}
		},
		events: []
	};
}
