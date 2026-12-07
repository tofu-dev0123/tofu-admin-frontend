# 開発フロー（Issue 駆動）

流れ・ラベル・ブランチ名・コミットの type は conventions が配る `.claude/rules/shared/issue-driven.md`、
ブランチ運用（`develop` → `main` の昇格・リリース）は `.claude/rules/shared/branch-flow.md` に従う。
ここにはこのリポジトリ固有の事項だけを書く。

```
/feature <内容> | /bugfix <内容>   → 起票
/implement <Issue番号>              → 計画 ⏸ → 実装・UT → ./scripts/check → レビュー → 手での確認 ⏸ → PR（develop 宛）
  (人間がレビュー・マージ ⏸)
/cleanup <Issue番号>                → マージ確認 → ブランチ削除 → develop 同期
/release                            → develop → main の昇格 PR → マージ後にタグ
```

## このリポジトリで用意しているもの

| 種別   | パス                                         | 役割                                                                                                                                                                      |
| ------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| script | `scripts/check`（実体は `scripts/check.sh`） | lint + type + prettier --check + vitest。成功時に HEAD の sha を `.claude/.last-check` に記録                                                                             |
| script | `scripts/format <ファイル>`                  | prettier --write + eslint --fix。配布の `run-format.sh` が編集のたびに呼ぶ                                                                                                |
| hook   | `.claude/hooks/require-check.sh`             | 作業ブランチでの `git push` / `gh pr create` を、HEAD でチェック未通過ならブロック                                                                                        |
| hook   | `.claude/hooks/guard-bash.sh`                | 多重防御（ベストエフォート）。`.env` 参照・グロブ / 展開、git の `--no-index` / `--output` をブロック。jq 不在時は fail closed。主たる防御は allow を固定形に限定すること |
| review | `.claude/review.md`                          | `reviewer` が使うリポジトリ固有の観点                                                                                                                                     |
| skill  | `.claude/skills/cleanup/`                    | マージ後の後片付け                                                                                                                                                        |
| rule   | `.claude/rules/testing.md`                   | テスト設計・UT の方針                                                                                                                                                     |
| 設定   | `.claude/project.settings.json`              | このリポジトリ固有の allow・deny・フック（sync が `settings.json` にマージする）                                                                                          |

既存のプロジェクトスキル（`create-ui-component` / `create-mock`）は `/implement` の実装工程から使う。

## ルール

- テスト: テスト設計に沿って UT を書く（方針は `.claude/rules/testing.md`）。バグ改修は再現テストを先に書く
- チェック: `./scripts/check` を HEAD で通してから push / PR 作成する（hook は実行前に判定するため、check と push は別コマンドで実行する）
- ビルド: `./scripts/check` に `next build` は含めない。ビルドは develop 向け PR の CI（`.github/workflows/ci.yml`）で確認する
- 環境: node / pnpm は nix devShell で供給する。`scripts/check.sh`・`scripts/format` は node / pnpm が PATH にない場合 devShell 経由で再実行する
- UI 変更: 画面に変更がある Issue は、完了条件の手での確認に `pnpm dev` での目視確認を書く

## デプロイ

`develop → main` の昇格（`/release`）で本番にデプロイする（Vercel の Production Branch は `main`）。
