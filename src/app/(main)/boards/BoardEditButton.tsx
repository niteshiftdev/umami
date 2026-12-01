'use client';
import { useMessages } from '@/components/hooks';
import { Edit } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';
import { BoardEditForm } from './BoardEditForm';

export function BoardEditButton({ boardId, name }: { boardId: string; name: string }) {
  const { formatMessage, labels } = useMessages();

  return (
    <DialogButton icon={<Edit />} title={formatMessage(labels.edit)} variant="quiet" width="400px">
      {({ close }) => <BoardEditForm boardId={boardId} name={name} onClose={close} />}
    </DialogButton>
  );
}
