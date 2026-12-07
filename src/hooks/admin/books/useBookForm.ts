'use client';

import { useCallback, useState } from 'react';
import { post, put } from '@/lib/api/http';
import { API_ENDPOINTS } from '@/lib/api/endpoint';
import { Book, BookRequest, BookResponse } from '@/types/api/book';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { useToastStore } from '@/stores/toastStore';
import { logger } from '@/lib/logger';
import { MESSAGES } from '@/constants/messages';
import useBookCover from '@/hooks/admin/books/useBookCover';

export const BOOK_TITLE_MAX_LENGTH = 255;
export const BOOK_AUTHOR_MAX_LENGTH = 255;
export const BOOK_COMMENT_MAX_LENGTH = 2000;
const MAX_TAGS = 20;
const MAX_TAG_LENGTH = 30;

interface BookFormState {
  title: string;
  author: string;
  coverUrl: string | null;
  comment: string;
  isRecommended: boolean;
  published: boolean;
  sortOrder: string;
  tags: string[];
}

const EMPTY_FORM: BookFormState = {
  title: '',
  author: '',
  coverUrl: null,
  comment: '',
  isRecommended: false,
  published: false,
  sortOrder: '0',
  tags: [],
};

// 入力を検証し、エラー文言の一覧を返す（空なら問題なし）
const validateForm = (form: BookFormState): string[] => {
  const errors: string[] = [];
  if (!form.title.trim()) {
    errors.push(MESSAGES.validation.book.titleRequired);
  } else if (form.title.length > BOOK_TITLE_MAX_LENGTH) {
    errors.push(MESSAGES.validation.book.titleMaxLength);
  }
  if (form.author.length > BOOK_AUTHOR_MAX_LENGTH) {
    errors.push(MESSAGES.validation.book.authorMaxLength);
  }
  if (form.comment.length > BOOK_COMMENT_MAX_LENGTH) {
    errors.push(MESSAGES.validation.book.commentMaxLength);
  }
  return errors;
};

// 空文字（空白のみを含む）は null にして送る
const toNullable = (value: string): string | null =>
  value.trim() ? value : null;

interface UseBookFormProps {
  showError: (message: string[]) => void;
  // 保存成功時に一覧を再取得するためのコールバック
  onSaved: () => Promise<void> | void;
}

/**
 * 書籍の作成・編集フォーム（スライドオーバー）。
 */
function useBookForm({ showError, onSaved }: UseBookFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'new' | 'edit'>('new');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BookFormState>(EMPTY_FORM);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCoverUploaded = useCallback((url: string) => {
    setForm((prev) => ({ ...prev, coverUrl: url }));
  }, []);
  const coverHooks = useBookCover({
    showError,
    onUploaded: handleCoverUploaded,
  });

  const openCreate = () => {
    setMode('new');
    setEditingId(null);
    setForm(EMPTY_FORM);
    setTagInput('');
    setIsOpen(true);
  };

  const openEdit = (book: Book) => {
    setMode('edit');
    setEditingId(book.book_id);
    setForm({
      title: book.title,
      author: book.author ?? '',
      coverUrl: book.cover_url,
      comment: book.comment ?? '',
      isRecommended: book.is_recommended,
      published: book.published,
      sortOrder: String(book.sort_order),
      tags: book.tags.map((tag) => tag.name),
    });
    setTagInput('');
    setIsOpen(true);
  };

  const close = () => {
    if (isSubmitting || coverHooks.isUploading) return;
    setIsOpen(false);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, title: e.target.value }));
  };
  const handleAuthorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, author: e.target.value }));
  };
  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, comment: e.target.value }));
  };
  const handleSortOrderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, sortOrder: e.target.value }));
  };
  const removeCover = () => {
    setForm((prev) => ({ ...prev, coverUrl: null }));
  };
  const toggleRecommended = () => {
    setForm((prev) => ({ ...prev, isRecommended: !prev.isRecommended }));
  };
  const togglePublished = () => {
    setForm((prev) => ({ ...prev, published: !prev.published }));
  };

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(e.target.value);
  };

  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;
    setForm((prev) => {
      if (
        prev.tags.length >= MAX_TAGS ||
        value.length > MAX_TAG_LENGTH ||
        prev.tags.includes(value)
      ) {
        return prev;
      }
      return { ...prev, tags: [...prev.tags, value] };
    });
    setTagInput('');
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // IME 変換確定の Enter ではタグを追加しない
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      addTag();
    }
  };

  const removeTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const submit = useCallback(async () => {
    const errors = validateForm(form);
    if (errors.length > 0) {
      showError(errors);
      return;
    }
    setIsSubmitting(true);
    try {
      const request: BookRequest = {
        title: form.title,
        author: toNullable(form.author),
        cover_url: form.coverUrl,
        comment: toNullable(form.comment),
        is_recommended: form.isRecommended,
        published: form.published,
        sort_order: Number(form.sortOrder) || 0,
        tags: form.tags,
      };
      if (mode === 'new') {
        const response = await post<BookResponse, BookRequest>(
          API_ENDPOINTS.books.post,
          request
        );
        logger.info('[books] 書籍を作成しました', {
          bookId: response.book_id,
        });
        useToastStore.getState().show({
          type: 'success',
          message: response.message,
        });
      } else if (editingId !== null) {
        const response = await put<BookResponse, BookRequest>(
          API_ENDPOINTS.books.put(editingId),
          request
        );
        logger.info('[books] 書籍を更新しました', { bookId: editingId });
        useToastStore.getState().show({
          type: 'success',
          message: response.message,
        });
      }
      await onSaved();
      setIsOpen(false);
    } catch (error) {
      exceptErrorHandling(error, showError);
    } finally {
      setIsSubmitting(false);
    }
  }, [form, mode, editingId, onSaved, showError]);

  return {
    isOpen,
    mode,
    form,
    tagInput,
    isSubmitting,
    coverHooks,
    openCreate,
    openEdit,
    close,
    handleTitleChange,
    handleAuthorChange,
    handleCommentChange,
    handleSortOrderChange,
    removeCover,
    toggleRecommended,
    togglePublished,
    handleTagInputChange,
    handleTagInputKeyDown,
    addTag,
    removeTag,
    submit,
  };
}

export default useBookForm;
