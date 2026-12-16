#!/usr/bin/env bash
set -euo pipefail
bin=$(printenv PG17_BIN || true)
if [ -z "$bin" ]; then bin=/opt/homebrew/opt/postgresql@17/bin; fi
dir="$(mktemp -d /private/tmp/de-pedagogy-pg.XXXXXX)"
cleanup(){ "$bin/pg_ctl" -D "$dir/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$dir"; }
trap cleanup EXIT
"$bin/initdb" -D "$dir/data" -A trust --no-locale >/dev/null
"$bin/pg_ctl" -D "$dir/data" -l "$dir/postgres.log" -o "-h '' -k $dir -p 55487" start >/dev/null
for file in tests/sql/exam-pedagogy-fixture.sql supabase/migrations/202612160001_exam_pedagogy_workspace.sql tests/sql/exam-pedagogy.test.sql; do
 "$bin/psql" -h "$dir" -p 55487 -d postgres -X -q -v ON_ERROR_STOP=1 -f "$file"
done
