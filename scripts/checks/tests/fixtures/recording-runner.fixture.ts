/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

import { ProcessEnd } from "../../../processes/process-end.ts";
import { ProcessRunner } from "../../../processes/process-runner.ts";
import { PackageTestEntry } from "../../package-test-entry.ts";

export class RecordingRunner extends ProcessRunner {
  public readonly environments: NodeJS.ProcessEnv[] = [];

  private readonly production: string;

  public constructor(production: string) {
    super();
    this.production = production;
  }

  public override async runToEndAsync(_command: string, _commandArguments: readonly string[], _directory: string, environment?: NodeJS.ProcessEnv): Promise<ProcessEnd> {
    const recorded = environment ?? {};
    this.environments.push(recorded);
    const run = spawnSync(process.execPath, [path.join(this.production, "covered-file.js")], { env: { ...process.env, NODE_V8_COVERAGE: recorded[PackageTestEntry.COVERAGE_VARIABLE] } });
    assert.equal(run.status, 0);
    writeFileSync(String(recorded[PackageTestEntry.RESULT_VARIABLE]), JSON.stringify({ discovered: 1, selected: 1, wanted: 1, passed: 1, failed: 0, skipped: 0, unreached: 0, skips: [],
      files: ["@noldova/commitline.sample/tests/sample.test.js"] }));
    return new ProcessEnd(0, null);
  }
}
