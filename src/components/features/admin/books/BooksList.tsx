'use client';

import type useBookList from '@/hooks/admin/books/useBookList';
import BookCard from '@/components/features/admin/books/BookCard';
import { Book } from '@/types/api/book';
import { MESSAGES } from '@/constants/messages';

interface BooksListProps {
  listHooks: ReturnType<typeof useBookList>;
  onEdit: (book: Book) => void;
}

/** 書籍一覧（カード形式・2カラム） */
function BooksList({ listHooks, onEdit }: BooksListProps) {
  const { books, togglingId, openDelete, togglePublished } = listHooks;

  if (books.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">{MESSAGES.books.empty}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {books.map((book) => (
        <BookCard
          key={book.book_id}
          book={book}
          isToggling={togglingId === book.book_id}
          onEdit={onEdit}
          onDelete={openDelete}
          onTogglePublished={togglePublished}
        />
      ))}
    </div>
  );
}

export default BooksList;
