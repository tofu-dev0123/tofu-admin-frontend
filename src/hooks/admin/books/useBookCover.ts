'use client';

import { useCallback, useRef, useState } from 'react';
import { uploadFile } from '@/lib/api/http';
import { API_ENDPOINTS } from '@/lib/api/endpoint';
import { ImagesUploadResponse } from '@/types/api/imagesUpload';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { validate } from '@/lib/utils/validation';
import { MESSAGES } from '@/constants/messages';
import { THUMBNAIL_MAX_FILE_SIZE } from '@/constants/admin/fileFormats';
import { logger } from '@/lib/logger';

interface UseBookCoverProps {
  showError: (message: string[]) => void;
  // アップロードに成功したら表紙 URL を受け取る
  onUploaded: (url: string) => void;
}

/**
 * 書籍の表紙画像のアップロード。
 * ファイルを選ぶとサイズを確かめ、そのまま /admin/images/upload へ送る（トリミングはしない）。
 */
function useBookCover({ showError, onUploaded }: UseBookCoverProps) {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 同じファイルを選び直しても change が起きるよう、入力をリセットする
  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleCoverClick = () => {
    inputRef.current?.click();
  };

  const handleCoverChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const fileSizeError = validate(file, 'maxFileSize', {
        maxSize: THUMBNAIL_MAX_FILE_SIZE,
        message: MESSAGES.validation.thumbnail.maxFileSize,
      });
      if (fileSizeError) {
        showError([fileSizeError]);
        resetInput();
        return;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('image_file', file);
        formData.append('alt_text', file.name);
        const response = await uploadFile<ImagesUploadResponse>(
          API_ENDPOINTS.images.post,
          formData
        );
        logger.info('[books] 表紙をアップロードしました', {
          imageId: response.image_id,
        });
        onUploaded(response.url);
      } catch (error) {
        exceptErrorHandling(error, showError);
      } finally {
        setIsUploading(false);
        resetInput();
      }
    },
    [onUploaded, showError]
  );

  return {
    inputRef,
    isUploading,
    handleCoverClick,
    handleCoverChange,
  };
}

export default useBookCover;
