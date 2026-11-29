/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ISessionRunContext } from "../../interfaces/i-session-run-context.ts";
import type { SessionRun } from "./session-run.fixture.ts";

export class SessionRunContext implements ISessionRunContext {
  public readonly vitest: SessionRun;

  public constructor(vitest: SessionRun) {
    this.vitest = vitest;
  }
}
