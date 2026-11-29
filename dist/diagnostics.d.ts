import { Schema } from "effect";
import type { YieldableError } from "effect/Cause";
declare const Diagnostic: Schema.Struct<{
    readonly code: Schema.Literals<readonly ["BadAlert", "BadAnchor", "BadFrontmatter", "BadTag", "BadProps", "DuplicateAnchor", "ForbiddenTag", "InlineComponent", "Placeholder", "SvelteExpression", "UnexpectedChildren", "UnmatchedTag", "UnknownTag"]>;
    readonly line: Schema.Int;
    readonly column: Schema.Int;
    readonly message: Schema.String;
    readonly schemaPath: Schema.optionalKey<Schema.$Array<Schema.String>>;
    readonly sourcePath: Schema.String;
}>;
export type MdfxDiagnostic = typeof Diagnostic.Type;
declare const MdfxDiagnostics_base: Schema.Class<MdfxDiagnostics, Schema.TaggedStruct<"MdfxDiagnostics", {
    readonly diagnostics: Schema.$Array<Schema.Struct<{
        readonly code: Schema.Literals<readonly ["BadAlert", "BadAnchor", "BadFrontmatter", "BadTag", "BadProps", "DuplicateAnchor", "ForbiddenTag", "InlineComponent", "Placeholder", "SvelteExpression", "UnexpectedChildren", "UnmatchedTag", "UnknownTag"]>;
        readonly line: Schema.Int;
        readonly column: Schema.Int;
        readonly message: Schema.String;
        readonly schemaPath: Schema.optionalKey<Schema.$Array<Schema.String>>;
        readonly sourcePath: Schema.String;
    }>>;
}>, YieldableError & {
    readonly brand: unique symbol;
}>;
export declare class MdfxDiagnostics extends MdfxDiagnostics_base {
    get message(): string;
}
export declare const diagnostic: (code: MdfxDiagnostic["code"], sourcePath: string, { line, column }: {
    readonly line: number;
    readonly column: number;
}, what: string, why: string, fix: string) => MdfxDiagnostic;
export {};
//# sourceMappingURL=diagnostics.d.ts.map