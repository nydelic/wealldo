import type { Kysely } from 'kysely';
import type { DB } from '$shared/database/db';

// replace `any` with your database interface.
export async function seed(db: Kysely<DB>): Promise<void> {
	// Create two test users
	const user1Id = '22222222-3333-4444-8444-666666666666';
	const user2Id = '33333333-4444-5555-8444-777777777777';
	const userId3 = '55555555-6666-7777-8444-999999999999';
	const userId4 = '66666666-7777-8888-8444-000000000000';

	await db
		.insertInto('user')
		.values([
			{
				id: user1Id,
				username: 'playwright_user_1',
				email: 'playwright_user_1@nydelic.ch',
				hash: '$2b$10$zjW0zWXey4shDlGoDcLKXO8x1435ZWF0sqtRwK/BoAxW0./C7Q8jm'
			},
			{
				id: user2Id,
				username: 'playwright_user_2',
				email: 'playwright_user_2@nydelic.ch',
				hash: '$2b$10$zwHeJhxRal1.Ubt.FGflx.D5nv2V5oodjnlJ35FWLGjjub9XAN/lu'
			},
			{
				id: userId3,
				username: 'playwright_user_3',
				email: 'playwright_user_3@nydelic.ch',
				hash: '$2b$10$6PvAopneuA9mBkpNW2l0ru9rW.og26jYojWdH7sSPFWqeYLPlKxWW'
			},
			{
				id: userId4,
				username: 'playwright_user_4',
				email: 'playwright_user_4@nydelic.ch',
				hash: '$2b$10$QyuWxu6stNN4D.SSUtFpJe14T0Wtk//iq1MbGHnQKbtRd.Vqlkofa'
			}
		])
		.execute();
}
