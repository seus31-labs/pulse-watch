# pulse-watch

登録した URL を並列に死活監視し、ステータスページと障害の履歴を自動で作るアプリ。[Laravel Go](https://laravel.com/go/docs)（`go.laravel.com`）で作る。

## 必要なもの

- Docker（Compose v2）
- 1Password CLI（`op`）。値は 1Password から `op run` で渡し、`.env` は作らない

Go・Node・PostgreSQL はホストに入れなくてよい（コンテナの中にある）。

## セットアップ

### 1. APP_KEY を作る

`docker compose` は 1Password の値が無いと止まるので、この手順だけは素の `docker` で実行する。

```sh
docker build -t pulse-watch-dev docker/dev
docker run --rm -v "$PWD":/app pulse-watch-dev go run . key:generate --show
```

最後の行に出る `base64:` から始まる値を、次の手順で使う。

### 2. 1Password に項目を作る

保管庫 `Development` に、`.env.example` のキーをフィールドに持つ項目 `pulse-watch` を作る。

```sh
op item create --vault Development --category login --title pulse-watch \
  'APP_NAME[text]=pulse-watch' \
  'APP_ENV[text]=local' \
  'APP_DEBUG[text]=true' \
  'APP_URL[text]=http://localhost:8000' \
  'LOG_LEVEL[text]=info' \
  'SESSION_DRIVER[text]=database' \
  'CACHE_STORE[text]=database' \
  'QUEUE_CONNECTION[text]=database' \
  'POSTGRES_PASSWORD[password]=<パスワード>' \
  'DATABASE_URL[password]=postgres://postgres:<パスワード>@db/pulse_watch' \
  'APP_KEY[password]=<手順 1 の値>'
```

### 3. 起動する

```sh
op run --env-file=op.env -- docker compose up
op run --env-file=op.env -- docker compose exec app go run . migrate   # 別のターミナルで。初回とマイグレーションを足したとき
```

http://localhost:8000 を開く。初回は依存関係の取得とビルドで数分かかる。

## よく使うコマンド

```sh
op run --env-file=op.env -- docker compose exec app go test ./...
op run --env-file=op.env -- docker compose exec app go vet ./...
op run --env-file=op.env -- docker compose exec app npm run check
```

ほかのコマンドと、AI と人の開発の分担は [AGENTS.md](AGENTS.md) にある。

## ライセンス

雛形の [laravel/go](https://github.com/laravel/go) と同じく MIT（[LICENSE.md](LICENSE.md)）。
