/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class ExitedRun {
  public readonly exitCode: number;
  public readonly text: string;

  public constructor(exitCode: number, text: string) {
    this.exitCode = exitCode;
    this.text = text;
  }
}
