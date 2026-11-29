/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class FailureScreenshotRun {
  public readonly passed: boolean;
  public readonly runs: number;
  public readonly written: string;
  public readonly netstatRuns: number;

  public constructor(passed: boolean, runs: number, written: string, netstatRuns: number) {
    this.passed = passed;
    this.runs = runs;
    this.written = written;
    this.netstatRuns = netstatRuns;
  }
}
