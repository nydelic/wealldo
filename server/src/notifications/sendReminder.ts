import webpush from 'web-push';
import { getUserSubscriptions } from './getUserSubscriptions';

export async function sendTodoReminder(userId: string, commandName: string) {
	try {
		// Parse the stringified subscription object retrieved from your DB
		const subscriptions = await getUserSubscriptions(userId);

		const payload = JSON.stringify({
			title: '🚨 TEST NOTIFY!',
			body: `Time to finish: "${commandName}"`,
			url: '/' // The route your PWA service worker should open on click
		});

		for (const subscription of subscriptions) {
			await webpush.sendNotification(JSON.parse(subscription.subscription_json), payload);
		}
		console.log(`Push sent successfully for command: ${commandName}`);
	} catch (error: any) {
		// Crucial: If a user uninstalls the PWA, the OS push server returns a 410 Gone status.
		if (error.statusCode === 410 || error.statusCode === 404) {
			console.log('Subscription has expired or been revoked. Delete it from your DB.');
			// removeSubscriptionFromDb(userSubscriptionJson);
		} else {
			console.error('Failed to route web push payload:', error);
		}
	}
}
