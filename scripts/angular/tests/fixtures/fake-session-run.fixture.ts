/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { FakeBrowserSessions } from "./fake-browser-sessions.fixture.ts";
import { SessionRun } from "./session-run.fixture.ts";
import { SessionRunContext } from "./session-run-context.fixture.ts";

export class FakeSessionRun {
  public readonly sessions: FakeBrowserSessions = new FakeBrowserSessions();
  public readonly run: SessionRun = new SessionRun(this.sessions);
  public readonly context: SessionRunContext = new SessionRunContext(this.run);

  public get logged(): string[] {
    return this.run.logger.lines;
  }

  public get calls(): string[] {
    return this.sessions.calls;
  }

  public answer(sessionId: string, error?: Error): void {
    this.sessions.answer(sessionId, error);
  }

  public static timeless(report: string | undefined): string[] {
    return (report ?? "").replaceAll(/\d+ ms/gu, "N ms").split("\n");
  }

  public static timeout(sessionId: string): Error {
    return new Error(`Failed to connect to the browser session "${sessionId}" [chromium] within the timeout.`);
  }
}
