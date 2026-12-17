import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutJoinProjectArgs {
	playerId: string;
	userId: string;
	nickname: string;
}

/**
 * Adds a new user to the project or updates an existing user's nickname.
 */
export const mutJoinProject = createMutator<WealldoStores, 'wealldo-project', MutJoinProjectArgs>(
	({ stateDraft }, { playerId, userId, nickname }) => {
		const isUpdate = !!stateDraft.player[playerId];
		if (isUpdate) {
			stateDraft.player[playerId].displayName = nickname;
		} else {
			stateDraft.player[playerId] = {
				user: userId,
				displayName: nickname,
				points: 0,
				overdueStats: { completedChores: 0, totalOverdueDays: 0 }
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
