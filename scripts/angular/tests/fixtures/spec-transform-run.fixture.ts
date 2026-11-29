/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { createHash } from "node:crypto";

import type { ICodeDigest } from "../../interfaces/i-code-digest.ts";
import { SpecTransformCheck } from "../../spec-transform-check.ts";
import { FakeVitestContext } from "./fake-vitest-context.fixture.ts";

export class SpecTransformRun {
  private readonly context: FakeVitestContext = new FakeVitestContext();

  public readonly check: SpecTransformCheck;

  public constructor(folder: string) {
    this.check = new SpecTransformCheck(folder);
    this.check.transformed.configureVitest?.(this.context);
  }

  public get lines(): string[] {
    return this.context.lines;
  }

  public async closeAsync(): Promise<void> {
    await this.context.closeAsync();
  }

  public async transformAsync(id: string, served: string, transformed: string): Promise<null> {
    this.check.served.transform(served, id);
    return this.check.transformed.transform(transformed, id);
  }

  public static digestOf(code: string): ICodeDigest {
    return { size: Buffer.byteLength(code), sha256: createHash("sha256").update(code).digest("hex") };
  }
}
