import webpush from 'web-push';

export async function sendNotification(subscriptions: string[], title: string, body: string, url: string = '/') {
	try {
		const payload = JSON.stringify({
			title,
			body,
			url // The route your PWA service worker should open on click
		});

		for (const subscriptionJson of subscriptions) {
			await webpush.sendNotification(JSON.parse(subscriptionJson), payload);
		}
		console.log(`Push sent successfully: ${title}`);
	} catch (error: any) {
		// Crucial: If a user uninstalls the PWA, the OS push server returns a 410 Gone status.
		if (error.statusCode === 410 || error.statusCode === 404) {
			console.log('Subscription has expired or been revoked. Delete it from your DB.');
			// TODO: Implement a callback or return type to remove revoked subscriptions
		} else {
			console.error('Failed to route web push payload:', error);
		}
	}
}
