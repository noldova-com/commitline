/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { PackageManifest } from "../../package-manifest.ts";
import { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";

export class ManifestRoots {
  public static readonly DIRECTORY: string = "src/noldova.commitline.core";
  public static readonly FILE: string = `${ManifestRoots.DIRECTORY}/package.json`;

  private readonly folders: SampleFolders = new SampleFolders("package-manifest-");

  public async readAsync(fields: Readonly<Record<string, unknown>>): Promise<PackageManifest> {
    const root = this.folders.createWith({ [ManifestRoots.FILE]: JSON.stringify({ name: "@noldova/commitline.core", version: "__VERSION__", ...fields }) });
    return await PackageManifest.readAsync(root, ManifestRoots.DIRECTORY);
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
