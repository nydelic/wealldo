export const DEFAULT_TIMEZONE = 'UTC';
export const DAY_MS = 24 * 60 * 60 * 1000;

export interface TimeZoneParts {
	year: number;
	month: number;
	day: number;
	hour: number;
	minute: number;
	second: number;
	weekday: number;
}

const WEEKDAY_MAP: Record<string, number> = {
	Sun: 0,
	Mon: 1,
	Tue: 2,
	Wed: 3,
	Thu: 4,
	Fri: 5,
	Sat: 6
};

const FALLBACK_TIMEZONES = [
	'UTC',
	'America/New_York',
	'America/Chicago',
	'America/Denver',
	'America/Los_Angeles',
	'America/Sao_Paulo',
	'Europe/London',
	'Europe/Berlin',
	'Europe/Zurich',
	'Europe/Paris',
	'Asia/Dubai',
	'Asia/Kolkata',
	'Asia/Singapore',
	'Asia/Tokyo',
	'Australia/Sydney',
	'Pacific/Auckland'
];

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
	let formatter = formatterCache.get(timeZone);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat('en-US', {
			timeZone,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			weekday: 'short',
			hourCycle: 'h23'
		});
		formatterCache.set(timeZone, formatter);
	}
	return formatter;
}

/** Validate that a string is a supported non-empty IANA timezone identifier. */
export function isValidTimeZone(timeZone: string): boolean {
	if (!timeZone || timeZone.length > 100 || timeZone.trim() !== timeZone) {
		return false;
	}
	try {
		new Intl.DateTimeFormat('en-US', { timeZone });
		return true;
	} catch {
		return false;
	}
}

/** Return `timeZone` when valid, otherwise fall back to `DEFAULT_TIMEZONE` (`'UTC'`). */
export function normalizeTimeZone(timeZone: string | undefined | null): string {
	if (typeof timeZone === 'string' && isValidTimeZone(timeZone)) {
		return timeZone;
	}
	return DEFAULT_TIMEZONE;
}

/** Extract wall-clock calendar and time parts for `epochMs` inside `timeZone`. */
export function getTimeZoneParts(epochMs: number, timeZone?: string): TimeZoneParts {
	const tz = normalizeTimeZone(timeZone);
	const parts = getFormatter(tz).formatToParts(new Date(epochMs));

	let year = 0;
	let month = 1;
	let day = 1;
	let hour = 0;
	let minute = 0;
	let second = 0;
	let weekday = 0;

	for (const part of parts) {
		switch (part.type) {
			case 'year':
				year = Number(part.value);
				break;
			case 'month':
				month = Number(part.value);
				break;
			case 'day':
				day = Number(part.value);
				break;
			case 'hour':
				hour = Number(part.value);
				if (hour === 24) hour = 0;
				break;
			case 'minute':
				minute = Number(part.value);
				break;
			case 'second':
				second = Number(part.value);
				break;
			case 'weekday':
				weekday = WEEKDAY_MAP[part.value] ?? 0;
				break;
		}
	}

	return { year, month, day, hour, minute, second, weekday };
}

function getOffsetMs(instantMs: number, timeZone: string): number {
	const truncated = Math.floor(instantMs / 1000) * 1000;
	const p = getTimeZoneParts(truncated, timeZone);
	const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
	return wallAsUtc - truncated;
}

/**
 * Convert a wall-clock calendar date `(year, month 1..12, day)` in `timeZone`
 * to the epoch-ms instant of midnight (`00:00:00.000`) in that timezone.
 * Out-of-range days (e.g. `day + 1` on month end) normalize cleanly via UTC calendar arithmetic.
 */
export function dateToStartOfDayMs(
	year: number,
	month: number,
	day: number,
	timeZone?: string
): number {
	const tz = normalizeTimeZone(timeZone);
	const normalized = new Date(Date.UTC(year, month - 1, day));
	const y = normalized.getUTCFullYear();
	const m = normalized.getUTCMonth() + 1;
	const d = normalized.getUTCDate();

	const utcGuess = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
	const t1 = utcGuess - getOffsetMs(utcGuess, tz);
	const t2 = utcGuess - getOffsetMs(t1, tz);

	const check = getTimeZoneParts(t2, tz);
	if (check.year === y && check.month === m && check.day === d) {
		return t2;
	}
	return t1;
}

/** Truncate `epochMs` to the start of its calendar day (`00:00:00.000`) in `timeZone`. */
export function startOfDayInTimeZone(epochMs: number, timeZone?: string): number {
	const tz = normalizeTimeZone(timeZone);
	const p = getTimeZoneParts(epochMs, tz);
	return dateToStartOfDayMs(p.year, p.month, p.day, tz);
}

/** Return the exact end of the calendar day (`23:59:59.999`) for `epochMs` in `timeZone`. */
export function endOfDayInTimeZone(epochMs: number, timeZone?: string): number {
	const tz = normalizeTimeZone(timeZone);
	const p = getTimeZoneParts(epochMs, tz);
	return dateToStartOfDayMs(p.year, p.month, p.day + 1, tz) - 1;
}

/** Signed number of calendar days between `fromEpochMs` and `toEpochMs` in `timeZone`. */
export function calendarDaysBetween(
	fromEpochMs: number,
	toEpochMs: number,
	timeZone?: string
): number {
	const tz = normalizeTimeZone(timeZone);
	const a = getTimeZoneParts(fromEpochMs, tz);
	const b = getTimeZoneParts(toEpochMs, tz);
	const aDayUtc = Date.UTC(a.year, a.month - 1, a.day);
	const bDayUtc = Date.UTC(b.year, b.month - 1, b.day);
	return Math.round((bDayUtc - aDayUtc) / DAY_MS);
}

/** Shift `epochMs` by `days` calendar days and return midnight (`00:00:00.000`) in `timeZone`. */
export function addDaysInTimeZone(epochMs: number, days: number, timeZone?: string): number {
	const tz = normalizeTimeZone(timeZone);
	const p = getTimeZoneParts(epochMs, tz);
	return dateToStartOfDayMs(p.year, p.month, p.day + days, tz);
}

/** Parse a `YYYY-MM-DD` date input string into midnight epoch ms in `timeZone`, or `null` if invalid. */
export function parseDateInputInTimeZone(dateStr: string, timeZone?: string): number | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
	if (!match) return null;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const check = new Date(Date.UTC(year, month - 1, day));
	if (
		check.getUTCFullYear() !== year ||
		check.getUTCMonth() + 1 !== month ||
		check.getUTCDate() !== day
	) {
		return null;
	}

	return dateToStartOfDayMs(year, month, day, timeZone);
}

/** Format `epochMs` as `YYYY-MM-DD` inside `timeZone`. */
export function formatDateInputInTimeZone(epochMs: number, timeZone?: string): string {
	const p = getTimeZoneParts(epochMs, timeZone);
	const yyyy = String(p.year).padStart(4, '0');
	const mm = String(p.month).padStart(2, '0');
	const dd = String(p.day).padStart(2, '0');
	return `${yyyy}-${mm}-${dd}`;
}

/** Return the list of supported IANA timezones (always including `'UTC'`). */
export function getSupportedTimeZones(): string[] {
	if (typeof Intl.supportedValuesOf === 'function') {
		const supported = Intl.supportedValuesOf('timeZone');
		if (supported.length > 0) {
			return supported.includes('UTC') ? supported : ['UTC', ...supported];
		}
	}
	return [...FALLBACK_TIMEZONES];
}
