import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import type { TEST_STORES } from '$shared/testing/mockStores';

export function createMockedStateWithUsers(store: (typeof TEST_STORES)[keyof typeof TEST_STORES]): {
	type: 'wealldo-project';
	initial: StoreState;
	events: [];
} {
	// 1. Generate Store Data
	const generatedStore = generateStore(store.users.map((u) => ({ userId: u.id })));

	generatedStore.initial.player = {};

	store.users.forEach((user, index) => {
		const playerId = `player-${index + 1}`;
		let playerPoints = 0;
		if ('playerPoints' in store) {
			const playerPointsMapGeneric = store.playerPoints as Record<string, number>;
			if (playerPointsMapGeneric[user.id] !== undefined) {
				playerPoints = playerPointsMapGeneric[user.id];
			}
		}
		generatedStore.initial.player[playerId] = {
			user: user.id,
			displayName: user.username,
			points: playerPoints,
			overdueStats: { completedChores: 0, totalOverdueDays: 0 }
		};
	});

	const kitchenListId = 'list-kitchen';
	const bathroomListId = 'list-bathroom';

	generatedStore.initial.choreLists = {
		[kitchenListId]: {
			id: kitchenListId,
			name: 'Kitchen',
			description: 'Everything kitchen related'
		},
		[bathroomListId]: {
			id: bathroomListId,
			name: 'Bathroom',
			description: 'Bathroom upkeep'
		}
	};

	generatedStore.initial.choreDefinitions = store.chores;

	return generatedStore;
}
