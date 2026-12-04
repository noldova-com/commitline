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

import { SampleFiles } from "../../../../../scripts/checks/tests/fixtures/sample-files.fixture.ts";
import { SampleFolders } from "../../../../../scripts/checks/tests/fixtures/sample-folders.fixture.ts";
import { ProcessException } from "../../../../../scripts/processes/process.exception.ts";
import { JsonFields } from "../../../../../scripts/totals/json-fields.ts";
import { DocsBrand } from "../docs-brand.ts";

const folders = new SampleFolders("docs-brand-");
const SITE = path.resolve(import.meta.dirname, "..", "..", "..");
const BRAND = "node_modules/@noldova/brand";
const SAMPLE = {
  [`${BRAND}/icons/commitline.svg`]: "svg",
  [`${BRAND}/icons/commitline-32.png`]: "png 32",
  [`${BRAND}/icons/commitline-180.png`]: "png 180",
  [`${BRAND}/icons/commitline-512.png`]: "png 512",
  [`${BRAND}/icons/commitline-glyph-on-light.svg`]: "glyph on light",
  [`${BRAND}/icons/commitline-glyph-on-dark.svg`]: "glyph on dark",
  [`${BRAND}/icons/browser-glyph-on-light.svg`]: "another app's glyph",
  [`${BRAND}/logos/commitline-wordmark-on-light.svg`]: "wordmark"
};

describe("DocsBrand", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("copies the site's icon, glyph and wordmark from the installed brand package into the site's brand folder, and nothing else", async () => {
    const root = folders.createWith(SAMPLE);

    await new DocsBrand(root).copyAsync();

    const target = path.join(root, ...DocsBrand.FOLDER.split("/"));
    assert.deepEqual(readdirSync(target).sort(), ["commitline-180.png", "commitline-32.png", "commitline-glyph-on-dark.svg", "commitline-glyph-on-light.svg", "commitline-wordmark-on-light.svg", "commitline.svg"]);
    assert.deepEqual(["commitline.svg", "commitline-32.png", "commitline-180.png", "commitline-glyph-on-light.svg", "commitline-glyph-on-dark.svg", "commitline-wordmark-on-light.svg"].map(t => readFileSync(path.join(target, t), "utf8")),
      ["svg", "png 32", "png 180", "glyph on light", "glyph on dark", "wordmark"]);
  });

  it("replaces what an earlier copy left", async () => {
    const root = folders.createWith({ ...SAMPLE, [`${DocsBrand.FOLDER}/commitline-wordmark.svg`]: "old" });

    await new DocsBrand(root).copyAsync();

    assert.equal(existsSync(path.join(root, ...DocsBrand.FOLDER.split("/"), "commitline-wordmark.svg")), false);
  });

  it("refuses, naming the file, when the installed brand package lacks one, and copies nothing", async () => {
    const root = folders.createWith(SampleFiles.without(SAMPLE, t => t.endsWith("/commitline-wordmark-on-light.svg")));

    await assert.rejects(new DocsBrand(root).copyAsync(), (error: unknown) => error instanceof ProcessException && error.message.includes("logos/commitline-wordmark-on-light.svg"));
    assert.equal(existsSync(path.join(root, ...DocsBrand.FOLDER.split("/"))), false);
  });

  it("refuses, naming the glyph, a brand package without the glyph files, as 0.0.2 was", async () => {
    const root = folders.createWith(SampleFiles.without(SAMPLE, t => t.includes("/commitline-glyph-on-")));

    await assert.rejects(new DocsBrand(root).copyAsync(), (error: unknown) => error instanceof ProcessException && error.message.includes("icons/commitline-glyph-on-light.svg"));
  });

  it("copies into the folder angular.json serves as brand/", () => {
    const angular: unknown = JSON.parse(readFileSync(path.join(SITE, "angular.json"), "utf8"));
    const listed = ["projects", "docs", "architect", "build", "options", "assets"].reduce<unknown>((value, name) => JsonFields.read(value, name), angular);
    assert.ok(Array.isArray(listed), "angular.json's docs build options hold no assets list.");
    const assets: readonly unknown[] = listed;

    assert.deepEqual(assets.filter(t => JsonFields.read(t, "output") === "brand").map(t => JsonFields.read(t, "input")), [path.posix.relative("src/noldova.commitline.docs", DocsBrand.FOLDER)]);
  });
});
