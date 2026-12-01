'use client';
import {
  Button,
  Form,
  FormField,
  FormSubmitButton,
  Row,
  TextField,
  useToast,
} from '@umami/react-zen';
import { useMessages, useModified, useUpdateQuery } from '@/components/hooks';

export function BoardEditForm({
  boardId,
  name,
  onSave,
  onClose,
}: {
  boardId: string;
  name: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { formatMessage, labels, messages } = useMessages();
  const { toast } = useToast();
  const { touch } = useModified();
  const { mutateAsync, error, isPending } = useUpdateQuery(`/boards/${boardId}`);

  const handleSubmit = async (data: { name: string }) => {
    await mutateAsync(data, {
      onSuccess: async () => {
        toast(formatMessage(messages.saved));
        touch('boards');
        touch(`board:${boardId}`);
        onSave?.();
        onClose?.();
      },
    });
  };

  return (
    <Form onSubmit={handleSubmit} error={error?.message} values={{ name }}>
      <FormField
        label={formatMessage(labels.name)}
        data-test="input-board-name"
        name="name"
        rules={{ required: formatMessage(labels.required) }}
      >
        <TextField autoComplete="off" autoFocus />
      </FormField>

      <Row justifyContent="flex-end" paddingTop="3" gap="3">
        {onClose && (
          <Button isDisabled={isPending} onPress={onClose}>
            {formatMessage(labels.cancel)}
          </Button>
        )}
        <FormSubmitButton data-test="button-submit" isDisabled={isPending}>
          {formatMessage(labels.save)}
        </FormSubmitButton>
      </Row>
    </Form>
  );
}
