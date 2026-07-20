/**
 * A simple named grouping that chore definitions can belong to
 * (e.g. "Kitchen", "Bathroom").
 */
export interface ChoreList {
	/** Unique id for the chore list. */
	id: string;
	/** Human readable name of the list. */
	name: string;
	/** Longer description of the list. */
	description: string;
}
