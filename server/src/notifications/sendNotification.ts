import { getUserSubscriptions } from './getUserSubscriptions';
import webpush from 'web-push';
import { db } from '$server/database/db';

export async function sendNotification(
	userId: string,
	title: string,
	body: string,
	url: string = '/'
) {
	const dbSubscriptions = await getUserSubscriptions(userId);

	if (dbSubscriptions.length === 0) {
		return;
	}

	const payload = JSON.stringify({
		title,
		body,
		url
	});

	for (const sub of dbSubscriptions) {
		try {
			await webpush.sendNotification(JSON.parse(sub.subscription_json), payload);
		} catch (error: unknown) {
			const statusCode =
				typeof error === 'object' && error !== null && 'statusCode' in error
					? error.statusCode
					: undefined;
			if (statusCode === 410 || statusCode === 404) {
				console.log(`Subscription ${sub.id} has expired or been revoked. Deleting from DB.`);
				await db.deleteFrom('user_push_subscription').where('id', '=', sub.id).execute();
			} else {
				console.error('Failed to route web push payload:', error);
			}
		}
	}
}
