/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";

import { ProcessException } from "../../../../scripts/processes/process.exception.ts";

export class DocsBrand {
  public static readonly FOLDER: string = "src/noldova.commitline.docs/_build/brand";
  private static readonly PACKAGE: readonly string[] = ["node_modules", "@noldova", "brand"];
  private static readonly FILES: readonly string[] = ["icons/commitline.svg", "icons/commitline-32.png", "icons/commitline-180.png", "logos/commitline-wordmark-on-light.svg", "icons/commitline-glyph-on-light.svg", "icons/commitline-glyph-on-dark.svg"];

  private readonly root: string;

  public constructor(root: string) {
    this.root = root;
  }

  public async copyAsync(): Promise<void> {
    const brand = path.join(this.root, ...DocsBrand.PACKAGE);
    for (const file of DocsBrand.FILES)
      if (!existsSync(path.join(brand, ...file.split("/"))))
        throw new ProcessException(`The installed @noldova/brand has no ${file}, which the docs site shows; pin a version that has it and run npm ci.`);
    const target = path.join(this.root, ...DocsBrand.FOLDER.split("/"));
    await rm(target, { recursive: true, force: true });
    await mkdir(target, { recursive: true });
    for (const file of DocsBrand.FILES)
      await copyFile(path.join(brand, ...file.split("/")), path.join(target, path.posix.basename(file)));
  }
}
