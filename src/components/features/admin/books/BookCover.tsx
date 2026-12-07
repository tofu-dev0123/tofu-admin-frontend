import Image from 'next/image';
import { Book as BookIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookCoverProps {
  url: string | null;
  alt: string;
  className?: string;
}

/** 書籍の表紙（無ければプレースホルダ） */
function BookCover({ url, alt, className }: BookCoverProps) {
  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-md border border-border bg-muted',
        className
      )}
    >
      {url ? (
        <Image src={url} alt={alt} unoptimized fill className="object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
          <BookIcon className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}

export default BookCover;
