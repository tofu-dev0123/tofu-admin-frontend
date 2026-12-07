import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { DragEndEvent } from '@dnd-kit/core';
import useBookReorder from '@/hooks/admin/books/useBookReorder';
import { put } from '@/lib/api/http';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { MESSAGES } from '@/constants/messages';
import type { Book } from '@/types/api/book';

vi.mock('@/lib/api/http', () => ({
  put: vi.fn(),
}));
vi.mock('@/lib/utils/exceptErrorHandling', () => ({
  exceptErrorHandling: vi.fn(),
}));

const make = (book_id: number, sort_order: number): Book => ({
  book_id,
  title: `book${book_id}`,
  author: null,
  cover_url: null,
  comment: null,
  is_recommended: true,
  published: true,
  sort_order,
  tags: [],
});

// API の返却順は問わず、sort_order 順に並ぶことを確かめるためにばらして渡す
const books = [make(30, 2), make(10, 0), make(20, 1)];

// ドラッグ終了イベント（使う active.id / over.id だけ持たせる）
const dragEnd = (activeId: number, overId: number | null) =>
  ({
    active: { id: activeId },
    over: overId === null ? null : { id: overId },
  }) as unknown as DragEndEvent;

const setup = () => {
  const showError = vi.fn();
  const refetch = vi.fn().mockResolvedValue(undefined);
  const { result } = renderHook(() =>
    useBookReorder({ books, showError, refetch })
  );
  return { result, showError, refetch };
};

const putOrders = () =>
  vi
    .mocked(put)
    .mock.calls.map(([url, body]) => [
      url,
      (body as { sort_order: number }).sort_order,
    ]);

describe('useBookReorder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useToastStore.setState({ toasts: [] });
  });

  it('sort_order 順に並べて返す', () => {
    const { result } = setup();
    expect(result.current.orderedBooks.map((b) => b.book_id)).toEqual([
      10, 20, 30,
    ]);
  });

  it('先頭を末尾へ移すと、位置が変わった書籍すべてを新しい順番で PUT する', async () => {
    vi.mocked(put).mockResolvedValue({ message: 'ok', book_id: 0 });
    const { result, refetch } = setup();

    await act(() => result.current.handleDragEnd(dragEnd(10, 30)));

    expect(putOrders()).toEqual([
      ['/api/admin/books/20', 0],
      ['/api/admin/books/30', 1],
      ['/api/admin/books/10', 2],
    ]);
    expect(useToastStore.getState().toasts).toEqual([
      expect.objectContaining({
        type: 'success',
        message: MESSAGES.books.reordered,
      }),
    ]);
    expect(refetch).toHaveBeenCalled();
    expect(result.current.isReordering).toBe(false);
  });

  it('隣同士の入れ替えでは、その2冊だけ PUT する', async () => {
    vi.mocked(put).mockResolvedValue({ message: 'ok', book_id: 0 });
    const { result } = setup();

    await act(() => result.current.handleDragEnd(dragEnd(20, 30)));

    expect(putOrders()).toEqual([
      ['/api/admin/books/30', 1],
      ['/api/admin/books/20', 2],
    ]);
  });

  it('PUT ではほかの項目も元の値のまま送る', async () => {
    vi.mocked(put).mockResolvedValue({ message: 'ok', book_id: 0 });
    const { result } = setup();

    await act(() => result.current.handleDragEnd(dragEnd(20, 30)));

    expect(put).toHaveBeenCalledWith('/api/admin/books/30', {
      title: 'book30',
      author: null,
      cover_url: null,
      comment: null,
      is_recommended: true,
      published: true,
      sort_order: 1,
      tags: [],
    });
  });

  it('同じ位置に落とした・枠外に落としたときは何も送らない', async () => {
    const { result, refetch } = setup();

    await act(() => result.current.handleDragEnd(dragEnd(20, 20)));
    await act(() => result.current.handleDragEnd(dragEnd(20, null)));

    expect(put).not.toHaveBeenCalled();
    expect(refetch).not.toHaveBeenCalled();
  });

  it('途中で失敗したらエラーを出し、残りは送らずに再取得して実データにそろえる', async () => {
    const error = new Error('failed');
    vi.mocked(put)
      .mockResolvedValueOnce({ message: 'ok', book_id: 20 })
      .mockRejectedValueOnce(error);
    const { result, showError, refetch } = setup();

    await act(() => result.current.handleDragEnd(dragEnd(10, 30)));

    expect(put).toHaveBeenCalledTimes(2);
    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(useToastStore.getState().toasts).toEqual([]);
    expect(refetch).toHaveBeenCalled();
    expect(result.current.isReordering).toBe(false);
    expect(result.current.orderedBooks.map((b) => b.book_id)).toEqual([
      10, 20, 30,
    ]);
  });
});
