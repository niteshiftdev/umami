import { addDays, endOfDay, startOfDay, subDays } from 'date-fns';
import { getCompareDate, getOffsetDateRange, parseDateRange } from '../date';

describe('parseDateRange -1day (Yesterday)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-01T02:30:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('returns previous calendar day in UTC with hourly unit and num 1', () => {
    const range = parseDateRange('-1day', 'en-US', 'UTC');

    expect(range.value).toBe('-1day');
    expect(range.unit).toBe('hour');
    expect(range.num).toBe(1);
    expect(range.offset).toBe(0);
    expect(range.startDate.getFullYear()).toBe(2026);
    expect(range.startDate.getMonth()).toBe(10); // November (0-indexed)
    expect(range.startDate.getDate()).toBe(30);
    expect(range.startDate.getHours()).toBe(0);
    expect(range.startDate.getMinutes()).toBe(0);
    expect(range.endDate.getDate()).toBe(30);
    expect(range.endDate.getHours()).toBe(23);
    expect(range.endDate.getMinutes()).toBe(59);
  });

  test('respects user timezone across midnight boundary', () => {
    // 2026-12-01T02:30:00Z is still 2026-11-30 21:30 in America/New_York, so yesterday is Nov 29
    const nyRange = parseDateRange('-1day', 'en-US', 'America/New_York');
    expect(nyRange.startDate.getFullYear()).toBe(2026);
    expect(nyRange.startDate.getMonth()).toBe(10);
    expect(nyRange.startDate.getDate()).toBe(29);
    expect(nyRange.endDate.getDate()).toBe(29);

    // 2026-12-01T02:30:00Z is 2026-12-01 11:30 in Asia/Tokyo, so yesterday is Nov 30
    const tokyoRange = parseDateRange('-1day', 'en-US', 'Asia/Tokyo');
    expect(tokyoRange.startDate.getFullYear()).toBe(2026);
    expect(tokyoRange.startDate.getMonth()).toBe(10);
    expect(tokyoRange.startDate.getDate()).toBe(30);
    expect(tokyoRange.endDate.getDate()).toBe(30);
  });

  test('getOffsetDateRange steps one day at a time for Yesterday', () => {
    const range = parseDateRange('-1day', 'en-US', 'UTC');

    const prev = getOffsetDateRange(range, -1);
    expect(prev.startDate).toEqual(startOfDay(subDays(range.startDate, 1)));
    expect(prev.endDate).toEqual(endOfDay(subDays(range.endDate, 1)));
    expect(prev.offset).toBe(-1);

    const next = getOffsetDateRange(range, 1);
    expect(next.startDate).toEqual(startOfDay(addDays(range.startDate, 1)));
    expect(next.endDate).toEqual(endOfDay(addDays(range.endDate, 1)));
    expect(next.offset).toBe(1);
  });

  test('getCompareDate computes previous period and year-over-year for Yesterday', () => {
    const range = parseDateRange('-1day', 'en-US', 'UTC');

    const prevCompare = getCompareDate('prev', range.startDate, range.endDate);
    expect(prevCompare.compare).toBe('prev');
    expect(prevCompare.startDate.getDate()).toBe(29);
    expect(prevCompare.endDate.getTime()).toBeLessThan(range.endDate.getTime());

    const yoyCompare = getCompareDate('yoy', range.startDate, range.endDate);
    expect(yoyCompare.compare).toBe('yoy');
    expect(yoyCompare.startDate.getFullYear()).toBe(2025);
    expect(yoyCompare.startDate.getMonth()).toBe(10);
    expect(yoyCompare.startDate.getDate()).toBe(30);
  });
});
