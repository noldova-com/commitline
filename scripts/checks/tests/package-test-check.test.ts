/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import "@noldova/context.core";

import { PackageTestEntry } from "../package-test-entry.ts";
import { PackageTestSample } from "./fixtures/package-test-sample.fixture.ts";

const samples = new PackageTestSample();

describe("PackageTestCheck with npm test's skip options", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("tells the test process to keep every test's details, and lists every file's coverage, without the options", async () => {
    const { variable, text } = await samples.runAsync([]);

    assert.equal(variable, "false");
    assert.match(text, /[^n]covered-file\.js/u);
    assert.match(text, /uncovered-file\.js/u);
  });

  it("tells the test process to skip passing tests' details with --skip-test-details", async () => {
    const { variable, text } = await samples.runAsync(["--skip-test-details"]);

    assert.equal(variable, "true");
    assert.match(text, /[^n]covered-file\.js/u);
  });

  it("leaves fully covered files out of the coverage table, and keeps incomplete ones, with --skip-coverage-details", async () => {
    const { variable, text } = await samples.runAsync(["--skip-coverage-details"]);

    assert.equal(variable, "false");
    assert.doesNotMatch(text, /[^n]covered-file\.js/u);
    assert.match(text, /uncovered-file\.js/u);
  });
});

describe("PackageTestCheck with a package's isolated tests", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("tells the shards which files are isolated and has each process's place run the isolated files alone, one process each, before it takes test files", async () => {
    const { text, environments } = await samples.runAsync([], ["services/b.test.ts", "a.test.ts"]);

    const isolated = JSON.stringify(["@noldova/commitline.sample/a.test.js", "@noldova/commitline.sample/services/b.test.js"]);
    assert.deepEqual(environments.map(t => [t[PackageTestEntry.ISOLATED_VARIABLE], t[PackageTestEntry.ALONE_VARIABLE], !Object.isUndefined(t[PackageTestEntry.CLAIMS_VARIABLE])]), [
      [isolated, "@noldova/commitline.sample/a.test.js", false],
      [isolated, "@noldova/commitline.sample/services/b.test.js", false],
      [isolated, undefined, true]
    ]);
    assert.match(text, /Running the package tests in one process, after taking turns at 2 test files that run alone, each in a process of its own\./u);
    assert.match(text, /Test process 3 of 3 ran for/u);
  });

  it("names no isolated file when its package lists none", async () => {
    const { text, environments } = await samples.runAsync([]);

    assert.deepEqual(environments.map(t => t[PackageTestEntry.ISOLATED_VARIABLE]), ["[]"]);
    assert.match(text, /Running the package tests in one process\./u);
  });

  it("names a single isolated file as one test file", async () => {
    const { text } = await samples.runAsync([], ["a.test.ts"]);

    assert.match(text, /after taking turns at 1 test file that runs alone/u);
  });
});
