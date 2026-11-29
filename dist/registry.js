import { Result, Schema, SchemaParser } from "effect";
const checkPlacement = (children, placement) => {
    if (placement === "nested" && children !== "none") {
        throw new Error('Nested placement requires a childless component. Markdown children cannot be placed in a Markdown container. Fix: set `children: "none"` or omit `placement`.');
    }
};
const definition = (input) => {
    checkPlacement(input.children, input.placement);
    return {
        ...(input.placement === "nested"
            ? { children: input.children, placement: input.placement }
            : { children: input.children }),
        props: input.props,
        decode: (attributes) => Result.map(SchemaParser.decodeResult(input.props, {
            errors: "all",
            onExcessProperty: "error",
        })(attributes), (props) => input.text === undefined
            ? { props }
            : { props, text: input.text(props) }),
    };
};
export function defineMdfxRegistry(entries) {
    return Object.fromEntries(Object.entries(entries).map(([name, input]) => [name, definition(input)]));
}
const stringProps = Schema.Record(Schema.String, Schema.String);
export const mdfxRegistryFromSvelte = (components) => defineMdfxRegistry(Object.fromEntries(components.map(({ name, props }) => [
    name,
    { children: "markdown", props: props ?? stringProps },
])));
export const registered = (registry, name) => Object.hasOwn(registry, name) ? registry[name] : undefined;
//# sourceMappingURL=registry.js.map