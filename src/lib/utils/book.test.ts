import { describe, it, expect } from 'vitest';
import { shiftSortOrders, sortBooks, toBookRequest } from '@/lib/utils/book';
import type { Book } from '@/types/api/book';

const make = (book_id: number, sort_order: number): Book => ({
  book_id,
  title: `book${book_id}`,
  author: null,
  cover_url: null,
  comment: null,
  is_recommended: false,
  published: true,
  sort_order,
  tags: [],
});

describe('sortBooks', () => {
  it('sort_order 昇順、同じ値は ID 順に並べ、元の配列は変えない', () => {
    const books = [make(3, 1), make(1, 2), make(2, 1)];

    const sorted = sortBooks(books);

    expect(sorted.map((b) => b.book_id)).toEqual([2, 3, 1]);
    expect(books.map((b) => b.book_id)).toEqual([3, 1, 2]);
  });

  it('空配列は空配列を返す', () => {
    expect(sortBooks([])).toEqual([]);
  });
});

describe('shiftSortOrders', () => {
  const toPairs = (result: ReturnType<typeof shiftSortOrders>) =>
    result.map(({ book, sortOrder }) => [book.book_id, sortOrder]);

  it('0, 1, 2 の書籍を 1, 2, 3 にずらし、下から順に返す', () => {
    const books = [make(1, 0), make(2, 1), make(3, 2)];

    expect(toPairs(shiftSortOrders(books))).toEqual([
      [3, 3],
      [2, 2],
      [1, 1],
    ]);
  });

  it('とびとび・同じ値でも並び順を保って振り直し、値が変わらない書籍は返さない', () => {
    // 並び順: 2(0) → 3(0) → 1(5)
    const books = [make(1, 5), make(3, 0), make(2, 0)];

    expect(toPairs(shiftSortOrders(books))).toEqual([
      [1, 3],
      [3, 2],
      [2, 1],
    ]);
  });

  it('すでに 1 始まりで詰まっていれば空配列を返す', () => {
    expect(shiftSortOrders([make(1, 1), make(2, 2)])).toEqual([]);
  });

  it('書籍が無ければ空配列を返す', () => {
    expect(shiftSortOrders([])).toEqual([]);
  });
});

describe('toBookRequest', () => {
  it('tags をタグ名の配列にして、ほかの項目はそのまま返す', () => {
    const book: Book = {
      ...make(1, 2),
      author: '著者',
      tags: [{ tag_id: 1, name: '設計', slug: 'design' }],
    };

    expect(toBookRequest(book)).toEqual({
      title: 'book1',
      author: '著者',
      cover_url: null,
      comment: null,
      is_recommended: false,
      published: true,
      sort_order: 2,
      tags: ['設計'],
    });
  });
});
