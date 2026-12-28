#!/usr/bin/env bash
set -e
# Explicitly opted-in via --setup-node. Never sudo or modify /usr/bin/node.
cd "$HOME"
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ ! -s "$NVM_DIR/nvm.sh" ]; then
  echo 'Installing pinned NVM v0.42.0 in user scope (may update shell profile).'
  installer="$(mktemp)"
  trap 'rm -f -- "$installer"' EXIT
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh -o "$installer"
  bash "$installer"
fi
# NVM cannot use arbitrary custom npm prefixes. Only migrate the known earlier
# Theks setup path; fail closed on a different prefix rather than modifying it.
if [ -n "${NPM_CONFIG_PREFIX:-}${npm_config_prefix:-}${PREFIX:-}" ]; then
  echo 'Custom prefix environment is set. Unset it deliberately before retrying.' >&2; exit 1
fi
if [ -f "$HOME/.npmrc" ] && grep -Eq '^[[:space:]]*prefix[[:space:]]*=' "$HOME/.npmrc"; then
  configured="$(npm config get prefix)"
  if [ "$configured" != "$HOME/.npm-global" ]; then
    echo "Custom npm prefix $configured not managed by Theks; review it first." >&2; exit 1
  fi
  cp -p -- "$HOME/.npmrc" "$HOME/.npmrc.theks-backup.$(date +%s)"
  npm config delete prefix --location=user
fi
# shellcheck disable=SC1091
set +e
. "$NVM_DIR/nvm.sh" || exit 1
nvm install 24 || exit 1
nvm use 24 || exit 1
nvm alias default 24 || exit 1
export THEKS_NODE_BOOTSTRAPPED=1
exec node "$@"
