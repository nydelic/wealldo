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
		const isUpdate = !!stateDraft.player[playerId];
		if (isUpdate) {
			stateDraft.player[playerId].displayName = nickname;
		} else {
			stateDraft.player[playerId] = {
				user: userId,
				displayName: nickname,
				points: 0
			};
		}
		stateDraft.history.push({
			id: crypto.randomUUID(),
			kind: isUpdate ? 'update' : 'join',
			playerId,
			nickname,
			timestamp: Date.now()
		});
	}
);
