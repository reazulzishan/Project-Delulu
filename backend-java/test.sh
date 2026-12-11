#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf out && mkdir -p out
find src/main/java src/test/java -name "*.java" > out/sources.txt
javac --release 21 -encoding UTF-8 -d out @out/sources.txt
java -cp out bd.nothighor.tests.NothighorJavaTestRunner
