#!/usr/bin/env bash
# Check the vendored contract schemas against the lines copied from the
# contract's own MANIFEST.sha256 (contract commit 52ef2d46). Each line names
# the file by its path in the contract (src/1.0/<name>); the vendored copy is
# contract/1.0/<name>. Exits 1 on any difference, a missing file, or a
# vendored schema with no manifest line.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
manifest="$here/MANIFEST.sha256"
fail=0
count=0
while read -r want path; do
  [ -n "${want:-}" ] || continue
  name="${path#src/1.0/}"
  file="$here/1.0/$name"
  if [ ! -f "$file" ]; then echo "MISSING contract/1.0/$name"; fail=1; continue; fi
  got="$(sha256sum "$file" | cut -d' ' -f1)"
  if [ "$got" = "$want" ]; then echo "OK contract/1.0/$name"; else echo "DIFFERS contract/1.0/$name (want $want, got $got)"; fail=1; fi
  count=$((count + 1))
done < "$manifest"
for file in "$here"/1.0/*.json; do
  name="$(basename "$file")"
  grep -q " src/1.0/$name\$" "$manifest" || { echo "NO MANIFEST LINE for contract/1.0/$name"; fail=1; }
done
[ "$count" -eq 3 ] || { echo "expected 3 manifest lines, read $count"; fail=1; }
[ "$fail" -eq 0 ] && echo "contract: $count vendored schemas match contract commit 52ef2d46" || exit 1
