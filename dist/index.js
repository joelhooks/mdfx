import { MdfxDiagnostics } from "./diagnostics.js";
import { partialMdfxDocument } from "./nodes.js";
import { inspectSource } from "./parse.js";
import { project } from "./projections.js";
import { rewrite, sourceOffset, sourcePosition } from "./source.js";
export { MdfxDiagnostics } from "./diagnostics.js";
export { parseMdfx } from "./parse.js";
export { mdfxPlainText, rehypeMdfxEscape } from "./projections.js";
export { defineMdfxRegistry, mdfxRegistryFromSvelte } from "./registry.js";
export const inspectMdfx = (source, options) => {
    const { diagnostics, document } = inspectSource(source, options);
    if (diagnostics.length === 0) {
        return { valid: true, document, diagnostics: [] };
    }
    if (diagnostics.every(({ code }) => code === "DuplicateAnchor")) {
        return {
            valid: false,
            diagnostics,
            partial: { ...document, [partialMdfxDocument]: true },
        };
    }
    return { valid: false, diagnostics };
};
export const remarkMdfx = (options) => (tree, file) => {
    const { diagnostics, document } = inspectSource(file.toString(), {
        registry: options.registry,
        sourcePath: options.sourcePath ?? file.path ?? "<markdown>",
    });
    if (diagnostics.length > 0) {
        throw new MdfxDiagnostics({ diagnostics });
    }
    file.data.mdfxFrontmatter = document.frontmatter;
    tree.children =
        options.emit === "svelte"
            ? project(document.root.children, "svelte")
            : document.root.children;
};
const protectPlaceholders = (source, placeholders) => {
    if (placeholders.length === 0) {
        return [];
    }
    const existingRuns = new Set(Array.from(source.matchAll(/`+/gu), ([ticks]) => ticks.length));
    let width = 1;
    while (existingRuns.has(width)) {
        width += 1;
    }
    const fence = "`".repeat(width);
    const groups = [];
    for (const placeholder of placeholders) {
        const previous = groups.at(-1);
        if (previous?.end === placeholder.start) {
            previous.end = placeholder.end;
        }
        else {
            groups.push({ ...placeholder });
        }
    }
    return groups.map(({ start, end }) => {
        const left = source[start - 1] === "`" ? "<!-- -->" : "";
        const right = source[end] === "`" ? "<!-- -->" : "";
        return {
            end,
            start,
            text: `${left}${fence}${source.slice(start, end)}${fence}${right}`,
        };
    });
};
const diagnosticKey = ({ line, column, code, message }) => JSON.stringify([line, column, code, message]);
export const svxToMdfx = (source, options) => {
    const parseOptions = {
        registry: options.registry,
        sourcePath: options.sourcePath ?? "<svx>",
    };
    const { diagnostics, placeholders } = inspectSource(source, parseOptions);
    const point = sourcePosition(source);
    const offset = sourceOffset(source);
    const escapedAlerts = diagnostics.flatMap((entry) => {
        if (entry.code !== "BadAlert") {
            return [];
        }
        const start = offset(entry);
        return [{ start, end: start + 1, text: "\\[" }];
    });
    const edits = [
        ...protectPlaceholders(source, placeholders),
        ...escapedAlerts,
    ].toSorted((left, right) => left.start - right.start);
    if (edits.length === 0) {
        return { changes: [], output: source, unconvertible: diagnostics };
    }
    const { source: output, originalOffset } = rewrite(source, edits);
    const checked = inspectSource(output, parseOptions);
    const outputOffset = sourceOffset(output);
    const unconvertible = checked.diagnostics.map((entry) => {
        const { line, column } = point(originalOffset(outputOffset(entry)));
        return { ...entry, line, column };
    });
    const existing = new Set(diagnostics.map(diagnosticKey));
    const introducedFailure = unconvertible.some((entry) => !existing.has(diagnosticKey(entry)));
    if (introducedFailure || checked.placeholders.length > 0) {
        return { changes: [], output: source, unconvertible: diagnostics };
    }
    return {
        changes: edits.map(({ end, start, text }) => ({
            after: text,
            before: source.slice(start, end),
            line: point(start).line,
        })),
        output,
        unconvertible,
    };
};
//# sourceMappingURL=index.js.map