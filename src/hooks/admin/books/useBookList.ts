'use client';

import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { put, del } from '@/lib/api/http';
import { API_ENDPOINTS } from '@/lib/api/endpoint';
import { queryKeys } from '@/lib/api/queryKeys';
import {
  Book,
  BookRequest,
  BookResponse,
  BookDeleteResponse,
} from '@/types/api/book';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { logger } from '@/lib/logger';

interface UseBookListProps {
  // クエリで取得済みの一覧（キャッシュ更新で最新に差し替わる）
  books: Book[];
  showError: (message: string[]) => void;
}

// Book をリクエスト型へ変換（tags は Tag[] → name[]）
const toRequest = (book: Book): BookRequest => ({
  title: book.title,
  author: book.author,
  cover_url: book.cover_url,
  comment: book.comment,
  is_recommended: book.is_recommended,
  published: book.published,
  sort_order: book.sort_order,
  tags: book.tags.map((tag) => tag.name),
});

/**
 * 書籍一覧の状態管理（削除・公開切り替え）。
 * 一覧はクエリ（useBooksQuery）のデータを使い、変更後はキャッシュを無効化して再取得する。
 */
function useBookList({ books, showError }: UseBookListProps) {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 一覧のキャッシュを無効化して再取得する（完了まで待つ）
  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.books });
  }, [queryClient]);

  const openDelete = (id: number) => setDeleteTarget(id);
  const closeDelete = () => setDeleteTarget(null);

  const confirmDelete = useCallback(async () => {
    if (deleteTarget === null) return;
    setIsDeleting(true);
    try {
      const response = await del<BookDeleteResponse>(
        API_ENDPOINTS.books.delete(deleteTarget)
      );
      logger.info('[books] 書籍を削除しました', { bookId: deleteTarget });
      useToastStore.getState().show({
        type: 'success',
        message: response.message,
      });
      await refetch();
    } catch (error) {
      exceptErrorHandling(error, showError);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }, [deleteTarget, refetch, showError]);

  // 一覧の公開トグル（PUT で published のみ反転して送信）
  const togglePublished = useCallback(
    async (book: Book) => {
      setTogglingId(book.book_id);
      try {
        await put<BookResponse, BookRequest>(
          API_ENDPOINTS.books.put(book.book_id),
          { ...toRequest(book), published: !book.published }
        );
        logger.info('[books] 公開状態を更新しました', {
          bookId: book.book_id,
          published: !book.published,
        });
        await refetch();
      } catch (error) {
        exceptErrorHandling(error, showError);
      } finally {
        setTogglingId(null);
      }
    },
    [refetch, showError]
  );

  return {
    books,
    deleteTarget,
    isDeleting,
    togglingId,
    refetch,
    openDelete,
    closeDelete,
    confirmDelete,
    togglePublished,
  };
}

export default useBookList;
