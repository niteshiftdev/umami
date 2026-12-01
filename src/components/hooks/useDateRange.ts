import { createContext, useContext, useMemo } from 'react';
import { useLocale } from '@/components/hooks/useLocale';
import { useNavigation } from '@/components/hooks/useNavigation';
import { DATE_RANGE_CONFIG, DEFAULT_DATE_RANGE_VALUE } from '@/lib/constants';
import { getCompareDate, getOffsetDateRange, parseDateRange } from '@/lib/date';
import { getItem } from '@/lib/storage';

export const DateRangeContext = createContext<string | null>(null);

export function useDateRange(options: { ignoreOffset?: boolean; timezone?: string } = {}) {
  const overrideDate = useContext(DateRangeContext);
  const {
    query: { date = '', offset = 0, compare = 'prev' },
  } = useNavigation();
  const { locale } = useLocale();

  const effectiveDate = overrideDate || date;
  const effectiveOffset = overrideDate ? 0 : offset;

  const dateRange = useMemo(() => {
    const dateRangeObject = parseDateRange(
      effectiveDate || getItem(DATE_RANGE_CONFIG) || DEFAULT_DATE_RANGE_VALUE,
      locale,
      options.timezone,
    );

    return !options.ignoreOffset && effectiveOffset
      ? getOffsetDateRange(dateRangeObject, +effectiveOffset)
      : dateRangeObject;
  }, [effectiveDate, effectiveOffset, locale, options.ignoreOffset, options.timezone]);

  const dateCompare = getCompareDate(compare, dateRange.startDate, dateRange.endDate);

  return {
    date: effectiveDate,
    offset: effectiveOffset,
    compare,
    isAllTime: effectiveDate.endsWith(`:all`) || effectiveDate === 'all',
    isCustomRange: effectiveDate.startsWith('range:'),
    dateRange,
    dateCompare,
  };
}
