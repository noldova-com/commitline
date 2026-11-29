/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { ConceptFileCheck } from "../concept-file-check.ts";
import { CheckRepositories } from "./fixtures/check-repositories.fixture.ts";

const FILE = "src/noldova.commitline.core/src/services/page-store.ts";
const MANIFEST = "{ \"scripts\": {} }\n";
const CHECKED = "Checked the concepts and file names of 1 production scripts.";

const repositories = new CheckRepositories({ "package.json": MANIFEST }, t => new ConceptFileCheck(t.root, t.files, t.syntax));

describe("ConceptFileCheck", () => {
  afterEach(async () => {
    await repositories.removeAllAsync();
  });

  it("passes a file named for its one concept", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export class PageStore {}\n" });

    assert.deepEqual(lines, [CHECKED]);
    assert.equal(passed, true);
  });

  it("refuses a concept outside the file its name gives, at its line", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export const version = 1;\nexport class PageReader {}\n" });

    assert.deepEqual(lines, [`${FILE}:2: PageReader is not in its file page.reader.ts`, CHECKED]);
    assert.equal(passed, false);
  });

  it("refuses a file that declares two concepts", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export class PageStore {}\nexport interface IPage {}\n" });

    assert.deepEqual(lines, [`${FILE}: declares 2 concepts, PageStore, IPage`, CHECKED]);
    assert.equal(passed, false);
  });
});
