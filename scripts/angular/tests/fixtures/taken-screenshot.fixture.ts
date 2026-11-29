/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ITakenScreenshot } from "../../interfaces/i-taken-screenshot.ts";

export class TakenScreenshot implements ITakenScreenshot {
  public readonly buffer: Buffer;
  public readonly path: string;

  public constructor(buffer: Buffer, path: string) {
    this.buffer = buffer;
    this.path = path;
  }
}
