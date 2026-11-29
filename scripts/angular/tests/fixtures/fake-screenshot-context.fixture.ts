/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IScreenshotCommandContext } from "../../interfaces/i-screenshot-command-context.ts";
import type { IScreenshotOptions } from "../../interfaces/i-screenshot-options.ts";
import type { ITakenScreenshot } from "../../interfaces/i-taken-screenshot.ts";
import { FakeVitestContext } from "./fake-vitest-context.fixture.ts";
import { SentCommand } from "./sent-command.fixture.ts";
import { TakenScreenshot } from "./taken-screenshot.fixture.ts";

export class FakeScreenshotContext implements IScreenshotCommandContext {
  private readonly image: Buffer;

  public readonly project: FakeVitestContext = new FakeVitestContext();
  public readonly sent: SentCommand[] = [];

  public constructor(image: Buffer) {
    this.image = image;
  }

  public get logged(): string[] {
    return this.project.lines;
  }

  public triggerCommand(command: string, name: string, options: IScreenshotOptions): Promise<ITakenScreenshot> {
    this.sent.push(new SentCommand(command, name, options));
    return Promise.resolve(new TakenScreenshot(this.image, options.path ?? name));
  }
}
