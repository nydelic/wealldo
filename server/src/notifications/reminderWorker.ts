import { db } from '$server/database/db';
import { sendNotification } from '$server/notifications/sendNotification';

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

export function startReminderWorker() {
	// Run once on startup
	processReminders().catch((error) => {
		console.error('Failed to run initial reminder worker:', error);
	});

	// Run every 8 hours
	setInterval(() => {
		processReminders().catch((error) => {
			console.error('Failed to run reminder worker:', error);
		});
	}, EIGHT_HOURS_MS);
}

async function processReminders() {
	console.log('Running chore reminder worker...');

	const now = new Date();

	// Find all reminders that are due and haven't been sent
	const pendingReminders = await db
		.selectFrom('chore_reminder')
		.selectAll()
		.where('trigger_at', '<=', now)
		.where('sent_at', 'is', null)
		.execute();

	if (pendingReminders.length === 0) {
		console.log('No pending chore reminders.');
		return;
	}

	console.log(`Found ${pendingReminders.length} pending chore reminders. Sending...`);

	for (const reminder of pendingReminders) {
		try {
			await sendNotification(
				reminder.user_id,
				'📅 Chore Reminder',
				reminder.message,
				`/chores/${reminder.store_id}`
			);

			// Mark as sent
			await db
				.updateTable('chore_reminder')
				.set({ sent_at: new Date() })
				.where('id', '=', reminder.id)
				.execute();
		} catch (error) {
			console.error(`Failed to process reminder ${reminder.id}:`, error);
			// We don't mark it as sent if it failed, so it will retry next time.
		}
	}

	console.log('Finished processing chore reminders.');
}
