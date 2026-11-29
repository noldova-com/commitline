/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PackageException } from "../../packages/package.exception.ts";
import { ArchiveReuseRun } from "./fixtures/archive-reuse-run.fixture.ts";

const WINDOW = "@noldova/commitline.window";
const COMMITLINE = "@noldova/commitline";
const HASHES: ReadonlyMap<string, string> = new Map([[WINDOW, "sha512-window"], [COMMITLINE, "sha512-commitline"]]);
const REBUILT: ReadonlyMap<string, boolean> = new Map([[WINDOW, true], [COMMITLINE, false]]);

describe("ArchiveReuseCheck", () => {
  it("passes when the rebuilt packages pack the same archives and the others are reused", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, HASHES, REBUILT);

    assert.equal(result.passed, true);
    assert.deepEqual(result.asked, [WINDOW]);
    assert.equal(result.text, `Rebuilt ${WINDOW} at the same time, packed the same archives and reused the other packages: 1.\n`);
  });

  it("fails on a changed archive and names the package and both hashes", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, new Map([...HASHES, [WINDOW, "sha512-other"]]), REBUILT);

    assert.equal(result.passed, false);
    assert.equal(result.text, `${WINDOW}'s archive differs from the one before the rebuild: sha512-window before, sha512-other after.\n`);
  });

  it("fails when a package that depends on the rebuilt ones is built instead of reused", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, HASHES, new Map([...REBUILT, [COMMITLINE, true]]));

    assert.equal(result.passed, false);
    assert.equal(result.text, `${COMMITLINE} was built, though it is reused when the rebuilt archives are the same as before.\n`);
  });

  it("fails when a package it rebuilds is reused", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, HASHES, new Map([[WINDOW, false], [COMMITLINE, false]]));

    assert.equal(result.passed, false);
    assert.equal(result.text, `${WINDOW} was reused, though the check rebuilds it.\n`);
  });

  it("fails when a package it rebuilds isn't there", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, HASHES, new Map([[COMMITLINE, false]]));

    assert.equal(result.passed, false);
    assert.equal(result.text, `${WINDOW} isn't a package under src/, so the check can't rebuild it.\n`);
  });

  it("fails with the build's message when the rebuild fails", async () => {
    const result = await ArchiveReuseRun.runAsync(HASHES, HASHES, new PackageException(`Compiling ${WINDOW} failed.`));

    assert.equal(result.passed, false);
    assert.equal(result.text, `Compiling ${WINDOW} failed.\n`);
  });
});
