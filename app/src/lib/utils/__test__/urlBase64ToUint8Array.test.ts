import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { urlBase64ToUint8Array } from '../urlBase64ToUint8Array';

describe('urlBase64ToUint8Array', () => {
	beforeAll(() => {
		// Mock window.atob for Node environment
		global.window = {
			atob: (str: string) => Buffer.from(str, 'base64').toString('binary')
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} as any;
	});

	afterAll(() => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		delete (global as any).window;
	});

	it('should decode a valid base64url string into a Uint8Array', () => {
		expect.assertions(1);
		// "hello world" -> base64: "aGVsbG8gd29ybGQ=" -> base64url: "aGVsbG8gd29ybGQ"
		const input = 'aGVsbG8gd29ybGQ';
		const result = urlBase64ToUint8Array(input);

		const expected = new Uint8Array([104, 101, 108, 108, 111, 32, 119, 111, 114, 108, 100]);
		expect(result).toEqual(expected);
	});

	it('should handle characters replaced by base64url', () => {
		expect.assertions(1);
		// "a-b_cw" -> "a+b/cw==" -> [107, 230, 255, 115]
		const input = 'a-b_cw';
		const result = urlBase64ToUint8Array(input);

		const expected = new Uint8Array([107, 230, 255, 115]);
		expect(result).toEqual(expected);
	});
});
