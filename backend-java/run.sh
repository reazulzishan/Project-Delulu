#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [[ -f "../.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "../.env"
  set +a
fi

if [[ -z "${JAVA_JWT_SECRET:-}" ]]; then
  export JAVA_JWT_SECRET="${SECRET_KEY:-$(openssl rand -hex 32)}"
fi

mkdir -p out
find src/main/java -name "*.java" > out/main_sources.txt
javac --release 21 -encoding UTF-8 -d out @out/main_sources.txt
exec java -cp out bd.nothighor.NothighorServerApplication
