import type { Auth } from '@/lib/types';
import { getBoard } from '@/queries/prisma';

export async function canViewBoard({ user }: Auth, boardId: string) {
  const board = await getBoard(boardId);

  if (!board) {
    return false;
  }

  if (user?.isAdmin) {
    return true;
  }

  return user.id === board.userId;
}

export async function canUpdateBoard({ user }: Auth, boardId: string) {
  const board = await getBoard(boardId);

  if (!board) {
    return false;
  }

  if (user?.isAdmin) {
    return true;
  }

  return user.id === board.userId;
}

export async function canDeleteBoard({ user }: Auth, boardId: string) {
  const board = await getBoard(boardId);

  if (!board) {
    return false;
  }

  if (user?.isAdmin) {
    return true;
  }

  return user.id === board.userId;
}
