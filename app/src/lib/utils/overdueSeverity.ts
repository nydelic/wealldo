export const OVERDUE_MAX_DAYS = 5;

export interface OverdueSeverityColors {
	fgL: number;
	fgC: number;
	bgL: number;
	bgC: number;
	h: number;
	bgAlpha: number;
	borderAlpha: number;
	cardBgMix: number;
	cardRingAlpha: number;
	fgLDark: number;
	fgCDark: number;
	bgLDark: number;
	bgCDark: number;
	hDark: number;
	bgAlphaDark: number;
	borderAlphaDark: number;
	cardBgMixDark: number;
	cardRingAlphaDark: number;
}

export interface OverdueColorStop extends OverdueSeverityColors {
	days: number;
}

/**
 * Perceptually uniform OKLCH severity ramp anchored at 0d -> 5d+.
 * - 0d: Emerald (on time)
 * - 1d: Fresh lime-green (super fine)
 * - 2d: Warm yellow-amber (mild nudge)
 * - 3d: Vivid orange (getting bad)
 * - 4d: Destructive red (bad)
 * - 5d+: Deep red (clamped so hue never drifts toward primary magenta)
 */
export const OVERDUE_COLOR_STOPS: readonly OverdueColorStop[] = [
	{
		days: 0,
		fgL: 0.51,
		fgC: 0.14,
		bgL: 0.68,
		bgC: 0.15,
		h: 162,
		bgAlpha: 10,
		borderAlpha: 38,
		cardBgMix: 3,
		cardRingAlpha: 28,
		fgLDark: 0.76,
		fgCDark: 0.16,
		bgLDark: 0.68,
		bgCDark: 0.16,
		hDark: 162,
		bgAlphaDark: 14,
		borderAlphaDark: 38,
		cardBgMixDark: 5,
		cardRingAlphaDark: 26
	},
	{
		days: 1,
		fgL: 0.51,
		fgC: 0.15,
		bgL: 0.68,
		bgC: 0.16,
		h: 132,
		bgAlpha: 11,
		borderAlpha: 38,
		cardBgMix: 3,
		cardRingAlpha: 28,
		fgLDark: 0.8,
		fgCDark: 0.18,
		bgLDark: 0.7,
		bgCDark: 0.18,
		hDark: 130,
		bgAlphaDark: 15,
		borderAlphaDark: 38,
		cardBgMixDark: 5,
		cardRingAlphaDark: 26
	},
	{
		days: 2,
		fgL: 0.53,
		fgC: 0.14,
		bgL: 0.7,
		bgC: 0.16,
		h: 82,
		bgAlpha: 12,
		borderAlpha: 42,
		cardBgMix: 4,
		cardRingAlpha: 34,
		fgLDark: 0.82,
		fgCDark: 0.17,
		bgLDark: 0.72,
		bgCDark: 0.17,
		hDark: 86,
		bgAlphaDark: 16,
		borderAlphaDark: 40,
		cardBgMixDark: 6,
		cardRingAlphaDark: 32
	},
	{
		days: 3,
		fgL: 0.54,
		fgC: 0.19,
		bgL: 0.68,
		bgC: 0.2,
		h: 48,
		bgAlpha: 14,
		borderAlpha: 46,
		cardBgMix: 6,
		cardRingAlpha: 44,
		fgLDark: 0.77,
		fgCDark: 0.18,
		bgLDark: 0.66,
		bgCDark: 0.19,
		hDark: 52,
		bgAlphaDark: 18,
		borderAlphaDark: 45,
		cardBgMixDark: 9,
		cardRingAlphaDark: 42
	},
	{
		days: 4,
		fgL: 0.53,
		fgC: 0.22,
		bgL: 0.65,
		bgC: 0.22,
		h: 29,
		bgAlpha: 16,
		borderAlpha: 50,
		cardBgMix: 7.5,
		cardRingAlpha: 52,
		fgLDark: 0.74,
		fgCDark: 0.19,
		bgLDark: 0.6,
		bgCDark: 0.2,
		hDark: 26,
		bgAlphaDark: 20,
		borderAlphaDark: 50,
		cardBgMixDark: 11,
		cardRingAlphaDark: 50
	},
	{
		days: 5,
		fgL: 0.48,
		fgC: 0.22,
		bgL: 0.6,
		bgC: 0.23,
		h: 24,
		bgAlpha: 22,
		borderAlpha: 58,
		cardBgMix: 9.5,
		cardRingAlpha: 60,
		fgLDark: 0.75,
		fgCDark: 0.21,
		bgLDark: 0.56,
		bgCDark: 0.22,
		hDark: 22,
		bgAlphaDark: 26,
		borderAlphaDark: 58,
		cardBgMixDark: 14,
		cardRingAlphaDark: 58
	}
];

function lerp(start: number, end: number, t: number): number {
	return start + (end - start) * t;
}

function stripDays({ days: _days, ...colors }: OverdueColorStop): OverdueSeverityColors {
	return colors;
}

function formatNumber(value: number, maxDecimals: number): string {
	return String(Number(value.toFixed(maxDecimals)) || 0);
}

/**
 * Piecewise-linearly interpolate OKLCH severity colors for `overdueDays`, clamped to `[0, 5]`.
 */
export function getOverdueSeverityColors(overdueDays: number): OverdueSeverityColors {
	const firstStop = OVERDUE_COLOR_STOPS[0];
	const lastStop = OVERDUE_COLOR_STOPS[OVERDUE_COLOR_STOPS.length - 1];

	if (overdueDays === Number.POSITIVE_INFINITY) {
		return stripDays(lastStop);
	}
	if (!Number.isFinite(overdueDays) || overdueDays <= 0) {
		return stripDays(firstStop);
	}

	const clamped = Math.min(OVERDUE_MAX_DAYS, overdueDays);
	if (clamped >= lastStop.days) {
		return stripDays(lastStop);
	}

	for (let i = 0; i < OVERDUE_COLOR_STOPS.length - 1; i++) {
		const s0 = OVERDUE_COLOR_STOPS[i];
		const s1 = OVERDUE_COLOR_STOPS[i + 1];
		if (clamped <= s1.days) {
			const t = (clamped - s0.days) / (s1.days - s0.days);
			return {
				fgL: lerp(s0.fgL, s1.fgL, t),
				fgC: lerp(s0.fgC, s1.fgC, t),
				bgL: lerp(s0.bgL, s1.bgL, t),
				bgC: lerp(s0.bgC, s1.bgC, t),
				h: lerp(s0.h, s1.h, t),
				bgAlpha: lerp(s0.bgAlpha, s1.bgAlpha, t),
				borderAlpha: lerp(s0.borderAlpha, s1.borderAlpha, t),
				cardBgMix: lerp(s0.cardBgMix, s1.cardBgMix, t),
				cardRingAlpha: lerp(s0.cardRingAlpha, s1.cardRingAlpha, t),
				fgLDark: lerp(s0.fgLDark, s1.fgLDark, t),
				fgCDark: lerp(s0.fgCDark, s1.fgCDark, t),
				bgLDark: lerp(s0.bgLDark, s1.bgLDark, t),
				bgCDark: lerp(s0.bgCDark, s1.bgCDark, t),
				hDark: lerp(s0.hDark, s1.hDark, t),
				bgAlphaDark: lerp(s0.bgAlphaDark, s1.bgAlphaDark, t),
				borderAlphaDark: lerp(s0.borderAlphaDark, s1.borderAlphaDark, t),
				cardBgMixDark: lerp(s0.cardBgMixDark, s1.cardBgMixDark, t),
				cardRingAlphaDark: lerp(s0.cardRingAlphaDark, s1.cardRingAlphaDark, t)
			};
		}
	}

	return stripDays(lastStop);
}

/**
 * Serialize severity colors as inline CSS custom properties consumed by `.overdue-badge` and `.overdue-card`.
 */
export function getOverdueStyleVars(overdueDays: number): string {
	const c = getOverdueSeverityColors(overdueDays);
	return [
		`--overdue-fg-l: ${formatNumber(c.fgL, 3)}`,
		`--overdue-fg-c: ${formatNumber(c.fgC, 3)}`,
		`--overdue-bg-l: ${formatNumber(c.bgL, 3)}`,
		`--overdue-bg-c: ${formatNumber(c.bgC, 3)}`,
		`--overdue-h: ${formatNumber(c.h, 1)}`,
		`--overdue-bg-alpha: ${formatNumber(c.bgAlpha, 1)}%`,
		`--overdue-border-alpha: ${formatNumber(c.borderAlpha, 1)}%`,
		`--overdue-card-bg-mix: ${formatNumber(c.cardBgMix, 1)}%`,
		`--overdue-card-ring-alpha: ${formatNumber(c.cardRingAlpha, 1)}%`,
		`--overdue-fg-l-dark: ${formatNumber(c.fgLDark, 3)}`,
		`--overdue-fg-c-dark: ${formatNumber(c.fgCDark, 3)}`,
		`--overdue-bg-l-dark: ${formatNumber(c.bgLDark, 3)}`,
		`--overdue-bg-c-dark: ${formatNumber(c.bgCDark, 3)}`,
		`--overdue-h-dark: ${formatNumber(c.hDark, 1)}`,
		`--overdue-bg-alpha-dark: ${formatNumber(c.bgAlphaDark, 1)}%`,
		`--overdue-border-alpha-dark: ${formatNumber(c.borderAlphaDark, 1)}%`,
		`--overdue-card-bg-mix-dark: ${formatNumber(c.cardBgMixDark, 1)}%`,
		`--overdue-card-ring-alpha-dark: ${formatNumber(c.cardRingAlphaDark, 1)}%`
	].join('; ');
}
