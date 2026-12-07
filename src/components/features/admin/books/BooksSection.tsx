'use client';

import BooksMain from '@/components/features/admin/books/BooksMain';
import BooksMainSkeleton from '@/components/features/admin/books/BooksMainSkeleton';
import SectionError from '@/components/features/admin/common/SectionError';
import useBooksQuery from '@/hooks/admin/books/useBooksQuery';

function BooksSection() {
  const { data, isError } = useBooksQuery();

  // 表示できるデータが無いときだけスケルトン / エラーにする（再取得失敗では取得済みデータを表示し続ける）
  if (!data) {
    return isError ? <SectionError className="m-4" /> : <BooksMainSkeleton />;
  }

  return <BooksMain books={data.books} />;
}

export default BooksSection;
