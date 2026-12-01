import type { BoardData } from '@/lib/boards';
import { useApi } from '../useApi';
import { useModified } from '../useModified';

export function useBoardQuery(boardId: string) {
  const { get, useQuery } = useApi();
  const { modified } = useModified(`board:${boardId}`);

  return useQuery<BoardData>({
    queryKey: ['board', { boardId, modified }],
    queryFn: () => {
      return get(`/boards/${boardId}`);
    },
    enabled: !!boardId,
  });
}
