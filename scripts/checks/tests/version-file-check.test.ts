/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { VersionSetter } from "../../packages/version-setter.ts";
import { VersionFileCheck } from "../version-file-check.ts";
import { CheckOutput } from "./fixtures/check-output.fixture.ts";
import { VersionFileSample } from "./fixtures/version-file-sample.fixture.ts";

const samples = new VersionFileSample();

describe("VersionFileCheck", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("reads every package.json and text file that set-version writes", () => {
    assert.deepEqual(VersionSetter.MANIFESTS, ["package.json", "src/package.json", "app/package.json", "app/src/noldova.commitline.window.app/package.json"]);
    assert.deepEqual(VersionSetter.TEXT_FILES, ["version.json", "src/noldova.commitline/module.json"]);
  });

  it("passes when version.json and every package.json hold the same version", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.2" }))));

    assert.equal(passed, true);
    assert.equal(text, "version.json, src/noldova.commitline/module.json, package.json, src/package.json, app/package.json, app/src/noldova.commitline.window.app/package.json all hold 0.0.2.\n");
  });

  for (const file of ["src/noldova.commitline/module.json", "package.json", "src/package.json", "app/package.json", "app/src/noldova.commitline.window.app/package.json"]) {
    it(`fails, naming the file, when ${file} holds another version`, async () => {
      const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.2" }), { [file]: VersionFileSample.manifest("0.0.1") })));

      assert.equal(passed, false);
      assert.equal(text, `${file} holds the version 0.0.1, but version.json holds 0.0.2; npm run set-version moves only the files that hold version.json's version, and the release compares app/package.json's with the version it builds, so each holds it.\n`);
    });
  }

  it("names every file that differs", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.1" }))));

    assert.equal(passed, false);
    assert.equal(text.split("\n").filter(line => line.includes("but version.json holds 0.0.1")).length, 5);
  });

  it("fails, naming the file, when version.json is missing", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(null)));

    assert.equal(passed, false);
    assert.match(text, /^version\.json can't be read/);
  });

  it("fails, naming the file, when src/noldova.commitline/module.json is missing", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.2" }), { "src/noldova.commitline/module.json": null })));

    assert.equal(passed, false);
    assert.match(text, /^src\/noldova\.commitline\/module\.json can't be read/);
  });

  it("fails, naming the file, when app/package.json is missing", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.2" }), { "app/package.json": null })));

    assert.equal(passed, false);
    assert.match(text, /^app\/package\.json can't be read/);
  });

  it("fails, naming the file, when version.json isn't JSON", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot("{ version: 0.0.2")));

    assert.equal(passed, false);
    assert.match(text, /^version\.json isn't valid JSON/);
  });

  it("fails, naming the file, when version.json has no version", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ name: "sample" }))));

    assert.equal(passed, false);
    assert.match(text, /^version\.json holds no version string in its "version" field, but null/);
  });

  it("fails, naming the file, when a version isn't a string", async () => {
    const { passed, text } = await CheckOutput.runAsync(new VersionFileCheck(samples.createRoot(JSON.stringify({ version: "0.0.2" }), { "package.json": VersionFileSample.manifest(2) })));

    assert.equal(passed, false);
    assert.match(text, /^package\.json holds no version string in its "version" field, but 2/);
  });
});
