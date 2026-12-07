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
  // 保存が重なって古い値で上書きしないよう、片方の保存中はもう片方を止める
  const isListSaving = listHooks.togglingId !== null || listHooks.isDeleting;
  const reorderHooks = useBookReorder({
    books: listHooks.books,
    showError: errorModalHooks.showError,
    refetch: listHooks.refetch,
    isLocked: isListSaving,
  });
  const lockState = {
    // 公開トグル・削除の保存中、または並べ替えの保存中は並べ替えさせない
    isSortDisabled: isListSaving || reorderHooks.isReordering,
    // 並べ替えの保存中は公開トグル・編集・削除をさせない
    isActionDisabled: reorderHooks.isReordering,
  };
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
    lockState,
    formHooks,
    errorModalHooks,
    stats,
  };
}

export default useBooksMain;
