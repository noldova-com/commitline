/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ICheck } from "../../interfaces/i-check.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";

export class CheckOutput {
  public readonly passed: boolean;
  public readonly text: string;

  public constructor(passed: boolean, text: string) {
    this.passed = passed;
    this.text = text;
  }

  public static async runAsync(check: ICheck): Promise<CheckOutput> {
    const output = new CapturedOutput();
    const passed = await check.runAsync(output.stream);
    return new CheckOutput(passed, output.text);
  }
}
