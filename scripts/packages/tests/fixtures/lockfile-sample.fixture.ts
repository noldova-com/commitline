/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import path from "node:path";

import { AppLockfile } from "../../app-lockfile.ts";
import type { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";

export class LockfileSample {
  public static readonly OWN: string = "@noldova/commitline.core";
  public static readonly LOCKED_PACKAGES: Readonly<Record<string, unknown>> = { "node_modules/a": LockfileSample.entry("a"), "node_modules/b": LockfileSample.entry("b") };
  private static readonly ARCHIVES_START: string = "file:../_packages/";

  private readonly folders: SampleFolders;
  private locked: Readonly<Record<string, unknown>> = LockfileSample.LOCKED_PACKAGES;
  private installed: Readonly<Record<string, unknown>> = LockfileSample.LOCKED_PACKAGES;
  private archives: Readonly<Record<string, unknown>> = {};

  public constructor(folders: SampleFolders) {
    this.folders = folders;
  }

  public static entry(name: string, version: string = "1.0.0", integrity: string = `sha512-${name}`): Readonly<Record<string, string>> {
    return { version, resolved: `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`, integrity };
  }

  public static ownEntry(dependencies: Readonly<Record<string, string>>, name: string = LockfileSample.OWN): Readonly<Record<string, unknown>> {
    return { version: "0.0.1", resolved: `${LockfileSample.ARCHIVES_START}${name.replace("@", "").replace("/", "-")}-0.0.1.tgz`, dependencies };
  }

  public withLocked(locked: Readonly<Record<string, unknown>>): LockfileSample {
    this.locked = locked;
    return this;
  }

  public withInstalled(installed: Readonly<Record<string, unknown>>): LockfileSample {
    this.installed = installed;
    return this;
  }

  public withArchives(archives: Readonly<Record<string, unknown>>): LockfileSample {
    this.archives = archives;
    return this;
  }

  public async findUnlockedAsync(): Promise<string> {
    const files: Record<string, string> = {
      "package-lock.json": JSON.stringify({ packages: { "": {}, ...this.locked } }),
      "node_modules/.package-lock.json": JSON.stringify({ packages: this.installed })
    };
    for (const [location, manifest] of Object.entries(this.archives))
      files[`${location}/package.json`] = JSON.stringify(manifest);
    const app = this.folders.createWith(files);
    const locked = path.join(app, "package-lock.json");
    const installed = path.join(app, "node_modules", ".package-lock.json");
    return (await new AppLockfile(new Set([LockfileSample.OWN]), LockfileSample.ARCHIVES_START).findUnlockedAsync(locked, installed)).join(", ");
  }
}
