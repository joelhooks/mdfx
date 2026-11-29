import type { Blockquote, Root, RootContent } from "mdast";
import type { MdfxFrontmatter } from "./source.ts";
export type MdfxTone = "note" | "tip" | "important" | "warning" | "caution";
export interface MdfxCallout {
    readonly type: "mdfxCallout";
    readonly tone: MdfxTone;
    readonly children: Blockquote["children"];
    position?: Blockquote["position"];
}
export interface MdfxComponent<Props = unknown> {
    readonly type: "mdfxComponent";
    readonly name: string;
    readonly props: Props;
    readonly children: RootContent[];
    readonly data: {
        readonly attributes: Readonly<Record<string, string>>;
        readonly selfClosing: boolean;
        readonly text?: string;
    };
    position?: Root["position"];
}
export declare const partialMdfxDocument: unique symbol;
interface DocumentTree {
    readonly frontmatter: MdfxFrontmatter;
    readonly root: Root;
}
export interface MdfxDocument extends DocumentTree {
    readonly [partialMdfxDocument]?: never;
}
export interface PartialMdfxDocument extends DocumentTree {
    readonly [partialMdfxDocument]: true;
}
declare module "mdast" {
    interface BlockContentMap {
        mdfxCallout: MdfxCallout;
        mdfxComponent: MdfxComponent;
    }
    interface RootContentMap {
        mdfxCallout: MdfxCallout;
        mdfxComponent: MdfxComponent;
    }
}
export declare const startsWithAlertLabel: (value: string) => boolean;
export declare const convertAlerts: (children: RootContent[], source: string, sourcePath: string) => {
    readonly code: "BadAlert" | "BadAnchor" | "BadFrontmatter" | "BadProps" | "BadTag" | "DuplicateAnchor" | "ForbiddenTag" | "InlineComponent" | "Placeholder" | "SvelteExpression" | "UnexpectedChildren" | "UnknownTag" | "UnmatchedTag";
    readonly line: number;
    readonly column: number;
    readonly message: string;
    readonly schemaPath?: readonly string[];
    readonly sourcePath: string;
}[];
export {};
//# sourceMappingURL=nodes.d.ts.map