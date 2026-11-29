import type { RootContent } from "mdast";
import type { MdfxComponent, MdfxDocument } from "./nodes.ts";
interface SvelteHastNode {
    readonly type: string;
    readonly value?: string;
    children?: SvelteHastNode[];
}
export declare const rehypeMdfxEscape: () => (tree: SvelteHastNode) => void;
export interface MdfxPlainTextOptions {
    readonly include?: (component: MdfxComponent) => boolean;
}
export declare const project: (children: readonly RootContent[], mode: "plain" | "svelte", include?: MdfxPlainTextOptions["include"]) => RootContent[];
export declare const mdfxPlainText: (document: MdfxDocument, options?: MdfxPlainTextOptions) => string;
export {};
//# sourceMappingURL=projections.d.ts.map