import type { SchemaIssue } from "effect";
import { Result, Schema } from "effect";
import type { RootContent } from "mdast";
export type MdfxChildren = "none" | "markdown";
type PropsSchema = Schema.ConstraintDecoder<unknown>;
type Placement = {
    readonly children: MdfxChildren;
    readonly placement?: never;
} | {
    readonly children: "none";
    readonly placement: "nested";
};
export type MdfxDefinition<S extends PropsSchema = PropsSchema> = Placement & {
    readonly props: S;
    readonly decode: (attributes: Readonly<Record<string, string>>) => Result.Result<{
        readonly props: S["Type"];
        readonly text?: string;
    }, SchemaIssue.Issue>;
};
export type MdfxRegistry = Readonly<Record<string, MdfxDefinition>>;
export type MdfxBindings<R extends MdfxRegistry, Output> = {
    readonly [Name in keyof R]: (props: R[Name]["props"]["Type"], children: readonly RootContent[]) => Output;
};
type DefinitionInput<S extends PropsSchema> = Placement & {
    readonly props: S;
    text?(props: S["Type"]): string;
};
export declare function defineMdfxRegistry<const S extends Record<string, PropsSchema>>(entries: {
    readonly [Name in keyof S]: DefinitionInput<S[Name]>;
}): {
    readonly [Name in keyof S]: MdfxDefinition<S[Name]>;
};
export interface MdfxSvelteComponent {
    readonly name: string;
    readonly props?: PropsSchema;
}
export declare const mdfxRegistryFromSvelte: (components: readonly MdfxSvelteComponent[]) => MdfxRegistry;
export declare const registered: (registry: MdfxRegistry, name: string) => MdfxDefinition<PropsSchema> | undefined;
export {};
//# sourceMappingURL=registry.d.ts.map