/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { ExampleProjects } from "./example-projects.ts";
import { ScreenshotScenes } from "./screenshot-scenes.ts";
import { ScreenshotWindow } from "./screenshot-window.ts";

export class TakeScreenshots {
  private static readonly PICTURES: string = "src/noldova.commitline.docs/public/screenshots";
  private static readonly RECORDS: string = "_build/screenshots";
  private static readonly WORK: string = "_build/screenshots-work";
  private static readonly APP: string = "app";
  private static readonly PATH_RECORD: readonly string[] = ["_build", "development-app", "path.txt"];
  private static readonly PACKAGE: readonly string[] = ["_build", "development-package"];
  private static readonly NO_GIT_PATH: string = "/bin:/usr/sbin:/sbin";

  private readonly root: string;
  private readonly only: readonly string[];

  public constructor(root: string, only: readonly string[]) {
    this.root = root;
    this.only = only;
  }

  public async runAsync(): Promise<number> {
    if (process.platform !== "darwin") {
      process.stderr.write("The docs screenshots show the app on macOS: take them on a Mac.\n");
      return 1;
    }
    const pictures = path.join(this.root, TakeScreenshots.PICTURES);
    const records = path.join(this.root, TakeScreenshots.RECORDS);
    const work = path.join(this.root, TakeScreenshots.WORK);
    await rm(work, { recursive: true, force: true });
    await rm(records, { recursive: true, force: true });
    await mkdir(records, { recursive: true });
    const executable = await this.prepareBinaryAsync();
    const appPackage = path.join(this.root, TakeScreenshots.APP, ...TakeScreenshots.PACKAGE);
    const projects = new ExampleProjects(work, ExampleProjects.FOLDER);
    let missed: readonly string[] = [];
    await projects.createAsync();
    try {
      const window = await ScreenshotWindow.launchAsync(executable, appPackage, path.join(work, "main"), projects.home, process.env, [pictures, records], this.only);
      const messages: string[] = [];
      window.page.on("console", message => messages.push(`${message.type()}: ${message.text()}`));
      window.page.on("pageerror", error => messages.push(`pageerror: ${error.stack ?? error.message}`));
      const scenes = new ScreenshotScenes(window, projects, records);
      try {
        await scenes.runAsync();
        missed = scenes.missed;
      }
      finally {
        await writeFile(path.join(records, "console.txt"), `${messages.join("\n")}\n`);
        await window.closeAsync();
      }
      if (window.wants("git-missing") && !await this.takeGitMissingAsync(executable, appPackage, projects, work, [pictures, records]))
        missed = [...missed, "git-missing"];
    }
    finally {
      await projects.removeAsync();
    }
    if (missed.length === 0)
      return 0;
    process.stderr.write(`Not taken: ${missed.join(", ")}; ${TakeScreenshots.RECORDS} holds why.\n`);
    return 1;
  }

  private async prepareBinaryAsync(): Promise<string> {
    const app = path.join(this.root, TakeScreenshots.APP);
    spawnSync("npx", ["noldova-desktop-build", "desktop-tools", "help"], { cwd: app, stdio: "inherit" });
    const record = path.join(app, ...TakeScreenshots.PATH_RECORD);
    if (!existsSync(record))
      throw new Error(`${record} is missing: the development binary wasn't prepared.`);
    return (await readFile(record, "utf8")).trim();
  }

  private async takeGitMissingAsync(executable: string, appPackage: string, projects: ExampleProjects, work: string, folders: readonly [string, string]): Promise<boolean> {
    const home = path.join(work, "home-no-git");
    await mkdir(home, { recursive: true });
    await writeFile(path.join(home, ".zshrc"), `PROMPT='%1~ %# '\nexport PATH=${TakeScreenshots.NO_GIT_PATH}\n`);
    await writeFile(path.join(home, ".bashrc"), `export PATH=${TakeScreenshots.NO_GIT_PATH}\n`);
    const window = await ScreenshotWindow.launchAsync(executable, appPackage, path.join(work, "no-git"), home, { ...process.env, PATH: TakeScreenshots.NO_GIT_PATH }, folders, this.only);
    try {
      const page = window.page;
      await page.getByRole("button", { name: "Open repository…", exact: true }).waitFor();
      await window.chooseFolderAsync(projects.seeds);
      await page.getByRole("button", { name: "Open repository…", exact: true }).click();
      await page.getByRole("heading", { name: "Git isn't installed" }).waitFor();
      await page.getByRole("alert").filter({ hasText: "git isn't found or can't be started" }).nth(1).waitFor();
      await window.takeAsync("git-missing");
      return true;
    }
    catch (error) {
      const [, records] = folders;
      await writeFile(path.join(records, "git-missing-error.txt"), `${String(error)}\n`);
      await window.recordAsync("git-missing-missing");
      return false;
    }
    finally {
      await window.closeAsync();
    }
  }
}

if (import.meta.main)
  process.exitCode = await new TakeScreenshots(path.resolve(import.meta.dirname, "../../.."), process.argv.slice(2)).runAsync();
