export const MESSAGES = {
  errors: {
    common: {
      failed: 'エラーが発生しました',
    },
    login: {
      failed: 'ログインに失敗しました',
    },
  },
  validation: {
    username: {
      required: 'ユーザー名の入力は必須です',
      maxLength: '50文字以内で入力してください',
    },
    password: {
      required: 'パスワードの入力は必須です',
      minLength: '8文字以上入力してください',
      maxLength: '20文字以内で入力してください',
    },
    thumbnail: {
      maxFileSize: 'ファイルサイズは5MB以下にしてください',
    },
    timeline: {
      year: '年（西暦）を入力してください',
    },
    product: {
      titleRequired: 'タイトルの入力は必須です',
    },
    book: {
      titleRequired: '書名の入力は必須です',
      titleMaxLength: '書名は255文字以内で入力してください',
      authorMaxLength: '著者は255文字以内で入力してください',
      commentMaxLength: 'ひと言感想は2000文字以内で入力してください',
    },
    slug: {
      format: 'スラグは小文字英数字とハイフンで入力してください',
      maxLength: 'スラグは50文字以内で入力してください',
    },
  },
  posts: {
    empty: '記事がありません',
    emptySearch: (keyword: string) =>
      `「${keyword}」に一致する記事はありません`,
  },
  about: {
    timeline: {
      empty: '年表がまだありません',
    },
  },
  products: {
    empty: 'プロダクトがまだありません',
  },
  books: {
    empty: '書籍がまだありません',
    reordered: '並び順を保存しました',
    // 並べ替えのスクリーンリーダー向け読み上げ
    reorder: {
      instructions:
        '並べ替えるには、スペースキーかエンターキーで掴み、上下の矢印キーで移動し、もう一度スペースキーかエンターキーで置きます。エスケープキーで取り消します。',
      picked: (title: string) => `「${title}」を掴みました。`,
      moved: (title: string, position: number) =>
        `「${title}」を ${position} 番目に移動しました。`,
      dropped: (title: string, position: number) =>
        `「${title}」を ${position} 番目に置きました。`,
      cancelled: (title: string) => `「${title}」の並べ替えを取り消しました。`,
    },
  },
  confirm: {
    deleteTimeline: {
      title: '年表を削除しますか？',
      description: 'この操作は取り消せません。',
    },
    deleteProduct: {
      title: 'プロダクトを削除しますか？',
      description: 'この操作は取り消せません。',
    },
    deleteBook: {
      title: '書籍を削除しますか？',
      description: 'この操作は取り消せません。',
    },
  },
  // 処理中ボタンの文言
  loading: {
    saving: '保存中…',
    publishing: '公開中…',
    deleting: '削除中…',
    unpublishing: '解除中…',
    changing: '変更中…',
    uploading: 'アップロード中…',
  },
  draft: {
    restore: {
      title: '下書きを復元しますか？',
      description: '前回保存した未送信の下書きがあります。',
      restore: '復元',
      discard: '破棄',
    },
  },
} as const;
