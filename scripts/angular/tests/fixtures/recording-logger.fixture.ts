/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IVitestLogger } from "../../interfaces/i-vitest-logger.ts";

export class RecordingLogger implements IVitestLogger {
  public readonly lines: string[] = [];

  public log(message: string): void {
    this.lines.push(message);
  }
}
