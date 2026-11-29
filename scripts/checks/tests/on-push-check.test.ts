/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { OnPushCheck } from "../on-push-check.ts";
import { CheckOutput } from "./fixtures/check-output.fixture.ts";
import { SampleFolders } from "./fixtures/sample-folders.fixture.ts";

const folders = new SampleFolders("on-push-");

const KEY = ["changeDetection", ""].join(":");
const ON_PUSH = ["ChangeDetectionStrategy", "OnPush"].join(".");

describe("OnPushCheck", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("passes components that leave changeDetection out or choose Eager, and reads only TypeScript", async () => {
    const files = {
      "src/a.component.ts": "@Component({\n  selector: \"nol-a\"\n})\n",
      "src/b.component.ts": `@Component({\n  ${KEY} ChangeDetectionStrategy.Eager\n})\n`,
      "src/c.component.tsx": `${KEY} ${ON_PUSH}\n`,
      "documents/ANGULAR.md": `${KEY} ${ON_PUSH}\n`
    };

    const { passed, text } = await CheckOutput.runAsync(new OnPushCheck(folders.createWith(files), async () => await Promise.resolve(Object.keys(files))));

    assert.equal(passed, true);
    assert.match(text, /Read 2 TypeScript files for a changeDetection other than Eager\./);
  });

  it("fails when the repository holds no TypeScript file, as it read nothing", async () => {
    const files = { "documents/ANGULAR.md": "# Angular\n" };

    const { passed, text } = await CheckOutput.runAsync(new OnPushCheck(folders.createWith(files), async () => await Promise.resolve(Object.keys(files))));

    assert.equal(passed, false);
    assert.match(text, /found no TypeScript file in the repository, so it read nothing\./);
  });

  it("fails each changeDetection other than Eager with its file and line, spaced or not", async () => {
    const files = {
      "src/a.component.ts": `@Component({\n  selector: "nol-a",\n  ${KEY} ${ON_PUSH}\n})\n`,
      "src/b.component.mts": `@Component({\n  changeDetection\n    : ChangeDetectionStrategy.Default\n})\n`,
      "src/c.component.ts": `@Component({ ${KEY} 0 })\n`
    };

    const { passed, text } = await CheckOutput.runAsync(new OnPushCheck(folders.createWith(files), async () => await Promise.resolve(Object.keys(files))));

    assert.equal(passed, false);
    assert.deepEqual(text.split("\n").filter(t => t.includes("other than Eager;")).map(t => t.split(" ")[0]), ["src/a.component.ts:3", "src/b.component.mts:2", "src/c.component.ts:1"]);
  });
});
