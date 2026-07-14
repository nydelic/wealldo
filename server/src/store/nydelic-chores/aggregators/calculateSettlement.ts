import type { StoreState } from '$shared/store/nydelic-chores/types/store-state';
import type { SettlementTransaction } from '$shared/store/nydelic-chores/types/finances/settlement';

export function calculateSettlement(state: StoreState): SettlementTransaction[] {
	if (!state.finances.expenses || state.finances.expenses.length === 0) {
		return [];
	}

	const balances: Record<string, number> = {};
	const allPlayerIds = Object.keys(state.player);

	// Initialize balances
	for (const pId of allPlayerIds) {
		balances[pId] = 0;
	}

	for (const expense of state.finances.expenses) {
		if (expense.settlementId) continue; // Only settle active expenses

		const payeeId = expense.payeeId;
		if (balances[payeeId] === undefined) balances[payeeId] = 0;
		balances[payeeId] += expense.amount;

		let beneficiaries = expense.beneficiaryIds;
		if (!beneficiaries || beneficiaries.length === 0) {
			beneficiaries = allPlayerIds;
		}

		if (beneficiaries.length > 0) {
			// Rounding to nearest cent could be done here, but floating point math is tricky. 
			// We assume amount is in cents, so we use Math.round to keep balances integral if possible.
			// Actually, just regular float division is fine for this simple implementation.
			const splitAmount = expense.amount / beneficiaries.length;
			for (const bId of beneficiaries) {
				if (balances[bId] === undefined) balances[bId] = 0;
				balances[bId] -= splitAmount;
			}
		}
	}

	const debtors: { id: string; amount: number }[] = [];
	const creditors: { id: string; amount: number }[] = [];

	for (const [id, balance] of Object.entries(balances)) {
		if (balance < -0.01) {
			debtors.push({ id, amount: Math.abs(balance) });
		} else if (balance > 0.01) {
			creditors.push({ id, amount: balance });
		}
	}

	// Sort descending
	debtors.sort((a, b) => b.amount - a.amount);
	creditors.sort((a, b) => b.amount - a.amount);

	const transactions: SettlementTransaction[] = [];
	let i = 0; // debtors index
	let j = 0; // creditors index

	while (i < debtors.length && j < creditors.length) {
		const debtor = debtors[i];
		const creditor = creditors[j];

		const settleAmount = Math.min(debtor.amount, creditor.amount);

		transactions.push({
			fromPlayerId: debtor.id,
			toPlayerId: creditor.id,
			amount: settleAmount
		});

		debtor.amount -= settleAmount;
		creditor.amount -= settleAmount;

		if (debtor.amount < 0.01) i++;
		if (creditor.amount < 0.01) j++;
	}

	return transactions;
}
