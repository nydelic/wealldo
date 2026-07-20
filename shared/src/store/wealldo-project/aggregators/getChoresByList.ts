import type { ChoreDefinition } from '../types/chore-definition';
import type { ChoreList } from '../types/chore-list';
import type { StoreState } from '../types/store-state';

/** A chore list together with the chores that belong to it. */
export interface ChoreListGroup {
	/** The list, or `null` for the implicit "ungrouped" bucket. */
	list: ChoreList | null;
	chores: ChoreDefinition[];
}

/**
 * Group chore definitions by their list. Chores whose `listId` is `null` or
 * points at a missing list are collected under the `null` "ungrouped" group.
 */
export function getChoresByList(storeState: StoreState): ChoreListGroup[] {
	const groups = new Map<string | null, ChoreListGroup>();

	// Seed groups for every known list so empty lists still appear.
	for (const list of Object.values(storeState.choreLists)) {
		groups.set(list.id, { list, chores: [] });
	}
	groups.set(null, { list: null, chores: [] });

	for (const chore of Object.values(storeState.choreDefinitions)) {
		const key = chore.listId !== null && groups.has(chore.listId) ? chore.listId : null;
		groups.get(key)!.chores.push(chore);
	}

	return [...groups.values()];
}
