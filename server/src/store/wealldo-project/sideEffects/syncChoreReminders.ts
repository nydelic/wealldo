import { db } from '$server/database/db';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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
		.where('sent_at', 'is', null)
		.execute();

	// Clear any pending reminders for this chore in this store.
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

	let sentDayBefore = false;
	for (const er of existingReminders) {
		if (new Date(er.trigger_at).getTime() === dueAt) {
			try {
				const payload = JSON.parse(er.message);
				if (payload.sentDayBefore) sentDayBefore = true;
			} catch (e) {
				// Ignore if not JSON
			}
		}
	}

	if (chore.kind !== 'scheduled' || !chore.assignee) return;

	const player = state.player[chore.assignee];
	if (!player) return;

	const userId = player.user;

	const payload = JSON.stringify({
		choreName: chore.name,
		sentDayBefore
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
		.where('sent_at', 'is', null)
		.execute();
}
