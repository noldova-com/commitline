/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IBrowserSession } from "../../interfaces/i-browser-session.ts";

export class FakeBrowserSession implements IBrowserSession {
  public connected: () => void;
  public ready: () => void;

  public constructor(sessionId: string, calls: string[]) {
    this.connected = () => void calls.push(`${sessionId} connected`);
    this.ready = () => void calls.push(`${sessionId} ready`);
  }
}
