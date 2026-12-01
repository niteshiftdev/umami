import { z } from 'zod';

export const BOARD_WIDGET_METRICS = [
  'pageviews',
  'stats',
  'path',
  'referrer',
  'channel',
  'browser',
  'os',
  'device',
  'country',
  'region',
  'city',
  'event',
  'worldmap',
  'weekly',
  'events',
] as const;

export type BoardWidgetMetric = (typeof BOARD_WIDGET_METRICS)[number];

export const BOARD_DATE_RANGES = [
  { value: '0day', label: 'Today' },
  { value: '24hour', label: 'Last 24 hours' },
  { value: '0week', label: 'This week' },
  { value: '7day', label: 'Last 7 days' },
  { value: '0month', label: 'This month' },
  { value: '30day', label: 'Last 30 days' },
  { value: '90day', label: 'Last 90 days' },
  { value: '0year', label: 'This year' },
  { value: '6month', label: 'Last 6 months' },
  { value: '12month', label: 'Last 12 months' },
] as const;

export const BOARD_METRIC_OPTIONS: {
  value: BoardWidgetMetric;
  label: string;
  category: 'overview' | 'table' | 'chart';
}[] = [
  { value: 'pageviews', label: 'Pageviews & Sessions', category: 'overview' },
  { value: 'stats', label: 'Key Stats Summary', category: 'overview' },
  { value: 'path', label: 'Top Pages', category: 'table' },
  { value: 'referrer', label: 'Top Referrers', category: 'table' },
  { value: 'channel', label: 'Channels', category: 'table' },
  { value: 'browser', label: 'Browsers', category: 'table' },
  { value: 'os', label: 'Operating Systems', category: 'table' },
  { value: 'device', label: 'Devices', category: 'table' },
  { value: 'country', label: 'Countries', category: 'table' },
  { value: 'region', label: 'Regions', category: 'table' },
  { value: 'city', label: 'Cities', category: 'table' },
  { value: 'event', label: 'Top Events', category: 'table' },
  { value: 'worldmap', label: 'World Map', category: 'chart' },
  { value: 'weekly', label: 'Weekly Traffic', category: 'chart' },
  { value: 'events', label: 'Events Over Time', category: 'chart' },
];

export const boardWidgetSchema = z.object({
  id: z.string().min(1).max(64),
  websiteId: z.uuid(),
  metric: z.enum(BOARD_WIDGET_METRICS),
  dateRange: z.string().min(1).max(64),
  title: z.string().max(100).optional(),
});

export type BoardWidget = z.infer<typeof boardWidgetSchema>;

export interface BoardData {
  id: string;
  name: string;
  widgets: BoardWidget[];
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export function getBoardMetricLabel(metric: string): string {
  return BOARD_METRIC_OPTIONS.find(m => m.value === metric)?.label || metric;
}

export function getBoardDateRangeLabel(dateRange: string): string {
  return BOARD_DATE_RANGES.find(r => r.value === dateRange)?.label || dateRange;
}
