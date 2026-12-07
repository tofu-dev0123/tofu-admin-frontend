import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import BookCard from '@/components/features/admin/books/BookCard';
import type { Book } from '@/types/api/book';

const book: Book = {
  book_id: 1,
  title: '達人プログラマー',
  author: 'David Thomas',
  cover_url: null,
  comment: '良い本',
  is_recommended: true,
  published: false,
  sort_order: 0,
  tags: [{ tag_id: 1, name: '設計', slug: 'design' }],
};

const renderCard = ({ isSortDisabled = false, isActionDisabled = false }) =>
  render(
    <DndContext>
      <SortableContext items={[book.book_id]}>
        <BookCard
          book={book}
          isToggling={false}
          isSortDisabled={isSortDisabled}
          isActionDisabled={isActionDisabled}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          onTogglePublished={vi.fn()}
        />
      </SortableContext>
    </DndContext>
  );

describe('BookCard', () => {
  it('書名・著者・おすすめの印・下書き・タグを表示する', () => {
    renderCard({});

    expect(screen.getByText('達人プログラマー')).toBeInTheDocument();
    expect(screen.getByText('David Thomas')).toBeInTheDocument();
    expect(screen.getByText('おすすめ')).toBeInTheDocument();
    expect(screen.getByText('下書き')).toBeInTheDocument();
    expect(screen.getByText('設計')).toBeInTheDocument();
  });

  it('通常はすべての操作ができる', () => {
    renderCard({});

    expect(screen.getByRole('switch', { name: '公開状態' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '編集' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '削除' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: '「達人プログラマー」を並べ替え' })
    ).toBeEnabled();
  });

  it('並べ替えの保存中は公開トグル・編集・削除ができない', () => {
    renderCard({ isActionDisabled: true });

    expect(screen.getByRole('switch', { name: '公開状態' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '編集' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '削除' })).toBeDisabled();
  });

  it('ほかの保存中は持ち手を掴めない', () => {
    renderCard({ isSortDisabled: true });

    expect(
      screen.getByRole('button', { name: '「達人プログラマー」を並べ替え' })
    ).toBeDisabled();
  });
});
