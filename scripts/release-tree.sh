#!/usr/bin/env bash
set -euo pipefail

source "$(dirname -- "${BASH_SOURCE[0]}")/release-common.sh"
[ "$#" -eq 1 ] && [ -n "$1" ] || fail 'Output directory not specified. The build needs a destination for the release files. Fix: run scripts/release-tree.sh <out-dir>.'

out=$(node -e 'console.log(require("node:path").resolve(process.argv[1]))' -- "$1")
cd "$(git rev-parse --show-toplevel)"
clean_checkout
if [ -L "$out" ] || { [ -e "$out" ] && { [ ! -d "$out" ] || [ -n "$(ls -A -- "$out")" ]; }; }; then
  fail 'Output directory is not empty. The release must not mix with existing files. Fix: choose a new or empty directory.'
fi

sha=$(git rev-parse HEAD)
work=$(mktemp -d)
trap 'remove_temp "$work"' EXIT
src="$work/node_modules/mdfx"
tree="$work/tree"
git clone --quiet --no-hardlinks --no-checkout -- "$PWD" "$src"
(
  cd "$src"
  git checkout --quiet --detach "$sha"
  pnpm install --frozen-lockfile
  pnpm build
  mkdir "$tree"
  cp -R -- dist README.md LICENSE PROVENANCE.md "$tree/"
  node --input-type=module - "$tree" "$sha" <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [out, mdfxSource] = process.argv.slice(2);
const source = JSON.parse(readFileSync('package.json', 'utf8'));
const keys = 'name version description license repository type exports files dependencies'.split(' ');
const release = { ...Object.fromEntries(keys.map((key) => [key, source[key]])), mdfxSource };
writeFileSync(join(out, 'package.json'), `${JSON.stringify(release, null, 2)}\n`);
JS
)
verify_release_tree "$tree"
if (cd "$tree" && LC_ALL=C grep -ralE '/(home|tmp|Users)/' .) > "$work/absolute-path-files"; then
  printf 'Files with absolute paths:\n' >&2
  while IFS= read -r path; do printf '  %s\n' "$path"; done < "$work/absolute-path-files" >&2
  fail 'Release contains absolute paths. Built code and maps must be portable and public-safe. Fix: remove machine paths from the listed files and rebuild.'
else
  [ "$?" -eq 1 ] || fail 'Absolute path scan failed. The release cannot be checked for machine paths. Fix: resolve the scan error and rebuild.'
fi

mkdir -p -- "$out"
cp -R -- "$tree/." "$out/"
printf 'Built release from %s\n' "$sha"
