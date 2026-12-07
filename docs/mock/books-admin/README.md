# books-admin

公開サイトの `/books`（最近読んだ書籍・おすすめ書籍）に掲載する書籍を管理する画面のモック。

## 対応バックエンド API

- `GET /admin/books` / `POST /admin/books` / `GET /admin/books/{id}` / `PUT /admin/books/{id}` / `DELETE /admin/books/{id}`（tofu-backend#146）
- 表紙は既存の `POST /admin/images/upload` でアップロードし、返った URL を `cover_url` に入れる。

## 画面構成

- **統計**: 総数 / 公開中 / おすすめ のサマリ。
- **カード一覧（縦並び）**: `sort_order` 昇順。左端の持ち手を掴んで並べ替える（モックは HTML5 のドラッグで動きだけ再現）。表紙（無ければプレースホルダ）・`title`・`author`・おすすめの印・非公開は「下書き」バッジ・`comment`（1行）・`tags`・`published`（トグル）・操作（編集/削除）。
- **編集スライドオーバー（ドロワー）**: `title`（必須 / max 255）・`author`（任意 / max 255）・表紙（選択で即アップロードしプレビュー、「表紙を外す」で `cover_url` を空にする）・`comment`（任意 / max 2000）・`tags`（チップ入力 / 最大20個・各30文字）・`is_recommended`（トグル）・`published`（トグル）。カードの鉛筆アイコンで開く。

## API 上の注意（実装時に反映）

- `tags` は **リクエストは `string[]`（タグ名）／レスポンスは `Tag[]`** の非対称（products と同じ）。
- 管理画面の並び（`sort_order`）が公開サイトの「おすすめ書籍」タブの並び順になる。「最近読んだ書籍」は登録の新しい順のまま。
- 並べ終えたら、位置が変わった書籍だけ `PUT /admin/books/{id}` で `sort_order` を順に保存する（一括更新 API は無い）。新規作成は末尾（最大値 + 1）。
- 表紙の差し替え・書籍削除時に古い画像は削除しない。

## デザイン方針

- products-admin と共通のモノクロ・モダン管理画面シェル。一覧は並び順が分かるよう 1 列の縦並び。
