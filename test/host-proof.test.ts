import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { expectTypeOf } from "vitest";

import {
  inspectMdfx,
  mdfxPlainText,
  mdfxRegistryFromSvelte,
  parseMdfx,
  rehypeMdfxEscape,
} from "../src/index.ts";
import type { MdfxDocument, PartialMdfxDocument } from "../src/index.ts";
import { ratStackMdfxRegistry as registry } from "../src/rat-stack.ts";
import { Schema as MdfxSchema } from "../src/schema.ts";

const options = { registry, sourcePath: "host-proof.mdfx" };

it.each([
  ["unknown tag", "<Unregistered />", { code: "UnknownTag" }],
  [
    "bad prop with Schema path",
    "<Diagram />",
    { code: "BadProps", schemaPath: ["alt"] },
  ],
  ["expression", "A {expression}.", { code: "SvelteExpression" }],
  ["anchor on an alert label", "> [!NOTE] {#label}", { code: "BadAnchor" }],
])("host proof: %s", (_name, source, diagnostic) => {
  const result = inspectMdfx(source, options);
  expect(result).toMatchObject({
    diagnostics: [{ ...diagnostic, line: 1, sourcePath: options.sourcePath }],
    valid: false,
  });
  expect(result).not.toHaveProperty("partial");
});

it.each([
  ["raw angle bracket and ampersand in prose", "A < B & C", "A &lt; B &amp; C"],
  [
    "raw opening brace in prose",
    "An unmatched { in prose",
    "An unmatched &#123; in prose",
  ],
])("host proof: %s", (_name, value, escaped) => {
  const tree = {
    children: [
      { children: [{ type: "text", value }], tagName: "p", type: "element" },
    ],
    type: "root",
  };
  rehypeMdfxEscape()(tree);
  expect(tree.children).toEqual([
    {
      children: [{ type: "raw", value: escaped }],
      tagName: "p",
      type: "element",
    },
  ]);
});

it.effect("host proof: .svx and .mdfx produce the same tree", () =>
  Effect.gen(function* sameTree() {
    const source =
      '---\ntitle: Example\n---\n\nA claim.\n\n<Diagram alt="An example" />';
    const svx = yield* parseMdfx(source, {
      registry,
      sourcePath: "example.svx",
    });
    const mdfx = yield* parseMdfx(source, {
      registry,
      sourcePath: "example.mdfx",
    });
    expect(svx).toEqual(mdfx);
  })
);

it.effect("host proof: a block anchor", () =>
  Effect.gen(function* blockAnchor() {
    const doc = yield* parseMdfx("A claim. {#Claim_1}", options);
    expect(doc.root.children).toMatchObject([
      {
        children: [{ type: "text", value: "A claim." }],
        data: { hProperties: { id: "Claim_1" }, mdfxAnchor: { id: "Claim_1" } },
        type: "paragraph",
      },
    ]);
    expect(mdfxPlainText(doc)).toBe("A claim.\n");
  })
);

it("host proof: duplicate anchor yields a branded partial tree", () => {
  const result = inspectMdfx(
    "First. {#Claim_1}\n\nSecond. {#Claim_1}",
    options
  );
  expect(result).toMatchObject({
    diagnostics: [{ code: "DuplicateAnchor", line: 3 }],
    valid: false,
  });
  expect(result.valid).toBe(false);
  if (result.valid) {
    return;
  }
  expectTypeOf(result.partial).toEqualTypeOf<PartialMdfxDocument | undefined>();
  expectTypeOf<PartialMdfxDocument>().not.toExtend<MdfxDocument>();
  expect(result.partial?.root.children).toMatchObject([
    {
      children: [{ value: "First." }],
      data: { hProperties: { id: "Claim_1" } },
    },
    { children: [{ value: "Second." }] },
  ]);
  expect(result.partial?.root.children[1]).not.toHaveProperty(
    "data.hProperties"
  );
});

it.effect.each([
  [
    "Wiki target",
    '<Ref target="/example#Claim_1" />',
    { target: "/example#Claim_1" },
  ],
  [
    "legacy page and id",
    '<Ref page="/example" id="Claim_1" />',
    { id: "Claim_1", page: "/example" },
  ],
] as const)("host proof: Ref with %s", ([_name, source, props]) =>
  Effect.gen(function* reference() {
    const doc = yield* parseMdfx(source, options);
    expect(doc.root.children).toMatchObject([
      { name: "Ref", props, type: "mdfxComponent" },
    ]);
    expect(mdfxPlainText(doc)).toBe("/example#Claim_1\n");
  })
);

it.effect("host proof: nested Ref inside a list item", () =>
  Effect.gen(function* nestedReference() {
    const doc = yield* parseMdfx(
      '- An item\n\n  <Ref target="#Claim_1" />',
      options
    );
    expect(doc.root.children).toMatchObject([
      {
        children: [
          {
            children: [
              { type: "paragraph" },
              {
                name: "Ref",
                props: { target: "#Claim_1" },
                type: "mdfxComponent",
              },
            ],
            type: "listItem",
          },
        ],
        type: "list",
      },
    ]);
  })
);

it.effect(
  "host proof: a schema file built from mdfx/schema decodes its props",
  () =>
    Effect.gen(function* schemaFromMdfx() {
      const pill = mdfxRegistryFromSvelte([
        {
          name: "Pill",
          props: MdfxSchema.Struct({
            tone: MdfxSchema.Literals(["ok", "bad"]),
          }),
        },
      ]);
      const pillOptions = { registry: pill, sourcePath: "pill.mdfx" };

      yield* parseMdfx('<Pill tone="ok" />', pillOptions);

      const rejected = inspectMdfx('<Pill tone="loud" />', pillOptions);

      expect(rejected.diagnostics.map(({ code }) => code)).toStrictEqual([
        "BadProps",
      ]);
    })
);
