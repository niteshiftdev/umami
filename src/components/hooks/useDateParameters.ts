import { useDateRange } from './useDateRange';
import { useTimezone } from './useTimezone';

export function useDateParameters() {
  const {
    dateRange: { startDate, endDate, unit, value },
  } = useDateRange();
  const { timezone, toUtc, localToUtc, canonicalizeTimezone } = useTimezone();
  const convertToUtc = value === 'yesterday' ? toUtc : localToUtc;
  const start = convertToUtc(startDate);
  const end = convertToUtc(endDate);

  return {
    startAt: +start,
    endAt: +end,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    unit,
    timezone: canonicalizeTimezone(timezone),
  };
}
