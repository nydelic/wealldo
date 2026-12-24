import type { ChoreDefinition } from '../types/chore-definition';
import type { StoreState } from '../types/store-state';

/**
 * Normalize an assignee pool against the current players in the store.
 *
 * - Returns `null` when empty, containing no valid players, or covering all current players
 *   (because "everyone selected" is not a restricted subgroup).
 * - Otherwise returns a deduplicated strict subset in `Object.keys(storeState.player)` order.
 */
export function normalizeAssigneePool(
	storeState: StoreState,
	assigneePool?: string[] | null
): string[] | null {
	if (!assigneePool || assigneePool.length === 0) {
		return null;
	}

	const allPlayerIds = Object.keys(storeState.player);
	const poolSet = new Set(assigneePool);
	const valid = allPlayerIds.filter((id) => poolSet.has(id));

	if (valid.length === 0 || valid.length >= allPlayerIds.length) {
		return null;
	}

	return valid;
}

/**
 * Resolve the list of joined `playerId`s eligible to be assigned a chore
 * in stable `Object.keys(storeState.player)` order.
 */
export function getEligiblePlayerIds(
	storeState: StoreState,
	assigneePool: string[] | null
): string[] {
	return normalizeAssigneePool(storeState, assigneePool) ?? Object.keys(storeState.player);
}

/**
 * Return `true` when a scheduled non-fixed chore is restricted to a strict
 * subset of currently joined household players.
 */
export function hasRestrictedAssigneePool(storeState: StoreState, chore: ChoreDefinition): boolean {
	if (chore.kind !== 'scheduled' || chore.schedulingStrategy === 'fixed') {
		return false;
	}
	return normalizeAssigneePool(storeState, chore.assigneePool) !== null;
}
