# Laravel for Go Application

This is a full-stack Laravel for Go application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `bootstrap/app.go` — Application options (`bootstrap.Options()`), routes, middleware, database drivers, migrations, seeders, commands, schedule, listeners, jobs, and services.
- `routes/` — Route definitions (`web.go`, `api.go`, `channels.go`).
- `handlers/` — Request handler packages organized by resource.
- `models/` — Database models (and `CurrentUser`).
- `services/` — Application services built in `services.New` and accessed via `services.From(ctx)`.
- `commands/` — Console commands and scheduled tasks.
- `jobs/` — Queued jobs.
- `events/` & `listeners/` — Application events and listeners.
- `database/` — Migrations, seeders, and factories.
- `resources/js/pages/` — Inertia React page components.
- `tests/feature/` — Feature and direct component tests using `tests.New(t)`.

## 開発環境

Go・Node・PostgreSQL はホストに入れず、Docker Compose のコンテナで動かす。値は 1Password の保管庫 `Development` の項目 `pulse-watch` にあり、`op run` で渡す。`.env` は作らない（変数が足りないと止まっても、`.env` に値を書いて回避しない）。

```sh
# 起動（Go のサーバー・キューのワーカー・Vite。.go と resources/ の変更はホットリロードされる）
op run --env-file=op.env -- docker compose up
# 初回と、マイグレーションを足したとき
op run --env-file=op.env -- docker compose exec app go run . migrate
```

ブラウザでは http://localhost:8000 を開く。DB のポートはホストに公開していない。

## Commands

ホストでは実行しない。起動中なら `docker compose exec app <コマンド>`、止まっていれば `docker compose run --rm app <コマンド>` で実行する（どちらも `op run --env-file=op.env --` を前に付ける）。

- Run tests: `go test ./...` (filter by name, e.g. `go test ./tests/feature -run Posts`)
- Run app commands: `go run . <command>` (e.g. `go run . route:list`, `go run . migrate`)
- Vet Go: `go vet ./...`
- Format Go: `gofmt -w .`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`（`compose.yaml` などの YAML も整形の対象）
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## 開発の分担（AI と人）

AI が主に実装し、利用者は次の 3 つの方法でコードに触る。

### 「自分が書く」ラベルの Issue

利用者が実装する Issue。AI は実装を書かない。

- AI が用意するのは、失敗するテスト（`tests/feature/` など）と、コンパイルが通る骨組み（関数のシグネチャと、未実装を示すエラーを返す本体）だけ。テストが赤い状態でコミットし、利用者に渡す
- 読むべきドキュメント（`go.laravel.com` の同梱ドキュメントのファイル名）と、近くのファイルの例を Issue のコメントに書く
- 利用者に聞かれたら、答えをそのまま書かず、まずヒント（どのファイルのどの API を見るか）を返す。答えを求められたら答える
- 利用者の実装のレビューを頼まれたら、直したコードを書かず、指摘とその理由を返す

### Claude の PR のレビュー

- AI は PR を作るが、マージしない。マージは利用者が行う
- PR 本文には、変更の要点と、読む順番（どのファイルから読むと流れが分かるか）を書く
- 利用者のレビューのコメントへの質問には、コードの該当行を示して答える

### 「改造の課題」ラベルの Issue

- AI が実装する中で、利用者が 30 行程度で試せる小さな改造（しきい値を設定にする、表示を増やす、など）があれば、`改造の課題` のラベルで Issue を作る。1 つの PR につき多くて 1 つ
- Issue には、やること・触るファイル・確かめ方（実行するテストやコマンド）を書く。答えは書かない

## Conventions

- Check the installed framework docs first. Never guess Laravel for Go APIs from Laravel PHP or other Go frameworks—use the `writing-laravel-go-apps` skill to locate and read the exact Markdown docs for the installed `go.laravel.com` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's authorization policy alongside the model (or in `policies/` if the project uses one), and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`Index`, `Show`, `Create`, `Store`, `Edit`, `Update`, `Destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler package rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Go. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`client.Get`, `client.Post`, etc.) with subsystem fakes (`queuetest.New`, `mailtest.New`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-go-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Go style.
- `database-and-models` — Models, queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`r.Validate`), query structs (`r.Query`), `validation.For` rules, and custom rules.
- `auth-and-authorization` — Session/request authentication, `models.CurrentUser`, `auth.Ability` policies, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-go-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-go` — Upgrading `go.laravel.com` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.
