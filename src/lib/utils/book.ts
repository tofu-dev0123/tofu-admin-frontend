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

// 新規作成した書籍を先頭（sort_order = 0）に入れるため、既存の書籍を今の並び順で 1, 2, 3 … に振り直す。
// 値が変わる書籍だけを下から順に返す（0 始まりの連番なら、途中で保存に失敗しても同じ値が生まれず並び順が崩れない）
export const shiftSortOrders = (
  books: Book[]
): { book: Book; sortOrder: number }[] =>
  sortBooks(books)
    .map((book, index) => ({ book, sortOrder: index + 1 }))
    .filter(({ book, sortOrder }) => book.sort_order !== sortOrder)
    .reverse();
