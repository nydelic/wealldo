import { db } from '$server/database/db';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';

export async function syncChoreReminders(
	storeId: string,
	choreId: string,
	state: StoreState
): Promise<void> {
	// Fetch existing reminder to preserve state if due date is the same
	const existingReminders = await db
		.selectFrom('chore_reminder')
		.selectAll()
		.where('store_id', '=', storeId)
		.where('chore_id', '=', choreId)
		.execute();

	// Clear any pending reminders for this chore in this store.
	await db
		.deleteFrom('chore_reminder')
		.where('store_id', '=', storeId)
		.where('chore_id', '=', choreId)
		.execute();

	const chore = state.choreDefinitions[choreId];
	if (!chore) return; // Chore might have been deleted

	if (chore.kind !== 'scheduled' || !chore.assignee) return; // Only scheduled chores with an assignee have reminders

	const dueAt = getNextDueDate(chore);
	if (dueAt === null) return; // No upcoming due date - should not be the case for scheduled chores, but just in case

	// Cutoff for 1 month
	const cutoffTime = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).getTime();
	if (dueAt < cutoffTime) return; // Do not sync reminders for super old chores

	const player = state.player[chore.assignee];
	if (!player) return; // Assignee might have been removed from the project

	let existingPayload: {
		sentDayBefore?: boolean;
		sentDayOf?: boolean;
		sentOverdue1?: boolean;
		sentOverdue3?: boolean;
		sentOverdue7?: boolean;
	} = {};
	for (const er of existingReminders) {
		// If the existing reminder has the same due date, preserve its payload - otherwise, we will create a new reminder with a fresh payload.
		if (new Date(er.trigger_at).getTime() === dueAt) {
			try {
				existingPayload = JSON.parse(er.message);
			} catch (e) {
				// Ignore if not JSON
			}
		}
	}

	const userId = player.user;

	const payload = JSON.stringify({
		...existingPayload,
		choreName: chore.name
	});

	await db
		.insertInto('chore_reminder')
		.values({
			store_id: storeId,
			chore_id: choreId,
			user_id: userId,
			message: payload,
			trigger_at: new Date(dueAt)
		})
		.execute();
}

export async function deleteChoreReminders(storeId: string, choreId: string): Promise<void> {
	await db
		.deleteFrom('chore_reminder')
		.where('store_id', '=', storeId)
		.where('chore_id', '=', choreId)
		.execute();
}
