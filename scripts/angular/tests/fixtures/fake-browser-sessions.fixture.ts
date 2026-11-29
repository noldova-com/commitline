/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { IBrowserSession } from "../../interfaces/i-browser-session.ts";
import type { IBrowserSessions } from "../../interfaces/i-browser-sessions.ts";
import type { ISessionProject } from "../../interfaces/i-session-project.ts";
import { FakeBrowserSession } from "./fake-browser-session.fixture.ts";

export class FakeBrowserSessions implements IBrowserSessions {
  private readonly created: Map<string, IBrowserSession> = new Map();
  private readonly answers: Map<string, (error?: Error) => void> = new Map();

  public readonly calls: string[] = [];

  public createSession(sessionId: string, _project: ISessionProject): Promise<void> {
    this.created.set(sessionId, new FakeBrowserSession(sessionId, this.calls));
    return new Promise((resolve, reject) => this.answers.set(sessionId, error => Object.isUndefined(error) ? resolve() : reject(error)));
  }

  public getSession(sessionId: string): IBrowserSession | undefined {
    return this.created.get(sessionId);
  }

  public answer(sessionId: string, error?: Error): void {
    this.answers.get(sessionId)?.(error);
  }
}
