import { Button, IconLabel, Tooltip, TooltipTrigger } from '@umami/react-zen';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { Copy } from '@/components/icons';
import { getDuplicateSegmentName } from './getDuplicateSegmentName';

export function SegmentDuplicateButton({
  websiteId,
  name,
  type,
  parameters,
  existingNames,
  onSave,
}: {
  websiteId: string;
  name: string;
  type: string;
  parameters: Record<string, any>;
  existingNames: string[];
  onSave?: () => void;
}) {
  const { formatMessage, labels, messages, getErrorMessage } = useMessages();
  const { mutate, isPending, touch, toast } = useUpdateQuery(`/websites/${websiteId}/segments`);

  const handleDuplicate = () => {
    const duplicateName = getDuplicateSegmentName(name, existingNames, {
      formatCopy: base => formatMessage(labels.copyName, { name: base }),
      formatNumberedCopy: (base, n) => formatMessage(labels.copyNameNumbered, { name: base, n }),
    });

    mutate(
      {
        type,
        name: duplicateName,
        parameters,
      },
      {
        onSuccess: () => {
          toast(formatMessage(messages.saved));
          touch('segments');
          onSave?.();
        },
        onError: error => {
          toast(getErrorMessage(error));
        },
      },
    );
  };

  return (
    <TooltipTrigger delay={0}>
      <Button
        variant="quiet"
        onPress={handleDuplicate}
        isDisabled={isPending}
        aria-label={formatMessage(labels.duplicate)}
      >
        <IconLabel icon={<Copy />} />
      </Button>
      <Tooltip>{formatMessage(labels.duplicate)}</Tooltip>
    </TooltipTrigger>
  );
}
