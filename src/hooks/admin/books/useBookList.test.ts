import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useBookList from '@/hooks/admin/books/useBookList';
import { put, del } from '@/lib/api/http';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { queryKeys } from '@/lib/api/queryKeys';
import { createQueryWrapper } from '@/test/queryWrapper';
import type { Book } from '@/types/api/book';

vi.mock('@/lib/api/http', () => ({
  put: vi.fn(),
  del: vi.fn(),
}));
vi.mock('@/lib/utils/exceptErrorHandling', () => ({
  exceptErrorHandling: vi.fn(),
}));

const book: Book = {
  book_id: 3,
  title: '達人プログラマー',
  author: 'David Thomas',
  cover_url: 'http://localhost:4566/cover.jpg',
  comment: '良い本',
  is_recommended: true,
  published: false,
  sort_order: 2,
  tags: [{ tag_id: 1, name: '設計', slug: 'design' }],
};
const books = [book];

// QueryClient 付きでフックを描画し、invalidateQueries を監視する
const setup = (showError = vi.fn()) => {
  const { wrapper, queryClient } = createQueryWrapper();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const { result } = renderHook(() => useBookList({ books, showError }), {
    wrapper,
  });
  return { result, showError, invalidate };
};

describe('useBookList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useToastStore.setState({ toasts: [] });
  });

  it('渡された一覧（クエリのデータ）をそのまま返す', () => {
    const { result } = setup();
    expect(result.current.books).toBe(books);
  });

  it('削除に成功したらトーストを出し、書籍のキャッシュを無効化する', async () => {
    vi.mocked(del).mockResolvedValue({ message: '書籍を削除しました' });
    const { result, invalidate } = setup();

    act(() => result.current.openDelete(3));
    await act(() => result.current.confirmDelete());

    expect(del).toHaveBeenCalledWith('/api/admin/books/3');
    expect(useToastStore.getState().toasts).toEqual([
      expect.objectContaining({
        type: 'success',
        message: '書籍を削除しました',
      }),
    ]);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.books });
    expect(result.current.isDeleting).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
  });

  it('削除に失敗したら無効化せず、エラーを通知する', async () => {
    const error = new Error('failed');
    vi.mocked(del).mockRejectedValue(error);
    const { result, showError, invalidate } = setup();

    act(() => result.current.openDelete(3));
    await act(() => result.current.confirmDelete());

    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(invalidate).not.toHaveBeenCalled();
    expect(result.current.isDeleting).toBe(false);
  });

  it('公開トグルは published だけ反転して PUT し、キャッシュを無効化する', async () => {
    vi.mocked(put).mockResolvedValue({ message: '更新しました', book_id: 3 });
    const { result, invalidate } = setup();

    await act(() => result.current.togglePublished(book));

    expect(put).toHaveBeenCalledWith('/api/admin/books/3', {
      title: '達人プログラマー',
      author: 'David Thomas',
      cover_url: 'http://localhost:4566/cover.jpg',
      comment: '良い本',
      is_recommended: true,
      published: true,
      sort_order: 2,
      tags: ['設計'],
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.books });
    expect(result.current.togglingId).toBeNull();
  });

  it('公開トグルに失敗したらエラーを通知する', async () => {
    const error = new Error('failed');
    vi.mocked(put).mockRejectedValue(error);
    const { result, showError, invalidate } = setup();

    await act(() => result.current.togglePublished(book));

    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(invalidate).not.toHaveBeenCalled();
    expect(result.current.togglingId).toBeNull();
  });
});
