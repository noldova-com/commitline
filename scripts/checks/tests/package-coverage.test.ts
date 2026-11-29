/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { PackageCoverageSample } from "./fixtures/package-coverage-sample.fixture.ts";

const samples = new PackageCoverageSample();

describe("PackageCoverage", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("lists a fully covered file unless the run skips coverage details", async () => {
    const { text, covered, total } = await samples.measureAsync(false);

    assert.match(text, /covered-file\.js/u);
    assert.match(text, /uncovered-file\.js/u);
    assert.deepEqual([covered, total], [1, 2]);
  });

  it("leaves a fully covered file out, and keeps an incomplete one, when the run skips coverage details", async () => {
    const { text, covered, total } = await samples.measureAsync(true);

    assert.doesNotMatch(text, /[^n]covered-file\.js/u);
    assert.match(text, /uncovered-file\.js/u);
    assert.deepEqual([covered, total], [1, 2]);
  });

  it("matches the coverage of a package whose folder it is given through a link, as Node.js records the real path", async () => {
    const { covered, total } = await samples.measureAsync(false, true);

    assert.deepEqual([covered, total], [1, 2]);
  });
});
