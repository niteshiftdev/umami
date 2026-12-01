'use client';
import { DataGrid } from '@/components/common/DataGrid';
import { useBoardsQuery } from '@/components/hooks';
import { BoardsTable } from './BoardsTable';

export function BoardsDataTable() {
  const query = useBoardsQuery();

  return (
    <DataGrid query={query} allowSearch={true} autoFocus={false} allowPaging={true}>
      {({ data }) => <BoardsTable data={data} />}
    </DataGrid>
  );
}
