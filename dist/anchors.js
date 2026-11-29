import { diagnostic } from "./diagnostics.js";
import { startsWithAlertLabel } from "./nodes.js";
const terminalMarker = /\{#[^{}\r\n]*\}\s*$/u;
const anchorId = /^[a-zA-Z][\w-]*$/u;
const placements = (root, source) => {
    const entries = new Map();
    const lineTail = /[\t ]*(?:\r\n|[\r\n]|$)/uy;
    const headingTail = /(?:[\t ]+#+)?[\t ]*(?:\r\n|[\r\n]|$)/uy;
    const register = (block, parent) => {
        const text = block.children.at(-1);
        const end = text?.position?.end.offset;
        if (text?.type !== "text" || end === undefined) {
            return;
        }
        const match = terminalMarker.exec(text.value);
        if (!match) {
            return;
        }
        const start = end - match[0].length;
        const tail = block.type === "heading" ? headingTail : lineTail;
        tail.lastIndex = end;
        if (!source.startsWith(match[0], start) || !tail.test(source)) {
            return;
        }
        const owner = block.type === "paragraph" &&
            parent?.type === "listItem" &&
            parent.children[0] === block
            ? parent
            : block;
        const labelStart = block.children[0]?.position?.start.offset;
        const onAlertLabel = parent?.type === "blockquote" &&
            parent.children[0] === block &&
            labelStart !== undefined &&
            startsWithAlertLabel(source.slice(labelStart, start));
        entries.set(start, {
            onAlertLabel,
            owner,
            retained: text.value.slice(0, match.index).trimEnd(),
            text,
        });
    };
    const walk = (node, parent) => {
        if (node.type === "heading" || node.type === "paragraph") {
            register(node, parent);
        }
        if ("children" in node) {
            for (const child of node.children) {
                walk(child, node);
            }
        }
    };
    walk(root);
    return entries;
};
const stripMarker = ({ retained, text }) => {
    text.value = retained;
};
export const applyAnchors = (root, source, markers, point, sourcePath) => {
    if (markers.length === 0) {
        return [];
    }
    const known = new Set();
    const locations = placements(root, source);
    const diagnostics = [];
    for (const { id, start } of markers) {
        const location = point(start);
        const placement = locations.get(start);
        if (!anchorId.test(id)) {
            diagnostics.push(diagnostic("BadAnchor", sourcePath, location, `Invalid anchor id \`${id}\``, "An anchor starts with an ASCII letter and uses only ASCII letters, digits, underscores, and hyphens", "use a marker such as `{#claim-2}`"));
        }
        else if (placement === undefined) {
            diagnostics.push(diagnostic("BadAnchor", sourcePath, location, `Misplaced anchor \`${id}\``, "Only a heading, paragraph, or list item can own a trailing anchor", "put ` {#claim}` at the end of the block or wrap the marker in backticks"));
        }
        else if (placement.onAlertLabel) {
            stripMarker(placement);
            diagnostics.push(diagnostic("BadAnchor", sourcePath, location, `Anchor \`${id}\` is on the alert label`, "The label sets the alert tone and does not render as a body block", "move the anchor to a paragraph in the alert body"));
        }
        else if (known.has(id)) {
            stripMarker(placement);
            diagnostics.push(diagnostic("DuplicateAnchor", sourcePath, location, `Duplicate anchor \`${id}\``, "An anchor id must identify one block in the document", `rename the second \`{#${id}}\` marker`));
        }
        else {
            known.add(id);
            const { owner } = placement;
            const data = { ...owner.data, mdfxAnchor: { id }, hProperties: { id } };
            owner.data = data;
            stripMarker(placement);
        }
    }
    return diagnostics;
};
//# sourceMappingURL=anchors.js.map