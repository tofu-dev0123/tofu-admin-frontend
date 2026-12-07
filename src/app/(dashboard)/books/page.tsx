import BooksSection from '@/components/features/admin/books/BooksSection';

// 取得はクライアントで行う（TanStack Query）。取得中のスケルトンは BooksSection が出す
export default function Page() {
  return <BooksSection />;
}
