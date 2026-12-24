# Agent instructions

MDFX compiles Markdown with Schema-checked components. Hosts own rendering, file I/O and HTML policy.

- Keep credentials, private paths, hostnames and customer data out of this public repo. Use generic examples.
- No prose comments in code. Name behavior in functions and tests. Give lint and diagnostic directives an inline reason.
- Keep `.svx` and `.mdfx` on the same grammar. Do not evaluate scripts or expressions. Invalid input must not publish. Only duplicate-anchor diagnostics can carry a branded partial tree, for link checking only.
- Keep diagnostics in source order with original coordinates and Schema paths where relevant. Errors read `<what>. <why>. Fix: <step>`.
- Preserve the terminal HAST escape pass for Svelte. It protects text serialization; it is not an HTML sanitizer.
- Plant and revert a bug before trusting a new property. Keep host proofs independently named in `test/host-proof.test.ts`.
- Pin dependencies exactly except for `effect`. Use `~4.2.0` so hosts can share a runtime. Lock the development version to the same patch as `@effect/vitest`. Read the installed `effect/AGENTS.md` and matching source before changing Effect APIs.
- After cloning for development, run `pnpm dlx lefthook@2.2.2 install`. Never bypass the hook. `pnpm gate` runs types, lint, tests and build; CI runs the same gate.
- Hosts pin reviewed Git commits. Never publish to npm as part of this repo's gate. See `PROVENANCE.md` for credits.
