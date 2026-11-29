/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";
import type { PreBundleCheck } from "../../pre-bundle-check.ts";
import { FakeVitestContext } from "./fake-vitest-context.fixture.ts";

export class PreBundleCache {
  public readonly cache: string;
  public readonly deps: string;
  public readonly record: string;

  public constructor(cache: string) {
    this.cache = cache;
    this.deps = path.join(cache, "deps");
    this.record = path.join(cache, "_build", "angular-pre-bundle.json");
  }

  public static createIn(folders: SampleFolders, files: Readonly<Record<string, string>>): PreBundleCache {
    const created = new PreBundleCache(folders.create());
    mkdirSync(path.join(created.deps, "nested"), { recursive: true });
    for (const [name, text] of Object.entries(files))
      writeFileSync(path.join(created.deps, name), text);
    return created;
  }

  public static idOf(folder: string, name: string, version: string): string {
    return `${path.join(folder, name).split(path.sep).join(path.posix.sep)}?v=${version}`;
  }

  public static logTo(check: PreBundleCheck): string[] {
    const context = new FakeVitestContext();
    check.configureVitest(context);
    return context.lines;
  }
}
