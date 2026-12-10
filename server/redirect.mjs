// Registers the import redirect (redirect-hooks.mjs) before anything else loads:
//   tsx --import <support>/server/redirect.mjs serve.mts <project-dir>
// Projects import the pipeline as "flex/lib/look.ts" (older ones by a relative path through fancy-e2e-videos/); Flex runs
// them against its own copy (FLEX_PIPELINE), always, even when a fancy-e2e-videos checkout sits where an old path points.
// The hooks cover ES modules; a project file loaded as CommonJS (no "type": "module" beside it) resolves through
// require, so the same mapping is put in front of require's resolver too.
import Module, { register } from "node:module";
import { join } from "node:path";
const PIPE = process.env.FLEX_PIPELINE;
register("./redirect-hooks.mjs", import.meta.url, { data: { pipeline: PIPE } });

if (PIPE) {
  const MARK = "/fancy-e2e-videos/";
  const resolveFilename = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, ...rest) {
    let to = null;
    if (request.startsWith("flex/") && request !== "flex/personas") to = join(PIPE, request.slice(5));
    else if (request.startsWith(".") || request.startsWith("/")) {
      const path = request.startsWith("/") ? request : parent?.filename ? join(parent.filename, "..", request) : null;
      const i = path ? path.lastIndexOf(MARK) : -1;
      if (i >= 0 && !path.startsWith(PIPE)) to = join(PIPE, path.slice(i + MARK.length));
    }
    return resolveFilename.call(this, to ?? request, parent, ...rest);
  };
}
