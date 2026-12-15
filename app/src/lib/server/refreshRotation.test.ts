import { describe, expect, it, vi } from 'vitest';
import {
	createRefreshRotationCoordinator,
	hashRefreshToken,
	type RotatedSessionTokens
} from './refreshRotation';

describe('createRefreshRotationCoordinator', () => {
	it('deduplicates concurrent in-flight rotations for the same tokenHash', async () => {
		const coordinator = createRefreshRotationCoordinator();
		const tokens: RotatedSessionTokens = {
			sessionId: 'session-1',
			token: 'access-1',
			refreshToken: 'refresh-new-1'
		};

		let resolveRotation!: (value: RotatedSessionTokens | null) => void;
		const performRotation = vi.fn(
			() =>
				new Promise<RotatedSessionTokens | null>((resolve) => {
					resolveRotation = resolve;
				})
		);

		const oldHash = hashRefreshToken('refresh-old-1');
		const reqA = coordinator.rotate(oldHash, performRotation);
		const reqB = coordinator.rotate(oldHash, performRotation);

		expect(performRotation).toHaveBeenCalledTimes(1);

		resolveRotation(tokens);
		const [resA, resB] = await Promise.all([reqA, reqB]);
		expect(resA).toEqual(tokens);
		expect(resB).toEqual(tokens);
	});

	it('reuses cached rotated tokens within the grace window after rotation completes', async () => {
		let currentTime = 1_000;
		const coordinator = createRefreshRotationCoordinator({
			graceWindowMs: 30_000,
			now: () => currentTime
		});
		const tokens: RotatedSessionTokens = {
			sessionId: 'session-2',
			token: 'access-2',
			refreshToken: 'refresh-new-2'
		};
		const performRotation = vi.fn().mockResolvedValue(tokens);

		const oldHash = hashRefreshToken('refresh-old-2');
		const first = await coordinator.rotate(oldHash, performRotation);
		currentTime += 15_000;
		const second = await coordinator.rotate(oldHash, performRotation);

		expect(first).toEqual(tokens);
		expect(second).toEqual(tokens);
		expect(performRotation).toHaveBeenCalledTimes(1);
	});

	it('stops reusing rotated tokens after the grace window expires', async () => {
		let currentTime = 1_000;
		const coordinator = createRefreshRotationCoordinator({
			graceWindowMs: 30_000,
			now: () => currentTime
		});
		const firstTokens: RotatedSessionTokens = {
			sessionId: 'session-3a',
			token: 'access-3a',
			refreshToken: 'refresh-new-3a'
		};
		const secondTokens: RotatedSessionTokens = {
			sessionId: 'session-3b',
			token: 'access-3b',
			refreshToken: 'refresh-new-3b'
		};
		const performRotation = vi
			.fn()
			.mockResolvedValueOnce(firstTokens)
			.mockResolvedValueOnce(secondTokens);

		const oldHash = hashRefreshToken('refresh-old-3');
		expect(await coordinator.rotate(oldHash, performRotation)).toEqual(firstTokens);

		currentTime += 30_000;
		expect(await coordinator.rotate(oldHash, performRotation)).toEqual(secondTokens);
		expect(performRotation).toHaveBeenCalledTimes(2);
	});

	it('does not cache null results or thrown errors', async () => {
		const coordinator = createRefreshRotationCoordinator();
		const oldHash = hashRefreshToken('refresh-old-4');
		const validTokens: RotatedSessionTokens = {
			sessionId: 'session-4',
			token: 'access-4',
			refreshToken: 'refresh-new-4'
		};

		const performNull = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(validTokens);
		expect(await coordinator.rotate(oldHash, performNull)).toBeNull();
		expect(await coordinator.rotate(oldHash, performNull)).toEqual(validTokens);
		expect(performNull).toHaveBeenCalledTimes(2);

		const errHash = hashRefreshToken('refresh-err-4');
		const performError = vi
			.fn()
			.mockRejectedValueOnce(new Error('Transient DB error'))
			.mockResolvedValueOnce(validTokens);
		await expect(coordinator.rotate(errHash, performError)).rejects.toThrow('Transient DB error');
		expect(await coordinator.rotate(errHash, performError)).toEqual(validTokens);
		expect(performError).toHaveBeenCalledTimes(2);
	});

	it('evicts cached grace entries when invalidated by old or newly rotated tokenHash', async () => {
		const coordinator = createRefreshRotationCoordinator();
		const tokensA: RotatedSessionTokens = {
			sessionId: 'session-5a',
			token: 'access-5a',
			refreshToken: 'refresh-new-5a'
		};
		const tokensB: RotatedSessionTokens = {
			sessionId: 'session-5b',
			token: 'access-5b',
			refreshToken: 'refresh-new-5b'
		};

		const oldHashA = hashRefreshToken('refresh-old-5a');
		const performA = vi.fn().mockResolvedValueOnce(tokensA).mockResolvedValueOnce(null);
		expect(await coordinator.rotate(oldHashA, performA)).toEqual(tokensA);

		// Evict via old token hash
		coordinator.invalidateByTokenHash(oldHashA);
		expect(await coordinator.rotate(oldHashA, performA)).toBeNull();
		expect(performA).toHaveBeenCalledTimes(2);

		const oldHashB = hashRefreshToken('refresh-old-5b');
		const performB = vi.fn().mockResolvedValueOnce(tokensB).mockResolvedValueOnce(null);
		expect(await coordinator.rotate(oldHashB, performB)).toEqual(tokensB);

		// Evict via newly rotated token hash (e.g. user clicked logout with new cookie)
		coordinator.invalidateByTokenHash(hashRefreshToken(tokensB.refreshToken));
		expect(await coordinator.rotate(oldHashB, performB)).toBeNull();
		expect(performB).toHaveBeenCalledTimes(2);
	});

	it('evicts cached grace entries when invalidated by sessionId', async () => {
		const coordinator = createRefreshRotationCoordinator();
		const tokens: RotatedSessionTokens = {
			sessionId: 'session-6',
			token: 'access-6',
			refreshToken: 'refresh-new-6'
		};
		const oldHash = hashRefreshToken('refresh-old-6');
		const performRotation = vi.fn().mockResolvedValueOnce(tokens).mockResolvedValueOnce(null);

		expect(await coordinator.rotate(oldHash, performRotation)).toEqual(tokens);
		coordinator.invalidateBySessionId('session-6');
		expect(await coordinator.rotate(oldHash, performRotation)).toBeNull();
		expect(performRotation).toHaveBeenCalledTimes(2);
	});

	it('bounds cache size by evicting the oldest entry when maxCacheEntries is reached', async () => {
		const coordinator = createRefreshRotationCoordinator({ maxCacheEntries: 2 });
		const t1: RotatedSessionTokens = { sessionId: 's1', token: 'a1', refreshToken: 'r1' };
		const t2: RotatedSessionTokens = { sessionId: 's2', token: 'a2', refreshToken: 'r2' };
		const t3: RotatedSessionTokens = { sessionId: 's3', token: 'a3', refreshToken: 'r3' };

		const h1 = hashRefreshToken('old-1');
		const h2 = hashRefreshToken('old-2');
		const h3 = hashRefreshToken('old-3');

		const p1 = vi.fn().mockResolvedValue(t1);
		const p2 = vi.fn().mockResolvedValue(t2);
		const p3 = vi.fn().mockResolvedValue(t3);

		await coordinator.rotate(h1, p1);
		await coordinator.rotate(h2, p2);
		await coordinator.rotate(h3, p3);

		// h1 should have been evicted while h2 and h3 remain cached
		await coordinator.rotate(h2, p2);
		await coordinator.rotate(h3, p3);
		expect(p2).toHaveBeenCalledTimes(1);
		expect(p3).toHaveBeenCalledTimes(1);

		await coordinator.rotate(h1, p1);
		expect(p1).toHaveBeenCalledTimes(2);
	});
});
