'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/** 一覧カード1枚ぶんの並べ替え（持ち手と移動中の見た目） */
function useSortableBook(bookId: number, disabled: boolean) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bookId, disabled });

  return {
    setNodeRef,
    isDragging,
    style: {
      transform: CSS.Transform.toString(transform),
      transition,
    },
    // 持ち手にだけ付ける（カード全体を掴めるとボタン操作と干渉するため）
    handleProps: {
      ref: setActivatorNodeRef,
      ...attributes,
      ...listeners,
    },
  };
}

export default useSortableBook;
