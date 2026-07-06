import { getUserSubscriptions } from './getUserSubscriptions';
import { sendNotification as sendSharedNotification } from '$shared/notifications/sendNotification';

export async function sendNotification(userId: string, title: string, body: string, url: string = '/') {
	const dbSubscriptions = await getUserSubscriptions(userId);
	const subscriptionsJson = dbSubscriptions.map((sub) => sub.subscription_json);

	await sendSharedNotification(subscriptionsJson, title, body, url);
}
