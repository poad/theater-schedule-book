# AGENTS.md

SolidJS + Vite（vite-plugin-pages）の SPA（観劇予定表）。バックエンドは Supabase。1 パッケージの pnpm ワークスペース。

## 必須ツール

- パッケージマネージャ: **pnpm**（`pnpm-lock.yaml`, `pnpm-workspace.yaml`）。`devEngines` で pnpm 12.24.0 / node ^26.13.1 を固定。`engines` で npm/yarn 拒否。
- インストール: `pnpm install`（CI は `--no-frozen-lockfile`）

## 開発コマンド

| コマンド                                             | 意味                                                                   |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm dev` / `pnpm start`                            | 開発サーバ（起動時に `build dist` を削除 → `vite`）                    |
| `pnpm build`                                         | 本番ビルド → `dist/`                                                   |
| `pnpm serve`                                         | `vite preview`                                                         |
| `pnpm test`                                          | `vitest run`（jsdom, globals）。単一ファイル: `pnpm vitest run <パス>` |
| `pnpm test-watch` / `pnpm test-ui` / `pnpm coverage` | vitest のウォッチ / UI / カバレッジ                                    |
| `pnpm lint`                                          | `oxfmt --check && oxlint`                                              |
| `pnpm lint-fix`                                      | `oxfmt && oxlint --fix`                                                |
| 型検査                                               | スクリプトなし → `pnpm exec tsc --noEmit`                              |

推奨実行順: `lint → tsc --noEmit → test`

## リポジトリ固有のクセ（ここを間違えやすい）

1. **リンタ／フォーマッタは oxlint／oxfmt** `.oxlintrc.json` / `.oxfmtrc.json`。`singleQuote`、import のグループソートあり。`src/**` に Solid 専用ルール（`solid/no-destructure` エラー、`solid/components-return-once` 警告等）適用。
2. **ルーティングはファイルベース。** `vite-plugin-pages` で `src/pages/*.{tsx,jsx}` がルート。エントリポイントは `src/index.tsx` で、仮想モジュール `~solid-pages` を読み込む。ページ追加は `src/pages` にファイルを置くだけ。
3. **Solid 2 系＋互換シム。** `vite.config.ts` の `solidCompatPlugin` が `node_modules` 内の solid-js v1 向けパッケージにだけ `src/compat/solid-v1-shim.ts` / `solid-web-shim.ts` を返す。`src/` 独自コードは影響を受けない。テスト: `src/compat/*.test.ts`。
4. **環境変数は `VITE_*` プレフィックス。** `src/feature/supabase/client.tsx` は `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を読む。`.env.local` は `.gitignore` 対象。`.env.local.example` は `NEXT_PUBLIC_*` 名だが実際は `VITE_*` なので、example の名前を鵜呑みにしない。
5. **Supabase は `src/feature/supabase/client.tsx` の `createClient` 経由。** マイグレーション SQL: `supabase/migrations/*.sql`（例: `titles_with_earliest_show` ビュー）。
6. **型チェックスクリプトはない。** `pnpm exec tsc --noEmit` で実施。`tsconfig.json` の `paths` は `~/*` → `./src/*`、`jsx: preserve` + `@solidjs/web`。
7. **vitest は存在しない `./setupVitest.ts` を参照しているがエラーにならない**（`vite.config.ts` の `setupFiles`、古い参照）。放置で可。
8. **ビルド成果物 `dist/` は git 管理外。** デプロイは Cloudflare Pages（wrangler、`.github/workflows/deploy.yml`）。CI（`.github/workflows/ci.yml`）は `lint + build` **のみ**でテストは回っていない。ローカルで `pnpm test` を回すこと。
9. **依存更新は `update.sh`。** `git pull → pnpm self-update → clean → install → up → audit → lint-fix → build → commit/push`。
