// Books（公開サイトの書籍一覧）ページ管理用の型。
// バックエンド: /admin/books（CRUD）。

import type { Tag } from '@/types/api/product';

export type Book = {
  book_id: number;
  title: string;
  author: string | null;
  cover_url: string | null;
  comment: string | null;
  is_recommended: boolean;
  published: boolean;
  sort_order: number;
  tags: Tag[];
};

export type BookListResponse = {
  books: Book[];
};

// 作成・更新の入力。
// 注意: レスポンスの tags は Tag[] だが、リクエストの tags はタグ名の string[]。
export type BookRequest = {
  title: string;
  author: string | null;
  cover_url: string | null;
  comment: string | null;
  is_recommended: boolean;
  published: boolean;
  sort_order: number;
  tags: string[];
};

export type BookResponse = {
  message: string;
  book_id: number;
};

export type BookDeleteResponse = {
  message: string;
};
