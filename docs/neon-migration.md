# Supabase から Neon への移行

## Neon の準備

1. Neon Console で対象ブランチの Data API を有効にし、認証プロバイダーに Managed Better Auth を選択します。
2. Microsoft OAuth を Neon Auth に設定し、アプリのオリジンを許可リダイレクト先に追加します。
3. Neon SQL Editor で [`neon/migrations/0001_init.sql`](../neon/migrations/0001_init.sql) を実行します。Data API を有効にした後に実行してください。
4. Data API のスキーマキャッシュを更新します。
5. `.env.local` に Neon Console の Auth URL と Data API URL を設定します。Auth URL と Data API URL は異なるホストです。変更後は Vite を再起動してください。

```env
VITE_NEON_AUTH_URL=https://ep-example.neonauth.c-2.us-east-1.aws.neon.tech/neondb/auth
VITE_NEON_DATA_API_URL=https://ep-example.apirest.c-2.us-east-1.aws.neon.tech/neondb/rest/v1
```

`VITE_NEON_AUTH_URL` は Auth ページの Auth URL、`VITE_NEON_DATA_API_URL` は Data API ページの API URL を使います。Auth URL を Data API URL や単一の `VITE_NEON_URL` として設定しないでください。

## 既存データの移行

上記の空の Neon データベースにスキーマを作成した後、ローカルの安全な環境変数管理手段で `SUPABASE_DB_URL` と `NEON_DB_URL`（PostgreSQL 接続文字列）を設定し、公開スキーマのデータだけを移します。認証情報をソース管理やチャットに貼り付けないでください。

```sh
pg_dump --data-only --no-owner --no-acl --schema=public "$SUPABASE_DB_URL" \
  | psql "$NEON_DB_URL"
```

このアプリは Microsoft OAuth を使うため、利用者は Neon Auth 側で再度サインインしてください。Supabase のパスワードハッシュは Managed Better Auth に移行できません。旧データの `user_id` はそのまま文字列として保持されます。

この SQL は既存の Supabase ポリシーと同じく、認証済みユーザー間での読み取りと更新・削除を共有し、新規行の挿入者を制限します。ユーザーごとの非公開データにする場合は、適用前に RLS ポリシーを個人所有に変更してください。
