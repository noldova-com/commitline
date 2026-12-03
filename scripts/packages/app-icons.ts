/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { existsSync } from "node:fs";
import { copyFile, cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";

import { PackageException } from "./package.exception.ts";

export class AppIcons {
  public static readonly FOLDER: string = "_build/brand-icons";
  private static readonly BRAND_ICONS: readonly string[] = ["node_modules", "@noldova", "brand", "icons"];
  private static readonly TRAY_SOURCE: readonly string[] = ["tray", "commitline"];
  private static readonly TRAY_FOLDER: string = "tray";
  private static readonly FILES: ReadonlyMap<string, string> = new Map([
    ["icon-dark.ico", "commitline.ico"],
    ["icon-dark-512.png", "commitline-512.png"],
    ["icon-dock-512.png", "commitline-dock-512.png"]
  ]);

  public static async writeAsync(appFolder: string): Promise<void> {
    const brand = path.join(appFolder, ...AppIcons.BRAND_ICONS);
    const tray = path.join(brand, ...AppIcons.TRAY_SOURCE);
    for (const file of AppIcons.FILES.values())
      if (!existsSync(path.join(brand, file)))
        throw new PackageException(`app/node_modules/@noldova/brand has no icons/${file}, so the app has no icon; pin @noldova/brand in app/package.json and run npm run lock:app, then npm run install:app.`);
    if (!existsSync(tray))
      throw new PackageException(`app/node_modules/@noldova/brand has no icons/${AppIcons.TRAY_SOURCE.join("/")}, so the app has no tray icons; pin a version of @noldova/brand that ships them and run npm run lock:app, then npm run install:app.`);
    const target = path.join(appFolder, ...AppIcons.FOLDER.split("/"));
    await rm(target, { recursive: true, force: true });
    await mkdir(target, { recursive: true });
    for (const [name, file] of AppIcons.FILES)
      await copyFile(path.join(brand, file), path.join(target, name));
    await cp(tray, path.join(target, AppIcons.TRAY_FOLDER), { recursive: true });
  }
}
