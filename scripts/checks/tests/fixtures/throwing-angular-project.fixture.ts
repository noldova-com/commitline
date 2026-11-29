/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Writable } from "node:stream";

import { AngularProject } from "../../../angular/angular-project.ts";
import type { ProcessRunner } from "../../../processes/process-runner.ts";

export class ThrowingAngularProject extends AngularProject {
  private readonly failure: Error;

  public constructor(root: string, runner: ProcessRunner, failure: Error) {
    super(root, runner);
    this.failure = failure;
  }

  public override async prepareAsync(_output: Writable): Promise<void> {
    await Promise.resolve();
    throw this.failure;
  }
}
