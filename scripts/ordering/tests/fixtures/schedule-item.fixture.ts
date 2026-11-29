/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class ScheduleItem {
  public readonly name: string;
  public readonly dependencies: readonly string[];

  public constructor(name: string, ...dependencies: string[]) {
    this.name = name;
    this.dependencies = dependencies;
  }
}
