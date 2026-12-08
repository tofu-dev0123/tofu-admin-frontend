import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useBookForm from '@/hooks/admin/books/useBookForm';
import { post, put, uploadFile } from '@/lib/api/http';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { MESSAGES } from '@/constants/messages';
import type { Book } from '@/types/api/book';

vi.mock('@/lib/api/http', () => ({
  post: vi.fn(),
  put: vi.fn(),
  uploadFile: vi.fn(),
}));
vi.mock('@/lib/utils/exceptErrorHandling', () => ({
  exceptErrorHandling: vi.fn(),
}));

const book: Book = {
  book_id: 5,
  title: 'リーダブルコード',
  author: null,
  cover_url: 'http://localhost:4566/old.jpg',
  comment: null,
  is_recommended: false,
  published: true,
  sort_order: 1,
  tags: [{ tag_id: 1, name: 'コード品質', slug: 'code' }],
};

const inputEvent = (value: string) =>
  ({ target: { value } }) as React.ChangeEvent<
    HTMLInputElement & HTMLTextAreaElement
  >;

const setup = (books: Book[] = []) => {
  const showError = vi.fn();
  const onSaved = vi.fn();
  const { result } = renderHook(() =>
    useBookForm({ showError, onSaved, books })
  );
  return { result, showError, onSaved };
};

describe('useBookForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useToastStore.setState({ toasts: [] });
  });

  it('新規作成（書籍 0 件）: PUT せず、入力を sort_order 0 で POST し、トーストを出して閉じる', async () => {
    vi.mocked(post).mockResolvedValue({
      message: '書籍を作成しました',
      book_id: 10,
    });
    const { result, onSaved } = setup();

    act(() => result.current.openCreate());
    act(() => {
      result.current.handleTitleChange(inputEvent('達人プログラマー'));
      result.current.handleAuthorChange(inputEvent('  '));
      result.current.handleCommentChange(inputEvent('良い本'));
      result.current.toggleRecommended();
      result.current.togglePublished();
      result.current.handleTagInputChange(inputEvent('設計'));
    });
    act(() => result.current.addTag());
    await act(() => result.current.submit());

    expect(post).toHaveBeenCalledWith('/api/admin/books', {
      title: '達人プログラマー',
      author: null,
      cover_url: null,
      comment: '良い本',
      is_recommended: true,
      published: true,
      sort_order: 0,
      tags: ['設計'],
    });
    expect(put).not.toHaveBeenCalled();
    expect(useToastStore.getState().toasts).toEqual([
      expect.objectContaining({
        type: 'success',
        message: '書籍を作成しました',
      }),
    ]);
    expect(onSaved).toHaveBeenCalled();
    expect(result.current.isOpen).toBe(false);
  });

  it('新規作成（書籍 2 件）: 既存を下から +1 ずつ PUT してから、sort_order 0 で POST する', async () => {
    vi.mocked(put).mockResolvedValue({ message: 'ok', book_id: 0 });
    vi.mocked(post).mockResolvedValue({ message: 'ok', book_id: 10 });
    const first = { ...book, book_id: 1, title: '先頭', sort_order: 0 };
    const second = { ...book, book_id: 2, title: '2 番目', sort_order: 1 };
    const { result, onSaved } = setup([second, first]);

    act(() => result.current.openCreate());
    act(() => result.current.handleTitleChange(inputEvent('新しい本')));
    await act(() => result.current.submit());

    expect(vi.mocked(put).mock.calls).toEqual([
      [
        '/api/admin/books/2',
        expect.objectContaining({ title: '2 番目', sort_order: 2 }),
      ],
      [
        '/api/admin/books/1',
        expect.objectContaining({ title: '先頭', sort_order: 1 }),
      ],
    ]);
    expect(post).toHaveBeenCalledWith(
      '/api/admin/books',
      expect.objectContaining({ title: '新しい本', sort_order: 0 })
    );
    // POST はずらし終えてから送る
    expect(vi.mocked(post).mock.invocationCallOrder[0]).toBeGreaterThan(
      vi.mocked(put).mock.invocationCallOrder[1]
    );
    expect(onSaved).toHaveBeenCalled();
    expect(result.current.isOpen).toBe(false);
  });

  it('新規作成でずらしの PUT が途中で失敗したら、POST せず再取得してエラーを通知する', async () => {
    const error = new Error('failed');
    vi.mocked(put)
      .mockResolvedValueOnce({ message: 'ok', book_id: 2 })
      .mockRejectedValueOnce(error);
    const first = { ...book, book_id: 1, sort_order: 0 };
    const second = { ...book, book_id: 2, sort_order: 1 };
    const { result, showError, onSaved } = setup([first, second]);

    act(() => result.current.openCreate());
    act(() => result.current.handleTitleChange(inputEvent('新しい本')));
    await act(() => result.current.submit());

    expect(put).toHaveBeenCalledTimes(2);
    expect(post).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalled();
    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(
      vi.mocked(exceptErrorHandling).mock.invocationCallOrder[0]
    ).toBeGreaterThan(onSaved.mock.invocationCallOrder[0]);
    expect(result.current.isOpen).toBe(true);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('編集: 既存の値で開き、PUT で更新する', async () => {
    vi.mocked(put).mockResolvedValue({
      message: '書籍を更新しました',
      book_id: 5,
    });
    const { result, onSaved } = setup([book]);

    act(() => result.current.openEdit(book));
    expect(result.current.mode).toBe('edit');
    expect(result.current.form.coverUrl).toBe('http://localhost:4566/old.jpg');

    act(() => result.current.removeCover());
    await act(() => result.current.submit());

    expect(put).toHaveBeenCalledWith('/api/admin/books/5', {
      title: 'リーダブルコード',
      author: null,
      cover_url: null,
      comment: null,
      is_recommended: false,
      published: true,
      sort_order: 1,
      tags: ['コード品質'],
    });
    expect(onSaved).toHaveBeenCalled();
    expect(result.current.isOpen).toBe(false);
  });

  it('表紙をアップロードすると coverUrl に入る', async () => {
    vi.mocked(uploadFile).mockResolvedValue({
      image_id: 1,
      url: 'http://localhost:4566/new.jpg',
      alt_text: 'new.jpg',
    });
    const { result } = setup();
    const file = new File(['x'], 'new.jpg', { type: 'image/jpeg' });

    act(() => result.current.openCreate());
    await act(() =>
      result.current.coverHooks.handleCoverChange({
        target: { files: [file] },
      } as unknown as React.ChangeEvent<HTMLInputElement>)
    );

    expect(result.current.form.coverUrl).toBe('http://localhost:4566/new.jpg');
  });

  it('API エラー（ずらす書籍なし）ではエラーを通知し、再取得せずドロワーを開いたままにする', async () => {
    const error = new Error('failed');
    vi.mocked(post).mockRejectedValue(error);
    const { result, showError, onSaved } = setup();

    act(() => result.current.openCreate());
    act(() => result.current.handleTitleChange(inputEvent('書名')));
    await act(() => result.current.submit());

    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(onSaved).not.toHaveBeenCalled();
    expect(result.current.isOpen).toBe(true);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('ずらし終えたあとに POST だけ失敗したら、再取得してエラーを通知する', async () => {
    const error = new Error('failed');
    vi.mocked(put).mockResolvedValue({ message: 'ok', book_id: 1 });
    vi.mocked(post).mockRejectedValue(error);
    const { result, showError, onSaved } = setup([
      { ...book, book_id: 1, sort_order: 0 },
    ]);

    act(() => result.current.openCreate());
    act(() => result.current.handleTitleChange(inputEvent('新しい本')));
    await act(() => result.current.submit());

    expect(put).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalled();
    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(result.current.isOpen).toBe(true);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('書名が空白だけなら送信せずエラーを出す', async () => {
    const { result, showError } = setup();

    act(() => result.current.openCreate());
    act(() => result.current.handleTitleChange(inputEvent('   ')));
    await act(() => result.current.submit());

    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.book.titleRequired,
    ]);
    expect(post).not.toHaveBeenCalled();
  });

  it('書名・著者は 255 文字ちょうどなら送信する', async () => {
    vi.mocked(post).mockResolvedValue({ message: 'ok', book_id: 1 });
    const { result, showError } = setup();

    act(() => result.current.openCreate());
    act(() => {
      result.current.handleTitleChange(inputEvent('a'.repeat(255)));
      result.current.handleAuthorChange(inputEvent('b'.repeat(255)));
      result.current.handleCommentChange(inputEvent('c'.repeat(2000)));
    });
    await act(() => result.current.submit());

    expect(showError).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalled();
  });

  it('著者 256 文字・ひと言感想 2001 文字は送信せずエラーを出す', async () => {
    const { result, showError } = setup();

    act(() => result.current.openCreate());
    act(() => {
      result.current.handleTitleChange(inputEvent('書名'));
      result.current.handleAuthorChange(inputEvent('b'.repeat(256)));
      result.current.handleCommentChange(inputEvent('c'.repeat(2001)));
    });
    await act(() => result.current.submit());

    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.book.authorMaxLength,
      MESSAGES.validation.book.commentMaxLength,
    ]);
    expect(post).not.toHaveBeenCalled();
  });
});
