import type { StoreState } from '$shared/store/nydelic-chores/types/store-state';

/**
 * Build the initial state for a `nydelic-chores` household.
 *
 * Each user becomes a player with zero points. Chores, lists and completion
 * history start empty — flatmates populate them via store actions.
 */
export function generateStore(users: { userId: string }[]): {
	type: 'nydelic-chores';
	initial: StoreState;
	events: [];
} {
	const playerMap: StoreState['player'] = {};

	return {
		type: 'nydelic-chores',
		initial: {
			version: 3,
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
