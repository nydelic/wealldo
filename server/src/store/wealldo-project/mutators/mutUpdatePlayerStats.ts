import { createMutator } from '@nufs/server';
import type { StoreCommandMap } from '$shared/store/wealldo-project/types/store-command-map';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

export const mutUpdatePlayerStats = createMutator<WealldoStores, 'wealldo-project', StoreCommandMap['update-player-stats']['data'] & { actorId: string }>(
	({ stateDraft }, { playerId, patch, actorId }) => {
		const player = stateDraft.player[playerId];
		if (!player) return;

		let changed = false;

		if (patch.points !== undefined && player.points !== patch.points) {
			player.points = patch.points;
			changed = true;
		}

		if (patch.choreCompletions) {
			for (const [choreId, completions] of Object.entries(patch.choreCompletions)) {
				const chore = stateDraft.choreDefinitions[choreId];
				if (chore && chore.completionsByAssignee[playerId] !== completions) {
					chore.completionsByAssignee[playerId] = completions;
					changed = true;
				}
			}
		}

		if (patch.overdueStats) {
			const totalOverdueDays = Math.max(0, Math.round(patch.overdueStats.totalOverdueDays));
			const totalChores = Math.max(0, Math.round(patch.overdueStats.totalChores));
			const lateCount = Math.max(
				0,
				Math.min(totalChores, Math.round(patch.overdueStats.lateCount))
			);
			player.overdueStatsOverride = {
				fromHistoryIndex: stateDraft.history.length,
				totalOverdueDays,
				totalChores,
				lateCount
			};
			changed = true;
		}

		if (changed) {
			stateDraft.history.push({
				id: uuid(),
				kind: 'stats-update',
				playerId: actorId,
				timestamp: Date.now()
			});
		}
	}
);
