import { Schema } from "effect";
import type { Root, RootContent } from "mdast";
import type { MdfxDiagnostic } from "./diagnostics.ts";
type Node = Root | RootContent;
type Position = NonNullable<Node["position"]>;
type Point = Position["start"];
export declare const visit: (node: Node, each: (node: Node) => void) => void;
export declare const parseMarkdown: (source: string) => Root;
export declare const sourceOffset: (source: string) => ({ line, column }: Pick<Point, "line" | "column">) => number;
export declare const sourcePosition: (source: string) => (offset: number) => Point;
declare const FrontmatterMapping: Schema.$Record<Schema.String, Schema.Codec<Schema.Json, Schema.Json, never, never>>;
export type MdfxFrontmatter = Readonly<typeof FrontmatterMapping.Type>;
interface Frontmatter {
    readonly body: string;
    readonly frontmatter: MdfxFrontmatter;
    readonly diagnostics: readonly MdfxDiagnostic[];
}
export declare const readFrontmatter: (source: string, sourcePath: string) => Frontmatter;
export interface Edit {
    readonly start: number;
    readonly end: number;
    readonly text: string;
}
export declare const rewrite: (source: string, edits: readonly Edit[]) => {
    source: string;
    originalOffset: (offset: number) => number;
};
export {};
//# sourceMappingURL=source.d.ts.map