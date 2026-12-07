'use client';

import { useMemo } from 'react';
import useErrorModal from '@/hooks/admin/common/useErrorModal';
import useBookList from '@/hooks/admin/books/useBookList';
import useBookForm from '@/hooks/admin/books/useBookForm';
import useBookReorder from '@/hooks/admin/books/useBookReorder';
import { nextSortOrder } from '@/lib/utils/book';
import { Book } from '@/types/api/book';

interface UseBooksMainProps {
  books: Book[];
}

function useBooksMain({ books }: UseBooksMainProps) {
  const errorModalHooks = useErrorModal();
  const listHooks = useBookList({
    books,
    showError: errorModalHooks.showError,
  });
  const reorderHooks = useBookReorder({
    books: listHooks.books,
    showError: errorModalHooks.showError,
    refetch: listHooks.refetch,
    isLocked: listHooks.togglingId !== null || listHooks.isDeleting,
  });
  const formHooks = useBookForm({
    showError: errorModalHooks.showError,
    onSaved: listHooks.refetch,
    nextSortOrder: nextSortOrder(listHooks.books),
  });

  // 総数・公開中・おすすめの集計（render 中に導出）
  const stats = useMemo(
    () => ({
      total: listHooks.books.length,
      published: listHooks.books.filter((b) => b.published).length,
      recommended: listHooks.books.filter((b) => b.is_recommended).length,
    }),
    [listHooks.books]
  );

  return {
    listHooks,
    reorderHooks,
    formHooks,
    errorModalHooks,
    stats,
  };
}

export default useBooksMain;
