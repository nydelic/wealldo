import { db } from '$server/database/db';

export async function getUserSubscriptions(userId: string) {
	const subscriptions = await db
		.selectFrom('user_push_subscription')
		.selectAll()
		.where('user_id', '=', userId)
		.execute();

	return subscriptions;
}
