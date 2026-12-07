import { describe, it, expect } from 'vitest';
import { nextSortOrder, sortBooks, toBookRequest } from '@/lib/utils/book';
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

describe('nextSortOrder', () => {
  it('最大の sort_order + 1 を返す', () => {
    expect(nextSortOrder([make(1, 0), make(2, 4), make(3, 2)])).toBe(5);
  });

  it('書籍が無ければ 0 を返す', () => {
    expect(nextSortOrder([])).toBe(0);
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
