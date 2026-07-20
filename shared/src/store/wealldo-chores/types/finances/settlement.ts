export interface Settlement {
	/** Unique identifier for the settlement. */
	id: string;
	/** Date the settlement occurred (epoch ms). */
	date: number;
	/** The calculated transactions to settle the debts. */
	transactions: SettlementTransaction[];
}

export interface SettlementTransaction {
	/** Player ID who needs to pay. */
	fromPlayerId: string;
	/** Player ID who receives the payment. */
	toPlayerId: string;
	/** Amount to be paid. */
	amount: number;
}
