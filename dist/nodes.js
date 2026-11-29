import { diagnostic } from "./diagnostics.js";
export const partialMdfxDocument = Symbol("PartialMdfxDocument");
const tones = new Map([
    ["NOTE", "note"],
    ["TIP", "tip"],
    ["IMPORTANT", "important"],
    ["WARNING", "warning"],
    ["CAUTION", "caution"],
]);
export const startsWithAlertLabel = (value) => {
    const label = /^\[!(?<tone>[A-Z]+)\][\t ]*$/u.exec(value)?.groups?.tone;
    return label !== undefined && tones.has(label);
};
const markerAt = (value, source, offset) => source.startsWith("[!", offset)
    ? /^\[!(?<tone>[A-Z]+)\][\t ]*(?<newline>\r\n|[\n\r]|$)/u.exec(value)
    : null;
const onSameLine = (first, next) => next !== undefined &&
    next.type !== "break" &&
    next.position?.start.line === first.position?.end.line;
const reportNearMiss = (marker, source, onBadAlert) => {
    const start = marker.position?.start;
    if (start && source.startsWith("[!", start.offset)) {
        onBadAlert(start);
    }
};
const alert = (node, source, onBadAlert) => {
    const [paragraph, ...rest] = node.children;
    if (paragraph?.type !== "paragraph") {
        return node;
    }
    const [marker, ...tail] = paragraph.children;
    if (marker?.type !== "text") {
        return node;
    }
    const match = markerAt(marker.value, source, marker.position?.start.offset ?? source.length);
    const tone = tones.get(match?.groups?.tone ?? "");
    const [next] = tail;
    if (!match ||
        !tone ||
        (match.groups?.newline === "" && onSameLine(marker, next))) {
        reportNearMiss(marker, source, onBadAlert);
        return node;
    }
    const value = marker.value.slice(match[0].length);
    const afterMarker = next?.type === "break" ? tail.slice(1) : tail;
    const body = value ? [{ ...marker, value }, ...tail] : afterMarker;
    return {
        children: body.length === 0 ? rest : [{ ...paragraph, children: body }, ...rest],
        position: node.position,
        tone,
        type: "mdfxCallout",
    };
};
const rewriteAlerts = (children, source, onBadAlert) => {
    for (const [index, child] of children.entries()) {
        if ("children" in child) {
            rewriteAlerts(child.children, source, onBadAlert);
        }
        if (child.type === "blockquote") {
            children[index] = alert(child, source, onBadAlert);
        }
    }
};
export const convertAlerts = (children, source, sourcePath) => {
    const diagnostics = [];
    rewriteAlerts(children, source, (position) => {
        diagnostics.push(diagnostic("BadAlert", sourcePath, position, "Invalid alert marker", "The marker needs a known uppercase tone on its own quote line", "use `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]`, or escape the opening bracket"));
    });
    return diagnostics;
};
//# sourceMappingURL=nodes.js.map