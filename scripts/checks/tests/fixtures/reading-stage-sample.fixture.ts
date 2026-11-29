/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { ProcessRunner } from "../../../processes/process-runner.ts";
import { Test } from "../../../test.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";
import { ExitedRun } from "./exited-run.fixture.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class ReadingStageSample {
  private static readonly STAGE: string = "scripts/reading-stage.ts";
  private static readonly STOPPED: RegExp = /\nStopped before the \d+ checks that build, compile or run tests, because a check above failed: (.+)\.\n/;

  private readonly folders: SampleFolders;

  public constructor(prefix: string) {
    this.folders = new SampleFolders(prefix);
  }

  public static stoppedOf(text: string): string {
    return ReadingStageSample.STOPPED.exec(text)?.[1] ?? "";
  }

  public create(): string {
    return this.folders.create();
  }

  public async runStageAsync(stage: string, args: readonly string[], environment: NodeJS.ProcessEnv): Promise<ExitedRun> {
    return await this.runInAsync(this.folders.createWith({ [ReadingStageSample.STAGE]: stage }), args, environment);
  }

  public async runInAsync(root: string, args: readonly string[], environment: NodeJS.ProcessEnv): Promise<ExitedRun> {
    const output = new CapturedOutput();
    const exitCode = await new Test(root, new ProcessRunner(), output.stream, environment).runAsync(args);
    return new ExitedRun(exitCode, output.text);
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
