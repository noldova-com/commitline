/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { SampleFiles } from "../../checks/tests/fixtures/sample-files.fixture.ts";
import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { JsonFields } from "../../totals/json-fields.ts";
import { AppIcons } from "../app-icons.ts";
import { PackageException } from "../package.exception.ts";
import { WrittenIcons } from "./fixtures/written-icons.fixture.ts";

const folders = new SampleFolders("app-icons-");
const REPOSITORY = path.resolve(import.meta.dirname, "..", "..", "..");
const BRAND = "node_modules/@noldova/brand/icons";
const SAMPLE = {
  [`${BRAND}/commitline.ico`]: "ico",
  [`${BRAND}/commitline-512.png`]: "png 512",
  [`${BRAND}/commitline-dock-512.png`]: "dock 512",
  [`${BRAND}/teamrun.ico`]: "another app",
  [`${BRAND}/tray/commitline/tray-idle.png`]: "idle",
  [`${BRAND}/tray/commitline/tray-idleTemplate@2x.png`]: "idle template",
  [`${BRAND}/tray/teamrun/tray-idle.png`]: "another app's tray"
};

describe("AppIcons", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("writes Commitline's brand icon under Noldova Desktop's names, and its brand tray icons, into the icons folder", async () => {
    const app = folders.createWith(SAMPLE);

    await AppIcons.writeAsync(app);

    assert.deepEqual([WrittenIcons.read(app, "icon-dark.ico"), WrittenIcons.read(app, "icon-dark-512.png"), WrittenIcons.read(app, "icon-dock-512.png")], ["ico", "png 512", "dock 512"]);
    assert.deepEqual([WrittenIcons.read(app, "tray", "tray-idle.png"), WrittenIcons.read(app, "tray", "tray-idleTemplate@2x.png")], ["idle", "idle template"]);
    assert.deepEqual(readdirSync(path.join(app, ...AppIcons.FOLDER.split("/"))).sort(), ["icon-dark-512.png", "icon-dark.ico", "icon-dock-512.png", "tray"]);
    assert.deepEqual(readdirSync(path.join(app, ...AppIcons.FOLDER.split("/"), "tray")).sort(), ["tray-idle.png", "tray-idleTemplate@2x.png"]);
  });

  it("writes each of the brand package's Commitline tray files byte for byte, binary images included", async () => {
    const app = folders.createWith(SAMPLE);
    const source = path.join(app, ...BRAND.split("/"), "tray", "commitline");
    writeFileSync(path.join(source, "tray-idle.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0xff, 0xfe, 0x80]));
    writeFileSync(path.join(source, "tray-idleTemplate@2x.png"), Buffer.from([0x00, 0x00, 0x01, 0x00, 0xc3, 0x28, 0xa0, 0xff]));

    await AppIcons.writeAsync(app);

    const tray = path.join(app, ...AppIcons.FOLDER.split("/"), "tray");
    assert.deepEqual(readdirSync(tray).sort(), readdirSync(source).sort());
    for (const file of readdirSync(source))
      assert.ok(readFileSync(path.join(tray, file)).equals(readFileSync(path.join(source, file))), `${file} differs from the package's`);
  });

  it("replaces what an earlier write left, so a file the brand or the tray no longer has doesn't stay", async () => {
    const app = folders.createWith({ ...SAMPLE, [`${AppIcons.FOLDER}/icon-light-512.png`]: "old", [`${AppIcons.FOLDER}/tray/tray-old.png`]: "old" });

    await AppIcons.writeAsync(app);

    assert.deepEqual([existsSync(path.join(app, AppIcons.FOLDER, "icon-light-512.png")), existsSync(path.join(app, AppIcons.FOLDER, "tray", "tray-old.png"))], [false, false]);
  });

  it("refuses, naming the file, when the installed brand package lacks one of Commitline's icons, and writes nothing", async () => {
    const app = folders.createWith(SampleFiles.without(SAMPLE, t => t.endsWith("/commitline-dock-512.png")));

    await assert.rejects(AppIcons.writeAsync(app), (error: unknown) => error instanceof PackageException && error.message.includes("icons/commitline-dock-512.png"));
    assert.equal(existsSync(path.join(app, AppIcons.FOLDER)), false);
  });

  it("refuses, naming the folder, when the installed brand package has no tray icons for Commitline, and writes nothing", async () => {
    const app = folders.createWith(SampleFiles.without(SAMPLE, t => t.includes("/tray/commitline/")));

    await assert.rejects(AppIcons.writeAsync(app), (error: unknown) => error instanceof PackageException && error.message.includes("icons/tray/commitline"));
    assert.equal(existsSync(path.join(app, AppIcons.FOLDER)), false);
  });

  it("writes the folder that the app's desktop.product.icons names", () => {
    const manifest: unknown = JSON.parse(readFileSync(path.join(REPOSITORY, "app", "package.json"), "utf8"));

    assert.equal(JsonFields.read(JsonFields.read(JsonFields.read(manifest, "desktop"), "product"), "icons"), AppIcons.FOLDER);
  });
});
