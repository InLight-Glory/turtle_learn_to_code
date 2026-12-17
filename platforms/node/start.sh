#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
if [ -x "runtime/node" ]; then
  exec ./runtime/node server.js
fi
exec node server.js
