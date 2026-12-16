import { createMutator } from '@nufs/server';
import type { StoreCommandMap } from '$shared/store/wealldo-project/types/store-command-map';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

function toNonNegativeInt(value: number): number {
	if (!Number.isFinite(value)) return 0;
	return Math.max(0, Math.round(value));
}

export const mutUpdatePlayerStats = createMutator<
	WealldoStores,
	'wealldo-project',
	StoreCommandMap['update-player-stats']['data'] & { actorId: string }
>(({ stateDraft }, { playerId, patch, actorId }) => {
	if (!Object.hasOwn(stateDraft.player, playerId)) return;
	const player = stateDraft.player[playerId];
	if (!player) return;

	let changed = false;
	const statsUpdateEventId = uuid();

	if (patch.points !== undefined && Number.isFinite(patch.points)) {
		const sanitizedPoints = Math.max(0, Math.round(patch.points));
		if (player.points !== sanitizedPoints) {
			player.points = sanitizedPoints;
			changed = true;
		}
	}

	if (patch.choreCompletions) {
		for (const [choreId, completions] of Object.entries(patch.choreCompletions)) {
			if (!Number.isFinite(completions)) continue;
			const sanitizedCompletions = Math.max(0, Math.round(completions));
			const chore = Object.hasOwn(stateDraft.choreDefinitions, choreId)
				? stateDraft.choreDefinitions[choreId]
				: undefined;
			if (chore && chore.completionsByAssignee[playerId] !== sanitizedCompletions) {
				chore.completionsByAssignee[playerId] = sanitizedCompletions;
				changed = true;
			}
		}
	}

	if (patch.overdueStats) {
		const totalChores = toNonNegativeInt(patch.overdueStats.totalChores);
		const totalOverdueDays =
			totalChores === 0 ? 0 : toNonNegativeInt(patch.overdueStats.totalOverdueDays);
		const lateCount =
			totalOverdueDays === 0
				? 0
				: Math.max(
						1,
						Math.min(totalChores, totalOverdueDays, toNonNegativeInt(patch.overdueStats.lateCount))
					);

		player.overdueStatsOverride = {
			fromHistoryEventId: statsUpdateEventId,
			totalOverdueDays,
			totalChores,
			lateCount
		};
		changed = true;
	}

	if (changed) {
		stateDraft.history.push({
			id: statsUpdateEventId,
			kind: 'stats-update',
			playerId: actorId,
			timestamp: Date.now()
		});
	}
});
