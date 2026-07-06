import type { Page } from '@playwright/test';
import { GenericStorePage } from '../GenericStorePage';
import type { ObfuscatedStoreState } from '$shared/store/nydelic-chores/types/obfuscated-store-state';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

type NydelicChoresMoveResultState = {
	player: ObfuscatedStoreState['player'][string];
};

export type StorePageNydelicChores = GenericStorePage<
	NydelicStores,
	'nydelic-chores',
	NydelicChoresMoveResultState
>;
export function createNydelicChoresStorePage(page: Page, userId: string): StorePageNydelicChores {
	return new GenericStorePage(
		page,
		'nydelic-chores',
		(storeState) => {
			const foundPlayer = Object.entries(storeState.player).find(
				([, player]) => player.user === userId
			);

			if (!foundPlayer) {
				throw new Error(
					'Player ID not found, is the user in a store which he is participating in?'
				);
			}

			return foundPlayer[0];
		},
		(self, { storeState, result }) => {
			return {
				storeState,
				result,
				player: storeState.player[self.playerId]
			};
		}
	);
}
