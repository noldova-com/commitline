/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ProcessResult } from "../../../processes/process-result.ts";
import { ProcessRunner } from "../../../processes/process-runner.ts";

export class ScriptedScreenshotRunner extends ProcessRunner {
  public runs: number = 0;
  public netstatRuns: number = 0;
  private readonly results: readonly ProcessResult[];
  private readonly netstat: ProcessResult | Error;
  private readonly noTest: ProcessResult;
  private readonly shortName: string;

  public constructor(results: readonly ProcessResult[], netstat: ProcessResult | Error, noTest: ProcessResult, shortName: string) {
    super();
    this.results = results;
    this.netstat = netstat;
    this.noTest = noTest;
    this.shortName = shortName;
  }

  public override async captureAsync(command: string, _commandArguments: readonly string[], _directory: string, _timeout: number,
    environment?: NodeJS.ProcessEnv): Promise<ProcessResult> {
    if (command === "netstat") {
      this.netstatRuns++;
      if (this.netstat instanceof Error)
        throw this.netstat;
      return this.netstat;
    }
    const result = this.results[this.runs] ?? this.noTest;
    this.runs++;
    const attachments = environment?.["NOLDOVA_FAILURE_SCREENSHOT_ATTACHMENTS"] ?? "";
    if (result !== this.noTest) {
      await mkdir(path.join(attachments, "failure-screenshots", "long-title.fixture.ts"), { recursive: true });
      await writeFile(path.join(attachments, "failure-screenshots", "long-title.fixture.ts", this.shortName), "");
    }
    return result;
  }
}
