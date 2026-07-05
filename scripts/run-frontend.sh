#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../frontend"
export PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
unset ELECTRON_RUN_AS_NODE
npm install
npm start
