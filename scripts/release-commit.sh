#!/usr/bin/env bash
set -euo pipefail

scripts=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
source "$scripts/release-common.sh"
[ "$#" -eq 1 ] && [ -d "$1" ] || fail 'Release checkout is missing. The release branch needs its own clone. Fix: make a separate clone and pass its root directory.'

release=$(cd -- "$1" && pwd -P)
cd "$(git rev-parse --show-toplevel)"
[ "$(pwd -P)" != "$release" ] || fail 'Release checkout is the source checkout. Replacing its tree would remove the source. Fix: pass a separate clone.'
clean_checkout
sha=$(git rev-parse HEAD)
version=$(git show "$sha:package.json" | node -pe 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).version')

validate_release_checkout() (
  cd "$release"
  [ "$(git rev-parse --is-inside-work-tree)" = true ] && [ -z "$(git rev-parse --show-prefix)" ] || fail 'Path is not a checkout root. The script replaces an entire release tree. Fix: pass the root of a separate clone.'
  clean_checkout --ignored
  if git show-ref --verify --quiet refs/heads/release; then
    [ "$(git branch --show-current)" = release ] || fail 'Release branch is not checked out. The script only replaces the release tree. Fix: check out release and retry.'
    duplicate=$(git log -1 --format=%H --fixed-strings --grep="release v$version from " release)
    [ -z "$duplicate" ] || fail "Version $version already has a release commit. Release pins must be immutable and unique per version. Fix: bump the version on main and retry."
    paths=$(git ls-tree --name-only HEAD)
    [ "$paths" = $'LICENSE\nPROVENANCE.md\nREADME.md\ndist\npackage.json' ] || fail 'Release checkout has unexpected paths. Replacing the tree could remove unrelated files. Fix: use the official release checkout.'
  elif git show-ref --verify --quiet refs/remotes/origin/release || git show-ref --verify --quiet refs/remotes/walgit/release; then
    fail 'Release already exists on a remote. Creating an orphan would break release history. Fix: check out the existing release branch and retry.'
  fi
)
validate_release_checkout

work=$(mktemp -d)
trap 'remove_temp "$work"' EXIT
"$scripts/release-tree.sh" "$work/tree"
[ "$(node -pe 'require(process.argv[1]).mdfxSource' "$work/tree/package.json")" = "$sha" ] || fail 'Source HEAD changed during the build. The release must record exactly one source commit. Fix: rerun from a stable checkout.'
validate_release_checkout
cd "$release"
if git show-ref --verify --quiet refs/heads/release; then
  git rm -qr -- LICENSE PROVENANCE.md README.md dist package.json
else
  git switch --orphan release
fi
cp -R -- "$work/tree/." .
git add -- LICENSE PROVENANCE.md README.md dist package.json
commit_release_tree "release v$version from $sha"
