import type { ChoreDefinition } from './chore-definition';
import type { ChoreList } from './chore-list';
import type { Completion } from './completion';
import type { Player } from './player';

/**
 * Authoritative server-side state for a `nydelic-chores` household.
 */
export interface StoreState {
	/** All chore definitions indexed by `choreId`. */
	choreDefinitions: {
		[ChoreId in string]: ChoreDefinition;
	};
	/** All chore lists indexed by `listId`. */
	choreLists: {
		[ListId in string]: ChoreList;
	};
	/** Append-only history of chore completions (most recent last). */
	completions: Completion[];
	/** All flatmates in the household indexed by `playerId`. */
	player: {
		[PlayerId in string]: Player;
	};
}
