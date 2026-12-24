import type { ChoreDefinition } from './chore-definition';
import type { ChoreList } from './chore-list';
import type { HistoryEvent } from './history';
import type { Player } from './player';
import type { CorkboardLink } from './corkboard-link';
import type { CorkboardNote } from './corkboard-note';
import type { Expense } from './finances/expense';
import type { ShoppingListItem } from './finances/shopping-list-item';
import type { Settlement } from './finances/settlement';
import type { PreviousShoppingItem } from './finances/previous-shopping-item';

/**
 * Authoritative server-side state for a `wealldo-project` household.
 */
export interface StoreState {
	/** Store data format version for migrations. */
	version: 5;
	/** Household IANA timezone used for end-of-day deadlines and overdue calculations. */
	timezone: string;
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
	/** Shared corkboard pinned notes (markdown). */
	corkboardNotes: {
		[NoteId in string]: CorkboardNote;
	};
	/** External links for the corkboard indexed by linkId. */
	corkboardLinks: {
		[LinkId in string]: CorkboardLink;
	};
	/** Finances state for tracking shared expenses and shopping lists. */
	finances: {
		expenses: Expense[];
		shoppingList: ShoppingListItem[];
		settlements: Settlement[];
		previousShoppingItems: PreviousShoppingItem[];
	};
}
