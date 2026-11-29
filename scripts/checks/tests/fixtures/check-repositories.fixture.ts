/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ICheck } from "../../interfaces/i-check.ts";
import { CheckRepository } from "./check-repository.fixture.ts";
import type { CheckRun } from "./check-run.fixture.ts";

export class CheckRepositories {
  private readonly base: Readonly<Record<string, string>>;
  private readonly checkOf: (repository: CheckRepository) => ICheck;
  private readonly repositories: CheckRepository[] = [];

  public constructor(base: Readonly<Record<string, string>>, checkOf: (repository: CheckRepository) => ICheck) {
    this.base = base;
    this.checkOf = checkOf;
  }

  public async runAsync(sources: Readonly<Record<string, string>>): Promise<CheckRun> {
    const repository = await CheckRepository.createAsync({ ...this.base, ...sources });
    this.repositories.push(repository);
    return await repository.runAsync(this.checkOf(repository));
  }

  public async removeAllAsync(): Promise<void> {
    await Promise.all(this.repositories.splice(0).map(async t => await t.removeAsync()));
  }
}
