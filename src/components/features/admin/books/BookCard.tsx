'use client';

import { GripVertical, Pencil, Star, Trash2 } from 'lucide-react';
import Toggle from '@/components/features/admin/common/Toggle';
import BookCover from '@/components/features/admin/books/BookCover';
import useSortableBook from '@/hooks/admin/books/useSortableBook';
import { Button } from '@/components/ui/button';
import { Book } from '@/types/api/book';
import { cn } from '@/lib/utils';

interface BookCardProps {
  book: Book;
  isToggling: boolean;
  // ほかの保存（公開トグル・削除）の最中は並べ替えさせない
  isSortDisabled: boolean;
  // 並べ替えの保存中は公開トグル・編集・削除をさせない（古い値での上書きを防ぐ）
  isActionDisabled: boolean;
  onEdit: (book: Book) => void;
  onDelete: (id: number) => void;
  onTogglePublished: (book: Book) => void;
}

/** 書籍一覧の1カード */
function BookCard({
  book,
  isToggling,
  isSortDisabled,
  isActionDisabled,
  onEdit,
  onDelete,
  onTogglePublished,
}: BookCardProps) {
  const { setNodeRef, style, handleProps, isDragging } = useSortableBook(
    book.book_id,
    isSortDisabled
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex items-center gap-4 rounded-xl border p-4 shadow-sm transition-shadow hover:shadow-md',
        book.published
          ? 'border-border bg-card'
          : 'border-dashed border-border bg-muted/30',
        isDragging && 'z-10 shadow-lg ring-2 ring-ring/30'
      )}
    >
      {/* 並べ替えの持ち手 */}
      <button
        type="button"
        {...handleProps}
        disabled={isSortDisabled}
        aria-label={`「${book.title}」を並べ替え`}
        title="ドラッグして並べ替え"
        className="shrink-0 cursor-grab touch-none rounded-md p-1 text-muted-foreground/50 hover:bg-muted hover:text-muted-foreground active:cursor-grabbing disabled:cursor-not-allowed"
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <BookCover url={book.cover_url} alt={book.title} className="h-28 w-20" />

      <div className="flex min-w-0 flex-1 flex-col self-stretch">
        {/* ヘッダー: 印 / 書名・著者 / 公開トグル */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {(book.is_recommended || !book.published) && (
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                {book.is_recommended && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600">
                    <Star className="h-3 w-3 fill-current" />
                    おすすめ
                  </span>
                )}
                {!book.published && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    下書き
                  </span>
                )}
              </div>
            )}
            <h3 className="truncate text-[15px] font-semibold text-foreground">
              {book.title}
            </h3>
            {book.author && (
              <p className="truncate text-xs text-muted-foreground">
                {book.author}
              </p>
            )}
          </div>
          <Toggle
            checked={book.published}
            disabled={isToggling || isActionDisabled}
            onChange={() => onTogglePublished(book)}
            label="公開状態"
          />
        </div>

        {/* ひと言感想 */}
        {book.comment && (
          <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground">
            {book.comment}
          </p>
        )}

        {/* フッター: タグ / 操作 */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex min-w-0 flex-wrap gap-1">
            {book.tags.map((tag) => (
              <span
                key={tag.tag_id}
                className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
              >
                {tag.name}
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(book)}
              disabled={isActionDisabled}
              title="編集"
              aria-label="編集"
            >
              <Pencil />
            </Button>
            <Button
              type="button"
              variant="ghost-destructive"
              size="icon-sm"
              onClick={() => onDelete(book.book_id)}
              disabled={isActionDisabled}
              title="削除"
              aria-label="削除"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookCard;
