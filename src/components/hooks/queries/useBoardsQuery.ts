import type { ReactQueryOptions } from '@/lib/types';
import { useApi } from '../useApi';
import { useModified } from '../useModified';
import { usePagedQuery } from '../usePagedQuery';

export function useBoardsQuery(options?: ReactQueryOptions) {
  const { modified } = useModified('boards');
  const { get } = useApi();

  return usePagedQuery({
    queryKey: ['boards', { modified }],
    queryFn: pageParams => {
      return get('/boards', pageParams);
    },
    ...options,
  });
}
