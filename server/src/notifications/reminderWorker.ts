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
	const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

	// Find all reminders that are due within 1 day (or earlier) and haven't been completed
	const pendingReminders = await db
		.selectFrom('chore_reminder')
		.selectAll()
		.where('trigger_at', '<=', oneDayFromNow)
		.where('sent_at', 'is', null)
		.execute();

	if (pendingReminders.length === 0) {
		console.log('No pending chore reminders.');
		return;
	}

	console.log(`Found ${pendingReminders.length} pending chore reminders. Processing...`);

	for (const reminder of pendingReminders) {
		try {
			let payload = { choreName: 'a chore', sentDayBefore: false };
			try {
				payload = JSON.parse(reminder.message);
			} catch (e) {
				payload.choreName = reminder.message;
			}

			const dueAt = new Date(reminder.trigger_at).getTime();
			const timeUntilDue = dueAt - now.getTime();

			// "Day of" means timeUntilDue is <= 0 OR it's the exact same calendar day
			const isSameCalendarDay = new Date(dueAt).toDateString() === now.toDateString();
			const isDayOf = timeUntilDue <= 0 || isSameCalendarDay;

			// "Day before" means timeUntilDue > 0 and <= 24 hours, and not the same calendar day
			const isDayBefore =
				timeUntilDue > 0 && timeUntilDue <= 24 * 60 * 60 * 1000 && !isSameCalendarDay;

			if (isDayOf) {
				await sendNotification(
					reminder.user_id,
					'📅 Chore Reminder',
					`Your chore "${payload.choreName}" is due today!`,
					`/chores/${reminder.store_id}`
				);

				// Mark as sent / completed (we just set sent_at, which means it will be cleared by sync or ignored)
				await db
					.updateTable('chore_reminder')
					.set({ sent_at: new Date() })
					.where('id', '=', reminder.id)
					.execute();
			} else if (isDayBefore && !payload.sentDayBefore) {
				await sendNotification(
					reminder.user_id,
					'📅 Upcoming Chore',
					`Reminding you that soon you have a chore: "${payload.choreName}"`,
					`/chores/${reminder.store_id}`
				);

				payload.sentDayBefore = true;
				await db
					.updateTable('chore_reminder')
					.set({ message: JSON.stringify(payload) })
					.where('id', '=', reminder.id)
					.execute();
			}
		} catch (error) {
			console.error(`Failed to process reminder ${reminder.id}:`, error);
		}
	}

	console.log('Finished processing chore reminders.');
}
