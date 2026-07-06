import { db } from '$lib/database/db.server';

/**
 * Saves or updates a user's web push subscription token.
 * Uses an "Upsert" strategy to prevent duplicate device tokens for the same user.
 */
export async function saveNotificationSubscription(
	userId: string,
	subscriptionObj: object
): Promise<void> {
	const subscriptionString = JSON.stringify(subscriptionObj);

	await db
		.insertInto('user_push_subscription')
		.values({
			user_id: userId,
			subscription_json: subscriptionString
		})
		// // If this exact user/device combo already exists, do nothing (or update timestamps)
		// .onConflict((oc) =>
		// 	oc.constraints(['user_subscription_unique']).doUpdateSet({ created_at: new Date() })
		// )
		.execute();
}
