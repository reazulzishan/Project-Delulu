#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
find src/main/java -name "*.java" > out/main_sources.txt
javac --release 21 -encoding UTF-8 -d out @out/main_sources.txt
exec java -cp out bd.nothighor.NothighorServerApplication
