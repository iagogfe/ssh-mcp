#!/usr/bin/env bash
# Prova de ponta a ponta: build, tipos, suíte completa e um uso real do binário
# (scripts/verify-flow.mjs) contra um sshd descartável. Nunca toca servidor real.
# Uso: bash scripts/verify.sh        KEEP=1 deixa os containers de pé para olhar.
set -euo pipefail
cd "$(dirname "$0")/.."

projeto="verify-ssh-mcp-$(basename "$PWD" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9_-')-$$"
dc() { docker compose -p "$projeto" -f scripts/verify.compose.yml "$@"; }
etapa="subir os containers"

fim() {
  local rc=$?
  if [ "${KEEP:-0}" = 1 ]; then
    echo "KEEP=1: derrube com: docker compose -p $projeto -f scripts/verify.compose.yml down -v"
  else
    dc down -v --timeout 2 >/dev/null 2>&1 || echo "aviso: falha ao derrubar $projeto"
  fi
  if [ "$rc" = 0 ]; then echo "PASS"; else echo "FAIL: $etapa"; fi
}
trap fim EXIT

dc up -d --wait

etapa="instalar tmux e dash no sshd"
dc exec -T sshd apk add --no-cache -q tmux dash

etapa="preparar o runner"
dc exec -T runner sh -c '
  apk add --no-cache -q netcat-openbsd openssh-client
  tar -C /src --exclude=./node_modules --exclude=./build --exclude=./.git -cf - . | tar -C /work -xf -
'

etapa="npm ci (inclui o build)"
dc exec -T runner npm ci --no-audit --no-fund

etapa="type check"
dc exec -T runner npx tsc --noEmit

etapa="suíte de testes"
dc exec -T -e SSH_HOST=127.0.0.1 -e SSH_PORT=2222 -e SSH_USER=test -e SSH_PASSWORD=secret \
  runner nice -n 19 npm test -- --maxWorkers=4

etapa="fluxo real pelo binário"
dc exec -T runner node scripts/verify-flow.mjs
