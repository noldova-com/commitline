/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { TestOptions } from "../../../test-options.ts";
import { PackageTestCheck } from "../../package-test-check.ts";
import { PackageTestEntry } from "../../package-test-entry.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";
import { CompiledBuild } from "./compiled-build.fixture.ts";
import { PackageCheckRun } from "./package-check-run.fixture.ts";
import { RecordingRunner } from "./recording-runner.fixture.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class PackageTestSample {
  private readonly folders: SampleFolders = new SampleFolders("package-test-check-");

  public async runAsync(args: readonly string[], isolatedTests: readonly string[] = []): Promise<PackageCheckRun> {
    const root = this.folders.create();
    mkdirSync(path.join(root, "src", "noldova.commitline.sample", "src"), { recursive: true });
    writeFileSync(path.join(root, "src", "noldova.commitline.sample", "package.json"), JSON.stringify({ name: "@noldova/commitline.sample", version: "__VERSION__", private: true, noldova: { isolatedTests } }));
    mkdirSync(path.join(root, "_build", "tests", "noldova.commitline.sample"), { recursive: true });
    const production = path.join(root, "node_modules", "@noldova", "commitline.sample");
    mkdirSync(production, { recursive: true });
    writeFileSync(path.join(production, "covered-file.js"), "const value = 1;\nglobalThis.coveredValue = value;\n");
    writeFileSync(path.join(production, "uncovered-file.js"), "globalThis.uncoveredValue = 2;\n");
    const runner = new RecordingRunner(production);
    const environment: NodeJS.ProcessEnv = { ...process.env, NOLDOVA_TEST_SHARDS: "1" };
    delete environment[PackageTestEntry.SKIP_DETAILS_VARIABLE];
    const output = new CapturedOutput();
    await new PackageTestCheck(root, new CompiledBuild(root, runner, environment), runner, environment, null, TestOptions.parse(args)).runAsync(output.stream);
    assert.equal(runner.environments.length, 1 + isolatedTests.length);
    return new PackageCheckRun(runner.environments[0]?.[PackageTestEntry.SKIP_DETAILS_VARIABLE], output.text, runner.environments);
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
