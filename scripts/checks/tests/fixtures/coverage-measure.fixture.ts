/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class CoverageMeasure {
  public readonly text: string;
  public readonly covered: number;
  public readonly total: number;

  public constructor(text: string, covered: number, total: number) {
    this.text = text;
    this.covered = covered;
    this.total = total;
  }
}
