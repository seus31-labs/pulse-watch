#!/usr/bin/env bash
# package-lock.json が変わったときだけ npm ci を実行してから、渡されたコマンドを実行する。
# node_modules は名前付きボリュームにあるので、ホストで npm install しなくても依存関係がそろう。
set -euo pipefail

stamp=node_modules/.package-lock.sha256
current=$(sha256sum package-lock.json | cut -d' ' -f1)

if [[ ! -f "$stamp" || "$(cat "$stamp")" != "$current" ]]; then
    echo "package-lock.json が変わったので npm ci を実行します"
    npm ci --no-audit --no-fund
    echo "$current" > "$stamp"
fi

exec "$@"
