# このリポジトリ固有のレビュー観点

`reviewer` サブエージェントが「C. リポジトリ固有の観点」として使う。
基準のルールは `CLAUDE.md` と `.claude/rules/`（差分に応じて `api-routes.md`・`react-hooks.md`・`state-management.md`・`error-handling.md`・`logging.md`・`component-logic-separation.md`・`testing.md`）。

## 必須

- **正しさ**: ロジックの誤り、`null` / `undefined`・空配列・境界値の扱い、非同期処理の競合
- **Server / Client 境界**: `'use client'` の要否（不要な Client 化、Client でしか使えない API の Server 側利用）、Server から Client に渡す props がシリアライズ可能か
- **ロジック分離**: コンポーネントにロジック（state・副作用・API 呼び出し・ハンドラ実装）を書かず、`src/hooks/admin/<feature>/` のフックに切り出しているか
- **API・型**: `src/types/api/` の型とバックエンド API のレスポンスの整合、`API_ENDPOINTS` への URL 登録（直書きしない）、`src/lib/api/http.ts` 経由の呼び出し、プロキシ Route は `proxyRequest` を使っているか、`any` の不使用、catch での `exceptErrorHandling` 委譲と `MESSAGES` の文言集約
- **テスト**: 計画のテスト設計どおりに UT があるか、ケースの漏れ（異常系・境界値）、`testing.md` の命名・配置・モック方針に沿っているか
- **セキュリティ**: `dangerouslySetInnerHTML` 等での未サニタイズ HTML、秘匿情報（トークン・環境変数・クッキー）のクライアントやログへの露出、新しい管理画面ルートが `src/middleware.ts` の認証ガード下にあるか

## 推奨

- **hooks**: `useEffect` / `useMemo` / `useCallback` の依存配列、クリーンアップ（イベントリスナー・タイマー）、ハイドレーション不一致（`window` 参照・日時・乱数）
- **UI**: shadcn/ui（`@/components/ui`）や既存コンポーネントで再利用できるものを重複実装していないか、モバイル / デスクトップ両対応
- **a11y**: セマンティックな要素、`alt`、ボタン / リンクの使い分け、アクセシブルな名前、キーボード操作
- **規約**: `@/*` alias（`../` 禁止）、命名、ディレクトリ配置（`components/features/admin` / `hooks/admin/<feature>` など）、`console` 直書きでなく `logger` の使用
- テストが実装の内部に依存しすぎていないか
