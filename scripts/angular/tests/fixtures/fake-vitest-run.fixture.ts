/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IVitestRun } from "../../interfaces/i-vitest-run.ts";
import { RecordingLogger } from "./recording-logger.fixture.ts";

export class FakeVitestRun implements IVitestRun {
  private readonly listeners: (() => void | Promise<void>)[] = [];

  public readonly logger: RecordingLogger = new RecordingLogger();

  public onClose(listener: () => void): void {
    this.listeners.push(listener);
  }

  public async closeAsync(): Promise<void> {
    await Promise.all(this.listeners.map(t => t()));
  }
}
