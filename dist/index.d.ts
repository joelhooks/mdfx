import type { Root } from "mdast";
import type { Plugin } from "unified";
import type { MdfxDiagnostic } from "./diagnostics.ts";
import type { MdfxDocument, PartialMdfxDocument } from "./nodes.ts";
import type { MdfxOptions } from "./parse.ts";
import type { MdfxRegistry } from "./registry.ts";
export type { MdfxAnchor } from "./anchors.ts";
export { MdfxDiagnostics } from "./diagnostics.ts";
export type { MdfxDiagnostic } from "./diagnostics.ts";
export type { MdfxCallout, MdfxComponent, MdfxDocument, MdfxTone, PartialMdfxDocument, } from "./nodes.ts";
export type { MdfxFrontmatter } from "./source.ts";
export { parseMdfx } from "./parse.ts";
export type { MdfxOptions } from "./parse.ts";
export { mdfxPlainText, rehypeMdfxEscape } from "./projections.ts";
export type { MdfxPlainTextOptions } from "./projections.ts";
export { defineMdfxRegistry, mdfxRegistryFromSvelte } from "./registry.ts";
export type { MdfxBindings, MdfxChildren, MdfxDefinition, MdfxRegistry, MdfxSvelteComponent, } from "./registry.ts";
export type MdfxInspection = {
    readonly valid: true;
    readonly document: MdfxDocument;
    readonly diagnostics: readonly [];
} | {
    readonly valid: false;
    readonly partial?: PartialMdfxDocument;
    readonly diagnostics: readonly MdfxDiagnostic[];
};
export declare const inspectMdfx: (source: string, options: MdfxOptions) => MdfxInspection;
export interface RemarkMdfxOptions {
    readonly registry: MdfxRegistry;
    readonly sourcePath?: string;
    readonly emit?: "svelte";
}
export declare const remarkMdfx: Plugin<[RemarkMdfxOptions], Root>;
export interface MdfxChange {
    readonly line: number;
    readonly before: string;
    readonly after: string;
}
export interface MdfxConversion {
    readonly output: string;
    readonly changes: readonly MdfxChange[];
    readonly unconvertible: readonly MdfxDiagnostic[];
}
export declare const svxToMdfx: (source: string, options: {
    readonly registry: MdfxRegistry;
    readonly sourcePath?: string;
}) => MdfxConversion;
//# sourceMappingURL=index.d.ts.map