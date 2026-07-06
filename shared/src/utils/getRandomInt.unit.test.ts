import { it, beforeEach, afterEach, expect, vi } from 'vitest';
import getRandomInt from './getRandomInt';

beforeEach(() => {
	vi.spyOn(globalThis.Math, 'random').mockReturnValue(0.123456789);
});

afterEach(() => {
	vi.spyOn(globalThis.Math, 'random').mockRestore();
});

it('should return the value between the given range', () => {
	expect(getRandomInt(0, 1)).toBe(0);
	expect(getRandomInt(-10, 10)).toBe(-8);
	expect(getRandomInt(0, 100)).toBe(12);
	expect(getRandomInt(0, 1000)).toBe(123);
});
