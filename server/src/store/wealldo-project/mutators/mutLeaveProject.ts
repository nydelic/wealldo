import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutLeaveProjectArgs {
	playerId: string;
}

/**
 * Removes a player from the project.
 */
export const mutLeaveProject = createMutator<WealldoStores, 'wealldo-project', MutLeaveProjectArgs>(
	({ stateDraft }, { playerId }) => {
		const nickname = stateDraft.player[playerId]?.displayName ?? 'Unknown User';
		delete stateDraft.player[playerId];
		stateDraft.history.push({
			id: crypto.randomUUID(),
			kind: 'leave',
			playerId,
			nickname,
			timestamp: Date.now()
		});
	}
);
