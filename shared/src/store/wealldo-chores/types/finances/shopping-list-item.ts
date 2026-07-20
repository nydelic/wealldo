export interface ShoppingListItem {
	/** Unique identifier for the shopping list item. */
	id: string;
	/** Name of the item. */
	name: string;
	/** The player who added the item to the list. */
	addedById: string;
	/** Current status of the item. */
	status: 'needed' | 'bought';
	/** 
	 * The id of the expense that this item is linked to, if it has been marked as bought
	 * and an expense was generated for it.
	 */
	linkedExpenseId?: string;
}
