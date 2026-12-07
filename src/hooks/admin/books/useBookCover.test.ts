import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useBookCover from '@/hooks/admin/books/useBookCover';
import { uploadFile } from '@/lib/api/http';
import { exceptErrorHandling } from '@/lib/utils/exceptErrorHandling';
import { MESSAGES } from '@/constants/messages';
import { THUMBNAIL_MAX_FILE_SIZE } from '@/constants/admin/fileFormats';

vi.mock('@/lib/api/http', () => ({
  uploadFile: vi.fn(),
}));
vi.mock('@/lib/utils/exceptErrorHandling', () => ({
  exceptErrorHandling: vi.fn(),
}));

// 指定サイズのファイルを選んだときの change イベントを作る
const changeEvent = (size: number) => {
  const file = new File(['x'], 'cover.png', { type: 'image/png' });
  Object.defineProperty(file, 'size', { value: size });
  return {
    target: { files: [file] },
  } as unknown as React.ChangeEvent<HTMLInputElement>;
};

const setup = () => {
  const showError = vi.fn();
  const onUploaded = vi.fn();
  const { result } = renderHook(() => useBookCover({ showError, onUploaded }));
  return { result, showError, onUploaded };
};

describe('useBookCover', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('アップロードに成功したら表紙 URL を渡す', async () => {
    vi.mocked(uploadFile).mockResolvedValue({
      image_id: 9,
      url: 'http://localhost:4566/cover.png',
      alt_text: 'cover.png',
    });
    const { result, onUploaded, showError } = setup();

    await act(() => result.current.handleCoverChange(changeEvent(1024)));

    expect(uploadFile).toHaveBeenCalledWith(
      '/api/admin/images/upload',
      expect.any(FormData)
    );
    const formData = vi.mocked(uploadFile).mock.calls[0][1];
    expect(formData.get('image_file')).toBeInstanceOf(File);
    expect(onUploaded).toHaveBeenCalledWith('http://localhost:4566/cover.png');
    expect(showError).not.toHaveBeenCalled();
    expect(result.current.isUploading).toBe(false);
  });

  it('上限ちょうどのサイズはアップロードする', async () => {
    vi.mocked(uploadFile).mockResolvedValue({
      image_id: 9,
      url: 'u',
      alt_text: 'a',
    });
    const { result } = setup();

    await act(() =>
      result.current.handleCoverChange(changeEvent(THUMBNAIL_MAX_FILE_SIZE))
    );

    expect(uploadFile).toHaveBeenCalled();
  });

  it('5MB を超えるファイルはアップロードせずエラーを出す', async () => {
    const { result, onUploaded, showError } = setup();

    await act(() =>
      result.current.handleCoverChange(changeEvent(THUMBNAIL_MAX_FILE_SIZE + 1))
    );

    expect(uploadFile).not.toHaveBeenCalled();
    expect(onUploaded).not.toHaveBeenCalled();
    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.thumbnail.maxFileSize,
    ]);
  });

  it('アップロードに失敗したらエラーを通知し、URL は渡さない', async () => {
    const error = new Error('failed');
    vi.mocked(uploadFile).mockRejectedValue(error);
    const { result, onUploaded, showError } = setup();

    await act(() => result.current.handleCoverChange(changeEvent(1024)));

    expect(exceptErrorHandling).toHaveBeenCalledWith(error, showError);
    expect(onUploaded).not.toHaveBeenCalled();
    expect(result.current.isUploading).toBe(false);
  });
});
