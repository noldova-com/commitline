/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IScreenshotOptions } from "../../interfaces/i-screenshot-options.ts";

export class SentCommand {
  public readonly command: string;
  public readonly name: string;
  public readonly options: IScreenshotOptions;

  public constructor(command: string, name: string, options: IScreenshotOptions) {
    this.command = command;
    this.name = name;
    this.options = options;
  }
}
