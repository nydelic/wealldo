import crypto from 'node:crypto';

export const DEFAULT_ROTATION_GRACE_WINDOW_MS = 30_000;
export const DEFAULT_MAX_ROTATION_CACHE_ENTRIES = 1_000;

export interface RotatedSessionTokens {
	sessionId: string;
	token: string;
	refreshToken: string;
}

export interface RefreshRotationCoordinatorOptions {
	graceWindowMs?: number;
	maxCacheEntries?: number;
	now?: () => number;
}

interface CachedRotationEntry {
	tokens: RotatedSessionTokens;
	newTokenHash: string;
	expiresAt: number;
}

/**
 * Hashes a raw refresh token using SHA-256 hex digest (matching `refresh_token.token_hash`).
 */
export function hashRefreshToken(refreshToken: string): string {
	return crypto.createHash('sha256').update(refreshToken).digest('hex');
}

/**
 * Coordinates refresh-token rotations across concurrent or rapidly reloaded requests.
 * Deduplicates in-flight rotations and retains recently rotated tokens for a short grace
 * window so requests carrying the just-retired refresh token are not logged out.
 */
export function createRefreshRotationCoordinator(options: RefreshRotationCoordinatorOptions = {}) {
	const graceWindowMs = options.graceWindowMs ?? DEFAULT_ROTATION_GRACE_WINDOW_MS;
	const maxCacheEntries = options.maxCacheEntries ?? DEFAULT_MAX_ROTATION_CACHE_ENTRIES;
	const now = options.now ?? Date.now;

	const inFlight = new Map<string, Promise<RotatedSessionTokens | null>>();
	const recentlyRotated = new Map<string, CachedRotationEntry>();

	function pruneExpired(currentTime: number): void {
		for (const [key, entry] of recentlyRotated) {
			if (entry.expiresAt <= currentTime) {
				recentlyRotated.delete(key);
			}
		}
	}

	async function rotate(
		tokenHash: string,
		performRotation: () => Promise<RotatedSessionTokens | null>
	): Promise<RotatedSessionTokens | null> {
		const currentTime = now();
		pruneExpired(currentTime);

		const cached = recentlyRotated.get(tokenHash);
		if (cached && cached.expiresAt > currentTime) {
			return cached.tokens;
		}

		const existing = inFlight.get(tokenHash);
		if (existing) {
			return existing;
		}

		const promise = performRotation()
			.then((tokens) => {
				if (tokens && graceWindowMs > 0 && maxCacheEntries > 0) {
					const rotatedAt = now();
					pruneExpired(rotatedAt);

					while (recentlyRotated.size >= maxCacheEntries) {
						const oldestKey = recentlyRotated.keys().next().value;
						if (oldestKey === undefined) break;
						recentlyRotated.delete(oldestKey);
					}

					recentlyRotated.set(tokenHash, {
						tokens,
						newTokenHash: hashRefreshToken(tokens.refreshToken),
						expiresAt: rotatedAt + graceWindowMs
					});
				}
				return tokens;
			})
			.finally(() => {
				inFlight.delete(tokenHash);
			});

		inFlight.set(tokenHash, promise);
		return promise;
	}

	function invalidateByTokenHash(tokenHash: string): void {
		for (const [key, entry] of recentlyRotated) {
			if (key === tokenHash || entry.newTokenHash === tokenHash) {
				recentlyRotated.delete(key);
			}
		}
	}

	function invalidateBySessionId(sessionId: string): void {
		for (const [key, entry] of recentlyRotated) {
			if (entry.tokens.sessionId === sessionId) {
				recentlyRotated.delete(key);
			}
		}
	}

	function clear(): void {
		recentlyRotated.clear();
	}

	return {
		rotate,
		invalidateByTokenHash,
		invalidateBySessionId,
		clear
	};
}

export const refreshRotationCoordinator = createRefreshRotationCoordinator();
