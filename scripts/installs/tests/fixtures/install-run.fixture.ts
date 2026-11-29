/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { RootInstall } from "../../root-install.ts";
import { CapturedOutput } from "../../../checks/tests/fixtures/captured-output.fixture.ts";
import { ExitedRun } from "../../../checks/tests/fixtures/exited-run.fixture.ts";

export class InstallRun extends ExitedRun {
  public readonly waits: readonly number[];

  public constructor(exitCode: number, text: string, waits: readonly number[]) {
    super(exitCode, text);
    this.waits = waits;
  }

  public static async runAsync(root: string, environment: NodeJS.ProcessEnv, isWithScripts: boolean = false): Promise<InstallRun> {
    const waits: number[] = [];
    const output = new CapturedOutput();
    const exitCode = await new RootInstall(root, environment, output.stream, isWithScripts, async milliseconds => { waits.push(milliseconds); }).runAsync();
    return new InstallRun(exitCode, output.text, waits);
  }
}
