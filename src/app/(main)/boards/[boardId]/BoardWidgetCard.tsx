'use client';
import type { DraggableProvidedDragHandleProps } from '@hello-pangea/dnd';
import { Button, Column, Heading, Icon, Row, Text } from '@umami/react-zen';
import Link from 'next/link';
import { WebsiteChart } from '@/app/(main)/websites/[websiteId]/WebsiteChart';
import { WebsiteMetricsBar } from '@/app/(main)/websites/[websiteId]/WebsiteMetricsBar';
import { Panel } from '@/components/common/Panel';
import { DateRangeContext, useMessages } from '@/components/hooks';
import { ArrowDown, ArrowUp, Edit, GripVertical, Trash } from '@/components/icons';
import { EventsChart } from '@/components/metrics/EventsChart';
import { MetricsTable } from '@/components/metrics/MetricsTable';
import { WeeklyTraffic } from '@/components/metrics/WeeklyTraffic';
import { WorldMap } from '@/components/metrics/WorldMap';
import { type BoardWidget, getBoardDateRangeLabel, getBoardMetricLabel } from '@/lib/boards';

export interface BoardWidgetCardProps {
  widget: BoardWidget;
  websiteName?: string;
  isEditing?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  onEdit?: (widget: BoardWidget) => void;
  onRemove?: (widgetId: string) => void;
  onMoveUp?: (widgetId: string) => void;
  onMoveDown?: (widgetId: string) => void;
}

export function BoardWidgetCard({
  widget,
  websiteName,
  isEditing = false,
  isFirst = false,
  isLast = false,
  dragHandleProps,
  onEdit,
  onRemove,
  onMoveUp,
  onMoveDown,
}: BoardWidgetCardProps) {
  const { formatMessage, labels } = useMessages();
  const title = widget.title || getBoardMetricLabel(widget.metric);
  const dateLabel = getBoardDateRangeLabel(widget.dateRange);

  const renderChart = () => {
    switch (widget.metric) {
      case 'pageviews':
        return <WebsiteChart websiteId={widget.websiteId} />;
      case 'stats':
        return <WebsiteMetricsBar websiteId={widget.websiteId} />;
      case 'worldmap':
        return <WorldMap websiteId={widget.websiteId} />;
      case 'weekly':
        return <WeeklyTraffic websiteId={widget.websiteId} />;
      case 'events':
        return <EventsChart websiteId={widget.websiteId} />;
      default:
        return (
          <MetricsTable
            websiteId={widget.websiteId}
            type={widget.metric}
            title={getBoardMetricLabel(widget.metric)}
            metric={formatMessage(labels.visitors)}
            limit={10}
            allowDownload={false}
            showMore={false}
            filterLink={false}
          />
        );
    }
  };

  return (
    <Panel
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <Row justifyContent="space-between" alignItems="flex-start" gap="3">
        <Row alignItems="center" gap="2" style={{ minWidth: 0 }}>
          {isEditing && (
            <div
              {...dragHandleProps}
              data-test={`widget-drag-handle-${widget.id}`}
              style={{
                cursor: 'grab',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                opacity: 0.6,
              }}
              title="Drag to reorder"
            >
              <Icon size="sm">
                <GripVertical />
              </Icon>
            </div>
          )}
          <Column gap="1" style={{ minWidth: 0 }}>
            <Heading size="2" style={{ margin: 0 }}>
              {title}
            </Heading>
            <Row alignItems="center" gap="2" wrap="wrap">
              <Link
                href={`/websites/${widget.websiteId}`}
                style={{ fontSize: '0.85rem', textDecoration: 'none' }}
              >
                <Text color="muted" size="2">
                  {websiteName || widget.websiteId}
                </Text>
              </Link>
              <Text color="muted" size="2">
                ·
              </Text>
              <Text color="muted" size="2">
                {dateLabel}
              </Text>
            </Row>
          </Column>
        </Row>

        {isEditing && (
          <Row alignItems="center" gap="1">
            <Button
              variant="quiet"
              size="sm"
              isDisabled={isFirst}
              onPress={() => onMoveUp?.(widget.id)}
              aria-label="Move widget up"
              data-test={`widget-move-up-${widget.id}`}
            >
              <Icon size="sm">
                <ArrowUp />
              </Icon>
            </Button>
            <Button
              variant="quiet"
              size="sm"
              isDisabled={isLast}
              onPress={() => onMoveDown?.(widget.id)}
              aria-label="Move widget down"
              data-test={`widget-move-down-${widget.id}`}
            >
              <Icon size="sm">
                <ArrowDown />
              </Icon>
            </Button>
            <Button
              variant="quiet"
              size="sm"
              onPress={() => onEdit?.(widget)}
              aria-label="Edit widget"
              data-test={`widget-edit-${widget.id}`}
            >
              <Icon size="sm">
                <Edit />
              </Icon>
            </Button>
            <Button
              variant="quiet"
              size="sm"
              onPress={() => onRemove?.(widget.id)}
              aria-label="Remove widget"
              data-test={`widget-remove-${widget.id}`}
            >
              <Icon size="sm">
                <Trash />
              </Icon>
            </Button>
          </Row>
        )}
      </Row>

      <div style={{ flex: 1, minHeight: widget.metric === 'stats' ? '136px' : '320px' }}>
        <DateRangeContext.Provider value={widget.dateRange}>
          {renderChart()}
        </DateRangeContext.Provider>
      </div>
    </Panel>
  );
}
