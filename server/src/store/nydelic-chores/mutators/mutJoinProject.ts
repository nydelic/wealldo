import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutJoinProjectArgs {
	playerId: string;
	userId: string;
	nickname: string;
}

/**
 * Adds a new user to the project or updates an existing user's nickname.
 */
export const mutJoinProject = createMutator<NydelicStores, 'nydelic-chores', MutJoinProjectArgs>(
	({ stateDraft }, { playerId, userId, nickname }) => {
		if (stateDraft.player[playerId]) {
			stateDraft.player[playerId].displayName = nickname;
		} else {
			stateDraft.player[playerId] = {
				user: userId,
				displayName: nickname,
				points: 0
			};
		}
	}
);
