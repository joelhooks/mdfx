#!/usr/bin/env bash
set -euo pipefail

root=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT

mkdir -p "$work/node_modules"
git clone --quiet "$root" "$work/node_modules/mdfx"
cd "$work/node_modules/mdfx"

if ! pnpm install --frozen-lockfile --pm-on-fail=ignore; then
  echo "Nested install failed. Hosts such as bun run prepare in place under node_modules/mdfx. Fix: name every inferred external type through an import in its source file, then rerun \`pnpm check:nested\`." >&2
  exit 1
fi

for declaration in index diagnostics rat-stack schema; do
  if [ ! -f "dist/$declaration.d.ts" ]; then
    echo "Nested install emitted no dist/$declaration.d.ts. A host type-checks against the declarations prepare writes. Fix: run \`pnpm check:nested\` and resolve the TS declaration errors it prints." >&2
    exit 1
  fi
done

echo "Nested install built dist with declarations."
