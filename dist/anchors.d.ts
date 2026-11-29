import type { Root } from "mdast";
import type { MdfxDiagnostic } from "./diagnostics.ts";
import type { sourcePosition } from "./source.ts";
export interface MdfxAnchor {
    readonly id: string;
}
declare module "mdast" {
    interface HeadingData {
        readonly mdfxAnchor?: MdfxAnchor;
    }
    interface ParagraphData {
        readonly mdfxAnchor?: MdfxAnchor;
    }
    interface ListItemData {
        readonly mdfxAnchor?: MdfxAnchor;
    }
}
export interface AnchorMarker {
    readonly start: number;
    readonly id: string;
}
export declare const applyAnchors: (root: Root, source: string, markers: readonly AnchorMarker[], point: ReturnType<typeof sourcePosition>, sourcePath: string) => readonly MdfxDiagnostic[];
//# sourceMappingURL=anchors.d.ts.map