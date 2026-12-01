'use client';
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import {
  Button,
  Column,
  Dialog,
  Heading,
  Icon,
  Modal,
  Row,
  Text,
  TextField,
  useToast,
} from '@umami/react-zen';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { PageBody } from '@/components/common/PageBody';
import { Panel } from '@/components/common/Panel';
import {
  useBoardQuery,
  useLoginQuery,
  useMessages,
  useModified,
  useUpdateQuery,
  useUserWebsitesQuery,
} from '@/components/hooks';
import { ArrowLeft, Check, Edit, Plus, X } from '@/components/icons';
import { WebsiteDateFilter } from '@/components/input/WebsiteDateFilter';
import type { BoardWidget } from '@/lib/boards';
import { BoardWidgetCard } from './BoardWidgetCard';
import { BoardWidgetForm } from './BoardWidgetForm';

export function Board({ boardId }: { boardId: string }) {
  const { formatMessage, labels, messages } = useMessages();
  const { toast } = useToast();
  const { touch } = useModified();

  const { user } = useLoginQuery();
  const { data: board, isLoading, error } = useBoardQuery(boardId);
  const { data: websitesResult } = useUserWebsitesQuery({ userId: user?.id }, { pageSize: 100 });
  const { mutateAsync: saveBoard, isPending: isSaving } = useUpdateQuery(`/boards/${boardId}`);

  const [isEditing, setIsEditing] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftWidgets, setDraftWidgets] = useState<BoardWidget[]>([]);
  const [modalWidget, setModalWidget] = useState<BoardWidget | 'new' | null>(null);

  useEffect(() => {
    if (board && !isEditing && !isEditingTitle) {
      setDraftName(board.name);
      setDraftWidgets(Array.isArray(board.widgets) ? board.widgets : []);
    }
  }, [board, isEditing, isEditingTitle]);

  const websites = useMemo(
    () => (Array.isArray(websitesResult?.data) ? websitesResult.data : []),
    [websitesResult],
  );

  const websiteNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const site of websites) {
      map[site.id] = site.name;
    }
    return map;
  }, [websites]);

  const widgets = isEditing ? draftWidgets : Array.isArray(board?.widgets) ? board.widgets : [];

  const handleSaveTitle = async () => {
    if (!board) {
      return;
    }
    const trimmedName = draftName.trim();
    if (!trimmedName || trimmedName === board.name) {
      setDraftName(board.name);
      setIsEditingTitle(false);
      return;
    }

    await saveBoard(
      { name: trimmedName },
      {
        onSuccess: () => {
          toast(formatMessage(messages.saved));
          touch(`board:${boardId}`);
          touch('boards');
          setIsEditingTitle(false);
        },
      },
    );
  };

  const handleStartEdit = () => {
    if (board) {
      setDraftName(board.name);
      setDraftWidgets(Array.isArray(board.widgets) ? [...board.widgets] : []);
    }
    setIsEditingTitle(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (board) {
      setDraftName(board.name);
      setDraftWidgets(Array.isArray(board.widgets) ? [...board.widgets] : []);
    }
    setIsEditing(false);
  };

  const handleSaveBoard = async () => {
    const trimmedName = draftName.trim();
    if (!trimmedName) {
      toast('Board name is required.');
      return;
    }

    await saveBoard(
      {
        name: trimmedName,
        widgets: draftWidgets,
      },
      {
        onSuccess: () => {
          toast(formatMessage(messages.saved));
          touch(`board:${boardId}`);
          touch('boards');
          setIsEditing(false);
        },
      },
    );
  };

  const handleSaveWidget = (widget: BoardWidget) => {
    setDraftWidgets(prev => {
      const idx = prev.findIndex(w => w.id === widget.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = widget;
        return next;
      }
      return [...prev, widget];
    });
  };

  const handleRemoveWidget = (widgetId: string) => {
    setDraftWidgets(prev => prev.filter(w => w.id !== widgetId));
  };

  const handleMoveWidget = (widgetId: string, direction: -1 | 1) => {
    setDraftWidgets(prev => {
      const idx = prev.findIndex(w => w.id === widgetId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source } = result;
    if (!destination || destination.index === source.index) {
      return;
    }
    setDraftWidgets(prev => {
      const next = [...prev];
      const [moved] = next.splice(source.index, 1);
      next.splice(destination.index, 0, moved);
      return next;
    });
  };

  return (
    <PageBody>
      <LoadingPanel data={board} isLoading={isLoading} error={error}>
        {board && (
          <Column gap="6" margin="2">
            <Row
              justifyContent="space-between"
              alignItems="center"
              gap="4"
              wrap="wrap"
              paddingY="3"
              border="bottom"
            >
              <Row alignItems="center" gap="3">
                <Link href="/boards">
                  <Button variant="quiet" size="sm" aria-label="Back to boards">
                    <Icon size="sm">
                      <ArrowLeft />
                    </Icon>
                  </Button>
                </Link>
                {isEditing || isEditingTitle ? (
                  <TextField
                    value={draftName}
                    onChange={setDraftName}
                    aria-label="Board name"
                    data-test="input-board-title"
                    autoFocus={isEditingTitle}
                    style={{ minWidth: '240px' }}
                    onBlur={() => {
                      if (isEditingTitle && !isEditing) {
                        handleSaveTitle();
                      }
                    }}
                    onKeyDown={e => {
                      if (isEditingTitle && !isEditing) {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveTitle();
                        } else if (e.key === 'Escape') {
                          setDraftName(board.name);
                          setIsEditingTitle(false);
                        }
                      }
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    data-test="button-board-title-inline"
                    onClick={() => {
                      setDraftName(board.name);
                      setIsEditingTitle(true);
                    }}
                    title="Click to rename board"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px 8px',
                      margin: '-4px -8px',
                      borderRadius: '6px',
                      cursor: 'text',
                      textAlign: 'left',
                    }}
                  >
                    <Heading size="4" style={{ margin: 0 }}>
                      {board.name}
                    </Heading>
                  </button>
                )}
              </Row>

              <Row alignItems="center" gap="3" wrap="wrap">
                {!isEditing && <WebsiteDateFilter showAllTime={false} />}
                {isEditing ? (
                  <Row alignItems="center" gap="2">
                    <Button onPress={() => setModalWidget('new')} data-test="button-add-widget">
                      <Icon size="sm">
                        <Plus />
                      </Icon>
                      <Text>Add widget</Text>
                    </Button>
                    <Button
                      variant="quiet"
                      isDisabled={isSaving}
                      onPress={handleCancelEdit}
                      data-test="button-cancel-edit"
                    >
                      <Icon size="sm">
                        <X />
                      </Icon>
                      <Text>{formatMessage(labels.cancel)}</Text>
                    </Button>
                    <Button
                      variant="primary"
                      isDisabled={isSaving}
                      onPress={handleSaveBoard}
                      data-test="button-save-board"
                    >
                      <Icon size="sm">
                        <Check />
                      </Icon>
                      <Text>{formatMessage(labels.save)}</Text>
                    </Button>
                  </Row>
                ) : (
                  <Button onPress={handleStartEdit} data-test="button-edit-board">
                    <Icon size="sm">
                      <Edit />
                    </Icon>
                    <Text>{formatMessage(labels.edit)}</Text>
                  </Button>
                )}
              </Row>
            </Row>

            {widgets.length === 0 ? (
              <Panel>
                <Column alignItems="center" justifyContent="center" gap="4" paddingY="8">
                  <Text color="muted">This board has no widgets yet.</Text>
                  <Button
                    variant="primary"
                    data-test="button-add-first-widget"
                    onPress={() => {
                      if (!isEditing) {
                        handleStartEdit();
                      }
                      setModalWidget('new');
                    }}
                  >
                    <Icon size="sm">
                      <Plus />
                    </Icon>
                    <Text>Add widget</Text>
                  </Button>
                </Column>
              </Panel>
            ) : isEditing ? (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="board-widgets">
                  {provided => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                      }}
                    >
                      {widgets.map((widget, index) => (
                        <Draggable key={widget.id} draggableId={widget.id} index={index}>
                          {dragProvided => (
                            <div ref={dragProvided.innerRef} {...dragProvided.draggableProps}>
                              <BoardWidgetCard
                                widget={widget}
                                websiteName={websiteNameMap[widget.websiteId]}
                                isEditing={true}
                                isFirst={index === 0}
                                isLast={index === widgets.length - 1}
                                dragHandleProps={dragProvided.dragHandleProps}
                                onEdit={w => setModalWidget(w)}
                                onRemove={handleRemoveWidget}
                                onMoveUp={id => handleMoveWidget(id, -1)}
                                onMoveDown={id => handleMoveWidget(id, 1)}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
                  gap: '16px',
                }}
              >
                {widgets.map(widget => (
                  <div
                    key={widget.id}
                    style={widget.metric === 'stats' ? { gridColumn: '1 / -1' } : undefined}
                  >
                    <BoardWidgetCard
                      widget={widget}
                      websiteName={websiteNameMap[widget.websiteId]}
                    />
                  </div>
                ))}
              </div>
            )}

            <Modal
              isOpen={modalWidget !== null}
              onOpenChange={open => !open && setModalWidget(null)}
            >
              <Dialog
                title={modalWidget === 'new' ? 'Add widget' : 'Edit widget'}
                style={{ width: 460 }}
              >
                {({ close }) => (
                  <BoardWidgetForm
                    websites={websites}
                    initialWidget={modalWidget === 'new' ? null : modalWidget}
                    onSave={handleSaveWidget}
                    onClose={() => {
                      setModalWidget(null);
                      close();
                    }}
                  />
                )}
              </Dialog>
            </Modal>
          </Column>
        )}
      </LoadingPanel>
    </PageBody>
  );
}
