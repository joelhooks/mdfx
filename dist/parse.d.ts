import { Effect } from "effect";
import { MdfxDiagnostics } from "./diagnostics.ts";
import type { MdfxDiagnostic } from "./diagnostics.ts";
import type { MdfxDocument } from "./nodes.ts";
import type { MdfxRegistry } from "./registry.ts";
import type { MdfxTag } from "./tags.ts";
export interface MdfxOptions {
    readonly registry: MdfxRegistry;
    readonly sourcePath: string;
}
interface MdfxInspection {
    readonly diagnostics: readonly MdfxDiagnostic[];
    readonly document: MdfxDocument;
    readonly placeholders: readonly MdfxTag[];
}
export declare const inspectSource: (source: string, options: MdfxOptions) => MdfxInspection;
export declare const parseMdfx: (source: string, options: MdfxOptions) => Effect.Effect<MdfxDocument, MdfxDiagnostics>;
export {};
//# sourceMappingURL=parse.d.ts.map