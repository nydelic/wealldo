import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutLeaveProjectArgs {
	playerId: string;
}

/**
 * Removes a player from the project.
 */
export const mutLeaveProject = createMutator<NydelicStores, 'nydelic-chores', MutLeaveProjectArgs>(
	({ stateDraft }, { playerId }) => {
		const nickname = stateDraft.player[playerId]?.displayName ?? 'Unknown Player';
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
