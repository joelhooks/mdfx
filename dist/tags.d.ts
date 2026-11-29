import type { AnchorMarker } from "./anchors.ts";
import type { Edit } from "./source.ts";
interface Range {
    readonly start: number;
    readonly end: number;
}
interface Tag extends Range {
    readonly name: string;
    readonly spelling: string;
    readonly ownLine: boolean;
    readonly indent: string;
    readonly escaped: boolean;
    readonly closing: boolean;
    readonly forbidden: boolean;
}
export declare const marker = "<?mdfx-break?>";
export declare const offsetIn: (ranges: readonly Range[]) => (offset: number) => boolean;
export declare const inspectSyntax: (source: string) => {
    anchorMarkers: AnchorMarker[];
    expressions: Range[];
    tags: Tag[];
    isProse: (offset: number) => boolean;
};
export type MdfxTag = Tag;
export declare const pascalCase: (name: string) => boolean;
export declare const barePlaceholder: (tag: Tag) => boolean;
interface Attributes {
    readonly attributes: Readonly<Record<string, string>>;
    readonly selfClosing: boolean;
}
export declare const readAttributes: (tag: Tag) => Attributes | undefined;
export declare const markerEdit: ({ start, end, indent }: Tag) => Edit;
export {};
//# sourceMappingURL=tags.d.ts.map