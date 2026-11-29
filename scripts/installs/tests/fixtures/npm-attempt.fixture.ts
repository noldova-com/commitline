/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class NpmAttempt {
  public readonly exitCode: number;
  public readonly log: readonly string[] | undefined;

  public constructor(exitCode: number, log?: readonly string[]) {
    this.exitCode = exitCode;
    this.log = log;
  }

  public static resultsOf(...attempts: NpmAttempt[]): string {
    return JSON.stringify(attempts);
  }
}
