/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { SpecTransformRun } from "./fixtures/spec-transform-run.fixture.ts";

const folders = new SampleFolders("spec-transform-");

const SPEC: string = "/work/src/noldova.commitline.window/tests/app/models/conversation-title.spec.ts";

const SERVED: string = [
  "import { ConversationTitle } from \"./chunk-WIEBH67Q.js\";",
  "import \"./chunk-FT6WSDCH.js\";",
  "import \"./chunk-RSTWSNOR.js\";",
  "// noldova.commitline.window/tests/app/models/conversation-title.spec.ts",
  "describe(\"ConversationTitle\", () => {",
  "  it(\"names a chat\", () => expect(ConversationTitle).toBeDefined());",
  "});",
  ""
].join("\n");

describe("SpecTransformCheck", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("records each spec file's served and transformed code's size and SHA-256 at the end of the run, when the transforms keep its imports", async () => {
    const folder = path.join(folders.create(), "angular-spec-transforms");
    const run = new SpecTransformRun(folder);
    const transformed = SERVED.replace("import { ConversationTitle } from \"./chunk-WIEBH67Q.js\";", "import { ConversationTitle } from './chunk-WIEBH67Q.js';")
      .replace("import \"./chunk-FT6WSDCH.js\";\n", "");
    const other = "/work/src/noldova.commitline.window/tests/app/models/file-share.spec.ts";

    const results = await Promise.all([run.transformAsync(`${SPEC}?import`, SERVED, transformed), run.transformAsync(other, "export {};\n", "export {};\n"),
      run.transformAsync("/work/src/chunk-WIEBH67Q.js", "import \"./a.js\";\n", "import \"./b.js\";\n"), run.check.transformed.transform("import \"./c.js\";\n", SPEC)]);
    await run.closeAsync();

    assert.deepEqual(results, [null, null, null, null]);
    assert.deepEqual(JSON.parse(readFileSync(path.join(folder, "record.json"), "utf8")), [
      { file: SPEC, served: SpecTransformRun.digestOf(SERVED), transformed: SpecTransformRun.digestOf(transformed) },
      { file: other, served: SpecTransformRun.digestOf("export {};\n"), transformed: SpecTransformRun.digestOf("export {};\n") }
    ].sort((a, b) => a.file.localeCompare(b.file)));
    assert.deepEqual(run.lines, ["The spec transform check compared the imports of 2 spec files before and after Vite's transforms."]);
  });

  it("fails a spec file whose transformed code imports a module its served code doesn't, naming both codes' SHA-256 and keeping both", async () => {
    const folder = path.join(folders.create(), "angular-spec-transforms");
    const run = new SpecTransformRun(folder);
    const transformed = SERVED.replace("./chunk-RSTWSNOR.js", "./chunk\u0001RSTWSNOR.js");

    await assert.rejects(run.transformAsync(SPEC, SERVED, transformed), new Error(`Vite's transforms changed the imports of ${SPEC}: after them it imports `
      + `"./chunk\\u0001RSTWSNOR.js", which the code Angular's builder served doesn't. The served code's SHA-256 is ${SpecTransformRun.digestOf(SERVED).sha256} (${SpecTransformRun.digestOf(SERVED).size} bytes), `
      + `and the transformed code's is ${SpecTransformRun.digestOf(transformed).sha256} (${SpecTransformRun.digestOf(transformed).size} bytes); both are in ${folder}.`));
    assert.deepEqual([readFileSync(path.join(folder, "conversation-title.spec.ts.served.js"), "utf8"),
      readFileSync(path.join(folder, "conversation-title.spec.ts.transformed.js"), "utf8")], [SERVED, transformed]);
  });

  it("still fails such a spec file, saying why, when it can't keep its two codes, and says why when it can't keep its record", async () => {
    const blocked = path.join(folders.create(), "angular-spec-transforms");
    writeFileSync(blocked, "a file where the folder goes\n");
    const run = new SpecTransformRun(blocked);
    const transformed = SERVED.replace("./chunk-RSTWSNOR.js", "./chunk\u0001RSTWSNOR.js");

    await assert.rejects(run.transformAsync(SPEC, SERVED, transformed), (error: unknown) => error instanceof Error
      && error.message.endsWith(`and the transformed code's is ${SpecTransformRun.digestOf(transformed).sha256} (${SpecTransformRun.digestOf(transformed).size} bytes).`));
    await run.closeAsync();

    assert.equal(existsSync(path.join(blocked, "record.json")), false);
    assert.equal(run.lines.length, 3);
    assert.ok(run.lines[0]?.startsWith(`The spec transform check couldn't keep the two codes of ${SPEC} in ${blocked}: `), String(run.lines[0]));
    assert.ok(run.lines[1]?.startsWith(`The spec transform check couldn't keep its record in ${blocked}: `), String(run.lines[1]));
    assert.equal(run.lines[2], "The spec transform check compared the imports of 1 spec files before and after Vite's transforms.");
  });
});
