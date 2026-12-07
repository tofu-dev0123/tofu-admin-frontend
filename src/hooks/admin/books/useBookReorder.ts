'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Active,
  type DragEndEvent,
  type Over,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { put } from '@/lib/api/http';
import { API_ENDPOINTS } from '@/lib/api/endpoint';
import { Book, BookRequest, BookResponse } from '@/types/api/book';
import { sortBooks, toBookRequest } from '@/lib/utils/book';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { logger } from '@/lib/logger';
import { MESSAGES } from '@/constants/messages';

interface UseBookReorderProps {
  books: Book[];
  showError: (message: string[]) => void;
  // 保存後に一覧を再取得する（完了まで待つ）
  refetch: () => Promise<void>;
  // ほかの保存（公開トグル・削除）の最中は並べ替えない（古い値での上書きを防ぐ）
  isLocked: boolean;
}

/**
 * 書籍一覧のドラッグ＆ドロップ並べ替え。
 * 並べ終えたら先頭から 0, 1, 2 … に振り直し、値が変わる書籍だけ sort_order を PUT で順に保存する。
 * 保存中は並べ替え後の順番を仮に表示し、再取得が終わったらクエリのデータに戻す。
 */
function useBookReorder({
  books,
  showError,
  refetch,
  isLocked,
}: UseBookReorderProps) {
  const [pendingOrder, setPendingOrder] = useState<Book[] | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const sortedBooks = useMemo(() => sortBooks(books), [books]);
  const orderedBooks = pendingOrder ?? sortedBooks;

  // 誤クリックで掴まないよう、少し動かしてからドラッグを始める
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    async ({ active, over }: DragEndEvent) => {
      if (isReordering || isLocked || !over || active.id === over.id) return;
      const oldIndex = orderedBooks.findIndex((b) => b.book_id === active.id);
      const newIndex = orderedBooks.findIndex((b) => b.book_id === over.id);
      if (oldIndex < 0 || newIndex < 0) return;

      const next = arrayMove(orderedBooks, oldIndex, newIndex);
      // 並び順は先頭から 0, 1, 2 … に振り直し、値が変わるものだけ送る
      const changed = next
        .map((book, index) => ({ book, sortOrder: index }))
        .filter(({ book, sortOrder }) => book.sort_order !== sortOrder);

      setPendingOrder(next);
      setIsReordering(true);
      try {
        for (const { book, sortOrder } of changed) {
          await put<BookResponse, BookRequest>(
            API_ENDPOINTS.books.put(book.book_id),
            { ...toBookRequest(book), sort_order: sortOrder }
          );
        }
        logger.info('[books] 並び順を更新しました', {
          count: changed.length,
        });
        useToastStore.getState().show({
          type: 'success',
          message: MESSAGES.books.reordered,
        });
      } catch (error) {
        exceptErrorHandling(error, showError);
      } finally {
        // 途中で失敗しても保存済みの分があるので、必ず再取得して実データにそろえる
        await refetch();
        setPendingOrder(null);
        setIsReordering(false);
      }
    },
    [isReordering, isLocked, orderedBooks, refetch, showError]
  );

  // スクリーンリーダー向けの読み上げ文（既定は英語のため日本語にする）
  const accessibility = useMemo(() => {
    const titleOf = (id: UniqueIdentifier) =>
      orderedBooks.find((b) => b.book_id === id)?.title ?? '';
    const positionOf = (id: UniqueIdentifier) =>
      orderedBooks.findIndex((b) => b.book_id === id) + 1;
    const { reorder } = MESSAGES.books;
    return {
      screenReaderInstructions: { draggable: reorder.instructions },
      announcements: {
        onDragStart: ({ active }: { active: Active }) =>
          reorder.picked(titleOf(active.id)),
        onDragOver: ({
          active,
          over,
        }: {
          active: Active;
          over: Over | null;
        }) =>
          over
            ? reorder.moved(titleOf(active.id), positionOf(over.id))
            : undefined,
        onDragEnd: ({ active, over }: { active: Active; over: Over | null }) =>
          over
            ? reorder.dropped(titleOf(active.id), positionOf(over.id))
            : reorder.cancelled(titleOf(active.id)),
        onDragCancel: ({ active }: { active: Active }) =>
          reorder.cancelled(titleOf(active.id)),
      },
    };
  }, [orderedBooks]);

  return {
    orderedBooks,
    isReordering,
    sensors,
    accessibility,
    handleDragEnd,
  };
}

export default useBookReorder;
