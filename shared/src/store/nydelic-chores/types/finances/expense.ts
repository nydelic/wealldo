export interface Expense {
	/** Unique identifier for the expense. */
	id: string;
	/** Short description of what the expense was for. */
	description: string;
	/** The amount of the expense (in cents or minor units recommended to avoid floating point issues). */
	amount: number;
	/** The player who paid for this expense. */
	payeeId: string;
	/** The players who share the cost of this expense.
	 * If null or empty, it implicitly means all players in the household share the cost equally.
	 */
	beneficiaryIds: string[] | null;
	/** The date the expense occurred (epoch ms). */
	date: number;
	/** If this expense has been settled, the id of the settlement it belongs to. */
	settlementId?: string;
}
