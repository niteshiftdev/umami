'use client';
import { Column, Text } from '@umami/react-zen';
import { DataGrid } from '@/components/common/DataGrid';
import { useBoardsQuery, useNavigation } from '@/components/hooks';
import { BoardAddButton } from './BoardAddButton';
import { BoardsTable } from './BoardsTable';

export function BoardsDataTable() {
  const query = useBoardsQuery();
  const {
    query: { search },
  } = useNavigation();

  const renderEmpty = () => (
    <Column alignItems="center" justifyContent="center" gap="4" paddingY="8">
      <Text color="muted">
        {search ? 'No boards match your search.' : 'You have no boards yet.'}
      </Text>
      {!search && <BoardAddButton />}
    </Column>
  );

  return (
    <DataGrid
      query={query}
      allowSearch={true}
      autoFocus={false}
      allowPaging={true}
      renderEmpty={renderEmpty}
    >
      {({ data }) =>
        Array.isArray(data) && data.length === 0 ? renderEmpty() : <BoardsTable data={data} />
      }
    </DataGrid>
  );
}
