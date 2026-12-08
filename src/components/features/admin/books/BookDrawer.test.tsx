import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookDrawer from '@/components/features/admin/books/BookDrawer';
import useBookForm from '@/hooks/admin/books/useBookForm';
import { post } from '@/lib/api/http';
import { MESSAGES } from '@/constants/messages';

vi.mock('@/lib/api/http', () => ({
  post: vi.fn(),
  put: vi.fn(),
  uploadFile: vi.fn(),
}));

interface HarnessProps {
  showError: (message: string[]) => void;
  isSaveDisabled?: boolean;
}

// 実際のフォームフックと組み合わせて描画する
function Harness({ showError, isSaveDisabled }: HarnessProps) {
  const formHooks = useBookForm({
    showError,
    onSaved: vi.fn(),
    books: [],
  });
  return (
    <>
      <button onClick={formHooks.openCreate}>open</button>
      <BookDrawer formHooks={formHooks} isSaveDisabled={isSaveDisabled} />
    </>
  );
}

const setup = async (isSaveDisabled = false) => {
  const showError = vi.fn();
  const user = userEvent.setup();
  render(<Harness showError={showError} isSaveDisabled={isSaveDisabled} />);
  await user.click(screen.getByRole('button', { name: 'open' }));
  return { user, showError };
};

describe('BookDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ほかの保存中は保存ボタンを押せず、送信しない', async () => {
    const { user } = await setup(true);

    await user.type(screen.getByLabelText(/書名/), '達人');
    const saveButton = screen.getByRole('button', { name: /保存/ });
    expect(saveButton).toBeDisabled();

    await user.click(saveButton);

    expect(post).not.toHaveBeenCalled();
  });

  it('新規作成のタイトルと入力欄を表示する', async () => {
    await setup();

    expect(screen.getByRole('heading', { name: '書籍を追加' })).toBeVisible();
    expect(screen.getByLabelText(/書名/)).toHaveValue('');
    expect(screen.getByLabelText('著者')).toHaveValue('');
    expect(screen.getByLabelText('ひと言感想')).toHaveValue('');
  });

  it('入力に合わせて文字数カウンタが変わる', async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText(/書名/), '達人');

    expect(screen.getByLabelText(/書名/)).toHaveValue('達人');
    expect(screen.getByText('2 / 255')).toBeVisible();
  });

  it('書名が空のまま保存するとエラーを出し、送信しない', async () => {
    const { user, showError } = await setup();

    await user.click(screen.getByRole('button', { name: /保存/ }));

    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.book.titleRequired,
    ]);
    expect(post).not.toHaveBeenCalled();
  });

  it('書名が 256 文字だとカウンタが赤くなり、保存でエラーを出す', async () => {
    const { user, showError } = await setup();

    // 長文の入力は1文字ずつ打たずに change で流し込む
    act(() => {
      fireEvent.change(screen.getByLabelText(/書名/), {
        target: { value: 'a'.repeat(256) },
      });
    });
    expect(screen.getByText('256 / 255')).toHaveClass('text-destructive');

    await user.click(screen.getByRole('button', { name: /保存/ }));

    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.book.titleMaxLength,
    ]);
    expect(post).not.toHaveBeenCalled();
  });

  it('ひと言感想が 2001 文字だと保存でエラーを出す', async () => {
    const { user, showError } = await setup();

    await user.type(screen.getByLabelText(/書名/), '書名');
    act(() => {
      fireEvent.change(screen.getByLabelText('ひと言感想'), {
        target: { value: 'c'.repeat(2001) },
      });
    });
    await user.click(screen.getByRole('button', { name: /保存/ }));

    expect(showError).toHaveBeenCalledWith([
      MESSAGES.validation.book.commentMaxLength,
    ]);
    expect(post).not.toHaveBeenCalled();
  });

  it('おすすめ・公開のトグルを切り替えて保存すると、その値で送信する', async () => {
    vi.mocked(post).mockResolvedValue({ message: 'ok', book_id: 1 });
    const { user } = await setup();

    await user.type(screen.getByLabelText(/書名/), '書名');
    await user.click(screen.getByRole('switch', { name: 'おすすめに表示' }));
    await user.click(screen.getByRole('switch', { name: '公開する' }));
    await user.click(screen.getByRole('button', { name: /保存/ }));

    expect(post).toHaveBeenCalledWith(
      '/api/admin/books',
      expect.objectContaining({
        title: '書名',
        is_recommended: true,
        published: true,
      })
    );
  });
});
