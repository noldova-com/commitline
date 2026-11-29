/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import * as testing from "@noldova/context.testing";

import { PackageTestEntry } from "../package-test-entry.ts";
import { PackageTestEntrySample } from "./fixtures/package-test-entry-sample.fixture.ts";

describe("PackageTestEntry's reporter", () => {
  it("lists a passing test unless the run skips test details", () => {
    assert.match(PackageTestEntrySample.reportPassingClass({}), /passesQuietly/u);
    assert.match(PackageTestEntrySample.reportPassingClass({ [PackageTestEntry.SKIP_DETAILS_VARIABLE]: "false" }), /passesQuietly/u);
  });

  it("leaves a passing test out when the run skips test details", () => {
    assert.doesNotMatch(PackageTestEntrySample.reportPassingClass({ [PackageTestEntry.SKIP_DETAILS_VARIABLE]: "true" }), /passesQuietly/u);
  });

  it("still lists a failing test, a skipped test and the run's totals when the run skips test details", () => {
    let text = "";
    const reporter = new PackageTestEntry([], { [PackageTestEntry.SKIP_DETAILS_VARIABLE]: "true" }).createReporter(testing, t => { text += t; }, false);
    const passing = new testing.TestMethodResult("Sample", "SampleTests", "passesQuietly", undefined, [], testing.TestOutcome.Passed, 2, undefined, undefined);
    const failing = new testing.TestMethodResult("Sample", "SampleTests", "failsLoudly", undefined, [], testing.TestOutcome.Failed, 2, new Error("Broken."), undefined);
    const skipped = new testing.TestMethodResult("Sample", "SampleTests", "waitsForAServer", undefined, [], testing.TestOutcome.Skipped, 0, undefined, "Server unavailable.");
    const result = new testing.TestClassResult("Sample", "SampleTests", "sample.test.js", [passing, failing, skipped]);
    reporter.onClassCompleted(result);
    reporter.writeSummary(new testing.TestRunResult([result]));

    assert.doesNotMatch(text, /passesQuietly/u);
    assert.match(text, /failsLoudly/u);
    assert.match(text, /waitsForAServer/u);
    assert.match(text, /Server unavailable\./u);
    assert.match(text, /Total:\s+3/u);
    assert.match(text, /Passed:\s+1/u);
    assert.match(text, /Failed:\s+1/u);
    assert.match(text, /Skipped:\s+1/u);
  });
});

const samples = new PackageTestEntrySample();

describe("PackageTestEntry with isolated test files", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("runs only the one file it is given to run alone", async () => {
    const { exitCode, files } = await samples.runFilesAsync({ [PackageTestEntry.ALONE_VARIABLE]: "@noldova/commitline.sample/second.test.js" });

    assert.equal(exitCode, 0);
    assert.deepEqual(files, ["@noldova/commitline.sample/second.test.js"]);
  });

  it("loads no test file but the one it runs alone", async () => {
    const { exitCode, files } = await samples.runFilesAsync({ [PackageTestEntry.ALONE_VARIABLE]: "@noldova/commitline.sample/second.test.js" }, ["fourth"]);

    assert.equal(exitCode, 0);
    assert.deepEqual(files, ["@noldova/commitline.sample/second.test.js"]);
  });

  it("fails without a result when the file to run alone belongs to no package it is given or doesn't exist", async () => {
    const unknown = await samples.runFilesAsync({ [PackageTestEntry.ALONE_VARIABLE]: "@noldova/commitline.other/second.test.js" });
    const missing = await samples.runFilesAsync({ [PackageTestEntry.ALONE_VARIABLE]: "@noldova/commitline.sample/fifth.test.js" });

    assert.deepEqual([unknown.exitCode, unknown.files], [1, []]);
    assert.deepEqual([missing.exitCode, missing.files], [1, []]);
  });

  it("leaves the isolated files to their own processes when it claims test files", async () => {
    const claims = samples.createClaims();
    const { exitCode, files } = await samples.runFilesAsync({ [PackageTestEntry.CLAIMS_VARIABLE]: claims,
      [PackageTestEntry.ISOLATED_VARIABLE]: JSON.stringify(["@noldova/commitline.sample/first.test.js", "@noldova/commitline.sample/third.test.js"]) });

    assert.equal(exitCode, 0);
    assert.deepEqual(files, ["@noldova/commitline.sample/second.test.js"]);
  });

  it("claims every file when none is isolated, and fails without a result when the isolated list isn't a list of files", async () => {
    const claims = samples.createClaims();
    const every = await samples.runFilesAsync({ [PackageTestEntry.CLAIMS_VARIABLE]: claims });
    const refused = await samples.runFilesAsync({ [PackageTestEntry.CLAIMS_VARIABLE]: mkdtempSync(path.join(claims, "next-")), [PackageTestEntry.ISOLATED_VARIABLE]: "{" });

    assert.deepEqual([every.exitCode, every.files], [0, ["@noldova/commitline.sample/first.test.js", "@noldova/commitline.sample/second.test.js", "@noldova/commitline.sample/third.test.js"]]);
    assert.deepEqual([refused.exitCode, refused.files], [1, []]);
  });
});
