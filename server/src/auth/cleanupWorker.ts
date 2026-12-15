import { db } from '$server/database/db';

export function startCleanupWorker() {
	// Clean up every hour
	setInterval(
		async () => {
			try {
				console.log('[CleanupWorker] Running cleanup for expired refresh tokens...');
				const result = await db
					.deleteFrom('refresh_token')
					.where('expires_at', '<', new Date())
					.executeTakeFirst();
				console.log(`[CleanupWorker] Removed ${result.numDeletedRows} expired refresh tokens.`);
			} catch (e) {
				console.error('[CleanupWorker] Failed to cleanup expired refresh tokens:', e);
			}
		},
		60 * 60 * 1000
	);

	console.log('[CleanupWorker] Started background worker for token cleanup.');
}
