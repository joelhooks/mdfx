#!/usr/bin/env bash
set -euo pipefail

scripts=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
source "$scripts/release-common.sh"
work=$(mktemp -d)
trap 'remove_temp "$work"' EXIT
repo="$work/release"
"$scripts/release-tree.sh" "$repo"
(
  cd "$repo"
  git init --quiet --initial-branch=release
  git add -- LICENSE PROVENANCE.md README.md dist package.json
  commit_release_tree 'test: assemble release tree'
)
"$scripts/check-release.sh" "$(file_git_url "$repo" "$(git -C "$repo" rev-parse HEAD)")"
