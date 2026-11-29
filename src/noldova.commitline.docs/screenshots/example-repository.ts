/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { ExamplePerson } from "./example-person.ts";

export class ExampleRepository {
  private static readonly FIRST_HOUR: number = 8;
  private static readonly HOURS: number = 9;

  public readonly folder: string;
  private readonly home: string;
  private day: number = 1;

  public constructor(folder: string, home: string) {
    this.folder = folder;
    this.home = home;
  }

  public git(commandArguments: readonly string[], who: ExamplePerson = ExamplePerson.AVERY): string {
    const hour = String(ExampleRepository.FIRST_HOUR + this.day % ExampleRepository.HOURS).padStart(2, "0");
    const when = `2026-11-${String(this.day).padStart(2, "0")}T${hour}:15:00Z`;
    return execFileSync("git", commandArguments, {
      cwd: this.folder,
      encoding: "utf8",
      env: {
        ...process.env, HOME: this.home, GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: who.name, GIT_AUTHOR_EMAIL: who.email, GIT_COMMITTER_NAME: who.name,
        GIT_COMMITTER_EMAIL: who.email, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when
      }
    });
  }

  public async writeAsync(file: string, text: string): Promise<void> {
    await mkdir(path.dirname(path.join(this.folder, file)), { recursive: true });
    await writeFile(path.join(this.folder, file), text);
  }

  public async commitAsync(file: string, text: string, message: string, who: ExamplePerson): Promise<void> {
    await this.writeAsync(file, text);
    this.git(["add", "-A"], who);
    this.git(["commit", "-q", "-m", message], who);
    this.day += 1;
  }
}
