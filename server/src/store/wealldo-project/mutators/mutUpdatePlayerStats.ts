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
		const completedChores = toNonNegativeInt(patch.overdueStats.completedChores);
		const totalOverdueDays =
			completedChores === 0 ? 0 : toNonNegativeInt(patch.overdueStats.totalOverdueDays);

		const current = player.overdueStats;
		if (
			current.completedChores !== completedChores ||
			current.totalOverdueDays !== totalOverdueDays
		) {
			player.overdueStats = {
				completedChores,
				totalOverdueDays
			};
			changed = true;
		}
	}

	if (changed) {
		stateDraft.history.push({
			id: uuid(),
			kind: 'stats-update',
			playerId: actorId,
			timestamp: Date.now()
		});
	}
});
