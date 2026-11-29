import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
const stringify = unified()
    .use(remarkGfm)
    .use(function escapeMarkdownBraces() {
    const extensions = this.data("toMarkdownExtensions") ?? [];
    this.data("toMarkdownExtensions", [
        ...extensions,
        { unsafe: [{ character: "{" }, { character: "}" }] },
    ]);
})
    .use(remarkStringify)
    .freeze();
const entities = new Map([
    ["&", "&amp;"],
    ["<", "&lt;"],
    [">", "&gt;"],
    ['"', "&quot;"],
    ["'", "&#39;"],
    ["{", "&#123;"],
    ["}", "&#125;"],
    ["\n", "&#10;"],
    ["\r", "&#13;"],
]);
const escapeAttribute = (value) => value.replaceAll(/[&<>"'{}\r\n]/gu, (character) => entities.get(character) ?? character);
const escapeBraces = (value) => value.replaceAll(/[{}]/gu, (character) => entities.get(character) ?? character);
const html = (value) => ({ type: "html", value });
const escapeHastText = (node) => {
    if (node.type === "text" &&
        node.value !== undefined &&
        /[&<>{}]/u.test(node.value)) {
        return {
            ...node,
            type: "raw",
            value: node.value.replaceAll(/[&<>{}]/gu, (character) => entities.get(character) ?? character),
        };
    }
    if (node.type === "raw" || node.children === undefined) {
        return node;
    }
    node.children = node.children.map(escapeHastText);
    return node;
};
export const rehypeMdfxEscape = () => (tree) => {
    escapeHastText(tree);
};
const escapeOptionalBraces = (value) => value === null || value === undefined ? value : escapeBraces(value);
const svelteCode = (node) => {
    if (/[{}]/u.test(node.value)) {
        const language = (node.lang ?? "") === ""
            ? ""
            : ` class="language-${escapeAttribute(node.lang ?? "")}"`;
        return html(`<pre><code${language}>${escapeAttribute(node.value)}&#10;</code></pre>`);
    }
    return {
        ...node,
        lang: escapeOptionalBraces(node.lang),
        meta: escapeOptionalBraces(node.meta),
    };
};
const braceLiterals = (node) => {
    if (node.type === "text" && /[{}]/u.test(node.value)) {
        return Array.from(node.value.matchAll(/[^{}]+|[{}]/gu), ([part]) => {
            const entity = /[{}]/u.test(part) ? entities.get(part) : undefined;
            return entity === undefined ? { ...node, value: part } : html(entity);
        });
    }
    if (node.type === "html") {
        return [{ ...node, value: escapeBraces(node.value) }];
    }
    return undefined;
};
const svelteLeaf = (node) => {
    if (node.type === "inlineCode" && /[{}]/u.test(node.value)) {
        return [html(`<code>${escapeAttribute(node.value)}</code>`)];
    }
    if (node.type === "code") {
        return [svelteCode(node)];
    }
    if (node.type === "definition" ||
        node.type === "imageReference" ||
        node.type === "footnoteReference") {
        return [
            {
                ...node,
                identifier: escapeBraces(node.identifier),
                label: escapeOptionalBraces(node.label),
            },
        ];
    }
    return undefined;
};
const svelteOpening = (node) => {
    const attrs = Object.entries(node.data.attributes).map(([key, value]) => ` ${key}="${escapeAttribute(value)}"`);
    return html(`<${node.name}${attrs.join("")}${node.data.selfClosing ? " /" : ""}>`);
};
export const project = (children, mode, include) => children.flatMap((node) => {
    if (node.type === "mdfxComponent") {
        if (include?.(node) === false) {
            return [];
        }
        if (mode === "plain") {
            return node.data.text === undefined
                ? project(node.children, mode, include)
                : [
                    {
                        children: [{ type: "text", value: node.data.text }],
                        type: "paragraph",
                    },
                ];
        }
        return node.data.selfClosing
            ? [svelteOpening(node)]
            : [
                svelteOpening(node),
                ...project(node.children, mode),
                html(`</${node.name}>`),
            ];
    }
    if (node.type === "mdfxCallout") {
        const label = `${node.tone.charAt(0).toUpperCase()}${node.tone.slice(1)}:`;
        const labelled = {
            children: [
                { children: [{ type: "text", value: label }], type: "strong" },
            ],
            type: "paragraph",
        };
        const quote = {
            children: [labelled, ...node.children],
            type: "blockquote",
        };
        return [
            Object.assign(quote, {
                children: project(quote.children, mode, include),
            }),
        ];
    }
    const literal = braceLiterals(node);
    if (literal) {
        return literal;
    }
    if (mode === "svelte") {
        const leaf = svelteLeaf(node);
        if (leaf) {
            return leaf;
        }
        if (node.type === "linkReference" || node.type === "footnoteDefinition") {
            const reference = {
                ...node,
                identifier: escapeBraces(node.identifier),
                label: escapeOptionalBraces(node.label),
            };
            return [
                Object.assign(reference, { children: project(node.children, mode) }),
            ];
        }
    }
    if ("children" in node) {
        const copy = { ...node };
        return [
            Object.assign(copy, {
                children: project(node.children, mode, include),
            }),
        ];
    }
    return [node];
});
export const mdfxPlainText = (document, options = {}) => stringify.stringify({
    ...document.root,
    children: project(document.root.children, "plain", options.include),
});
//# sourceMappingURL=projections.js.map