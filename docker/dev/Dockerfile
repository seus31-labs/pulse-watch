# 開発用のイメージ。Go のサーバー（air）・キューのワーカー・Vite を同じコンテナで動かす。
# package.json の dev スクリプトが concurrently で 3 つを起動するので、Go と Node を 1 つのイメージに入れている。
FROM node:24-bookworm-slim AS node

FROM golang:1.27-bookworm

COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# 名前付きボリュームは、マウント先のディレクトリの持ち主を初回に引き継ぐ。
# 先に app のユーザーで作っておかないと root の持ち物になり、書き込めなくなる。
RUN useradd --create-home --uid 1000 app \
    && mkdir -p /app/node_modules /home/app/go /home/app/.cache/go-build /home/app/.npm \
    && chown -R app:app /app /home/app

USER app
WORKDIR /app

ENV GOPATH=/home/app/go \
    GOCACHE=/home/app/.cache/go-build \
    PATH=/home/app/go/bin:/usr/local/go/bin:$PATH
