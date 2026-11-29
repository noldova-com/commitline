/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { EventEmitter } from "node:events";

import type { IWatchedPage } from "../../interfaces/i-watched-page.ts";

export class FakePage extends EventEmitter implements IWatchedPage {
  private static readonly EVENTS: readonly string[] = ["domcontentloaded", "load", "request", "requestfinished", "requestfailed", "console", "pageerror"];

  public listening(): number {
    return FakePage.EVENTS.reduce((sum, t) => sum + this.listenerCount(t), 0);
  }
}
