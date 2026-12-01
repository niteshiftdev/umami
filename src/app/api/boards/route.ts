import { z } from 'zod';
import { boardWidgetSchema } from '@/lib/boards';
import { uuid } from '@/lib/crypto';
import { getQueryFilters, parseRequest } from '@/lib/request';
import { json, unauthorized } from '@/lib/response';
import { pagingParams, searchParams } from '@/lib/schema';
import { canViewWebsite } from '@/permissions';
import { createBoard, getUserBoards } from '@/queries/prisma';

export async function GET(request: Request) {
  const schema = z.object({
    ...pagingParams,
    ...searchParams,
  });

  const { auth, query, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  const filters = await getQueryFilters(query);

  const boards = await getUserBoards(auth.user.id, filters);

  return json(boards);
}

export async function POST(request: Request) {
  const schema = z.object({
    name: z.string().trim().min(1).max(100),
    widgets: z.array(boardWidgetSchema).max(50).optional(),
    id: z.uuid().nullable().optional(),
  });

  const { auth, body, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  const { id, name, widgets = [] } = body;

  const uniqueWebsiteIds: string[] = Array.from(
    new Set(widgets.map((widget: { websiteId: string }) => widget.websiteId)),
  );
  for (const websiteId of uniqueWebsiteIds) {
    if (!(await canViewWebsite(auth, websiteId))) {
      return unauthorized();
    }
  }

  const result = await createBoard({
    id: id ?? uuid(),
    name,
    widgets,
    userId: auth.user.id,
  });

  return json(result);
}
