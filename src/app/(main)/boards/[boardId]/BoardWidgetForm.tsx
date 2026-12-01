'use client';
import { Button, Column, Label, ListItem, Row, Select, Text, TextField } from '@umami/react-zen';
import { useState } from 'react';
import { useMessages } from '@/components/hooks';
import {
  BOARD_DATE_RANGES,
  BOARD_METRIC_OPTIONS,
  type BoardWidget,
  type BoardWidgetMetric,
} from '@/lib/boards';

export interface BoardWidgetFormProps {
  websites: { id: string; name: string; domain?: string }[];
  initialWidget?: BoardWidget | null;
  onSave: (widget: BoardWidget) => void;
  onClose: () => void;
}

export function BoardWidgetForm({
  websites,
  initialWidget,
  onSave,
  onClose,
}: BoardWidgetFormProps) {
  const { formatMessage, labels } = useMessages();
  const [websiteId, setWebsiteId] = useState<string>(
    initialWidget?.websiteId || websites[0]?.id || '',
  );
  const [metric, setMetric] = useState<BoardWidgetMetric>(initialWidget?.metric || 'pageviews');
  const [dateRange, setDateRange] = useState<string>(initialWidget?.dateRange || '7day');
  const [title, setTitle] = useState<string>(initialWidget?.title || '');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!websiteId) {
      setError('Please select a website.');
      return;
    }

    const id =
      initialWidget?.id ||
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

    onSave({
      id,
      websiteId,
      metric,
      dateRange,
      title: title.trim() || undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Column gap="4">
        {error && (
          <Text color="danger" size="2">
            {error}
          </Text>
        )}

        <Column gap="1">
          <Label>{formatMessage(labels.website)}</Label>
          {websites.length === 0 ? (
            <Text color="muted" size="2">
              No websites available. Add a website first.
            </Text>
          ) : (
            <Select
              value={websiteId}
              onChange={val => {
                setWebsiteId(String(val));
                setError('');
              }}
              data-test="select-widget-website"
            >
              {websites.map(site => (
                <ListItem key={site.id} id={site.id}>
                  {site.name}
                </ListItem>
              ))}
            </Select>
          )}
        </Column>

        <Column gap="1">
          <Label>Metric</Label>
          <Select
            value={metric}
            onChange={val => setMetric(String(val) as BoardWidgetMetric)}
            data-test="select-widget-metric"
          >
            {BOARD_METRIC_OPTIONS.map(opt => (
              <ListItem key={opt.value} id={opt.value}>
                {opt.label}
              </ListItem>
            ))}
          </Select>
        </Column>

        <Column gap="1">
          <Label>Date range</Label>
          <Select
            value={dateRange}
            onChange={val => setDateRange(String(val))}
            data-test="select-widget-daterange"
          >
            {BOARD_DATE_RANGES.map(opt => (
              <ListItem key={opt.value} id={opt.value}>
                {opt.label}
              </ListItem>
            ))}
          </Select>
        </Column>

        <Column gap="1">
          <Label>Custom title (optional)</Label>
          <TextField
            value={title}
            onChange={setTitle}
            placeholder="Defaults to metric name"
            autoComplete="off"
            data-test="input-widget-title"
          />
        </Column>

        <Row justifyContent="flex-end" paddingTop="2" gap="3">
          <Button type="button" onPress={onClose}>
            {formatMessage(labels.cancel)}
          </Button>
          <Button
            type="submit"
            variant="primary"
            isDisabled={!websiteId}
            data-test="button-widget-save"
          >
            {initialWidget ? formatMessage(labels.save) : 'Add widget'}
          </Button>
        </Row>
      </Column>
    </form>
  );
}
