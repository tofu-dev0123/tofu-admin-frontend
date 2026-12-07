import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import useBooksQuery from '@/hooks/admin/books/useBooksQuery';
import { get } from '@/lib/api/http';
import { createQueryWrapper } from '@/test/queryWrapper';
import type { BookListResponse } from '@/types/api/book';

vi.mock('@/lib/api/http', () => ({
  get: vi.fn(),
}));

const response: BookListResponse = {
  books: [
    {
      book_id: 1,
      title: '達人プログラマー',
      author: null,
      cover_url: null,
      comment: null,
      is_recommended: false,
      published: true,
      sort_order: 0,
      tags: [],
    },
  ],
};

describe('useBooksQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('書籍一覧を取得して返す', async () => {
    vi.mocked(get).mockResolvedValue(response);
    const { wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useBooksQuery(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(get).toHaveBeenCalledWith('/api/admin/books');
    expect(result.current.data).toEqual(response);
  });

  it('取得に失敗したら isError になる', async () => {
    vi.mocked(get).mockRejectedValue(new Error('failed'));
    const { wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useBooksQuery(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });
});
