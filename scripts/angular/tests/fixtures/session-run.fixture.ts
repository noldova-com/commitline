/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { IBrowserSessions } from "../../interfaces/i-browser-sessions.ts";
import type { ISessionRun } from "../../interfaces/i-session-run.ts";
import { RecordingLogger } from "./recording-logger.fixture.ts";

export class SessionRun implements ISessionRun {
  public readonly logger: RecordingLogger = new RecordingLogger();
  public readonly _browserSessions?: IBrowserSessions;

  public constructor(sessions?: IBrowserSessions) {
    if (!Object.isUndefined(sessions))
      this._browserSessions = sessions;
  }
}
