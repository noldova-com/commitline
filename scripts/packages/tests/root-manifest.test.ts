/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { RootManifest } from "../root-manifest.ts";
import { ManifestRefusal } from "./fixtures/manifest-refusal.fixture.ts";

const folders = new SampleFolders("root-manifest-");

describe("RootManifest", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("reads the product version from a root package.json that names nothing else", () => {
    assert.equal(RootManifest.parse(JSON.stringify({ name: "@noldova/commitline", version: "0.0.1" })).productVersion, "0.0.1");
  });

  it("reads a prerelease version", () => {
    assert.equal(RootManifest.parse(JSON.stringify({ version: "0.1.0-rc.1" })).productVersion, "0.1.0-rc.1");
  });

  it("reads the root package.json from the folder it is given", async () => {
    const root = folders.createWith({ "package.json": JSON.stringify({ version: "0.0.2" }) });

    assert.equal((await RootManifest.readAsync(root)).productVersion, "0.0.2");
  });

  it("refuses a version that isn't major.minor.patch, a missing version and a package.json that isn't an object", () => {
    for (const text of [JSON.stringify({ version: "0.1" }), JSON.stringify({ version: 1 }), JSON.stringify({}), "[]", "{"])
      assert.throws(() => RootManifest.parse(text), ManifestRefusal.is, text);
  });

  it("refuses a folder with no package.json", async () => {
    const root = folders.create();

    await assert.rejects(RootManifest.readAsync(root), ManifestRefusal.is);
  });
});
