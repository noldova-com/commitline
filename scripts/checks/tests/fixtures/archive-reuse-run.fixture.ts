/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { ArchiveReuseCheck } from "../../archive-reuse-check.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";

export class ArchiveReuseRun {
  public readonly passed: boolean;
  public readonly text: string;
  public readonly asked: readonly string[];

  public constructor(passed: boolean, text: string, asked: readonly string[]) {
    this.passed = passed;
    this.text = text;
    this.asked = asked;
  }

  public static async runAsync(before: ReadonlyMap<string, string>, after: ReadonlyMap<string, string>, built: ReadonlyMap<string, boolean> | Error): Promise<ArchiveReuseRun> {
    const output = new CapturedOutput();
    const hashes = [before, after];
    let asked: readonly string[] = [];
    const check = new ArchiveReuseCheck(async () => await Promise.resolve(hashes.shift() ?? new Map()), async names => {
      asked = names;
      return built instanceof Error ? await Promise.reject(built) : await Promise.resolve(built);
    });
    const passed = await check.runAsync(output.stream);
    return new ArchiveReuseRun(passed, output.text, asked);
  }
}
