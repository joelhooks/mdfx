import { Schema } from "effect";
const Diagnostic = Schema.Struct({
    code: Schema.Literals([
        "BadAlert",
        "BadAnchor",
        "BadFrontmatter",
        "BadTag",
        "BadProps",
        "DuplicateAnchor",
        "ForbiddenTag",
        "InlineComponent",
        "Placeholder",
        "SvelteExpression",
        "UnexpectedChildren",
        "UnmatchedTag",
        "UnknownTag",
    ]),
    line: Schema.Int,
    column: Schema.Int,
    message: Schema.String,
    schemaPath: Schema.optionalKey(Schema.Array(Schema.String)),
    sourcePath: Schema.String,
});
export class MdfxDiagnostics extends Schema.TaggedError()("MdfxDiagnostics", { diagnostics: Schema.Array(Diagnostic) }) {
    get message() {
        return this.diagnostics
            .map(({ sourcePath, line, column, code, message }) => `${sourcePath}:${line}:${column} [${code}] ${message}`)
            .join("\n");
    }
}
export const diagnostic = (code, sourcePath, { line, column }, what, why, fix) => ({
    code,
    column,
    line,
    message: `${what}. ${why}. Fix: ${fix}.`,
    sourcePath,
});
//# sourceMappingURL=diagnostics.js.map