/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { Writable } from "node:stream";

export class CapturedOutput {
  public readonly stream: Writable;
  private written: string = "";

  public constructor() {
    this.stream = new Writable({ write: (chunk, _encoding, done): void => { this.written += String(chunk); done(); } });
  }

  public get text(): string {
    return this.written;
  }
}
