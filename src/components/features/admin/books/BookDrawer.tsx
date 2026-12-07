'use client';

import { X, Check, Upload } from 'lucide-react';
import useBookForm, {
  BOOK_AUTHOR_MAX_LENGTH,
  BOOK_COMMENT_MAX_LENGTH,
  BOOK_TITLE_MAX_LENGTH,
} from '@/hooks/admin/books/useBookForm';
import BookCover from '@/components/features/admin/books/BookCover';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { MESSAGES } from '@/constants/messages';
import { THUMBNAIL_ACCEPT_FORMATS } from '@/constants/admin/fileFormats';
import Toggle from '@/components/features/admin/common/Toggle';
import { cn } from '@/lib/utils';

interface BookDrawerProps {
  formHooks: ReturnType<typeof useBookForm>;
}

interface CounterProps {
  length: number;
  max: number;
}

/** 文字数カウンタ（上限を超えたら赤字） */
function Counter({ length, max }: CounterProps) {
  return (
    <span
      className={cn(
        'text-xs',
        length > max ? 'font-medium text-destructive' : 'text-muted-foreground'
      )}
    >
      {length} / {max}
    </span>
  );
}

/** 書籍の作成・編集スライドオーバー */
function BookDrawer({ formHooks }: BookDrawerProps) {
  const {
    isOpen,
    mode,
    form,
    tagInput,
    isSubmitting,
    coverHooks,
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
    removeTag,
    submit,
  } = formHooks;
  const { inputRef, isUploading, handleCoverClick, handleCoverChange } =
    coverHooks;

  return (
    <>
      {isOpen && (
        <div
          onClick={close}
          className="fixed inset-0 z-50 bg-neutral-900/40 backdrop-blur-sm"
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-card shadow-2xl transition-transform duration-300',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between border-b border-border/60 px-6 py-4">
          <h2 className="text-[15px] font-semibold text-foreground">
            {mode === 'new' ? '書籍を追加' : '書籍を編集'}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={close}
            title="閉じる"
            aria-label="閉じる"
          >
            <X className="size-5!" />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {/* title */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="book-title"
                className="text-sm font-medium text-foreground"
              >
                書名<span className="ml-1 text-destructive">*</span>
              </label>
              <Counter length={form.title.length} max={BOOK_TITLE_MAX_LENGTH} />
            </div>
            <Input
              id="book-title"
              type="text"
              value={form.title}
              onChange={handleTitleChange}
              placeholder="書名"
            />
          </div>

          {/* author */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="book-author"
                className="text-sm font-medium text-foreground"
              >
                著者
              </label>
              <Counter
                length={form.author.length}
                max={BOOK_AUTHOR_MAX_LENGTH}
              />
            </div>
            <Input
              id="book-author"
              type="text"
              value={form.author}
              onChange={handleAuthorChange}
              placeholder="著者名"
            />
          </div>

          {/* cover */}
          <div>
            <p className="mb-1.5 text-sm font-medium text-foreground">
              表紙画像
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                5MB 以下 / jpg・png
              </span>
            </p>
            <div className="flex items-end gap-3">
              <BookCover
                url={form.coverUrl}
                alt={form.title || '表紙'}
                className="h-32 w-24"
              />
              <div className="flex flex-col gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCoverClick}
                  loading={isUploading}
                >
                  <Upload />
                  {isUploading ? MESSAGES.loading.uploading : '画像を選択'}
                </Button>
                {form.coverUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeCover}
                    disabled={isUploading}
                  >
                    <X />
                    表紙を外す
                  </Button>
                )}
              </div>
              <input
                ref={inputRef}
                type="file"
                accept={THUMBNAIL_ACCEPT_FORMATS}
                onChange={handleCoverChange}
                className="hidden"
                aria-label="表紙画像を選択"
              />
            </div>
          </div>

          {/* comment */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="book-comment"
                className="text-sm font-medium text-foreground"
              >
                ひと言感想
              </label>
              <Counter
                length={form.comment.length}
                max={BOOK_COMMENT_MAX_LENGTH}
              />
            </div>
            <Textarea
              id="book-comment"
              rows={3}
              value={form.comment}
              onChange={handleCommentChange}
              placeholder="読んだ感想をひと言"
            />
          </div>

          {/* tags */}
          <div>
            <label
              htmlFor="book-tags"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              タグ
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                最大 20 個 / 各 30 文字
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent p-2 shadow-sm focus-within:ring-1 focus-within:ring-ring">
              {form.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-muted py-1 pl-2 pr-1 text-xs font-medium text-foreground"
                >
                  {tag}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => removeTag(tag)}
                    title="タグを削除"
                    aria-label={`タグ「${tag}」を削除`}
                    className="h-4 w-4 [&_svg]:size-3"
                  >
                    <X />
                  </Button>
                </span>
              ))}
              <input
                id="book-tags"
                type="text"
                value={tagInput}
                onChange={handleTagInputChange}
                onKeyDown={handleTagInputKeyDown}
                placeholder="タグを入力して Enter"
                className="min-w-[120px] flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* is_recommended */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                おすすめに表示
              </p>
              <p className="text-xs text-muted-foreground">
                公開サイトの「おすすめ書籍」タブに表示します。
              </p>
            </div>
            <Toggle
              checked={form.isRecommended}
              onChange={toggleRecommended}
              label="おすすめに表示"
            />
          </div>

          {/* published */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">公開する</p>
              <p className="text-xs text-muted-foreground">
                オフの場合は公開サイトに表示されません。
              </p>
            </div>
            <Toggle
              checked={form.published}
              onChange={togglePublished}
              label="公開する"
            />
          </div>

          {/* sort_order */}
          <div>
            <label
              htmlFor="book-sort-order"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              表示順
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                おすすめタブの並び。小さいほど先頭
              </span>
            </label>
            <Input
              id="book-sort-order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={handleSortOrderChange}
              className="w-28"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border/60 px-6 py-4">
          <Button
            variant="ghost"
            onClick={close}
            disabled={isSubmitting || isUploading}
          >
            キャンセル
          </Button>
          <Button
            onClick={submit}
            loading={isSubmitting}
            disabled={isUploading}
          >
            <Check />
            {isSubmitting ? MESSAGES.loading.saving : '保存'}
          </Button>
        </div>
      </aside>
    </>
  );
}

export default BookDrawer;
