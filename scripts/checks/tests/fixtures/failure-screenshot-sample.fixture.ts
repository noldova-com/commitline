/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { AngularProject } from "../../../angular/angular-project.ts";
import { ProcessResult } from "../../../processes/process-result.ts";
import { FailureScreenshotCheck } from "../../failure-screenshot-check.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";
import { FailureScreenshotRun } from "./failure-screenshot-run.fixture.ts";
import { ScriptedScreenshotRunner } from "./scripted-screenshot-runner.fixture.ts";

export class FailureScreenshotSample {
  private readonly noTest: ProcessResult;
  private readonly shortName: string;
  private readonly sockets: ProcessResult;

  public constructor(noTest: ProcessResult, shortName: string, sockets: ProcessResult) {
    this.noTest = noTest;
    this.shortName = shortName;
    this.sockets = sockets;
  }

  public static failed(output: string): ProcessResult {
    return new ProcessResult(1, `FAIL long-title.fixture.ts\n${output}\n`, "");
  }

  public createRunner(results: readonly ProcessResult[], netstat: ProcessResult | Error): ScriptedScreenshotRunner {
    return new ScriptedScreenshotRunner(results, netstat, this.noTest, this.shortName);
  }

  public async runAsync(results: readonly ProcessResult[], platform: string = "linux", netstat: ProcessResult | Error = this.sockets, hasProject: boolean = false):
    Promise<FailureScreenshotRun> {
    const root = await mkdtemp(path.join(tmpdir(), "failure-screenshot-check-"));
    try {
      if (hasProject) {
        await mkdir(path.join(root, "src"));
        await writeFile(path.join(root, "src", "angular.json"), "{}\n");
      }
      const runner = this.createRunner(results, netstat);
      const output = new CapturedOutput();
      const passed = await new FailureScreenshotCheck(root, runner, new AngularProject(root, runner), platform).runAsync(output.stream);
      return new FailureScreenshotRun(passed, runner.runs, output.text, runner.netstatRuns);
    }
    finally {
      await rm(root, { recursive: true, force: true });
    }
  }
}
