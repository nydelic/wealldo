import { describe, it, expect } from 'vitest';
import {
	DEFAULT_TIMEZONE,
	addDaysInTimeZone,
	calendarDaysBetween,
	dateToStartOfDayMs,
	endOfDayInTimeZone,
	formatDateInputInTimeZone,
	getSupportedTimeZones,
	getTimeZoneParts,
	isValidTimeZone,
	normalizeTimeZone,
	parseDateInputInTimeZone,
	startOfDayInTimeZone
} from './timezone';

describe('timezone utilities', () => {
	it('validates and normalizes IANA timezones', () => {
		expect(isValidTimeZone('UTC')).toBe(true);
		expect(isValidTimeZone('Europe/Zurich')).toBe(true);
		expect(isValidTimeZone('America/New_York')).toBe(true);

		expect(isValidTimeZone('')).toBe(false);
		expect(isValidTimeZone('   ')).toBe(false);
		expect(isValidTimeZone(' Europe/Zurich ')).toBe(false);
		expect(isValidTimeZone('Mars/Olympus_Mons')).toBe(false);
		expect(isValidTimeZone('a'.repeat(101))).toBe(false);

		expect(normalizeTimeZone('Europe/Zurich')).toBe('Europe/Zurich');
		expect(normalizeTimeZone('Invalid/Zone')).toBe(DEFAULT_TIMEZONE);
		expect(normalizeTimeZone(undefined)).toBe(DEFAULT_TIMEZONE);
		expect(normalizeTimeZone(null)).toBe(DEFAULT_TIMEZONE);
	});

	it('computes start and end of day accurately across timezones', () => {
		// 2026-06-10T22:30:00Z -> already June 11 in Europe/Zurich (UTC+2), still June 10 in America/New_York (UTC-4) & UTC
		const instant = Date.UTC(2026, 5, 10, 22, 30, 0);

		expect(formatDateInputInTimeZone(instant, 'UTC')).toBe('2026-06-10');
		expect(formatDateInputInTimeZone(instant, 'Europe/Zurich')).toBe('2026-06-11');
		expect(formatDateInputInTimeZone(instant, 'America/New_York')).toBe('2026-06-10');

		// Midnight in Zurich (UTC+2) on 2026-06-11 is 2026-06-10T22:00:00Z
		expect(startOfDayInTimeZone(instant, 'Europe/Zurich')).toBe(Date.UTC(2026, 5, 10, 22, 0, 0));
		expect(endOfDayInTimeZone(instant, 'Europe/Zurich')).toBe(
			Date.UTC(2026, 5, 11, 21, 59, 59, 999)
		);

		// Midnight in New York (UTC-4) on 2026-06-10 is 2026-06-10T04:00:00Z
		expect(startOfDayInTimeZone(instant, 'America/New_York')).toBe(Date.UTC(2026, 5, 10, 4, 0, 0));
		expect(endOfDayInTimeZone(instant, 'America/New_York')).toBe(
			Date.UTC(2026, 5, 11, 3, 59, 59, 999)
		);
	});

	it('handles DST spring-forward and fall-back transitions without drifting off midnight', () => {
		// Europe/Zurich 2026 spring-forward: Sunday 2026-03-29 (02:00 CET -> 03:00 CEST, 23-hour day)
		const springDayStart = dateToStartOfDayMs(2026, 3, 29, 'Europe/Zurich');
		expect(springDayStart).toBe(Date.UTC(2026, 2, 28, 23, 0, 0)); // 00:00 CET (UTC+1)
		const springDayEnd = endOfDayInTimeZone(springDayStart, 'Europe/Zurich');
		expect(springDayEnd).toBe(Date.UTC(2026, 2, 29, 21, 59, 59, 999)); // 23:59:59.999 CEST (UTC+2)
		// Next day midnight is only 23 hours later
		expect(addDaysInTimeZone(springDayStart, 1, 'Europe/Zurich') - springDayStart).toBe(
			23 * 60 * 60 * 1000
		);

		// Europe/Zurich 2026 fall-back: Sunday 2026-10-25 (03:00 CEST -> 02:00 CET, 25-hour day)
		const fallDayStart = dateToStartOfDayMs(2026, 9 + 1, 25, 'Europe/Zurich');
		expect(fallDayStart).toBe(Date.UTC(2026, 9, 24, 22, 0, 0)); // 00:00 CEST (UTC+2)
		const fallNextStart = addDaysInTimeZone(fallDayStart, 1, 'Europe/Zurich');
		expect(fallNextStart - fallDayStart).toBe(25 * 60 * 60 * 1000);
		expect(getTimeZoneParts(fallNextStart, 'Europe/Zurich')).toMatchObject({
			year: 2026,
			month: 10,
			day: 26,
			hour: 0,
			minute: 0
		});
	});

	it('computes calendarDaysBetween consistently on 23h/25h DST days and across timezones', () => {
		const springDue = parseDateInputInTimeZone('2026-03-29', 'Europe/Zurich')!;
		const nextDayAfternoon = Date.UTC(2026, 2, 30, 12, 0, 0);
		expect(calendarDaysBetween(springDue, nextDayAfternoon, 'Europe/Zurich')).toBe(1);

		const due = parseDateInputInTimeZone('2026-06-10', 'Europe/Zurich')!; // 2026-06-09T22:00:00Z
		const completedSameAfternoon = Date.UTC(2026, 5, 10, 12, 0, 0); // 14:00 Zurich on June 10
		expect(calendarDaysBetween(due, completedSameAfternoon, 'Europe/Zurich')).toBe(0);
		expect(calendarDaysBetween(due, completedSameAfternoon, 'UTC')).toBe(1);
	});

	it('parses YYYY-MM-DD inputs strictly and lists supported timezones', () => {
		expect(parseDateInputInTimeZone('2026-06-10', 'UTC')).toBe(Date.UTC(2026, 5, 10, 0, 0, 0));
		expect(parseDateInputInTimeZone('2026-02-30', 'UTC')).toBeNull();
		expect(parseDateInputInTimeZone('not-a-date', 'UTC')).toBeNull();

		const zones = getSupportedTimeZones();
		expect(zones).toContain('UTC');
		expect(zones.length).toBeGreaterThan(10);
	});
});
