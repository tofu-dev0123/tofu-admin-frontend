'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api/http';
import { API_ENDPOINTS } from '@/lib/api/endpoint';
import { queryKeys } from '@/lib/api/queryKeys';
import type { BookListResponse } from '@/types/api/book';

/** 書籍一覧を取得するクエリ */
function useBooksQuery() {
  return useQuery({
    queryKey: queryKeys.books,
    queryFn: () => get<BookListResponse>(API_ENDPOINTS.books.get),
  });
}

export default useBooksQuery;
