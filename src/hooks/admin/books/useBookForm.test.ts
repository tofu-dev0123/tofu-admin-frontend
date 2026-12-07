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

const setup = () => {
  const showError = vi.fn();
  const onSaved = vi.fn();
  const { result } = renderHook(() => useBookForm({ showError, onSaved }));
  return { result, showError, onSaved };
};

describe('useBookForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useToastStore.setState({ toasts: [] });
  });

  it('新規作成: 入力を POST し、トーストを出して閉じる', async () => {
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
      result.current.handleSortOrderChange(inputEvent('3'));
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
      sort_order: 3,
      tags: ['設計'],
    });
    expect(useToastStore.getState().toasts).toEqual([
      expect.objectContaining({
        type: 'success',
        message: '書籍を作成しました',
      }),
    ]);
    expect(onSaved).toHaveBeenCalled();
    expect(result.current.isOpen).toBe(false);
  });

  it('編集: 既存の値で開き、PUT で更新する', async () => {
    vi.mocked(put).mockResolvedValue({
      message: '書籍を更新しました',
      book_id: 5,
    });
    const { result, onSaved } = setup();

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

  it('API エラーではエラーを通知し、ドロワーを開いたままにする', async () => {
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
