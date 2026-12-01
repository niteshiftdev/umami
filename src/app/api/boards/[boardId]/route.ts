import { z } from 'zod';
import { boardWidgetSchema } from '@/lib/boards';
import { parseRequest } from '@/lib/request';
import { json, notFound, ok, unauthorized } from '@/lib/response';
import { canDeleteBoard, canUpdateBoard, canViewBoard, canViewWebsite } from '@/permissions';
import { deleteBoard, getBoard, updateBoard } from '@/queries/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ boardId: string }> }) {
  const { auth, error } = await parseRequest(request);

  if (error) {
    return error();
  }

  const { boardId } = await params;

  const board = await getBoard(boardId);

  if (!board) {
    return notFound();
  }

  if (!(await canViewBoard(auth, boardId))) {
    return unauthorized();
  }

  return json(board);
}

export async function POST(request: Request, { params }: { params: Promise<{ boardId: string }> }) {
  const schema = z.object({
    name: z.string().trim().min(1).max(100).optional(),
    widgets: z.array(boardWidgetSchema).max(50).optional(),
  });

  const { auth, body, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  const { boardId } = await params;
  const { name, widgets } = body;

  const existing = await getBoard(boardId);

  if (!existing) {
    return notFound();
  }

  if (!(await canUpdateBoard(auth, boardId))) {
    return unauthorized();
  }

  if (widgets) {
    const uniqueWebsiteIds: string[] = Array.from(
      new Set(widgets.map((widget: { websiteId: string }) => widget.websiteId)),
    );
    for (const websiteId of uniqueWebsiteIds) {
      if (!(await canViewWebsite(auth, websiteId))) {
        return unauthorized();
      }
    }
  }

  const data: Record<string, any> = {};
  if (name !== undefined) {
    data.name = name;
  }
  if (widgets !== undefined) {
    data.widgets = widgets;
  }

  const board = await updateBoard(boardId, data);

  return json(board);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ boardId: string }> },
) {
  const { auth, error } = await parseRequest(request);

  if (error) {
    return error();
  }

  const { boardId } = await params;

  const existing = await getBoard(boardId);

  if (!existing) {
    return notFound();
  }

  if (!(await canDeleteBoard(auth, boardId))) {
    return unauthorized();
  }

  await deleteBoard(boardId);

  return ok();
}
