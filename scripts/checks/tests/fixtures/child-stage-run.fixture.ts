/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class ChildStageRun {
  public readonly results: readonly boolean[];
  public readonly text: string;

  public constructor(results: readonly boolean[], text: string) {
    this.results = results;
    this.text = text;
  }
}
