/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import "@noldova/context.core";

import { VersionSetter } from "../../../packages/version-setter.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class VersionFileSample {
  private readonly folders: SampleFolders = new SampleFolders("version-file-");

  public static manifest(version: unknown): string {
    return JSON.stringify({ name: "sample", version });
  }

  public createRoot(versionFile: string | null, manifests: Readonly<Record<string, string | null>> = {}): string {
    const root = this.folders.create();
    for (const file of [...VersionSetter.MANIFESTS, "src/noldova.commitline/module.json"]) {
      const text = Object.hasOwn(manifests, file) ? manifests[file] : VersionFileSample.manifest("0.0.2");
      if (Object.isNullOrUndefined(text))
        continue;
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
    if (!Object.isNull(versionFile))
      writeFileSync(path.join(root, "version.json"), versionFile);
    return root;
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
