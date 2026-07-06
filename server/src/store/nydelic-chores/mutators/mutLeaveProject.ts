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
		delete stateDraft.player[playerId];
	}
);
