/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { PreBundleCheck } from "../pre-bundle-check.ts";
import { ParseDiagnostic } from "./fixtures/parse-diagnostic.fixture.ts";
import { PreBundleCache } from "./fixtures/pre-bundle-cache.fixture.ts";

const folders = new SampleFolders("pre-bundle-");

const FILES: Readonly<Record<string, string>> = {
  "@angular_core.js": "export const created = 1;\n",
  "chunk-A1.js": "export const shared = 2;\n",
  "chunk-A1.js.map": "{\"version\":3}\n",
  "_metadata.json": "{\"browserHash\":\"b1\"}\n"
};

describe("PreBundleCheck", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("records each pre-bundled file's size and SHA-256 at the first request for one, parses each script once for each version, and says so for each", async () => {
    const { cache, deps, record } = PreBundleCache.createIn(folders, FILES);
    const parsed: string[] = [];
    const check = new PreBundleCheck((file, code) => {
      parsed.push(`${file}:${code.length}`);
      return [new ParseDiagnostic("Warning", "A warning isn't a parse error")];
    }, record);
    const lines = PreBundleCache.logTo(check);
    check.configResolved({ cacheDir: path.join(cache, "other") });
    check.configResolved({ cacheDir: cache });

    const results = await Promise.all([check.transform("", PreBundleCache.idOf(deps, "@angular_core.js", "b1")), check.transform("", PreBundleCache.idOf(deps, "chunk-A1.js", "b1"))]);
    await check.transform("", PreBundleCache.idOf(deps, "chunk-A1.js", "b1"));
    const first = parsed.splice(0);
    await check.transform("", PreBundleCache.idOf(deps, "@angular_core.js", "b2"));

    assert.deepEqual(results, [null, null]);
    assert.deepEqual(first, ["@angular_core.js", "chunk-A1.js"].map(t => `${t}:${FILES[t]?.length}`));
    assert.deepEqual(parsed, first);
    assert.deepEqual(JSON.parse(readFileSync(record, "utf8")), {
      folder: deps,
      files: Object.keys(FILES).sort().map(t => ({ file: t, size: Buffer.byteLength(FILES[t] ?? ""), sha256: createHash("sha256").update(FILES[t] ?? "").digest("hex") }))
    });
    assert.deepEqual(lines, Array(2).fill(`The pre-bundle check read 4 files in ${deps}, and its 2 scripts parse.`));
  });

  it("fails every request for a pre-bundled file at once, naming a script that doesn't parse and the record", async () => {
    const { cache, deps, record } = PreBundleCache.createIn(folders, { ...FILES, "chunk-B2.js": "export { a, b wasLastNodeCreated };\n" });
    const check = new PreBundleCheck(file => file === "chunk-B2.js" ? [new ParseDiagnostic("Advice", "Advice isn't a parse error"),
      new ParseDiagnostic("Error", "Expected `,` but found `wasLastNodeCreated`")] : [], record);
    check.configResolved({ cacheDir: cache });
    const refused = `Vite's pre-bundled ${path.join(deps, "chunk-B2.js")} doesn't parse: `
      + `Expected \`,\` but found \`wasLastNodeCreated\`. Each pre-bundled file's size and SHA-256, as the browser's first request for one found them, are in ${record}.`;

    await assert.rejects(check.transform("", PreBundleCache.idOf(deps, "@angular_core.js", "b1")), (error: unknown) => error instanceof Error && error.message === refused);
    await assert.rejects(check.transform("", PreBundleCache.idOf(deps, "chunk-A1.js", "b1")), (error: unknown) => error instanceof Error && error.message === refused);
    assert.equal(existsSync(record), true);
  });

  it("leaves alone every module outside a server's pre-bundle folder, and every module before a server names its cache", async () => {
    const { cache, deps, record } = PreBundleCache.createIn(folders, FILES);
    const parsed: string[] = [];
    const check = new PreBundleCheck(file => {
      parsed.push(file);
      return [];
    }, record);

    const before = await check.transform("", PreBundleCache.idOf(deps, "@angular_core.js", "b1"));
    check.configResolved({ cacheDir: cache });
    const outside = await Promise.all([PreBundleCache.idOf(path.join(deps, "nested"), "chunk-C3.js", "b1"), PreBundleCache.idOf(cache, "init-testbed.js", "b1"), "\0virtual:builder",
      `${path.join(cache, "deps_temp_1a2b", "chunk-A1.js").split(path.sep).join(path.posix.sep)}`].map(t => check.transform("", t)));

    assert.deepEqual([before, ...outside], [null, null, null, null, null]);
    assert.deepEqual([parsed, existsSync(record)], [[], false]);
  });

  it("lets every request through, saying why, when it can't read the pre-bundle folder", async () => {
    const { cache, record } = PreBundleCache.createIn(folders, FILES);
    const parsed: string[] = [];
    const check = new PreBundleCheck(file => {
      parsed.push(file);
      return [new ParseDiagnostic("Error", "Unexpected token")];
    }, record);
    const lines = PreBundleCache.logTo(check);
    check.configResolved({ cacheDir: path.join(cache, "swapped") });

    const results = await Promise.all([check.transform("", PreBundleCache.idOf(path.join(cache, "swapped", "deps"), "@angular_core.js", "b1")),
      check.transform("", PreBundleCache.idOf(path.join(cache, "swapped", "deps"), "chunk-A1.js", "b1"))]);

    assert.deepEqual(results, [null, null]);
    assert.deepEqual([parsed, existsSync(record), lines.length], [[], false, 1]);
    assert.ok(lines[0]?.startsWith(`The pre-bundle check couldn't read ${path.join(cache, "swapped", "deps")}, so it lets its requests through: ENOENT`), String(lines[0]));
  });

  it("still parses each script, and lets requests through when each parses, saying why when it can't keep its record", async () => {
    const { cache, deps } = PreBundleCache.createIn(folders, FILES);
    const record = path.join(deps, "_metadata.json", "angular-pre-bundle.json");
    const parsed: string[] = [];
    const check = new PreBundleCheck(file => {
      parsed.push(file);
      return [];
    }, record);
    const lines = PreBundleCache.logTo(check);
    check.configResolved({ cacheDir: cache });

    const result = await check.transform("", PreBundleCache.idOf(deps, "chunk-A1.js", "b1"));

    assert.deepEqual([result, parsed], [null, ["@angular_core.js", "chunk-A1.js"]]);
    assert.equal(lines.length, 2);
    assert.ok(lines[0]?.startsWith(`The pre-bundle check couldn't keep its record ${record}: `), String(lines[0]));
    assert.equal(lines[1], `The pre-bundle check read 4 files in ${deps}, and its 2 scripts parse.`);
  });
});
