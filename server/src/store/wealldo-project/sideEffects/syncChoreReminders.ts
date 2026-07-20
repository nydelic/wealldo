import { db } from '$server/database/db';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export async function syncChoreReminders(
	storeId: string,
	choreId: string,
	state: StoreState
): Promise<void> {
	// First, clear any pending reminders for this chore in this store.
	await db
		.deleteFrom('chore_reminder')
		.where('store_id', '=', storeId)
		.where('chore_id', '=', choreId)
		.where('sent_at', 'is', null)
		.execute();

	const chore = state.choreDefinitions[choreId];
	if (!chore) return; // Chore might have been deleted

	const dueAt = getNextDueDate(chore);
	if (dueAt === null) return; // No upcoming due date

	if (chore.kind !== 'scheduled' || !chore.assignee) return;

	const player = state.player[chore.assignee];
	if (!player) return;

	const userId = player.user;

	// Prepare two reminders: 2 days before, and exactly on due date
	const reminders = [
		{
			store_id: storeId,
			chore_id: choreId,
			user_id: userId,
			message: `Your chore "${chore.name}" is due in 2 days!`,
			trigger_at: new Date(dueAt - 2 * MS_PER_DAY)
		},
		{
			store_id: storeId,
			chore_id: choreId,
			user_id: userId,
			message: `Your chore "${chore.name}" is due today!`,
			trigger_at: new Date(dueAt)
		}
	];

	// Only insert reminders that trigger in the future.
	const now = Date.now();
	const futureReminders = reminders.filter((r) => r.trigger_at.getTime() > now);

	if (futureReminders.length > 0) {
		await db.insertInto('chore_reminder').values(futureReminders).execute();
	}
}

export async function deleteChoreReminders(
	storeId: string,
	choreId: string
): Promise<void> {
	await db
		.deleteFrom('chore_reminder')
		.where('store_id', '=', storeId)
		.where('chore_id', '=', choreId)
		.where('sent_at', 'is', null)
		.execute();
}
