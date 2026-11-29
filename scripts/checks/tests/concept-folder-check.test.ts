/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { ConceptFolderCheck } from "../concept-folder-check.ts";
import { CheckRepositories } from "./fixtures/check-repositories.fixture.ts";

const FILE = "src/noldova.commitline.core/src/interfaces/i-page.ts";
const CHECKED = "Checked the folders of 1 production scripts.";

const repositories = new CheckRepositories({}, t => new ConceptFolderCheck(t.files, t.syntax));

describe("ConceptFolderCheck", () => {
  afterEach(async () => {
    await repositories.removeAllAsync();
  });

  it("passes an interface in interfaces/", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export interface IPage {}\n" });

    assert.deepEqual(lines, [CHECKED]);
    assert.equal(passed, true);
  });

  it("refuses a class in interfaces/, at its line", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export const version = 1;\nexport class Page {}\n" });

    assert.deepEqual(lines, [`${FILE}:2: Page is in interfaces/ but is not an interface`, CHECKED]);
    assert.equal(passed, false);
  });
});
