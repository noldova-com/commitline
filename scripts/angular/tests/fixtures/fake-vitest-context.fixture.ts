/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IVitestPluginContext } from "../../interfaces/i-vitest-plugin-context.ts";
import { FakeVitestRun } from "./fake-vitest-run.fixture.ts";

export class FakeVitestContext implements IVitestPluginContext {
  public readonly vitest: FakeVitestRun = new FakeVitestRun();

  public get lines(): string[] {
    return this.vitest.logger.lines;
  }

  public async closeAsync(): Promise<void> {
    await this.vitest.closeAsync();
  }
}
