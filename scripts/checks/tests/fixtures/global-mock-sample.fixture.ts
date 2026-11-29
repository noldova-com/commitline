/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { GlobalMockCheck } from "../../global-mock-check.ts";
import { CheckRepository } from "./check-repository.fixture.ts";
import type { CheckRun } from "./check-run.fixture.ts";

export class GlobalMockSample {
  public static readonly PACKAGE: string = "src/noldova.commitline.sample";

  private readonly repositories: CheckRepository[] = [];

  public async runAsync(isolatedTests: readonly string[], sources: Readonly<Record<string, string>>): Promise<CheckRun> {
    const manifest = JSON.stringify({ name: "@noldova/commitline.sample", version: "__VERSION__", private: true, noldova: { isolatedTests } });
    const repository = await CheckRepository.createAsync({ [`${GlobalMockSample.PACKAGE}/package.json`]: manifest, ...sources });
    this.repositories.push(repository);
    return await repository.runAsync(new GlobalMockCheck(repository.root, repository.files));
  }

  public async removeAllAsync(): Promise<void> {
    await Promise.all(this.repositories.splice(0).map(async t => await t.removeAsync()));
  }
}
