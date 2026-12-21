import { describe, it, expect } from 'vitest';
import {
	OVERDUE_COLOR_STOPS,
	OVERDUE_MAX_DAYS,
	getOverdueSeverityColors,
	getOverdueStyleVars
} from './overdueSeverity';

describe('overdueSeverity', () => {
	it('returns exact anchor colors at integer day stops 0 through 5', () => {
		for (const stop of OVERDUE_COLOR_STOPS) {
			const { days, ...expected } = stop;
			expect(getOverdueSeverityColors(days)).toEqual(expected);
		}
	});

	it('interpolates midpoints smoothly between adjacent stops', () => {
		for (let i = 0; i < OVERDUE_COLOR_STOPS.length - 1; i++) {
			const s0 = OVERDUE_COLOR_STOPS[i];
			const s1 = OVERDUE_COLOR_STOPS[i + 1];
			const mid = getOverdueSeverityColors(s0.days + 0.5);

			expect(mid.h).toBeCloseTo((s0.h + s1.h) / 2, 5);
			expect(mid.hDark).toBeCloseTo((s0.hDark + s1.hDark) / 2, 5);
			expect(mid.h).toBeLessThan(s0.h);
			expect(mid.h).toBeGreaterThan(s1.h);
			expect(mid.hDark).toBeLessThan(s0.hDark);
			expect(mid.hDark).toBeGreaterThan(s1.hDark);
			expect(mid.bgAlpha).toBeCloseTo((s0.bgAlpha + s1.bgAlpha) / 2, 5);
			expect(mid.cardBgMix).toBeCloseTo((s0.cardBgMix + s1.cardBgMix) / 2, 5);
			expect(mid.cardRingAlphaDark).toBeCloseTo(
				(s0.cardRingAlphaDark + s1.cardRingAlphaDark) / 2,
				5
			);
		}
	});

	it('decreases hue monotonically from 0d to 5d in both light and dark modes', () => {
		let prev = getOverdueSeverityColors(0);
		for (let d = 0.25; d <= OVERDUE_MAX_DAYS; d += 0.25) {
			const current = getOverdueSeverityColors(d);
			expect(current.h).toBeLessThan(prev.h);
			expect(current.hDark).toBeLessThan(prev.hDark);
			expect(current.h).toBeGreaterThanOrEqual(24);
			expect(current.hDark).toBeGreaterThanOrEqual(22);
			prev = current;
		}
	});

	it('clamps non-finite, negative, and > 5d inputs cleanly', () => {
		const zero = getOverdueSeverityColors(0);
		const max = getOverdueSeverityColors(OVERDUE_MAX_DAYS);

		expect(getOverdueSeverityColors(-1)).toEqual(zero);
		expect(getOverdueSeverityColors(-100)).toEqual(zero);
		expect(getOverdueSeverityColors(Number.NaN)).toEqual(zero);
		expect(getOverdueSeverityColors(Number.NEGATIVE_INFINITY)).toEqual(zero);

		expect(getOverdueSeverityColors(5.1)).toEqual(max);
		expect(getOverdueSeverityColors(30)).toEqual(max);
		expect(getOverdueSeverityColors(Number.POSITIVE_INFINITY)).toEqual(max);
	});

	it('serializes valid CSS custom properties with % suffixes on alpha and mix vars', () => {
		const style = getOverdueStyleVars(1.5);
		expect(style).not.toContain('NaN');
		expect(style).not.toContain('undefined');

		const entries = style.split('; ').map((pair) => {
			const [key, value] = pair.split(': ');
			return [key, value] as const;
		});
		expect(entries).toHaveLength(18);

		const vars = Object.fromEntries(entries);
		expect(vars['--overdue-h']).toBe('107');
		expect(vars['--overdue-h-dark']).toBe('108');
		expect(vars['--overdue-fg-l']).toBe('0.52');
		expect(vars['--overdue-fg-c']).toBe('0.145');

		for (const percentVar of [
			'--overdue-bg-alpha',
			'--overdue-border-alpha',
			'--overdue-card-bg-mix',
			'--overdue-card-ring-alpha',
			'--overdue-bg-alpha-dark',
			'--overdue-border-alpha-dark',
			'--overdue-card-bg-mix-dark',
			'--overdue-card-ring-alpha-dark'
		]) {
			expect(vars[percentVar]).toMatch(/^\d+(?:\.\d+)?%$/);
		}
	});
});
