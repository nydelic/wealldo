import { createMutator } from '@nufs/server';
import type { StoreCommandMap } from '$shared/store/wealldo-project/types/store-command-map';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const mutUpdatePlayerStats = createMutator<WealldoStores, 'wealldo-project', StoreCommandMap['update-player-stats']['data']>(
	({ stateDraft }, { playerId, patch }) => {
		const player = stateDraft.player[playerId];
		if (!player) return;

		if (patch.points !== undefined) {
			player.points = patch.points;
		}

		if (patch.choreCompletions) {
			for (const [choreId, completions] of Object.entries(patch.choreCompletions)) {
				const chore = stateDraft.choreDefinitions[choreId];
				if (chore) {
					chore.completionsByAssignee[playerId] = completions;
				}
			}
		}
	}
);
