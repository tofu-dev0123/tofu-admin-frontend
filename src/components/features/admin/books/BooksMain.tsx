'use client';

import { Plus } from 'lucide-react';
import useBooksMain from '@/hooks/admin/books/useBooksMain';
import BooksStats from '@/components/features/admin/books/BooksStats';
import BooksList from '@/components/features/admin/books/BooksList';
import BookDrawer from '@/components/features/admin/books/BookDrawer';
import ErrorModal from '@/components/features/admin/common/ErrorModal';
import Alert from '@/components/features/admin/common/Alert';
import { Button } from '@/components/ui/button';
import { Book } from '@/types/api/book';
import { MESSAGES } from '@/constants/messages';

interface BooksMainProps {
  books: Book[];
}

function BooksMain({ books }: BooksMainProps) {
  const {
    listHooks,
    reorderHooks,
    lockState,
    formHooks,
    errorModalHooks,
    stats,
  } = useBooksMain({ books });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 lg:px-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Books 設定
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            公開サイトに掲載する書籍（最近読んだ書籍・おすすめ書籍）を管理します。
          </p>
        </div>
        <Button size="lg" onClick={formHooks.openCreate}>
          <Plus />
          書籍を追加
        </Button>
      </div>

      <div className="mb-6">
        <BooksStats
          total={stats.total}
          published={stats.published}
          recommended={stats.recommended}
        />
      </div>

      <p className="mb-3 text-xs text-muted-foreground">
        持ち手を掴んで並べ替えると、公開サイトの「最近読んだ書籍」（上から 5
        件）と「おすすめ書籍」の並び順になります（保存は自動）。新しく追加した書籍は先頭に入ります。
      </p>
      <BooksList
        listHooks={listHooks}
        reorderHooks={reorderHooks}
        lockState={lockState}
        onEdit={formHooks.openEdit}
      />

      <BookDrawer
        formHooks={formHooks}
        isSaveDisabled={lockState.isFormSaveDisabled}
      />

      <ErrorModal
        isOpen={errorModalHooks.isOpen}
        errorMessage={errorModalHooks.errorMessage}
        onClose={errorModalHooks.onClose}
      />
      <Alert
        open={listHooks.deleteTarget !== null}
        onOpenChange={(next) => {
          if (!next) listHooks.closeDelete();
        }}
        title={MESSAGES.confirm.deleteBook.title}
        description={MESSAGES.confirm.deleteBook.description}
        actionText="削除"
        onAction={listHooks.confirmDelete}
        isActionLoading={listHooks.isDeleting}
        loadingText={MESSAGES.loading.deleting}
      />
    </div>
  );
}

export default BooksMain;
