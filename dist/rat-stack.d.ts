import { Schema } from "effect";
export declare const ratStackMdfxRegistry: {
    readonly AgentOnly: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly AgentPointer: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly CopyPrompt: import("./registry.ts").MdfxDefinition<Schema.Struct<{
        readonly audience: Schema.optionalKey<Schema.Literal<"agent">>;
        readonly id: Schema.String;
        readonly variant: Schema.optionalKey<Schema.Literals<readonly ["primary", "text"]>>;
    }>>;
    readonly Diagram: import("./registry.ts").MdfxDefinition<Schema.Struct<{
        readonly alt: Schema.String;
    }>>;
    readonly HumanOnly: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly PeerPins: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly PeerRoster: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly PeerSources: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly PeersAlsoSeen: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
    readonly Ref: import("./registry.ts").MdfxDefinition<Schema.Union<readonly [Schema.Struct<{
        readonly target: Schema.String;
    }>, Schema.Struct<{
        readonly id: Schema.String;
        readonly page: Schema.String;
    }>]>>;
    readonly Sources: import("./registry.ts").MdfxDefinition<Schema.Struct<{}>>;
};
//# sourceMappingURL=rat-stack.d.ts.map