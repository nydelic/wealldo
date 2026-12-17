import type { ChoreDefinition } from '../types/chore-definition';
import type { StoreState } from '../types/store-state';

/**
 * Resolve the list of joined `playerId`s eligible to be assigned a chore.
 *
 * - `null`, `undefined`, or empty pool -> all current players in the store.
 * - Explicit pool -> deduplicated subset filtered to currently joined players.
 * - Defensive fallback -> if none of the pooled players remain in the store,
 *   fall back to all current players so scheduling never crashes.
 */
export function getEligiblePlayerIds(
	storeState: StoreState,
	assigneePool?: string[] | null
): string[] {
	const allPlayerIds = Object.keys(storeState.player);
	if (!assigneePool || assigneePool.length === 0) {
		return allPlayerIds;
	}

	const seen = new Set<string>();
	const valid: string[] = [];
	for (const playerId of assigneePool) {
		if (Object.hasOwn(storeState.player, playerId) && !seen.has(playerId)) {
			seen.add(playerId);
			valid.push(playerId);
		}
	}

	return valid.length > 0 ? valid : allPlayerIds;
}

/**
 * Return `true` when a scheduled non-fixed chore is restricted to an explicit
 * non-empty assignee pool containing at least one currently joined player.
 */
export function hasRestrictedAssigneePool(storeState: StoreState, chore: ChoreDefinition): boolean {
	if (chore.kind !== 'scheduled' || chore.schedulingStrategy === 'fixed') {
		return false;
	}
	if (!chore.assigneePool || chore.assigneePool.length === 0) {
		return false;
	}
	return chore.assigneePool.some((id) => Object.hasOwn(storeState.player, id));
}
