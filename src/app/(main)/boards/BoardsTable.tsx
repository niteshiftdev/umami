'use client';
import { DataColumn, DataTable, type DataTableProps, Row, Text } from '@umami/react-zen';
import Link from 'next/link';
import { DateDistance } from '@/components/common/DateDistance';
import { useMessages } from '@/components/hooks';
import { BoardDeleteButton } from './BoardDeleteButton';
import { BoardEditButton } from './BoardEditButton';

export function BoardsTable(props: DataTableProps) {
  const { formatMessage, labels } = useMessages();

  return (
    <DataTable {...props}>
      <DataColumn id="name" label={formatMessage(labels.name)}>
        {({ id, name }: any) => {
          return <Link href={`/boards/${id}`}>{name}</Link>;
        }}
      </DataColumn>
      <DataColumn id="widgets" label="Widgets">
        {({ widgets }: any) => {
          const count = Array.isArray(widgets) ? widgets.length : 0;
          return (
            <Text color="muted">
              {count} {count === 1 ? 'widget' : 'widgets'}
            </Text>
          );
        }}
      </DataColumn>
      <DataColumn id="created" label={formatMessage(labels.created)}>
        {(row: any) => (row.createdAt ? <DateDistance date={new Date(row.createdAt)} /> : null)}
      </DataColumn>
      <DataColumn id="action" align="end" width="100px">
        {(row: any) => {
          const { id, name } = row;

          return (
            <Row>
              <BoardEditButton boardId={id} name={name} />
              <BoardDeleteButton boardId={id} name={name} />
            </Row>
          );
        }}
      </DataColumn>
    </DataTable>
  );
}
