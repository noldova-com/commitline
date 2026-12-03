/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { JsonFields } from "../../totals/json-fields.ts";
import { AppIcons } from "../app-icons.ts";
import { PackageException } from "../package.exception.ts";

const folders = new SampleFolders("app-icons-");
const REPOSITORY = path.resolve(import.meta.dirname, "..", "..", "..");
const BRAND = "node_modules/@noldova/brand/icons";
const SAMPLE = {
  [`${BRAND}/commitline.ico`]: "ico",
  [`${BRAND}/commitline-512.png`]: "png 512",
  [`${BRAND}/commitline-dock-512.png`]: "dock 512",
  [`${BRAND}/teamrun.ico`]: "another app",
  "assets/tray/tray-idle.png": "idle",
  "assets/tray/tray-idleTemplate@2x.png": "idle template"
};

function without(isLeftOut: (file: string) => boolean): Record<string, string> {
  return Object.fromEntries(Object.entries(SAMPLE).filter(([t]) => !isLeftOut(t)));
}

function written(app: string, ...segments: readonly string[]): string {
  return readFileSync(path.join(app, ...AppIcons.FOLDER.split("/"), ...segments), "utf8");
}

describe("AppIcons", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("writes Commitline's brand icon under Noldova Desktop's names, and the app's tray icons, into the icons folder", async () => {
    const app = folders.createWith(SAMPLE);

    await AppIcons.writeAsync(app);

    assert.deepEqual([written(app, "icon-dark.ico"), written(app, "icon-dark-512.png"), written(app, "icon-dock-512.png")], ["ico", "png 512", "dock 512"]);
    assert.deepEqual([written(app, "tray", "tray-idle.png"), written(app, "tray", "tray-idleTemplate@2x.png")], ["idle", "idle template"]);
    assert.deepEqual(readdirSync(path.join(app, ...AppIcons.FOLDER.split("/"))).sort(), ["icon-dark-512.png", "icon-dark.ico", "icon-dock-512.png", "tray"]);
  });

  it("replaces what an earlier write left, so a file the brand or the tray no longer has doesn't stay", async () => {
    const app = folders.createWith({ ...SAMPLE, [`${AppIcons.FOLDER}/icon-light-512.png`]: "old", [`${AppIcons.FOLDER}/tray/tray-old.png`]: "old" });

    await AppIcons.writeAsync(app);

    assert.deepEqual([existsSync(path.join(app, AppIcons.FOLDER, "icon-light-512.png")), existsSync(path.join(app, AppIcons.FOLDER, "tray", "tray-old.png"))], [false, false]);
  });

  it("refuses, naming the file, when the installed brand package lacks one of Commitline's icons, and writes nothing", async () => {
    const app = folders.createWith(without(t => t.endsWith("/commitline-dock-512.png")));

    await assert.rejects(AppIcons.writeAsync(app), (error: unknown) => error instanceof PackageException && error.message.includes("icons/commitline-dock-512.png"));
    assert.equal(existsSync(path.join(app, AppIcons.FOLDER)), false);
  });

  it("refuses when the app has no tray icons", async () => {
    const app = folders.createWith(without(t => t.startsWith("assets/tray/")));

    await assert.rejects(AppIcons.writeAsync(app), (error: unknown) => error instanceof PackageException && error.message.includes("app/assets/tray is missing"));
  });

  it("writes the folder that the app's desktop.product.icons names", () => {
    const manifest: unknown = JSON.parse(readFileSync(path.join(REPOSITORY, "app", "package.json"), "utf8"));

    assert.equal(JsonFields.read(JsonFields.read(JsonFields.read(manifest, "desktop"), "product"), "icons"), AppIcons.FOLDER);
  });
});
