/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { PackageException } from "../package.exception.ts";
import { RootManifest } from "../root-manifest.ts";

const INVALID = "The root package.json must declare a version of the form major.minor.patch, with an optional prerelease such as -rc.1.";
const folders: string[] = [];

const isRefusal = (error: unknown): boolean => error instanceof PackageException && error.message === INVALID;

describe("RootManifest", () => {
  afterEach(() => {
    for (const folder of folders.splice(0))
      rmSync(folder, { recursive: true, force: true });
  });

  it("reads the product version from a root package.json that names nothing else", () => {
    assert.equal(RootManifest.parse(JSON.stringify({ name: "@noldova/commitline", version: "0.0.1" })).productVersion, "0.0.1");
  });

  it("reads a prerelease version", () => {
    assert.equal(RootManifest.parse(JSON.stringify({ version: "0.1.0-rc.1" })).productVersion, "0.1.0-rc.1");
  });

  it("reads the root package.json from the folder it is given", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "root-manifest-"));
    folders.push(root);
    writeFileSync(path.join(root, "package.json"), JSON.stringify({ version: "0.0.2" }));

    assert.equal((await RootManifest.readAsync(root)).productVersion, "0.0.2");
  });

  it("refuses a version that isn't major.minor.patch, a missing version and a package.json that isn't an object", () => {
    for (const text of [JSON.stringify({ version: "0.1" }), JSON.stringify({ version: 1 }), JSON.stringify({}), "[]", "{"])
      assert.throws(() => RootManifest.parse(text), isRefusal, text);
  });

  it("refuses a folder with no package.json", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "root-manifest-"));
    folders.push(root);

    await assert.rejects(RootManifest.readAsync(root), isRefusal);
  });
});
