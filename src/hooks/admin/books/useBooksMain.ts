'use client';

import { useMemo } from 'react';
import useErrorModal from '@/hooks/admin/common/useErrorModal';
import useBookList from '@/hooks/admin/books/useBookList';
import useBookForm from '@/hooks/admin/books/useBookForm';
import useBookReorder from '@/hooks/admin/books/useBookReorder';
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
  const formHooks = useBookForm({
    showError: errorModalHooks.showError,
    onSaved: listHooks.refetch,
    books: listHooks.books,
  });
  // 保存が重なって古い値で上書きしないよう、片方の保存中はもう片方を止める
  // （新規作成は既存の書籍の並び順も書き換えるため、登録の保存中も止める）
  const isListSaving = listHooks.togglingId !== null || listHooks.isDeleting;
  const reorderHooks = useBookReorder({
    books: listHooks.books,
    showError: errorModalHooks.showError,
    refetch: listHooks.refetch,
    isLocked: isListSaving || formHooks.isSubmitting,
  });
  const lockState = {
    // 公開トグル・削除・登録の保存中、または並べ替えの保存中は並べ替えさせない
    isSortDisabled:
      isListSaving || formHooks.isSubmitting || reorderHooks.isReordering,
    // 並べ替え・登録の保存中は公開トグル・編集・削除をさせない
    isActionDisabled: reorderHooks.isReordering || formHooks.isSubmitting,
    // 並べ替え・公開トグル・削除の保存中はドロワーの保存（作成・編集）をさせない
    isFormSaveDisabled: isListSaving || reorderHooks.isReordering,
  };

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
