#!/usr/bin/env bash
# Run both contract validators (Python jsonschema, contract/validate.py; Ajv,
# contract/validate.mjs) over a capabilities folder: the list index.json and
# every *.vc.json payload. Fails when either validator refuses a file, and when
# the two disagree on any file (they must refuse the same files at the same
# places by the same rules). PYTHON names the interpreter (default python3).
#
#   bash contract/validate.sh docs/site/capabilities
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
dir="${1:?usage: bash contract/validate.sh <capabilities folder>}"
py="${PYTHON:-python3}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
rc_py=0; "$py" -I "$here/validate.py" "$dir" > "$tmp/py.jsonl" || rc_py=$?
rc_js=0; node "$here/validate.mjs" "$dir" > "$tmp/js.jsonl" || rc_js=$?
sed 's/^/jsonschema: /' "$tmp/py.jsonl"
sed 's/^/ajv:        /' "$tmp/js.jsonl"
if [ "$rc_py" -gt 1 ] || [ "$rc_js" -gt 1 ]; then echo "contract: a validator did not run (jsonschema exit $rc_py, ajv exit $rc_js)"; exit 1; fi
if ! cmp -s "$tmp/py.jsonl" "$tmp/js.jsonl"; then
  echo "contract: the two validators disagree:"; diff "$tmp/py.jsonl" "$tmp/js.jsonl" || true; exit 1
fi
n="$(wc -l < "$tmp/py.jsonl")"
if [ "$n" -lt 2 ]; then echo "contract: expected index.json and at least one credential, read $n files"; exit 1; fi
if [ "$rc_py" -ne 0 ] || [ "$rc_js" -ne 0 ]; then
  echo "contract: REFUSED by both validators (jsonschema exit $rc_py, ajv exit $rc_js), $n files read"; exit 1
fi
echo "contract: both validators accept all $n files (capability-list and capability, contract commit 52ef2d46)"
