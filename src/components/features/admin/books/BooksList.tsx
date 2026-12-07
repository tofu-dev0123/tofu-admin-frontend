'use client';

import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type useBookList from '@/hooks/admin/books/useBookList';
import type useBookReorder from '@/hooks/admin/books/useBookReorder';
import type useBooksMain from '@/hooks/admin/books/useBooksMain';
import BookCard from '@/components/features/admin/books/BookCard';
import { Book } from '@/types/api/book';
import { MESSAGES } from '@/constants/messages';

interface BooksListProps {
  listHooks: ReturnType<typeof useBookList>;
  reorderHooks: ReturnType<typeof useBookReorder>;
  lockState: ReturnType<typeof useBooksMain>['lockState'];
  onEdit: (book: Book) => void;
}

/** 書籍一覧（カード形式・縦並び。持ち手を掴んで並べ替える） */
function BooksList({
  listHooks,
  reorderHooks,
  lockState,
  onEdit,
}: BooksListProps) {
  const { togglingId, openDelete, togglePublished } = listHooks;
  const { orderedBooks, sensors, accessibility, handleDragEnd } = reorderHooks;

  if (orderedBooks.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">{MESSAGES.books.empty}</p>
      </div>
    );
  }

  return (
    <DndContext
      id="books-sortable"
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={accessibility}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedBooks.map((book) => book.book_id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {orderedBooks.map((book) => (
            <BookCard
              key={book.book_id}
              book={book}
              isToggling={togglingId === book.book_id}
              isSortDisabled={lockState.isSortDisabled}
              isActionDisabled={lockState.isActionDisabled}
              onEdit={onEdit}
              onDelete={openDelete}
              onTogglePublished={togglePublished}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

export default BooksList;
