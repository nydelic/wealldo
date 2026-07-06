import type { StoreState } from '$shared/store/nydelic-chores/types/store-state';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { StoreInstance } from '@nufs/common';

/**
 * Build the initial state for a `nydelic-chores` household.
 *
 * Each user becomes a player with zero points. Chores, lists and completion
 * history start empty — flatmates populate them via store actions.
 */
export function generateStore(
	users: { userId: string }[]
): StoreInstance<NydelicStores, 'nydelic-chores'> {
	const playerMap: StoreState['player'] = {};

	users.forEach((user, index) => {
		const playerId = `player-${index + 1}`;
		playerMap[playerId] = {
			user: user.userId,
			displayName: `Flatmate ${index + 1}`,
			points: 0
		};
	});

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
