/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { InterfaceNameCheck } from "../interface-name-check.ts";
import { CheckRepositories } from "./fixtures/check-repositories.fixture.ts";

const FILE = "src/noldova.commitline.core/src/interfaces/i-page.ts";
const CHECKED = "Checked the interface names of 1 scripts.";

const repositories = new CheckRepositories({}, t => new InterfaceNameCheck(t.files, t.syntax));

describe("InterfaceNameCheck", () => {
  afterEach(async () => {
    await repositories.removeAllAsync();
  });

  it("passes an I-prefixed interface and an augmented global one", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export interface IPage {}\ndeclare global {\n  interface Window {}\n}\n" });

    assert.deepEqual(lines, [CHECKED]);
    assert.equal(passed, true);
  });

  it("refuses an interface without the prefix, at its line", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "export const version = 1;\nexport interface Page {}\n" });

    assert.deepEqual(lines, [`${FILE}:2: the interface Page does not start with I and a capital letter`, CHECKED]);
    assert.equal(passed, false);
  });

  it("passes an interface that augments a module, whatever its name", async () => {
    const { passed, lines } = await repositories.runAsync({ [FILE]: "declare module \"@noldova/context.core\" {\n  interface Page {}\n}\n" });

    assert.deepEqual(lines, [CHECKED]);
    assert.equal(passed, true);
  });
});
