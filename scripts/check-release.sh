#!/usr/bin/env bash
set -euo pipefail

source "$(dirname -- "${BASH_SOURCE[0]}")/release-common.sh"
[ "$#" -eq 1 ] && [[ "$1" =~ ^git\+.+#[a-f0-9]{40}$ ]] || fail 'Release commit URL is missing or unpinned. Proof must test one exact Git commit. Fix: pass a git+ URL ending in the full release SHA.'
url=$1
pnpm_version=$(pnpm --version)
[[ "$pnpm_version" = 11.* ]] || fail "Found pnpm $pnpm_version. This check proves the pnpm 11 install path. Fix: put pnpm 11 on PATH."
bun_version=$(bun --version)
work=$(mktemp -d)
trap 'remove_temp "$work"' EXIT

for manager in pnpm bun; do
  mkdir "$work/$manager"
  (
    cd "$work/$manager"
    node -e 'require("node:fs").writeFileSync("package.json", JSON.stringify({ name: "mdfx-release-probe", private: true, dependencies: { mdfx: process.argv[1] } }, null, 2) + "\n")' "$url"
    printf '\nChecking %s install of %s\n' "$manager" "$url"
    "$manager" install
    verify_release_tree node_modules/mdfx
    runtime=node
    version=$pnpm_version
    if [ "$manager" = bun ]; then
      runtime=bun
      version=$bun_version
    fi
    "$runtime" --input-type=module - <<'JS'
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { parseMdfx } from 'mdfx';
import { ratStackMdfxRegistry } from 'mdfx/rat-stack';
import { Schema } from 'mdfx/schema';

const requireMdfx = createRequire(import.meta.resolve('mdfx'));
const { Effect } = await import(pathToFileURL(requireMdfx.resolve('effect')).href);
assert.equal(typeof Schema.Struct, 'function');
const document = Effect.runSync(parseMdfx('A claim. {#Claim_1}', {
  registry: ratStackMdfxRegistry,
  sourcePath: 'release-proof.mdfx',
}));
assert.equal(document.root.children[0]?.data?.mdfxAnchor?.id, 'Claim_1');
JS
    printf '%s %s: imported all three exports and parsed Claim_1 without install scripts.\n' "$manager" "$version"
  )
done
