#!/usr/bin/env bash

fail() {
  printf '%s\n' "$1" >&2
  exit 1
}

clean_checkout() {
  local status
  status=$(git status --porcelain --untracked-files=all "$@")
  [ -z "$status" ] || fail "Checkout is dirty. The release must come from committed files and must not overwrite local work. Fix: commit or move local changes and retry."
}

remove_temp() {
  node -e 'require("node:fs").rmSync(process.argv[1], { recursive: true, force: true })' "$1"
}

file_git_url() {
  node -e 'const url = require("node:url").pathToFileURL(process.argv[1]); url.hash = process.argv[2]; console.log(`git+${url}`)' "$1" "$2"
}

commit_release_tree() {
  git -c user.name='shitratgit[bot]' \
    -c user.email='286405550+shitratgit[bot]@users.noreply.github.com' commit -m "$1"
}

verify_release_tree() {
  node --input-type=module - "$1" <<'JS'
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const keys = 'name version description license repository type exports files dependencies mdfxSource'.split(' ');
if (Object.keys(manifest).length !== keys.length || !keys.every((key) => Object.hasOwn(manifest, key))) {
  console.error('Release manifest has unexpected fields. Hosts must install without build tools or lifecycle scripts. Fix: regenerate the manifest with release-tree.sh.');
  process.exit(1);
}

function declarations(entry) {
  if (typeof entry === 'string') return entry.endsWith('.d.ts') ? [entry] : [];
  if (entry && typeof entry === 'object') return Object.values(entry).flatMap(declarations);
  return [];
}

const paths = declarations(manifest.exports);
if (!paths.length) {
  console.error('Release has no declaration exports. Hosts need declarations for type checking. Fix: restore the types targets in package.json.');
  process.exit(1);
}
for (const path of paths) {
  if (!statSync(join(root, path), { throwIfNoEntry: false })?.isFile()) {
    console.error(`Release is missing ${path}. The package exports that declaration to hosts. Fix: check declaration emit and the exports paths in package.json.`);
    process.exit(1);
  }
}
console.log(`Verified exported declarations: ${paths.join(', ')}`);
JS
}
