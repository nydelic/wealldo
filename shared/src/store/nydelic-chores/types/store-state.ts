import type { ChoreDefinition } from './chore-definition';
import type { ChoreList } from './chore-list';
import type { HistoryEvent } from './history';
import type { Player } from './player';

/**
 * Authoritative server-side state for a `nydelic-chores` household.
 */
export interface StoreState {
	/** Version for tracking migrations. */
	version: number;
	/** All chore definitions indexed by `choreId`. */
	choreDefinitions: {
		[ChoreId in string]: ChoreDefinition;
	};
	/** All chore lists indexed by `listId`. */
	choreLists: {
		[ListId in string]: ChoreList;
	};
	/** Append-only history of chore completions and player updates (most recent last). */
	history: HistoryEvent[];
	/** All flatmates in the household indexed by `playerId`. */
	player: {
		[PlayerId in string]: Player;
	};
}
