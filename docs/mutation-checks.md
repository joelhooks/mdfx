# Mutation checks

Each of the 20 planted bugs was replayed alone against the standalone Vitest suite. Each produced a failing test, not a compile failure. The source was restored byte for byte before running the gate. The table names one inherited test that caught each bug; several mutations failed more than one test.

| # | Planted bug | Catching test |
| --- | --- | --- |
| 1 | Drop component Markdown children. | `mdfx.test.ts`: preserves generated prose through nested Markdown and plain projection |
| 2 | Treat multi-backtick spans as prose. | `mdfx.test.ts`: makes lossless placeholder edits once, regardless of existing code spans |
| 3 | Bypass the brace guard for URL, title and alt fields. | `properties.test.ts`: Svelte emission refuses braces in rendered attributes and leaves no raw braces in any emitted string |
| 4 | Suppress placeholder diagnostics inside raw HTML. | `properties.test.ts`: SVX edits are stable and a successful conversion actually parses across generated HTML and Markdown contexts |
| 5 | Remove fence-info escaping. | `properties.test.ts`: interleaved syntax emits no braces in any string or fails with a compiler diagnostic |
| 6 | Remove canonical reference identifier and label escaping. | `properties.test.ts`: Svelte emission refuses braces in rendered attributes and leaves no raw braces in any emitted string |
| 7 | Leak the children of an excluded component into plain Markdown. | `properties.test.ts`: omits a rejected component's entire subtree from plain Markdown |
| 8 | Give the first paragraph's anchor to the paragraph instead of the list item. | `anchors.test.ts`: generated headings, paragraphs and items keep a typed id but omit markers from prose |
| 9 | Disable duplicate detection. | `anchors.test.ts`: duplicate markers retain only the first ID and every extra marker diagnoses |
| 10 | Reject local `Ref` targets. | `anchors.test.ts`: Ref forms preserve the exact Wiki 2B acceptance rules and project a readable target |
| 11 | Allow nested placement without opt-in. | `anchors.test.ts`: only self-closing, opted-in components can be standalone inside a list item or blockquote |
| 12 | Allow only lowercase initial letters in anchor IDs. | `anchors.test.ts`: generated headings, paragraphs and items keep a typed id but omit markers from prose |
| 13 | Assign the last paragraph's anchor to the list item instead of the first paragraph's. | `anchors.test.ts`: assigns the first list paragraph to the item and later paragraphs to themselves |
| 14 | Leave duplicate markers in the partial tree's text. | `anchors.test.ts`: duplicate markers retain only the first ID and every extra marker diagnoses |
| 15 | Skip the runtime guard for nested placement with Markdown children. | `anchors.test.ts`: rejects a nested component with Markdown children at the runtime registry boundary |
| 16 | Emit Svelte markup despite non-duplicate validation errors. | `anchors.test.ts`: does not emit Svelte markup or convert source with malformed or misplaced anchors |
| 17 | Recognize only ASCII spaces and tabs after an anchor marker. | `anchors.test.ts`: generated headings, paragraphs and items keep a typed id but omit markers from prose |
| 18 | Accept anchors on alert labels. | `anchors.test.ts`: rejects an anchor on an alert label but preserves anchors in its body |
| 19 | Return a partial tree for every diagnostic. | `anchors.test.ts`: strict parsing and inspection agree on generated documents |
| 20 | Emit Svelte markup for a duplicate anchor. | `anchors.test.ts`: rejects duplicate anchors before modifying a Svelte AST |
