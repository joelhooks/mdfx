import { svxToMdfx } from "../src/index.ts";
import { ratStackMdfxRegistry as registry } from "../src/rat-stack.ts";

const main = (sourcePath: string | undefined) => {
  if (sourcePath === undefined) {
    process.stderr.write(
      "An SVX file is required. The converter reads a single file and prints its proposed edits. Fix: run `node scripts/convert.ts <file>`.\n"
    );
    process.exitCode = 1;

    return;
  }

  const { readFileSync } = process.getBuiltinModule("node:fs");
  const source = readFileSync(sourcePath, "utf-8");
  const conversion = svxToMdfx(source, { registry, sourcePath });
  process.stdout.write(`${JSON.stringify(conversion, null, 2)}\n`);
  if (conversion.unconvertible.length > 0) {
    process.exitCode = 1;
  }
};

main(process.argv[2]);
