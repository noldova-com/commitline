/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { writeFileSync } from "node:fs";
import path from "node:path";

import { ProcessRunner } from "../../../processes/process-runner.ts";
import { ChildStage } from "../../child-stage.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";
import { ChildStageRun } from "./child-stage-run.fixture.ts";
import type { SampleFolders } from "./sample-folders.fixture.ts";

export class ChildStageSample {
  private static readonly TITLES: readonly string[] = ["Documents", "Concept files"];

  public readonly stage: ChildStage;
  public readonly results: string;
  public readonly log: string;

  private constructor(stage: ChildStage, results: string, log: string) {
    this.stage = stage;
    this.results = results;
    this.log = log;
  }

  public static create(folders: SampleFolders, script: string, limit: number = 60_000): ChildStageSample {
    const root = folders.create();
    const file = path.join(root, "stage.mjs");
    writeFileSync(file, script);
    const results = path.join(root, "_build", "results.json");
    const log = path.join(root, "_build", "stage.log");
    return new ChildStageSample(new ChildStage(root, new ProcessRunner(), file, results, log, limit), results, log);
  }

  public static writing(results: string): string {
    return `import { writeFileSync } from "node:fs";\nwriteFileSync(process.argv[2], ${JSON.stringify(results)});\n`;
  }

  public static ended(how: string): string {
    return `The 2 checks ran in a process of their own, which ${how}; its output is above and in ${path.join("_build", "stage.log")}.\n`;
  }

  public async runAsync(): Promise<ChildStageRun> {
    const output = new CapturedOutput();
    const results = await this.stage.runAsync(ChildStageSample.TITLES, output.stream);
    return new ChildStageRun(results, output.text);
  }
}
