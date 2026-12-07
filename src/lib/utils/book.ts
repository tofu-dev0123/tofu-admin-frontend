import type { Book, BookRequest } from '@/types/api/book';

// Book をリクエスト型へ変換（tags は Tag[] → name[]）
export const toBookRequest = (book: Book): BookRequest => ({
  title: book.title,
  author: book.author,
  cover_url: book.cover_url,
  comment: book.comment,
  is_recommended: book.is_recommended,
  published: book.published,
  sort_order: book.sort_order,
  tags: book.tags.map((tag) => tag.name),
});

// 管理画面の並び順（sort_order 昇順、同じ値は ID 順）で並べた新しい配列を返す
export const sortBooks = (books: Book[]): Book[] =>
  [...books].sort(
    (a, b) => a.sort_order - b.sort_order || a.book_id - b.book_id
  );

// 新規作成した書籍を末尾に置くための sort_order
export const nextSortOrder = (books: Book[]): number =>
  books.reduce((max, book) => Math.max(max, book.sort_order + 1), 0);
