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

	const cutoffTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

	// Cleanup old stale reminders
	try {
		await db
			.deleteFrom('chore_reminder')
			.where('trigger_at', '<', cutoffTime)
			.execute();
	} catch (error) {
		console.error('Failed to cleanup old chore reminders:', error);
	}

	// Find all reminders that are due within 1 day (or earlier) and haven't been completed
	const pendingReminders = await db
		.selectFrom('chore_reminder')
		.selectAll()
		.where('trigger_at', '<=', oneDayFromNow)
		.where('trigger_at', '>=', cutoffTime)
		.execute();

	if (pendingReminders.length === 0) {
		console.log('No pending chore reminders.');
		return;
	}

	console.log(`Found ${pendingReminders.length} pending chore reminders. Processing...`);

	for (const reminder of pendingReminders) {
		try {
			let payload: {
				choreName: string;
				sentDayBefore?: boolean;
				sentDayOf?: boolean;
				sentOverdue1?: boolean;
				sentOverdue3?: boolean;
				sentOverdue7?: boolean;
			} = { choreName: 'a chore' };

			try {
				const parsed = JSON.parse(reminder.message);
				payload = { ...payload, ...parsed };
			} catch (e) {
				payload.choreName = reminder.message;
			}

			const dueAt = new Date(reminder.trigger_at).getTime();
			const dueDay = new Date(dueAt).setHours(0, 0, 0, 0);
			const today = new Date().setHours(0, 0, 0, 0);
			const daysPastDue = Math.round((today - dueDay) / (24 * 60 * 60 * 1000));

			let updated = false;

			if (daysPastDue >= 7 && !payload.sentOverdue7) {
				await sendNotification(
					reminder.user_id,
					'📅 Chore Overdue',
					`Your chore "${payload.choreName}" is long overdue!`,
					`/chores/${reminder.store_id}`
				);
				payload.sentOverdue7 = true;
				payload.sentOverdue3 = true;
				payload.sentOverdue1 = true;
				payload.sentDayOf = true;
				updated = true;
			} else if (daysPastDue >= 3 && !payload.sentOverdue3) {
				await sendNotification(
					reminder.user_id,
					'📅 Chore Overdue',
					`Your chore "${payload.choreName}" was overdue 3 days ago!`,
					`/chores/${reminder.store_id}`
				);
				payload.sentOverdue3 = true;
				payload.sentOverdue1 = true;
				payload.sentDayOf = true;
				updated = true;
			} else if (daysPastDue >= 1 && !payload.sentOverdue1) {
				await sendNotification(
					reminder.user_id,
					'📅 Chore Overdue',
					`Your chore "${payload.choreName}" was overdue yesterday!`,
					`/chores/${reminder.store_id}`
				);
				payload.sentOverdue1 = true;
				payload.sentDayOf = true;
				updated = true;
			} else if (daysPastDue >= 0 && !payload.sentDayOf) {
				await sendNotification(
					reminder.user_id,
					'📅 Chore Reminder',
					`Your chore "${payload.choreName}" is due today!`,
					`/chores/${reminder.store_id}`
				);
				payload.sentDayOf = true;
				updated = true;
			} else if (daysPastDue === -1 && !payload.sentDayBefore) {
				await sendNotification(
					reminder.user_id,
					'📅 Upcoming Chore',
					`Reminding you that soon you have a chore: "${payload.choreName}"`,
					`/chores/${reminder.store_id}`
				);
				payload.sentDayBefore = true;
				updated = true;
			}

			if (updated) {
				await db
					.updateTable('chore_reminder')
					.set({
						message: JSON.stringify(payload)
					})
					.where('id', '=', reminder.id)
					.execute();
			}
		} catch (error) {
			console.error(`Failed to process reminder ${reminder.id}:`, error);
		}
	}

	console.log('Finished processing chore reminders.');
}
